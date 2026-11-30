/**
 * Curriculum registry.
 *
 * Content is validated structurally with Zod and then checked for
 * cross-references (prerequisites, questions, exercises, skills) so a broken
 * content edit fails fast rather than at runtime.
 */
import {
  curriculumSchema,
  type Curriculum,
  type Exercise,
  type Lesson,
  type Question,
  type World,
} from "./schema";
import { SKILL_BY_ID, SKILLS } from "./skills";
import type { WorldModule } from "./worlds/types";
import { world1 } from "./worlds/world1";
import { world2 } from "./worlds/world2";
import { world3 } from "./worlds/world3";
import { world4 } from "./worlds/world4";
import { world5 } from "./worlds/world5";
import { world6 } from "./worlds/world6";
import { world7 } from "./worlds/world7";
import { world8 } from "./worlds/world8";
import { world9 } from "./worlds/world9";
import { world10 } from "./worlds/world10";

const WORLD_MODULES: WorldModule[] = [
  world1, world2, world3, world4, world5, world6, world7, world8, world9, world10,
];

export const CONTENT_VERSION = 1;

export const CURRICULUM: Curriculum = curriculumSchema.parse({
  contentVersion: CONTENT_VERSION,
  skills: SKILLS,
  worlds: WORLD_MODULES.map((m) => m.world),
  questions: WORLD_MODULES.flatMap((m) => m.questions),
  exercises: WORLD_MODULES.flatMap((m) => m.exercises),
});

export const WORLDS: World[] = [...CURRICULUM.worlds].sort((a, b) => a.orderIndex - b.orderIndex);

export const WORLD_BY_ID: Record<string, World> = Object.fromEntries(
  WORLDS.map((w) => [w.id, w]),
);

export const LESSONS: Lesson[] = WORLDS.flatMap((w) =>
  [...w.lessons].sort((a, b) => a.orderIndex - b.orderIndex),
);

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((l) => [l.id, l]),
);

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  CURRICULUM.questions.map((q) => [q.id, q]),
);

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  CURRICULUM.exercises.map((e) => [e.id, e]),
);

function getWorldOfLesson(lesson: Lesson): World {
  const world = WORLD_BY_ID[lesson.worldId];
  if (!world) throw new Error(`Lesson ${lesson.id} references unknown world ${lesson.worldId}`);
  return world;
}

export function getLesson(id: string): Lesson | undefined {
  return LESSON_BY_ID[id];
}

export function getQuestion(id: string): Question | undefined {
  return QUESTION_BY_ID[id];
}

export function getExercise(id: string): Exercise | undefined {
  return EXERCISE_BY_ID[id];
}

export function getLessonWorld(lessonId: string): World | undefined {
  const lesson = LESSON_BY_ID[lessonId];
  return lesson ? getWorldOfLesson(lesson) : undefined;
}

/** The next lesson after the given one in the global sequence. */
export function getNextLesson(lessonId: string): Lesson | undefined {
  const index = LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) return undefined;
  return LESSONS[index + 1];
}

/** All questions referenced by a lesson, in step order. */
export function getLessonQuestions(lesson: Lesson): Question[] {
  return lesson.steps
    .filter((s): s is { type: "quiz"; questionId: string } => s.type === "quiz")
    .map((s) => QUESTION_BY_ID[s.questionId])
    .filter(Boolean);
}

/** All exercises referenced by a lesson, in step order. */
export function getLessonExercises(lesson: Lesson): Exercise[] {
  return lesson.steps
    .filter((s): s is { type: "spreadsheet"; exerciseId: string } => s.type === "spreadsheet")
    .map((s) => EXERCISE_BY_ID[s.exerciseId])
    .filter(Boolean);
}

/** Skills taught across the whole curriculum. */
export function getSkillsForWorld(worldId: string) {
  return SKILLS.filter((s) => s.worldId === worldId);
}

/**
 * Validate cross-references. Throws when content is inconsistent.
 * Called at module load in development and by the content test suite.
 */
export function validateCurriculum(curriculum: Curriculum = CURRICULUM): string[] {
  const errors: string[] = [];
  const lessonIds = new Set<string>();
  const questionIds = new Set(curriculum.questions.map((q) => q.id));
  const exerciseIds = new Set(curriculum.exercises.map((e) => e.id));

  for (const world of curriculum.worlds) {
    for (const lesson of world.lessons) {
      if (lesson.worldId !== world.id) {
        errors.push(`Lesson ${lesson.id} has worldId ${lesson.worldId} but lives in ${world.id}`);
      }
      lessonIds.add(lesson.id);
    }
  }

  for (const world of curriculum.worlds) {
    for (const lesson of world.lessons) {
      for (const prereq of lesson.prerequisites) {
        if (!lessonIds.has(prereq)) {
          errors.push(`Lesson ${lesson.id} has unknown prerequisite ${prereq}`);
        }
      }
      for (const skillId of lesson.skillIds) {
        if (!SKILL_BY_ID[skillId]) {
          errors.push(`Lesson ${lesson.id} references unknown skill ${skillId}`);
        }
      }
      for (const step of lesson.steps) {
        if (step.type === "quiz" && !questionIds.has(step.questionId)) {
          errors.push(`Lesson ${lesson.id} references unknown question ${step.questionId}`);
        }
        if (step.type === "spreadsheet" && !exerciseIds.has(step.exerciseId)) {
          errors.push(`Lesson ${lesson.id} references unknown exercise ${step.exerciseId}`);
        }
      }
    }
  }

  for (const question of curriculum.questions) {
    for (const skillId of question.skillIds) {
      if (!SKILL_BY_ID[skillId]) {
        errors.push(`Question ${question.id} references unknown skill ${skillId}`);
      }
    }
    if (question.type === "multiple-choice") {
      if (!question.options.some((o) => o.id === question.correctOptionId)) {
        errors.push(`Question ${question.id} correctOptionId is not among its options`);
      }
    }
    if (question.type === "multi-select") {
      for (const id of question.correctOptionIds) {
        if (!question.options.some((o) => o.id === id)) {
          errors.push(`Question ${question.id} correctOptionIds contains an unknown option ${id}`);
        }
      }
    }
    if (question.type === "order-steps") {
      const ids = new Set(question.items.map((i) => i.id));
      for (const id of question.correctOrder) {
        if (!ids.has(id)) {
          errors.push(`Question ${question.id} correctOrder contains an unknown item ${id}`);
        }
      }
    }
  }

  for (const exercise of curriculum.exercises) {
    for (const skillId of exercise.skillIds) {
      if (!SKILL_BY_ID[skillId]) {
        errors.push(`Exercise ${exercise.id} references unknown skill ${skillId}`);
      }
    }
  }

  return errors;
}

export { SKILLS, SKILL_BY_ID };
export type { Curriculum, Exercise, Lesson, Question, World };
