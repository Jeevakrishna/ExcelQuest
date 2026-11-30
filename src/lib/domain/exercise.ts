/**
 * Spreadsheet exercise service.
 *
 * The grid UI never decides correctness itself (ARCHITECTURE.md §8). It sends a
 * constrained map of cell edits; this service rebuilds the isolated workbook,
 * evaluates it through the restricted formula engine and applies the exercise
 * checks.
 */
import type { CellValue, Exercise, ExerciseCheck } from "@/lib/content/schema";
import { FormulaEngine, FormulaError, isFormulaError } from "@/lib/formula";

export type UserCells = Record<string, string | number | boolean | null>;

export interface CheckResult {
  checkId: string;
  label: string;
  passed: boolean;
  message: string;
  actual: string;
}

export interface ExerciseResult {
  passed: boolean;
  checks: CheckResult[];
}

/** Coerce a raw text entry into a typed cell value. */
export function coerceCellInput(input: string | number | boolean | null): CellValue {
  if (input === null) return null;
  if (typeof input === "number" || typeof input === "boolean") return input;
  const text = input.trim();
  if (text === "") return null;
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(text)) return Number(text);
  if (/^true$/i.test(text)) return true;
  if (/^false$/i.test(text)) return false;
  return input;
}

export function createExerciseEngine(exercise: Exercise, userCells: UserCells): FormulaEngine {
  const engine = new FormulaEngine();
  engine.loadWorkbook(exercise.workbook);
  const sheet = exercise.workbook.sheets[0].name;

  for (const [address, raw] of Object.entries(userCells)) {
    if (typeof raw === "string" && raw.trim().startsWith("=")) {
      engine.setCellFormula(sheet, address, raw.trim());
    } else {
      const value = coerceCellInput(raw);
      if (value === null) engine.clearCell(sheet, address);
      else engine.setCellValue(sheet, address, value);
    }
  }
  return engine;
}

function displayValue(value: CellValue | FormulaError): string {
  if (isFormulaError(value)) return value.code;
  if (value === null) return "(empty)";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return String(value);
}

function valuesMatch(
  actual: CellValue | FormulaError,
  expected: CellValue,
  tolerance: number,
): boolean {
  if (isFormulaError(actual)) return false;
  if (expected === null) return actual === null || actual === "";
  if (typeof expected === "number") {
    const n = typeof actual === "number" ? actual : Number(actual);
    if (Number.isNaN(n)) return false;
    return Math.abs(n - expected) <= tolerance;
  }
  if (typeof expected === "boolean") {
    if (typeof actual === "boolean") return actual === expected;
    return String(actual).toUpperCase() === String(expected).toUpperCase();
  }
  if (actual === null) return false;
  return String(actual).trim().toLowerCase() === String(expected).trim().toLowerCase();
}

function checkFormula(check: ExerciseCheck, formula: string | null): { ok: boolean; reason?: string } {
  if (!check.requireFormula && !check.formulaIncludes?.length && !check.formulaExcludes?.length) {
    return { ok: true };
  }
  if (!formula) {
    return { ok: false, reason: "That cell should contain a formula, not a typed value." };
  }
  const normalised = formula.replace(/^=/, "").replace(/\s+/g, "").toUpperCase();
  if (check.requireFormula && normalised.length === 0) {
    return { ok: false, reason: "That cell should contain a formula." };
  }
  for (const fragment of check.formulaIncludes ?? []) {
    if (!normalised.includes(fragment.replace(/\s+/g, "").toUpperCase())) {
      return { ok: false, reason: `The formula should include ${fragment}.` };
    }
  }
  for (const fragment of check.formulaExcludes ?? []) {
    if (normalised.includes(fragment.replace(/\s+/g, "").toUpperCase())) {
      return { ok: false, reason: `The formula should not use ${fragment}.` };
    }
  }
  return { ok: true };
}

export function evaluateExercise(exercise: Exercise, userCells: UserCells): ExerciseResult {
  const engine = createExerciseEngine(exercise, userCells);
  const sheet = exercise.workbook.sheets[0].name;

  const checks: CheckResult[] = exercise.checks.map((check) => {
    const entry = engine.getRawEntry(sheet, check.target);
    const formula = entry?.kind === "formula" ? entry.formula : null;
    const actual = engine.getCellValue(sheet, check.target);

    const formulaCheck = checkFormula(check, formula);
    if (!formulaCheck.ok) {
      return {
        checkId: check.id,
        label: check.label,
        passed: false,
        message: `${check.failureHint} ${formulaCheck.reason ?? ""}`.trim(),
        actual: displayValue(actual),
      };
    }

    if (check.expectedValue !== undefined) {
      const matches = valuesMatch(actual, check.expectedValue, check.tolerance);
      if (!matches) {
        return {
          checkId: check.id,
          label: check.label,
          passed: false,
          message: check.failureHint,
          actual: displayValue(actual),
        };
      }
    }

    return {
      checkId: check.id,
      label: check.label,
      passed: true,
      message: "Passed",
      actual: displayValue(actual),
    };
  });

  return { passed: checks.every((c) => c.passed), checks };
}

export { isFormulaError };
