import { describe, expect, it } from "vitest";
import {
  CURRICULUM,
  EXERCISE_BY_ID,
  LESSONS,
  WORLDS,
  getLessonQuestions,
  validateCurriculum,
} from "./index";
import { isValidAddress } from "@/lib/formula";
import { SKILL_BY_ID } from "./skills";

describe("curriculum integrity", () => {
  it("exposes exactly ten worlds in order", () => {
    expect(WORLDS).toHaveLength(10);
    expect(WORLDS.map((w) => w.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    WORLDS.forEach((w, i) => expect(w.orderIndex).toBe(i));
  });

  it("has no broken cross-references", () => {
    expect(validateCurriculum(CURRICULUM)).toEqual([]);
  });

  it("gives every lesson a measurable objective and a summary step", () => {
    for (const lesson of LESSONS) {
      expect(lesson.objectives.length, `${lesson.id} objectives`).toBeGreaterThan(0);
      expect(
        lesson.steps.some((s) => s.type === "summary"),
        `${lesson.id} summary`,
      ).toBe(true);
    }
  });

  it("references only known skills", () => {
    for (const lesson of LESSONS) {
      for (const skillId of lesson.skillIds) {
        expect(SKILL_BY_ID[skillId], `${lesson.id} -> ${skillId}`).toBeTruthy();
      }
    }
  });

  it("uses only addressable cell targets in exercise checks", () => {
    for (const exercise of CURRICULUM.exercises) {
      for (const check of exercise.checks) {
        expect(isValidAddress(check.target), `${exercise.id}/${check.id} -> ${check.target}`).toBe(true);
      }
    }
  });

  it("resolves every quiz reference to a question", () => {
    for (const lesson of LESSONS) {
      const questions = getLessonQuestions(lesson);
      const quizSteps = lesson.steps.filter((s) => s.type === "quiz").length;
      expect(questions).toHaveLength(quizSteps);
    }
  });

  it("has at least one practical exercise in the first six worlds", () => {
    for (const world of WORLDS.slice(0, 6)) {
      const hasExercise = world.lessons.some((l) =>
        l.steps.some((s) => s.type === "spreadsheet"),
      );
      expect(hasExercise, `${world.id} should include practical practice`).toBe(true);
    }
  });

  it("records an exercise for every spreadsheet step", () => {
    for (const lesson of LESSONS) {
      for (const step of lesson.steps) {
        if (step.type === "spreadsheet") {
          expect(EXERCISE_BY_ID[step.exerciseId], `${lesson.id} -> ${step.exerciseId}`).toBeTruthy();
        }
      }
    }
  });
});
