/**
 * Formula engine public types.
 *
 * The engine is a restricted, deterministic evaluator used by the learning
 * simulator. It never uses `eval`, `Function`, dynamic import, network or
 * filesystem access (see Rules.md §6 and systemdesign.md §8).
 */

export type CellValue = number | string | boolean | null;

export type FormulaErrorCode =
  | "#DIV/0!"
  | "#VALUE!"
  | "#NAME?"
  | "#REF!"
  | "#N/A"
  | "#NUM!"
  | "#NULL!"
  | "#ERROR!"
  | "#CALC!"
  | "#NOTSUPPORTED!";

export const ERROR_MESSAGES: Record<FormulaErrorCode, string> = {
  "#DIV/0!": "Division by zero.",
  "#VALUE!": "A value used has the wrong type.",
  "#NAME?": "The function or name is not recognised.",
  "#REF!": "A cell reference is not valid.",
  "#N/A": "A value is not available.",
  "#NUM!": "A number is not valid.",
  "#NULL!": "An intersection produced no values.",
  "#ERROR!": "An error occurred while evaluating the formula.",
  "#CALC!": "A calculation error occurred.",
  "#NOTSUPPORTED!": "This function is not supported in the ExcelQuest simulator.",
};

export class FormulaError {
  readonly code: FormulaErrorCode;

  constructor(code: FormulaErrorCode) {
    this.code = code;
  }

  toString(): string {
    return this.code;
  }

  get message(): string {
    return ERROR_MESSAGES[this.code] ?? ERROR_MESSAGES["#ERROR!"];
  }
}

export function isFormulaError(value: unknown): value is FormulaError {
  return value instanceof FormulaError;
}

export function isErrorCode(value: string): value is FormulaErrorCode {
  return value.startsWith("#") && value.endsWith("!") && value in ERROR_MESSAGES;
}

/** A scalar or an error. Arrays only appear inside the evaluator. */
export type ScalarValue = CellValue | FormulaError;

/** Anything the evaluator can produce. */
export type EvalValue = ScalarValue | EvalValue[];

/** A resolved cell reference. */
export interface CellRef {
  sheet?: string;
  col: number; // 0-based
  row: number; // 0-based
}

/** Adapter interface implemented by `FormulaEngine` (see systemdesign.md §8.1). */
export interface FormulaEngineContract {
  loadWorkbook(workbook: WorkbookFixture): void;
  setCellValue(sheet: string, address: string, value: CellValue): void;
  getCellValue(sheet: string, address: string): CellValue | FormulaError;
  evaluateFormula(
    sheet: string,
    address: string,
    formula: string,
  ): CellValue | FormulaError;
  reset(): void;
}

export interface WorkbookSheetFixture {
  name: string;
  columns?: number;
  rows?: number;
  /** Sparse map of "A1" -> value. */
  cells?: Record<string, CellValue>;
}

export interface WorkbookFixture {
  sheets: WorkbookSheetFixture[];
}

export interface FormulaResult {
  value: CellValue | FormulaError;
  /** Human-readable error text when applicable. */
  errorMessage?: string;
  /** True when the function name was not in the allowlist. */
  unsupported?: boolean;
}
