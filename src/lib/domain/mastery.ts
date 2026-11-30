/**
 * Mastery service.
 *
 * Mastery combines recall, practical application and delayed review evidence
 * (systemdesign.md §9). The confidence calculation is versioned so historic
 * attempts stay interpretable.
 */
import { cloneState, isoNow } from "./progression";
import type { AppState, MasteryState, SkillMastery } from "./types";

export const MASTERY_ALGORITHM_VERSION = 1;

export type EvidenceKind = "recall" | "application" | "review";

const WEIGHTS: Record<EvidenceKind, number> = {
  recall: 1,
  application: 1.5,
  review: 1.25,
};

const PROFICIENT_CONFIDENCE = 0.75;
const DEVELOPING_CONFIDENCE = 0.55;

function emptyMastery(skillId: string, now: Date): SkillMastery {
  return {
    skillId,
    state: "not_started",
    confidence: 0,
    correct: 0,
    incorrect: 0,
    applicationCorrect: 0,
    reviewCorrect: 0,
    reviewIncorrect: 0,
    updatedAt: isoNow(now),
  };
}

export function computeConfidence(m: SkillMastery): number {
  const weightedCorrect =
    m.correct * WEIGHTS.recall + m.applicationCorrect * WEIGHTS.application + m.reviewCorrect * WEIGHTS.review;
  const weightedIncorrect =
    m.incorrect * WEIGHTS.recall + m.reviewIncorrect * WEIGHTS.review;
  // Laplace smoothing keeps small samples from looking certain.
  return (weightedCorrect + 1) / (weightedCorrect + weightedIncorrect + 2);
}

export function computeMasteryState(m: SkillMastery, hasDueReview: boolean): MasteryState {
  const evidenceCount =
    m.correct + m.incorrect + m.applicationCorrect + m.reviewCorrect + m.reviewIncorrect;
  if (evidenceCount === 0) return "not_started";
  if (hasDueReview && m.confidence >= DEVELOPING_CONFIDENCE) return "review_due";
  if (m.confidence >= PROFICIENT_CONFIDENCE && m.applicationCorrect >= 1) return "proficient";
  if (evidenceCount >= 2 && m.confidence >= DEVELOPING_CONFIDENCE) return "developing";
  return "learning";
}

export function getMastery(state: AppState, skillId: string): SkillMastery {
  return state.skills[skillId] ?? {
    skillId,
    state: "not_started",
    confidence: 0,
    correct: 0,
    incorrect: 0,
    applicationCorrect: 0,
    reviewCorrect: 0,
    reviewIncorrect: 0,
    updatedAt: "",
  };
}

export interface EvidenceInput {
  skillId: string;
  kind: EvidenceKind;
  correct: boolean;
  hasDueReview?: boolean;
  now?: Date;
}

export function recordEvidence(state: AppState, input: EvidenceInput): AppState {
  const now = input.now ?? new Date();
  const next = cloneState(state);
  const mastery = next.skills[input.skillId] ?? emptyMastery(input.skillId, now);

  if (input.kind === "application") {
    if (input.correct) {
      mastery.applicationCorrect += 1;
      mastery.correct += 1;
    } else {
      mastery.incorrect += 1;
    }
  } else if (input.kind === "review") {
    if (input.correct) {
      mastery.reviewCorrect += 1;
      mastery.correct += 1;
    } else {
      mastery.reviewIncorrect += 1;
      mastery.incorrect += 1;
    }
  } else {
    if (input.correct) mastery.correct += 1;
    else mastery.incorrect += 1;
  }

  mastery.confidence = computeConfidence(mastery);
  mastery.state = computeMasteryState(mastery, input.hasDueReview ?? false);
  mastery.updatedAt = isoNow(now);
  next.skills[input.skillId] = mastery;
  return next;
}

/** Recompute states after review items change (keeps state consistent). */
export function refreshMasteryStates(state: AppState, dueSkillIds: Set<string>, now = new Date()): AppState {
  const next = cloneState(state);
  for (const mastery of Object.values(next.skills)) {
    mastery.state = computeMasteryState(mastery, dueSkillIds.has(mastery.skillId));
    mastery.updatedAt = mastery.updatedAt || isoNow(now);
  }
  return next;
}

export function overallMasterySummary(state: AppState): Record<MasteryState, number> {
  const summary: Record<MasteryState, number> = {
    not_started: 0,
    learning: 0,
    developing: 0,
    proficient: 0,
    review_due: 0,
  };
  for (const mastery of Object.values(state.skills)) {
    summary[mastery.state] += 1;
  }
  return summary;
}
