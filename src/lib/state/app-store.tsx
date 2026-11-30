"use client";
/**
 * Client-side application store.
 *
 * Wraps the pure domain services with React state and local persistence. All
 * mutations go through `commit`, which keeps a synchronous ref in step with
 * React state so actions that need to return a value (e.g. finishing a
 * lesson) stay correct.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Exercise, Lesson, Question } from "@/lib/content/schema";
import { CONTENT_VERSION } from "@/lib/content";
import { applyAchievements } from "@/lib/domain/achievements";
import { evaluateQuestion, type AssessmentResult } from "@/lib/domain/assessment";
import { recordEvidence } from "@/lib/domain/mastery";
import {
  awardXp,
  cloneState,
  completeLesson,
  createInitialState,
  recordActivity,
  setResumePointer,
  startLesson as startLessonService,
} from "@/lib/domain/progression";
import { completeReview, dueSkillIds, scheduleReview } from "@/lib/domain/review";
import type { AppState, Profile } from "@/lib/domain/types";
import {
  clearState,
  detectTimezone,
  exportState,
  importState,
  loadState,
  saveState,
} from "@/lib/persistence/storage";

function uid(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    // fall through
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface LessonOutcome {
  completed: boolean;
  xpAwarded: number;
  achievements: string[];
}

export interface AppStore {
  state: AppState;
  hydrated: boolean;
  updateProfile: (patch: Partial<Profile>) => void;
  startLesson: (lessonId: string, stepIndex?: number) => void;
  setStepIndex: (stepIndex: number) => void;
  recordQuestion: (question: Question, response: string[], lessonId: string) => AssessmentResult;
  recordExercise: (exercise: Exercise, passed: boolean, lessonId: string | null) => void;
  finishLesson: (
    lesson: Lesson,
    input: { quizAccuracy: number; practicalPassed: boolean },
  ) => LessonOutcome;
  submitReview: (skillId: string, correct: boolean) => void;
  resetProgress: () => void;
  exportBackup: () => string;
  importBackup: (json: string) => boolean;
}

const AppStoreContext = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialState(new Date(), "UTC"));
  const ref = useRef<AppState>(state);
  const [hydrated, setHydrated] = useState(false);

  const commit = useCallback((updater: (prev: AppState) => AppState) => {
    const next = updater(ref.current);
    ref.current = next;
    setState(next);
  }, []);

  // Hydrate from local storage once on the client.
  useEffect(() => {
    const stored = loadState();
    if (stored) {
      ref.current = stored;
      setState(stored);
    } else {
      const timezone = detectTimezone();
      const fresh = createInitialState(new Date(), timezone);
      ref.current = fresh;
      setState(fresh);
    }
    setHydrated(true);
  }, []);

  // Persist on every change after hydration.
  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  // Apply theme preference.
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark =
        state.profile.theme === "dark" ||
        (state.profile.theme === "system" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    if (state.profile.theme === "system") {
      const mql = window.matchMedia("(prefers-color-scheme: dark)");
      mql.addEventListener("change", apply);
      return () => mql.removeEventListener("change", apply);
    }
    return undefined;
  }, [state.profile.theme]);

  // Apply reduced-motion override.
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", state.profile.reducedMotion);
  }, [state.profile.reducedMotion]);

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => commit((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } })),
    [commit],
  );

  const beginLesson = useCallback(
    (lessonId: string, stepIndex = 0) => commit((prev) => startLessonService(prev, lessonId, stepIndex)),
    [commit],
  );

  const setStepIndex = useCallback(
    (stepIndex: number) => commit((prev) => setResumePointer(prev, prev.currentLessonId, stepIndex)),
    [commit],
  );

  const recordQuestion = useCallback(
    (question: Question, response: string[], lessonId: string): AssessmentResult => {
      const result = evaluateQuestion(question, response);
      commit((prev) => {
        let next = cloneState(prev);
        next.questionAttempts.push({
          id: uid(),
          questionId: question.id,
          lessonId,
          isCorrect: result.isCorrect,
          response,
          createdAt: new Date().toISOString(),
          contentVersion: CONTENT_VERSION,
        });
        const due = dueSkillIds(next);
        for (const skillId of question.skillIds) {
          next = recordEvidence(next, {
            skillId,
            kind: "recall",
            correct: result.isCorrect,
            hasDueReview: due.has(skillId),
          });
          next = scheduleReview(next, {
            skillId,
            outcome: result.isCorrect ? "correct" : "incorrect",
          });
        }
        return applyAchievements(next).state;
      });
      return result;
    },
    [commit],
  );

  const recordExercise = useCallback(
    (exercise: Exercise, passed: boolean, lessonId: string | null) => {
      commit((prev) => {
        let next = cloneState(prev);
        next.exerciseAttempts.push({
          id: uid(),
          exerciseId: exercise.id,
          lessonId,
          passed,
          createdAt: new Date().toISOString(),
          contentVersion: CONTENT_VERSION,
        });
        const due = dueSkillIds(next);
        for (const skillId of exercise.skillIds) {
          next = recordEvidence(next, {
            skillId,
            kind: "application",
            correct: passed,
            hasDueReview: due.has(skillId),
          });
          next = scheduleReview(next, {
            skillId,
            outcome: passed ? "correct" : "incorrect",
          });
        }
        if (passed) {
          next = awardXp(next, { sourceType: "practice", sourceId: exercise.id, amount: 10 });
          next = recordActivity(next, { xp: 10 });
        }
        return applyAchievements(next).state;
      });
    },
    [commit],
  );

  const finishLesson = useCallback(
    (lesson: Lesson, input: { quizAccuracy: number; practicalPassed: boolean }): LessonOutcome => {
      const outcome = completeLesson(ref.current, lesson, input);
      const withAchievements = applyAchievements(outcome.state);
      ref.current = withAchievements.state;
      setState(withAchievements.state);
      return {
        completed: outcome.completed,
        xpAwarded: outcome.xpAwarded,
        achievements: withAchievements.earned,
      };
    },
    [],
  );

  const submitReview = useCallback(
    (skillId: string, correct: boolean) => {
      commit((prev) => {
        const { state: reviewed } = completeReview(prev, { skillId, correct });
        let next = recordEvidence(reviewed, { skillId, kind: "review", correct });
        next = recordActivity(next, {});
        return applyAchievements(next).state;
      });
    },
    [commit],
  );

  const resetProgress = useCallback(() => {
    clearState();
    const fresh = createInitialState(new Date(), ref.current.profile.timezone);
    ref.current = fresh;
    setState(fresh);
  }, []);

  const exportBackup = useCallback(() => exportState(ref.current), []);

  const importBackup = useCallback((json: string): boolean => {
    const parsed = importState(json);
    if (!parsed) return false;
    ref.current = parsed;
    setState(parsed);
    saveState(parsed);
    return true;
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      state,
      hydrated,
      updateProfile,
      startLesson: beginLesson,
      setStepIndex,
      recordQuestion,
      recordExercise,
      finishLesson,
      submitReview,
      resetProgress,
      exportBackup,
      importBackup,
    }),
    [
      state,
      hydrated,
      updateProfile,
      beginLesson,
      setStepIndex,
      recordQuestion,
      recordExercise,
      finishLesson,
      submitReview,
      resetProgress,
      exportBackup,
      importBackup,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
