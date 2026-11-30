/**
 * Deterministic, restricted formula engine.
 *
 * Security posture (Rules.md §6, systemdesign.md §8.2):
 * - No `eval`, `Function`, `import()`, network, filesystem or storage access.
 * - Only allowlisted functions may run.
 * - Guarded against oversized ranges, deep recursion and circular references.
 */
import { getFunction } from "./functions";
import { parseFormula, ParseError, type Node } from "./parser";
import { isValidAddress, parseAddress, makeAddress } from "./reference";
import {
  FormulaError,
  isFormulaError,
  type CellValue,
  type EvalValue,
  type FormulaEngineContract,
  type WorkbookFixture,
} from "./types";

const MAX_FORMULA_LENGTH = 1000;
const MAX_RANGE_CELLS = 50_000;
const MAX_DEPTH = 128;

/** Functions that exist in Excel but are intentionally not simulated. */
const KNOWN_UNSUPPORTED = new Set([
  "FILTER", "XMATCH", "LET", "LAMBDA", "GETPIVOTDATA", "PMT", "NPV", "IRR",
  "DATEDIF", "EOMONTH", "WORKDAY", "NETWORKDAYS", "SUBSTITUTE", "FIND", "SEARCH",
  "REPLACE", "TEXTBEFORE", "TEXTAFTER", "TEXTSPLIT", "RANK", "PERCENTILE",
  "STDEV", "VAR", "AVERAGEIF", "AVERAGEIFS", "SUMPRODUCT", "DSUM", "SEQUENCE",
  "RAND", "RANDBETWEEN", "INDIRECT", "OFFSET", "HYPERLINK", "RTD",
]);

type Entry = { kind: "value"; value: CellValue } | { kind: "formula"; formula: string };

interface SheetState {
  name: string;
  columns: number;
  rows: number;
  cells: Map<string, Entry>;
}

export interface EngineOptions {
  now?: Date;
}

export class FormulaEngine implements FormulaEngineContract {
  private sheets = new Map<string, SheetState>();
  private activeSheet = "Sheet1";
  private evalStack: string[] = [];
  private options: EngineOptions;

  constructor(options: EngineOptions = {}) {
    this.options = options;
  }

  loadWorkbook(workbook: WorkbookFixture): void {
    this.reset();
    for (const sheet of workbook.sheets) {
      const state: SheetState = {
        name: sheet.name,
        columns: sheet.columns ?? 26,
        rows: sheet.rows ?? 200,
        cells: new Map(),
      };
      if (sheet.cells) {
        for (const [address, value] of Object.entries(sheet.cells)) {
          state.cells.set(address.toUpperCase(), { kind: "value", value });
        }
      }
      this.sheets.set(sheet.name, state);
    }
    this.activeSheet = workbook.sheets[0]?.name ?? "Sheet1";
  }

  reset(): void {
    this.sheets.clear();
    this.evalStack = [];
  }

  setActiveSheet(sheet: string): void {
    if (this.sheets.has(sheet)) this.activeSheet = sheet;
  }

  getSheetNames(): string[] {
    return [...this.sheets.keys()];
  }

  hasSheet(sheet: string): boolean {
    return this.sheets.has(sheet);
  }

  getSheetDimensions(sheet: string): { columns: number; rows: number } {
    const s = this.sheets.get(sheet);
    return s ? { columns: s.columns, rows: s.rows } : { columns: 26, rows: 200 };
  }

  setCellValue(sheet: string, address: string, value: CellValue): void {
    const state = this.sheets.get(sheet) ?? this.createSheet(sheet);
    const key = address.toUpperCase();
    state.cells.set(key, { kind: "value", value });
  }

  /** Store a formula (with or without a leading "=") in a cell. */
  setCellFormula(sheet: string, address: string, formula: string): void {
    const state = this.sheets.get(sheet) ?? this.createSheet(sheet);
    const key = address.toUpperCase();
    const normalised = formula.trim().startsWith("=") ? formula.trim() : `=${formula.trim()}`;
    state.cells.set(key, { kind: "formula", formula: normalised });
  }

  clearCell(sheet: string, address: string): void {
    this.sheets.get(sheet)?.cells.delete(address.toUpperCase());
  }

