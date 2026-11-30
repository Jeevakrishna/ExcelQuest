"use client";
import { useMemo } from "react";
import type { Exercise } from "@/lib/content/schema";
import { createExerciseEngine, type UserCells } from "@/lib/domain/exercise";
import { isFormulaError, parseAddress, columnIndexToLetters } from "@/lib/formula";

export interface SpreadsheetModel {
  sheet: string;
  /** Column labels shown, e.g. ["A","B",…]. */
  columns: string[];
  /** Row numbers shown, e.g. [1,2,…]. */
  rows: number[];
  /** Rendered value for a cell (formula results included). */
  display: (address: string) => string;
  /** Raw entry for a cell: the formula text, or the typed value, or "". */
  raw: (address: string) => string;
  /** True when the cell currently resolves to a formula error. */
  hasError: (address: string) => boolean;
  /** True when the cell holds a formula. */
  isFormula: (address: string) => boolean;
}

const MAX_COLUMNS = 18;
const MAX_ROWS = 40;
const MIN_COLUMNS = 6;
const MIN_ROWS = 8;

/**
 * Build a read-only view over an exercise workbook updated with the learner's
 * edits. Everything is evaluated through the restricted formula engine — the
 * grid never computes results itself.
 */
export function useSpreadsheetModel(exercise: Exercise, userCells: UserCells): SpreadsheetModel {
  return useMemo(() => {
    const engine = createExerciseEngine(exercise, userCells);
    const sheet = exercise.workbook.sheets[0].name;
    const dims = engine.getSheetDimensions(sheet);

    // Size the visible grid to the used range plus a small margin.
    let maxCol = 0;
    let maxRow = 0;
    const consider = (address: string) => {
      const parsed = parseAddress(address);
      if (!parsed) return;
      maxCol = Math.max(maxCol, parsed.col);
      maxRow = Math.max(maxRow, parsed.row);
    };
    for (const address of Object.keys(exercise.workbook.sheets[0].cells ?? {})) consider(address);
    for (const address of Object.keys(userCells)) consider(address);

    const columnCount = Math.min(Math.max(maxCol + 3, MIN_COLUMNS), Math.min(dims.columns, MAX_COLUMNS));
    const rowCount = Math.min(Math.max(maxRow + 3, MIN_ROWS), Math.min(dims.rows, MAX_ROWS));

    const columns = Array.from({ length: columnCount }, (_, i) => columnIndexToLetters(i));
    const rows = Array.from({ length: rowCount }, (_, i) => i + 1);

    const display = (address: string): string => {
      const value = engine.getCellValue(sheet, address);
      if (isFormulaError(value)) return value.code;
      if (value === null) return "";
      if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
      return String(value);
    };

    const raw = (address: string): string => {
      const entry = engine.getRawEntry(sheet, address);
      if (!entry) return "";
      return entry.kind === "formula" ? entry.formula : String(entry.value ?? "");
    };

    const hasError = (address: string): boolean => isFormulaError(engine.getCellValue(sheet, address));
    const isFormula = (address: string): boolean => engine.getRawEntry(sheet, address)?.kind === "formula";

    return { sheet, columns, rows, display, raw, hasError, isFormula };
  }, [exercise, userCells]);
}
