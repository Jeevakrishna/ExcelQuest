import type { Exercise, Question, World } from "../schema";

/** A world module bundles a world with the questions and exercises it references. */
export interface WorldModule {
  world: World;
  questions: Question[];
  exercises: Exercise[];
}