  getRawEntry(sheet: string, address: string): Entry | undefined {
    return this.sheets.get(sheet)?.cells.get(address.toUpperCase());
  }

  getCellValue(sheet: string, address: string): CellValue | FormulaError {
    const entry = this.getRawEntry(sheet, address);
    if (!entry) return null;
    if (entry.kind === "value") return entry.value;
    const result = this.evaluateEntry(sheet, address.toUpperCase(), entry);
    return Array.isArray(result) ? (result[0] as CellValue) ?? null : result;
  }

  evaluateFormula(sheet: string, _address: string, formula: string): CellValue | FormulaError {
    if (formula.length > MAX_FORMULA_LENGTH) return new FormulaError("#VALUE!");
    let node: Node;
    try {
      node = parseFormula(formula);
    } catch (err) {
      if (err instanceof ParseError) return new FormulaError("#ERROR!");
      return new FormulaError("#ERROR!");
    }
    const result = this.evaluateNode(node, sheet, 0);
    return Array.isArray(result) ? (result[0] as CellValue) ?? null : result;
  }

  /** Evaluate and keep array results (used by dynamic-array aware callers). */
  evaluateFormulaArray(sheet: string, formula: string): EvalValue {
    if (formula.length > MAX_FORMULA_LENGTH) return new FormulaError("#VALUE!");
    let node: Node;
    try {
      node = parseFormula(formula);
    } catch {
      return new FormulaError("#ERROR!");
    }
    return this.evaluateNode(node, sheet, 0);
  }

  private createSheet(name: string): SheetState {
    const state: SheetState = { name, columns: 26, rows: 200, cells: new Map() };
    this.sheets.set(name, state);
    return state;
  }

  private evaluateEntry(sheet: string, address: string, entry: Entry): EvalValue {
    if (entry.kind === "value") return entry.value;
    const stackKey = `${sheet}!${address}`;
    if (this.evalStack.includes(stackKey)) {
      return new FormulaError("#REF!"); // circular reference
    }
    this.evalStack.push(stackKey);
    try {
      let node: Node;
      try {
        node = parseFormula(entry.formula);
      } catch {
        return new FormulaError("#ERROR!");
      }
      return this.evaluateNode(node, sheet, 0);
    } finally {
      this.evalStack.pop();
    }
  }

  private resolveRef(sheetName: string | undefined, address: string): EvalValue {
    const sheet = sheetName ?? this.activeSheet;
    if (!this.sheets.has(sheet)) return new FormulaError("#REF!");
    return this.getCellValue(sheet, address);
  }

  private resolveRange(node: { sheet?: string; start: string; end: string }): EvalValue {
    const sheet = node.sheet ?? this.activeSheet;
    if (!this.sheets.has(sheet)) return new FormulaError("#REF!");
    const start = parseAddress(node.start);
    const end = parseAddress(node.end);
    if (!start || !end) return new FormulaError("#REF!");
    const c1 = Math.min(start.col, end.col);
    const c2 = Math.max(start.col, end.col);
    const r1 = Math.min(start.row, end.row);
    const r2 = Math.max(start.row, end.row);
    const cellCount = (c2 - c1 + 1) * (r2 - r1 + 1);
    if (cellCount > MAX_RANGE_CELLS) return new FormulaError("#NUM!");

    const matrix: EvalValue[] = [];
    for (let r = r1; r <= r2; r += 1) {
      const row: EvalValue[] = [];
      for (let c = c1; c <= c2; c += 1) {
        row.push(this.getCellValue(sheet, makeAddress(c, r)));
      }
      matrix.push(row as unknown as EvalValue);
    }
    return matrix;
  }

  private evaluateNode(node: Node, sheet: string, depth: number): EvalValue {
    if (depth > MAX_DEPTH) return new FormulaError("#REF!");

    switch (node.type) {
      case "num":
      case "str":
      case "bool":
        return node.value;
      case "err":
        return new FormulaError(node.value);
      case "ref":
        return this.resolveRef(node.sheet, node.address);
      case "range":
        return this.resolveRange(node);
      case "percent": {
        const v = this.evaluateNode(node.operand, sheet, depth + 1);
        const n = asNumberForArithmetic(v);
        return isFormulaError(n) ? n : n / 100;
      }
      case "unary": {
        const v = this.evaluateNode(node.operand, sheet, depth + 1);
        const n = asNumberForArithmetic(v);
        if (isFormulaError(n)) return n;
        return node.op === "-" ? -n : n;
      }
      case "binary":
        return this.evaluateBinary(node, sheet, depth);
      case "call":
        return this.evaluateCall(node, sheet, depth);
      default:
        return new FormulaError("#ERROR!");
    }
  }

