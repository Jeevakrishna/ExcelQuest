/**
 * Persisted learner state and domain enums.
 *
 * XP and mastery are deliberately separate (systemdesign.md §9): XP is a
 * motivation metric, mastery reflects demonstrated skill.
 */

export type MasteryState =
  | "not_started"
  | "learning"
  | "developing"
  | "proficient"
  | "review_due";

export type LessonStatus = "locked" | "available" | "in_progress" | "completed";

export type ThemePreference = "light" | "dark" | "system";

export interface Profile {
  displayName: string;
  timezone: string;
  dailyGoalXp: number;
  theme: ThemePreference;
  sound: boolean;
  reducedMotion: boolean;
  reminderOptIn: boolean;
  createdAt: string;
}

export interface LessonProgress {
  lessonId: string;
  status: Exclude<LessonStatus, "locked">;
  /** Best quiz accuracy achieved on this lesson (0–1). */
  bestScore: number;
  /** Number of times the lesson was completed. */
  completions: number;
  practicalPassed: boolean;
  completedAt: string | null;
  lastActivityAt: string | null;
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  lessonId: string;
  isCorrect: boolean;
  response: string[];
  createdAt: string;
  contentVersion: number;
}

export interface ExerciseAttempt {
  id: string;
  exerciseId: string;
  lessonId: string | null;
  passed: boolean;
  createdAt: string;
  contentVersion: number;
}

export interface SkillMastery {
  skillId: string;
  state: MasteryState;
  /** 0–1 confidence derived from weighted evidence. */
  confidence: number;
  correct: number;
  incorrect: number;
  /** Correct practical/application evidence (carries more weight than recall). */
  applicationCorrect: number;
  reviewCorrect: number;
  reviewIncorrect: number;
  updatedAt: string;
}

export interface ReviewItem {
  id: string;
  skillId: string;
  dueAt: string;
  intervalDays: number;
  status: "scheduled" | "due" | "completed";
  lastOutcome: "correct" | "incorrect" | null;
  lastReviewedAt: string | null;
  reviewCount: number;
}

export interface XPTransaction {
  id: string;
  sourceType: "lesson" | "practice" | "review" | "achievement";
  sourceId: string;
  amount: number;
  idempotencyKey: string;
  createdAt: string;
}

export interface StreakState {
  current: number;
  longest: number;
  /** YYYY-MM-DD in the learner's configured timezone. */
  lastActiveDate: string | null;
}

export interface ActivityDay {
  date: string;
  xp: number;
  lessonsCompleted: number;
}

export interface AppState {
  schemaVersion: number;
  profile: Profile;
  lessons: Record<string, LessonProgress>;
  questionAttempts: QuestionAttempt[];
  exerciseAttempts: ExerciseAttempt[];
  skills: Record<string, SkillMastery>;
  reviews: ReviewItem[];
  xp: { total: number; transactions: XPTransaction[] };
  achievements: string[];
  streak: StreakState;
  activity: Record<string, ActivityDay>;
  /** Resume pointer. */
  currentLessonId: string | null;
  currentStepIndex: number;
}

export const STATE_SCHEMA_VERSION = 3;
