/**
 * Assessment service: validates question submissions and produces the
 * explanatory feedback required by Rules.md §4.
 */
import type { Question } from "@/lib/content/schema";

export interface AssessmentResult {
  isCorrect: boolean;
  /** Human-readable correct answer, safe to reveal after submission. */
  expected: string;
  /** Explanation of the correct reasoning. */
  explanation: string;
  /** Specific misconception text when a particular distractor was chosen. */
  misconception: string | null;
}

export function normaliseFormula(text: string): string {
  return text
    .trim()
    .replace(/^=/, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

function expectedText(question: Question): string {
  switch (question.type) {
    case "multiple-choice": {
      const option = question.options.find((o) => o.id === question.correctOptionId);
      return option?.text ?? "";
    }
    case "multi-select":
      return question.options
        .filter((o) => question.correctOptionIds.includes(o.id))
        .map((o) => o.text)
        .join(", ");
    case "order-steps":
      return question.correctOrder
        .map((id) => question.items.find((i) => i.id === id)?.text ?? id)
        .join(" → ");
    case "fill-formula":
      return question.accepted[0];
    default:
      return "";
  }
}

export function evaluateQuestion(question: Question, response: string[]): AssessmentResult {
  let isCorrect = false;
  let misconception: string | null = null;

  switch (question.type) {
    case "multiple-choice": {
      const answer = response[0] ?? "";
      isCorrect = answer === question.correctOptionId;
      if (!isCorrect) misconception = question.misconceptions?.[answer] ?? null;
      break;
    }
    case "multi-select": {
      const answer = new Set(response);
      const expected = new Set(question.correctOptionIds);
      isCorrect =
        answer.size === expected.size && [...expected].every((id) => answer.has(id));
      if (!isCorrect) {
        const wrongPick = response.find((id) => !expected.has(id));
        misconception = wrongPick ? question.misconceptions?.[wrongPick] ?? null : null;
      }
      break;
    }
    case "order-steps": {
      isCorrect =
        response.length === question.correctOrder.length &&
        response.every((id, index) => id === question.correctOrder[index]);
      break;
    }
    case "fill-formula": {
      const answer = normaliseFormula(response[0] ?? "");
      isCorrect = question.accepted.some((accepted) => normaliseFormula(accepted) === answer);
      break;
    }
  }

  return {
    isCorrect,
    expected: expectedText(question),
    explanation: question.explanation,
    misconception,
  };
}

/** Quiz accuracy for a set of results (used by the completion policy). */
export function accuracy(results: Array<{ isCorrect: boolean }>): number {
  if (results.length === 0) return 1;
  return results.filter((r) => r.isCorrect).length / results.length;
}
