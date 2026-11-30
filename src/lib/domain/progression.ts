/**
 * Progression service: XP, lesson completion, unlocks and streaks.
 * All functions are pure and clone the incoming state.
 */
import type { Lesson } from "@/lib/content/schema";
import { LESSONS, LESSON_BY_ID, WORLDS } from "@/lib/content";
import {
  STATE_SCHEMA_VERSION,
  type AppState,
  type LessonStatus,
  type LessonProgress,
  type Profile,
  type XPTransaction,
} from "./types";

export function cloneState(state: AppState): AppState {
  return structuredClone(state);
}

export function isoNow(now: Date = new Date()): string {
  return now.toISOString();
}

/** YYYY-MM-DD for a moment in the learner's timezone. */
export function localDateKey(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  }
}

function shiftDateKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function createInitialState(now: Date = new Date(), timezone = "UTC"): AppState {
  const profile: Profile = {
    displayName: "",
    timezone,
    dailyGoalXp: 40,
    theme: "system",
    sound: true,
    reducedMotion: false,
    reminderOptIn: false,
    createdAt: isoNow(now),
  };
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    profile,
    lessons: {},
    questionAttempts: [],
    exerciseAttempts: [],
    skills: {},
    reviews: [],
    xp: { total: 0, transactions: [] },
    achievements: [],
    streak: { current: 0, longest: 0, lastActiveDate: null },
    activity: {},
    currentLessonId: null,
    currentStepIndex: 0,
  };
}

/* --------------------------------- Unlocks -------------------------------- */

export function isLessonCompleted(state: AppState, lessonId: string): boolean {
  return state.lessons[lessonId]?.status === "completed";
}

export function isLessonUnlocked(state: AppState, lesson: Lesson): boolean {
  return lesson.prerequisites.every((prereq) => isLessonCompleted(state, prereq));
}

export function resolveLessonStatus(state: AppState, lesson: Lesson): LessonStatus {
  const progress = state.lessons[lesson.id];
  if (progress?.status === "completed") return "completed";
  if (!isLessonUnlocked(state, lesson)) return "locked";
  if (progress?.status === "in_progress") return "in_progress";
  return "available";
}

export function getWorldProgress(state: AppState, worldId: string): { completed: number; total: number } {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return { completed: 0, total: 0 };
  const total = world.lessons.length;
  const completed = world.lessons.filter((l) => isLessonCompleted(state, l.id)).length;
  return { completed, total };
}

/** The next lesson the learner should attempt. */
export function getNextLesson(state: AppState): Lesson | undefined {
  if (state.currentLessonId) {
    const current = LESSON_BY_ID[state.currentLessonId];
    if (current && resolveLessonStatus(state, current) !== "completed") return current;
  }
  return LESSONS.find((lesson) => resolveLessonStatus(state, lesson) === "available");
}

/* ----------------------------------- XP ----------------------------------- */

export function awardXp(
  state: AppState,
  opts: {
    sourceType: XPTransaction["sourceType"];
    sourceId: string;
    amount: number;
    now?: Date;
  },
): AppState {
  const idempotencyKey = `${opts.sourceType}:${opts.sourceId}`;
  if (state.xp.transactions.some((t) => t.idempotencyKey === idempotencyKey)) {
    return state; // replay-safe: never award the same reward twice
  }
  if (opts.amount <= 0) return state;

  const next = cloneState(state);
  next.xp.transactions.push({
    id: `${idempotencyKey}:${isoNow(opts.now)}`,
    sourceType: opts.sourceType,
    sourceId: opts.sourceId,
    amount: opts.amount,
    idempotencyKey,
    createdAt: isoNow(opts.now),
  });
  next.xp.total += opts.amount;
  return next;
}

/* -------------------------------- Activity -------------------------------- */