  private evaluateBinary(
    node: { op: string; left: Node; right: Node },
    sheet: string,
    depth: number,
  ): EvalValue {
    const left = this.evaluateNode(node.left, sheet, depth + 1);
    const right = this.evaluateNode(node.right, sheet, depth + 1);

    const leftScalar = firstScalar(left);
    const rightScalar = firstScalar(right);
    if (isFormulaError(leftScalar)) return leftScalar;
    if (isFormulaError(rightScalar)) return rightScalar;

    switch (node.op) {
      case "&": {
        return `${coerceToText(leftScalar)}${coerceToText(rightScalar)}`;
      }
      case "=":
      case "<>":
      case "<":
      case ">":
      case "<=":
      case ">=": {
        const cmp = compareScalars(leftScalar, rightScalar);
        switch (node.op) {
          case "=": return cmp === 0;
          case "<>": return cmp !== 0;
          case "<": return cmp < 0;
          case ">": return cmp > 0;
          case "<=": return cmp <= 0;
          case ">=": return cmp >= 0;
        }
        return new FormulaError("#ERROR!");
      }
      default: {
        const a = asNumberForArithmetic(leftScalar);
        const b = asNumberForArithmetic(rightScalar);
        if (isFormulaError(a)) return a;
        if (isFormulaError(b)) return b;
        switch (node.op) {
          case "+": return a + b;
          case "-": return a - b;
          case "*": return a * b;
          case "/": return b === 0 ? new FormulaError("#DIV/0!") : a / b;
          case "^": {
            const r = a ** b;
            return Number.isFinite(r) ? r : new FormulaError("#NUM!");
          }
          default: return new FormulaError("#ERROR!");
        }
      }
    }
  }

  private evaluateCall(
    node: { name: string; args: Node[] },
    sheet: string,
    depth: number,
  ): EvalValue {
    const fn = getFunction(node.name);
    if (!fn) {
      if (KNOWN_UNSUPPORTED.has(node.name)) return new FormulaError("#NOTSUPPORTED!");
      return new FormulaError("#NAME?");
    }
    if (node.args.length < fn.minArgs || node.args.length > fn.maxArgs) {
      return new FormulaError("#VALUE!");
    }
    const ctx = {
      evaluate: (child: Node) => this.evaluateNode(child, sheet, depth + 1),
      now: this.options.now,
    };
    return fn.fn(node.args, ctx);
  }
}

/* -------------------------------- Utilities -------------------------------- */

function firstScalar(value: EvalValue): number | string | boolean | null | FormulaError {
  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    return firstScalar(value[0]);
  }
  return value;
}

function asNumberForArithmetic(value: EvalValue): number | FormulaError {
  const scalar = firstScalar(value);
  if (isFormulaError(scalar)) return scalar;
  if (scalar === null) return 0;
  if (typeof scalar === "number") return scalar;
  if (typeof scalar === "boolean") return scalar ? 1 : 0;
  const trimmed = scalar.trim();
  if (trimmed === "") return 0;
  const n = Number(trimmed);
  return Number.isNaN(n) ? new FormulaError("#VALUE!") : n;
}

function coerceToText(value: EvalValue): string {
  const scalar = firstScalar(value);
  if (isFormulaError(scalar)) return scalar.code;
  if (scalar === null) return "";
  if (typeof scalar === "boolean") return scalar ? "TRUE" : "FALSE";
  return String(scalar);
}

function compareScalars(
  a: number | string | boolean | null,
  b: number | string | boolean | null,
): number {
  if (typeof a === "number" && typeof b === "number") {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  const na = a === null ? "" : String(a).toUpperCase();
  const nb = b === null ? "" : String(b).toUpperCase();
  return na < nb ? -1 : na > nb ? 1 : 0;
}

export { isValidAddress };
