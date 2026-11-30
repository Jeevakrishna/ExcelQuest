/**
 * Typed schemas for curriculum content.
 *
 * Content is versioned structured data kept separate from UI and application
 * logic (Rules.md §9.1, ARCHITECTURE.md §6). These schemas are validated at
 * build time and whenever content is loaded.
 */
import { z } from "zod";

export const cellValueSchema = z.union([
  z.number(),
  z.string(),
  z.boolean(),
  z.null(),
]);

export const workbookFixtureSchema = z.object({
  sheets: z
    .array(
      z.object({
        name: z.string().min(1),
        columns: z.number().int().positive().max(16384).optional(),
        rows: z.number().int().positive().max(2000).optional(),
        cells: z.record(z.string(), cellValueSchema).optional(),
      }),
    )
    .min(1),
});

/* --------------------------------- Skills -------------------------------- */

export const skillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  worldId: z.string().min(1),
  parentSkillId: z.string().optional(),
});

/* ------------------------------- Questions ------------------------------- */

const optionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

const questionBase = {
  id: z.string().min(1),
  skillIds: z.array(z.string().min(1)).min(1),
  prompt: z.string().min(1),
  /** Optional stimulus: a formula, snippet of data or table shown above the question. */
  stimulus: z.string().optional(),
  /** Explanation of the correct reasoning, always shown after submission. */
  explanation: z.string().min(1),
  /** Per-option misconceptions: optionId -> why that choice is wrong. */
  misconceptions: z.record(z.string(), z.string()).optional(),
  difficulty: z.enum(["intro", "core", "stretch"]).default("core"),
  /** Content version used when the question was authored. */
  contentVersion: z.number().int().positive().default(1),
};

export const questionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("multiple-choice"),
    ...questionBase,
    options: z.array(optionSchema).min(2),
    correctOptionId: z.string().min(1),
  }),
  z.object({
    type: z.literal("multi-select"),
    ...questionBase,
    options: z.array(optionSchema).min(2),
    correctOptionIds: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("order-steps"),
    ...questionBase,
    items: z.array(optionSchema).min(2),
    correctOrder: z.array(z.string().min(1)).min(2),
  }),
  z.object({
    type: z.literal("fill-formula"),
    ...questionBase,
    /** Accepted normalised formula answers (case/space-insensitive). */
    accepted: z.array(z.string().min(1)).min(1),
  }),
]);

/* ------------------------------- Exercises -------------------------------- */

export const exerciseCheckSchema = z.object({
  id: z.string().min(1),
  /** Observable success condition shown to the learner. */
  label: z.string().min(1),
  /** Target cell, e.g. "B2". */
  target: z.string().min(1),
  /** Expected evaluated value (compare with tolerance for numbers). */
  expectedValue: cellValueSchema.optional(),
  /** Numeric tolerance for floating-point comparison (Rules.md §4.7). */
  tolerance: z.number().nonnegative().default(0),
  /** When true, the target cell must contain a formula, not a literal. */
  requireFormula: z.boolean().default(false),
  /** Required formula fragments (normalised, case-insensitive). */
  formulaIncludes: z.array(z.string()).optional(),
  /** Forbidden formula fragments. */
  formulaExcludes: z.array(z.string()).optional(),
  /** Feedback shown when this check fails. */
  failureHint: z.string().min(1),
});

export const exerciseSchema = z.object({
  id: z.string().min(1),
  skillIds: z.array(z.string().min(1)).min(1),
  title: z.string().min(1),
  objective: z.string().min(1),
  instructions: z.string().min(1),
  workbook: workbookFixtureSchema,
  checks: z.array(exerciseCheckSchema).min(1),
  hints: z.array(z.string()).default([]),
  /** Functions/operations the learner may use here. */
  supportedFeatures: z.array(z.string()).default([]),
  difficulty: z.enum(["intro", "core", "stretch"]).default("core"),
  contentVersion: z.number().int().positive().default(1),
});

/* --------------------------------- Lessons -------------------------------- */

export const completionPolicySchema = z.object({
  /** Minimum quiz accuracy required to complete (0–1). */
  minQuizAccuracy: z.number().min(0).max(1).default(0.7),
  /** When true, at least one practical exercise must be passed. */
  requiresPractical: z.boolean().default(false),
  /** XP awarded on first successful completion. */
  xp: z.number().int().nonnegative().default(20),
  /** Optional checkpoint pass threshold override. */
  isCheckpoint: z.boolean().default(false),
});

export const lessonStepSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("explanation"),
    title: z.string().min(1),
    markdown: z.string().min(1),
    keyTerms: z.array(z.object({ term: z.string(), meaning: z.string() })).optional(),
  }),
  z.object({
    type: z.literal("example"),
    title: z.string().min(1),
    description: z.string().optional(),
    /** Worked example rendered as a small table. */
    columns: z.array(z.string()).min(1),
    rows: z.array(z.array(z.union([z.string(), z.number(), z.boolean(), z.null()]))).min(1),
    /** Annotations mapped to specific cells, e.g. { B2: "..." }. */
    annotations: z.record(z.string(), z.string()).optional(),
    explanation: z.string().min(1),
  }),
  z.object({ type: z.literal("quiz"), questionId: z.string().min(1) }),
  z.object({ type: z.literal("spreadsheet"), exerciseId: z.string().min(1) }),
  z.object({ type: z.literal("summary"), points: z.array(z.string()).min(1) }),
]);

export const lessonSchema = z.object({
  id: z.string().min(1),
  worldId: z.string().min(1),
  orderIndex: z.number().int().nonnegative(),
  title: z.string().min(1),
  description: z.string().min(1),
  /** Measurable learning objective(s) (Rules.md §2.1). */
  objectives: z.array(z.string().min(1)).min(1),
  /** Lesson ids that must be completed first. */
  prerequisites: z.array(z.string()).default([]),
  skillIds: z.array(z.string().min(1)).min(1),
  estimatedMinutes: z.number().int().positive().default(10),
  steps: z.array(lessonStepSchema).min(1),
  completionPolicy: completionPolicySchema,
  contentVersion: z.number().int().positive().default(1),
});

/* --------------------------------- Worlds --------------------------------- */

export const worldSchema = z.object({
  id: z.string().min(1),
  orderIndex: z.number().int().nonnegative(),
  number: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().min(1),
  exitCapability: z.string().min(1),
  /** Feature availability notes (e.g. "Microsoft 365 only", "Desktop Excel"). */
  availabilityNotes: z.array(z.string()).default([]),
  lessons: z.array(lessonSchema).min(1),
  contentVersion: z.number().int().positive().default(1),
});

export const curriculumSchema = z.object({
  contentVersion: z.number().int().positive().default(1),
  skills: z.array(skillSchema).min(1),
  worlds: z.array(worldSchema).min(1),
  questions: z.array(questionSchema),
  exercises: z.array(exerciseSchema),
});

/* ---------------------------------- Types --------------------------------- */

export type CellValue = z.infer<typeof cellValueSchema>;
export type WorkbookFixture = z.infer<typeof workbookFixtureSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Question = z.infer<typeof questionSchema>;
export type ExerciseCheck = z.infer<typeof exerciseCheckSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type CompletionPolicy = z.infer<typeof completionPolicySchema>;
export type LessonStep = z.infer<typeof lessonStepSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type World = z.infer<typeof worldSchema>;
export type Curriculum = z.infer<typeof curriculumSchema>;
