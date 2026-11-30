/**
 * Achievements.
 *
 * Achievements are a light motivational layer kept separate from mastery
 * (systemdesign.md §9). Each has a deterministic predicate over `AppState`;
 * `evaluateAchievements` returns the full set the learner has earned so the
 * caller can diff against what is already stored.
 */
import { WORLDS } from "@/lib/content";
import { overallMasterySummary } from "./mastery";
import type { AppState } from "./types";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  /** lucide-react icon name key resolved in the UI. */
  icon: "sparkles" | "flame" | "trophy" | "target" | "book" | "repeat";
  earned: (state: AppState) => boolean;
}

function lessonsCompleted(state: AppState): number {
  return Object.values(state.lessons).filter((l) => l.status === "completed").length;
}

function worldCompleted(state: AppState, worldId: string): boolean {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return false;
  return world.lessons.every((l) => state.lessons[l.id]?.status === "completed");
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-steps",
    name: "First steps",
    description: "Complete your first lesson.",
    icon: "sparkles",
    earned: (s) => lessonsCompleted(s) >= 1,
  },
  {
    id: "five-lessons",
    name: "Momentum",
    description: "Complete five lessons.",
    icon: "book",
    earned: (s) => lessonsCompleted(s) >= 5,
  },
  {
    id: "streak-3",
    name: "On a roll",
    description: "Practise three days in a row.",
    icon: "flame",
    earned: (s) => s.streak.longest >= 3,
  },
  {
    id: "streak-7",
    name: "Consistent",
    description: "Practise seven days in a row.",
    icon: "flame",
    earned: (s) => s.streak.longest >= 7,
  },
  {
    id: "xp-100",
    name: "Getting started",
    description: "Earn 100 XP.",
    icon: "target",
    earned: (s) => s.xp.total >= 100,
  },
  {
    id: "xp-500",
    name: "Committed",
    description: "Earn 500 XP.",
    icon: "trophy",
    earned: (s) => s.xp.total >= 500,
  },
  {
    id: "world-1",
    name: "Spreadsheet explorer",
    description: "Complete every lesson in Foundations.",
    icon: "trophy",
    earned: (s) => worldCompleted(s, "world-1"),
  },
  {
    id: "reviewer",
    name: "Sharp memory",
    description: "Complete a review session.",
    icon: "repeat",
    earned: (s) => s.reviews.some((r) => r.reviewCount > 1),
  },
  {
    id: "proficient",
    name: "Skilled",
    description: "Reach proficient in any skill.",
    icon: "sparkles",
    earned: (s) => overallMasterySummary(s).proficient >= 1,
  },
];

export const ACHIEVEMENT_BY_ID: Record<string, Achievement> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

/** All achievement ids currently earned by the learner. */
export function earnedAchievementIds(state: AppState): string[] {
  return ACHIEVEMENTS.filter((a) => a.earned(state)).map((a) => a.id);
}

/** Return the newly earned ids (not yet stored on state). */
export function newlyEarnedAchievements(state: AppState): string[] {
  const stored = new Set(state.achievements);
  return earnedAchievementIds(state).filter((id) => !stored.has(id));
}

/** Persist any newly earned achievements onto the state. */
export function applyAchievements(state: AppState): { state: AppState; earned: string[] } {
  const earned = newlyEarnedAchievements(state);
  if (earned.length === 0) return { state, earned };
  return { state: { ...state, achievements: [...state.achievements, ...earned] }, earned };
}
