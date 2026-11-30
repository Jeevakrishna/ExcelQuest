/**
 * Local persistence for learner state (systemdesign.md §3).
 *
 * Progress is stored in the browser only. Nothing is uploaded. Because the
 * data lives in this browser, the Settings screen must let the learner export
 * a backup and delete everything (see `exportState` / `clearState`).
 */
import { z } from "zod";
import { STATE_SCHEMA_VERSION, type AppState } from "@/lib/domain/types";

export const STORAGE_KEY = "excelquest:state";

const masteryStateSchema = z.enum([
  "not_started",
  "learning",
  "developing",
  "proficient",
  "review_due",
]);

const profileSchema = z.object({
  displayName: z.string(),
  timezone: z.string(),
  dailyGoalXp: z.number().int().nonnegative(),
  theme: z.enum(["light", "dark", "system"]),
  sound: z.boolean(),
  reducedMotion: z.boolean(),
  reminderOptIn: z.boolean(),
  createdAt: z.string(),
});

const lessonProgressSchema = z.object({
  lessonId: z.string(),
  status: z.enum(["available", "in_progress", "completed"]),
  bestScore: z.number(),
  completions: z.number().int().nonnegative(),
  practicalPassed: z.boolean(),
  completedAt: z.string().nullable(),
  lastActivityAt: z.string().nullable(),
});

const questionAttemptSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  lessonId: z.string(),
  isCorrect: z.boolean(),
  response: z.array(z.string()),
  createdAt: z.string(),
  contentVersion: z.number().int(),
});

const exerciseAttemptSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  lessonId: z.string().nullable(),
  passed: z.boolean(),
  createdAt: z.string(),
  contentVersion: z.number().int(),
});

const skillMasterySchema = z.object({
  skillId: z.string(),
  state: masteryStateSchema,
  confidence: z.number(),
  correct: z.number().int().nonnegative(),
  incorrect: z.number().int().nonnegative(),
  applicationCorrect: z.number().int().nonnegative(),
  reviewCorrect: z.number().int().nonnegative(),
  reviewIncorrect: z.number().int().nonnegative(),
  updatedAt: z.string(),
});

const reviewItemSchema = z.object({
  id: z.string(),
  skillId: z.string(),
  dueAt: z.string(),
  intervalDays: z.number(),
  status: z.enum(["scheduled", "due", "completed"]),
  lastOutcome: z.enum(["correct", "incorrect"]).nullable(),
  lastReviewedAt: z.string().nullable(),
  reviewCount: z.number().int().nonnegative(),
});

const xpTransactionSchema = z.object({
  id: z.string(),
  sourceType: z.enum(["lesson", "practice", "review", "achievement"]),
  sourceId: z.string(),
  amount: z.number(),
  idempotencyKey: z.string(),
  createdAt: z.string(),
});

const activityDaySchema = z.object({
  date: z.string(),
  xp: z.number(),
  lessonsCompleted: z.number().int().nonnegative(),
});

export const appStateSchema = z.object({
  schemaVersion: z.number().int().positive(),
  profile: profileSchema,
  lessons: z.record(z.string(), lessonProgressSchema),
  questionAttempts: z.array(questionAttemptSchema),
  exerciseAttempts: z.array(exerciseAttemptSchema),
  skills: z.record(z.string(), skillMasterySchema),
  reviews: z.array(reviewItemSchema),
  xp: z.object({
    total: z.number(),
    transactions: z.array(xpTransactionSchema),
  }),
  achievements: z.array(z.string()),
  streak: z.object({
    current: z.number().int().nonnegative(),
    longest: z.number().int().nonnegative(),
    lastActiveDate: z.string().nullable(),
  }),
  activity: z.record(z.string(), activityDaySchema),
  currentLessonId: z.string().nullable(),
  currentStepIndex: z.number().int().nonnegative(),
});

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Load and validate persisted state. Returns null for missing/foreign/old data. */
export function loadState(): AppState | null {
  const store = storage();
  if (!store) return null;
  const raw = store.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    const result = appStateSchema.safeParse(parsed);
    if (!result.success) return null;
    // A different schema version is treated as incompatible and reset.
    if (result.data.schemaVersion !== STATE_SCHEMA_VERSION) return null;
    return result.data as AppState;
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota or privacy-mode failures must not break the lesson flow.
  }
}

/** Remove all persisted progress from this browser. */
export function clearState(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Serialise state for a downloadable backup. */
export function exportState(state: AppState): string {
  return JSON.stringify(
    { exportedAt: new Date().toISOString(), app: "ExcelQuest", state },
    null,
    2,
  );
}

/** Parse an exported backup. Returns null when the file is not valid. */
export function importState(json: string): AppState | null {
  try {
    const parsed: unknown = JSON.parse(json);
    const candidate =
      parsed && typeof parsed === "object" && "state" in parsed
        ? (parsed as { state: unknown }).state
        : parsed;
    const result = appStateSchema.safeParse(candidate);
    if (!result.success) return null;
    return result.data as AppState;
  } catch {
    return null;
  }
}

/** Best-effort detection of the browser timezone. */
export function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
