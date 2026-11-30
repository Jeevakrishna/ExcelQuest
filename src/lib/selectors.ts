/**
 * Small read-only selectors shared by the screens. These compose the domain
 * services for presentation and keep view code free of progression rules.
 */
import type { World } from "@/lib/content/schema";
import { currentStreak, isLessonUnlocked, localDateKey } from "@/lib/domain/progression";
import { dueReviewItems } from "@/lib/domain/review";
import type { AppState, LessonStatus } from "@/lib/domain/types";

export function todayKey(state: AppState, now: Date = new Date()): string {
  return localDateKey(now, state.profile.timezone);
}

export function todayXp(state: AppState, now: Date = new Date()): number {
  return state.activity[todayKey(state, now)]?.xp ?? 0;
}

export interface DayPoint {
  key: string;
  xp: number;
  lessonsCompleted: number;
}

/** The most recent `days` activity buckets, oldest first. */
export function recentActivity(state: AppState, days = 7, now: Date = new Date()): DayPoint[] {
  const points: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(now.getTime() - i * 86_400_000);
    const key = localDateKey(day, state.profile.timezone);
    const entry = state.activity[key];
    points.push({ key, xp: entry?.xp ?? 0, lessonsCompleted: entry?.lessonsCompleted ?? 0 });
  }
  return points;
}

export function streak(state: AppState, now: Date = new Date()): number {
  return currentStreak(state, now);
}

export function dueCount(state: AppState, now: Date = new Date()): number {
  return dueReviewItems(state, now).length;
}

/** Derived status for a whole world, used by the dashboard and learning path. */
export function worldStatus(state: AppState, world: World): LessonStatus {
  const total = world.lessons.length;
  const completed = world.lessons.filter((l) => state.lessons[l.id]?.status === "completed").length;
  if (total > 0 && completed === total) return "completed";
  if (completed > 0) return "in_progress";
  if (world.lessons.some((l) => state.lessons[l.id]?.status === "in_progress")) return "in_progress";
  const anyUnlocked = world.lessons.some((l) => isLessonUnlocked(state, l));
  return anyUnlocked ? "available" : "locked";
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