export function recordActivity(
  state: AppState,
  opts: { now?: Date; xp?: number; lessonsCompleted?: number },
): AppState {
  const now = opts.now ?? new Date();
  const today = localDateKey(now, state.profile.timezone);
  const next = cloneState(state);

  const day = next.activity[today] ?? { date: today, xp: 0, lessonsCompleted: 0 };
  day.xp += opts.xp ?? 0;
  day.lessonsCompleted += opts.lessonsCompleted ?? 0;
  next.activity[today] = day;

  const last = next.streak.lastActiveDate;
  if (last === today) {
    // already counted today
  } else if (last && last === shiftDateKey(today, -1)) {
    next.streak.current += 1;
  } else {
    next.streak.current = 1;
  }
  next.streak.lastActiveDate = today;
  next.streak.longest = Math.max(next.streak.longest, next.streak.current);
  return next;
}

/** Recompute the displayed streak without mutating history (Rules.md §5.4). */
export function currentStreak(state: AppState, now: Date = new Date()): number {
  const today = localDateKey(now, state.profile.timezone);
  const last = state.streak.lastActiveDate;
  if (!last) return 0;
  if (last === today || last === shiftDateKey(today, -1)) return state.streak.current;
  return 0;
}

/* ------------------------------ Lesson flow ------------------------------- */

export function startLesson(state: AppState, lessonId: string, stepIndex = 0): AppState {
  const next = cloneState(state);
  const existing = next.lessons[lessonId];
  if (!existing) {
    next.lessons[lessonId] = {
      lessonId,
      status: "in_progress",
      bestScore: 0,
      completions: 0,
      practicalPassed: false,
      completedAt: null,
      lastActivityAt: isoNow(),
    };
  } else if (existing.status !== "completed") {
    existing.status = "in_progress";
    existing.lastActivityAt = isoNow();
  }
  next.currentLessonId = lessonId;
  next.currentStepIndex = stepIndex;
  return next;
}

export function setResumePointer(state: AppState, lessonId: string | null, stepIndex: number): AppState {
  const next = cloneState(state);
  next.currentLessonId = lessonId;
  next.currentStepIndex = stepIndex;
  return next;
}

export interface LessonCompletionInput {
  quizAccuracy: number;
  practicalPassed: boolean;
  now?: Date;
}

export function isCompletionSatisfied(lesson: Lesson, input: LessonCompletionInput): boolean {
  const policy = lesson.completionPolicy;
  if (input.quizAccuracy < policy.minQuizAccuracy) return false;
  if (policy.requiresPractical && !input.practicalPassed) return false;
  return true;
}

/**
 * Record a lesson attempt. Returns the updated state plus whether the lesson
 * was newly completed and how much XP was awarded.
 */
export function completeLesson(
  state: AppState,
  lesson: Lesson,
  input: LessonCompletionInput,
): { state: AppState; completed: boolean; xpAwarded: number } {
  const satisfied = isCompletionSatisfied(lesson, input);
  let next = cloneState(state);

  const progress: LessonProgress =
    next.lessons[lesson.id] ?? {
      lessonId: lesson.id,
      status: "in_progress",
      bestScore: 0,
      completions: 0,
      practicalPassed: false,
      completedAt: null,
      lastActivityAt: null,
    };

  progress.bestScore = Math.max(progress.bestScore, input.quizAccuracy);
  progress.practicalPassed = progress.practicalPassed || input.practicalPassed;
  progress.lastActivityAt = isoNow(input.now);

  const wasCompleted = progress.status === "completed";
  if (satisfied) {
    progress.status = "completed";
    progress.completions += 1;
    progress.completedAt = isoNow(input.now);
  } else if (!wasCompleted) {
    progress.status = "in_progress";
  }
  next.lessons[lesson.id] = progress;

  if (next.currentLessonId === lesson.id) {
    next = setResumePointer(next, null, 0);
  }

  const beforeXp = next.xp.total;
  if (satisfied) {
    next = awardXp(next, {
      sourceType: "lesson",
      sourceId: lesson.id,
      amount: lesson.completionPolicy.xp,
      now: input.now,
    });
  }
  const xpAwarded = next.xp.total - beforeXp;

  if (satisfied) {
    next = recordActivity(next, {
      now: input.now,
      xp: xpAwarded,
      lessonsCompleted: wasCompleted ? 0 : 1,
    });
  }

  return { state: next, completed: satisfied && !wasCompleted, xpAwarded };
}
