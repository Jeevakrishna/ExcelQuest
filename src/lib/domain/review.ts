/**
 * Review scheduler.
 *
 * A simple outcome-based spaced-review policy (systemdesign.md §9). The chosen
 * interval and due date are stored so future algorithm changes do not rewrite
 * history.
 */
import { cloneState, isoNow, localDateKey } from "./progression";
import type { AppState, ReviewItem } from "./types";

const MIN_INTERVAL = 1;
const MAX_INTERVAL = 60;
const GROWTH_FACTOR = 2.2;
const LAPSE_INTERVAL = 1;
const RECOVERED_INTERVAL = 3;

export const REVIEW_ALGORITHM_VERSION = 1;

export function addDaysISO(now: Date, days: number): string {
  return new Date(now.getTime() + days * 86_400_000).toISOString();
}

export type ReviewOutcome = "correct" | "incorrect";

function nextInterval(existing: ReviewItem | undefined, outcome: ReviewOutcome): number {
  if (outcome === "incorrect") return LAPSE_INTERVAL;
  if (!existing) return MIN_INTERVAL;
  if (existing.lastOutcome === "incorrect") return RECOVERED_INTERVAL;
  return Math.min(Math.max(existing.intervalDays, MIN_INTERVAL) * GROWTH_FACTOR, MAX_INTERVAL);
}

/** Create or reschedule the review item for a skill. */
export function scheduleReview(
  state: AppState,
  opts: { skillId: string; outcome: ReviewOutcome; now?: Date },
): AppState {
  const now = opts.now ?? new Date();
  const next = cloneState(state);
  const existing = next.reviews.find((r) => r.skillId === opts.skillId);
  const intervalDays = nextInterval(existing, opts.outcome);

  if (existing) {
    existing.intervalDays = intervalDays;
    existing.dueAt = addDaysISO(now, intervalDays);
    existing.status = "scheduled";
    existing.lastOutcome = opts.outcome;
    existing.lastReviewedAt = isoNow(now);
    existing.reviewCount += 1;
  } else {
    next.reviews.push({
      id: `review:${opts.skillId}`,
      skillId: opts.skillId,
      dueAt: addDaysISO(now, intervalDays),
      intervalDays,
      status: "scheduled",
      lastOutcome: opts.outcome,
      lastReviewedAt: isoNow(now),
      reviewCount: 1,
    });
  }
  return next;
}

export function dueReviewItems(state: AppState, now: Date = new Date()): ReviewItem[] {
  return state.reviews
    .filter((r) => new Date(r.dueAt).getTime() <= now.getTime())
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
}

export function dueSkillIds(state: AppState, now: Date = new Date()): Set<string> {
  return new Set(dueReviewItems(state, now).map((r) => r.skillId));
}

export function isReviewDue(state: AppState, skillId: string, now: Date = new Date()): boolean {
  const item = state.reviews.find((r) => r.skillId === skillId);
  return Boolean(item && new Date(item.dueAt).getTime() <= now.getTime());
}

export function estimateReviewMinutes(items: ReviewItem[]): number {
  return Math.max(2, Math.round(items.length * 2));
}

export interface ReviewCompletionInput {
  skillId: string;
  correct: boolean;
  now?: Date;
}

/**
 * Complete a review: reschedule the item, award a small XP reward and mark the
 * item completed. XP is idempotent per (skill, local day).
 */
export function completeReview(
  state: AppState,
  input: ReviewCompletionInput,
): { state: AppState; xpAwarded: number } {
  const now = input.now ?? new Date();
  const dayKey = localDateKey(now, state.profile.timezone);
  const outcome: ReviewOutcome = input.correct ? "correct" : "incorrect";

  let next = cloneState(state);
  const item = next.reviews.find((r) => r.skillId === input.skillId);
  if (item) {
    item.status = "completed";
    item.lastReviewedAt = isoNow(now);
  }

  next = scheduleReview(next, { skillId: input.skillId, outcome, now });

  const beforeXp = next.xp.total;
  next = awardReviewXp(next, input.skillId, dayKey, now);
  const xpAwarded = next.xp.total - beforeXp;
  return { state: next, xpAwarded };
}

function awardReviewXp(state: AppState, skillId: string, dayKey: string, now: Date): AppState {
  const idempotencyKey = `review:${skillId}:${dayKey}`;
  if (state.xp.transactions.some((t) => t.idempotencyKey === idempotencyKey)) return state;
  const next = cloneState(state);
  next.xp.transactions.push({
    id: `${idempotencyKey}:${isoNow(now)}`,
    sourceType: "review",
    sourceId: skillId,
    amount: 5,
    idempotencyKey,
    createdAt: isoNow(now),
  });
  next.xp.total += 5;
  return next;
}
