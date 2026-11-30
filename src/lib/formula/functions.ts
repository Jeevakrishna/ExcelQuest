/**
 * Allowlisted spreadsheet functions for the ExcelQuest simulator.
 * Only functions in this registry can run. Anything else returns #NAME?.
 */
import type { Node } from "./parser";
import { FormulaError, isFormulaError, type EvalValue } from "./types";

export interface FnContext {
  evaluate: (node: Node) => EvalValue;
  now?: Date;
}

export interface FormulaFunction {
  name: string;
  minArgs: number;
  maxArgs: number; // Number.MAX_SAFE_INTEGER for unbounded
  fn: (args: Node[], ctx: FnContext) => EvalValue;
}

/* ------------------------------ Coercion utils ---------------------------- */

export function flatten(values: EvalValue[]): Array<number | string | boolean | null | FormulaError> {
  const out: Array<number | string | boolean | null | FormulaError> = [];
  const walk = (v: EvalValue) => {
    if (Array.isArray(v)) {
      v.forEach(walk);
    } else {
      out.push(v);
    }
  };
  values.forEach(walk);
  return out;
}

/** Coerce a scalar to a number, or return an error. */
export function toNumber(v: EvalValue): number | FormulaError {
  if (isFormulaError(v)) return v;
  if (Array.isArray(v)) {
    if (v.length === 0) return 0;
    return toNumber(v[0]);
  }
  if (v === null) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  const trimmed = String(v).trim();
  if (trimmed === "") return 0;
  const n = Number(trimmed);
  return Number.isNaN(n) ? new FormulaError("#VALUE!") : n;
}

export function toStringValue(v: EvalValue): string | FormulaError {
  if (isFormulaError(v)) return v;
  if (Array.isArray(v)) {
    if (v.length === 0) return "";
    return toStringValue(v[0]);
  }
  if (v === null) return "";
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return String(v);
}

export function toBoolean(v: EvalValue): boolean | FormulaError {
  if (isFormulaError(v)) return v;
  if (Array.isArray(v)) return toBoolean(v[0] ?? null);
  if (v === null) return false;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  const s = String(v).trim().toUpperCase();
  if (s === "TRUE") return true;
  if (s === "FALSE" || s === "") return false;
  return new FormulaError("#VALUE!");
}

/** Numbers from an aggregated range: text, booleans and blanks are ignored. */
function numbersIn(values: EvalValue[]): number[] | FormulaError {
  const flat = flatten(values);
  const nums: number[] = [];
  for (const v of flat) {
    if (isFormulaError(v)) return v;
    if (typeof v === "number") nums.push(v);
  }
  return nums;
}

/* ------------------------------- Aggregates ------------------------------- */

function registerAggregate(
  name: string,
  reduce: (nums: number[]) => EvalValue,
): FormulaFunction {
  return {
    name,
    minArgs: 1,
    maxArgs: Number.MAX_SAFE_INTEGER,
    fn: (args, ctx) => {
      const values = args.map(ctx.evaluate);
      const nums = numbersIn(values);
      if (isFormulaError(nums)) return nums;
      return reduce(nums);
    },
  };
}

/* ------------------------------- Criteria --------------------------------- */

type Criterion = { op: string; operand: number | string };

function parseCriterion(criteria: EvalValue): Criterion | FormulaError {
  let scalar: EvalValue = criteria;
  while (Array.isArray(scalar)) scalar = scalar[0] ?? null;
  if (isFormulaError(scalar)) return scalar;
  if (typeof scalar === "number") return { op: "=", operand: scalar };
  if (typeof scalar === "boolean") return { op: "=", operand: scalar ? "TRUE" : "FALSE" };
  const text = scalar === null ? "" : String(scalar);
  const m = /^(<=|>=|<>|=|<|>)?\s*(.*)$/.exec(text);
  const op = m?.[1] || "=";
  const rest = (m?.[2] ?? "").trim();
  const asNumber = Number(rest);
  const operand = rest !== "" && !Number.isNaN(asNumber) ? asNumber : rest;
  return { op, operand };
}

function matchCriterion(value: EvalValue, criterion: Criterion): boolean {
  let scalar: EvalValue = value;
  while (Array.isArray(scalar)) scalar = scalar[0] ?? null;
  if (isFormulaError(scalar)) return false;

  let left: number | string;
  if (scalar === null) left = "";
  else if (typeof scalar === "number") left = scalar;
  else if (typeof scalar === "boolean") left = scalar ? "TRUE" : "FALSE";
  else left = String(scalar);

  const { op, operand } = criterion;

  if (typeof operand === "number" && typeof left === "number") {
    switch (op) {
      case "=": return left === operand;
      case "<>": return left !== operand;
      case "<": return left < operand;
      case ">": return left > operand;
      case "<=": return left <= operand;
      case ">=": return left >= operand;
      default: return false;
    }
  }

  const l = String(left).toUpperCase();
  const r = String(operand).toUpperCase();
  switch (op) {
    case "=": return l === r;
    case "<>": return l !== r;
    case "<": return l < r;
    case ">": return l > r;
    case "<=": return l <= r;
    case ">=": return l >= r;
    default: return false;
  }
}

/* --------------------------------- Dates ---------------------------------- */

const MS_PER_DAY = 86_400_000;
const EXCEL_EPOCH = Date.UTC(1899, 11, 31);

export function dateToSerial(date: Date): number {
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - EXCEL_EPOCH) / MS_PER_DAY);
}

export function serialToDate(serial: number): Date {
  return new Date(EXCEL_EPOCH + Math.round(serial) * MS_PER_DAY);
}

/* --------------------------------- Registry -------------------------------- */

const { MAX_SAFE_INTEGER: UNBOUNDED } = Number;

function simple(name: string, minArgs: number, maxArgs: number, fn: FormulaFunction["fn"]): FormulaFunction {
  return { name, minArgs, maxArgs, fn };
}

const registryList: FormulaFunction[] = [
  /* -------- Math & statistics -------- */
  registerAggregate("SUM", (nums) => nums.reduce((a, b) => a + b, 0)),
  {
    name: "PRODUCT",
    minArgs: 1,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      const nums = numbersIn(args.map(ctx.evaluate));
      if (isFormulaError(nums)) return nums;
      return nums.length === 0 ? 0 : nums.reduce((a, b) => a * b, 1);
    },
  },
  registerAggregate("AVERAGE", (nums) =>
    nums.length === 0 ? new FormulaError("#DIV/0!") : nums.reduce((a, b) => a + b, 0) / nums.length,
  ),
  registerAggregate("MEDIAN", (nums) => {
    if (nums.length === 0) return new FormulaError("#NUM!");
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }),
  registerAggregate("MIN", (nums) => (nums.length === 0 ? 0 : Math.min(...nums))),
  registerAggregate("MAX", (nums) => (nums.length === 0 ? 0 : Math.max(...nums))),
  registerAggregate("COUNT", (nums) => nums.length),
  {
    name: "COUNTA",
    minArgs: 1,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) =>
      flatten(args.map(ctx.evaluate)).filter(
        (v) => !isFormulaError(v) && v !== null && v !== "",
      ).length,
  },
  {
    name: "COUNTBLANK",
    minArgs: 1,
    maxArgs: 1,
    fn: (args, ctx) => {
      const values = flatten([ctx.evaluate(args[0])]);
      return values.filter((v) => v === null || v === "").length;
    },
  },
  simple("ROUND", 2, 2, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    const d = toNumber(ctx.evaluate(a[1]));
    if (isFormulaError(n)) return n;
    if (isFormulaError(d)) return d;
    const factor = 10 ** d;
    return Math.round((n + Number.EPSILON) * factor) / factor;
  }),
  simple("ROUNDUP", 2, 2, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    const d = toNumber(ctx.evaluate(a[1]));
    if (isFormulaError(n)) return n;
    if (isFormulaError(d)) return d;
    const factor = 10 ** d;
    return Math.ceil(n * factor - Number.EPSILON) / factor;
  }),
  simple("ROUNDDOWN", 2, 2, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    const d = toNumber(ctx.evaluate(a[1]));
    if (isFormulaError(n)) return n;
    if (isFormulaError(d)) return d;
    const factor = 10 ** d;
    return Math.floor(n * factor + Number.EPSILON) / factor;
  }),
  simple("INT", 1, 1, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    return isFormulaError(n) ? n : Math.floor(n);
  }),
  simple("ABS", 1, 1, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    return isFormulaError(n) ? n : Math.abs(n);
  }),
  simple("MOD", 2, 2, (a, ctx) => {
    const x = toNumber(ctx.evaluate(a[0]));
    const y = toNumber(ctx.evaluate(a[1]));
    if (isFormulaError(x)) return x;
    if (isFormulaError(y)) return y;
    if (y === 0) return new FormulaError("#DIV/0!");
    return x - y * Math.floor(x / y);
  }),
  simple("POWER", 2, 2, (a, ctx) => {
    const x = toNumber(ctx.evaluate(a[0]));
    const y = toNumber(ctx.evaluate(a[1]));
    if (isFormulaError(x)) return x;
    if (isFormulaError(y)) return y;
    const r = x ** y;
    return Number.isFinite(r) ? r : new FormulaError("#NUM!");
  }),
  simple("SQRT", 1, 1, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    if (isFormulaError(n)) return n;
    return n < 0 ? new FormulaError("#NUM!") : Math.sqrt(n);
  }),
  {
    name: "LARGE",
    minArgs: 2,
    maxArgs: 2,
    fn: (args, ctx) => {
      const nums = numbersIn([ctx.evaluate(args[0])]);
      const k = toNumber(ctx.evaluate(args[1]));
      if (isFormulaError(nums)) return nums;
      if (isFormulaError(k)) return k;
      const sorted = [...nums].sort((a, b) => b - a);
      return k >= 1 && k <= sorted.length ? sorted[k - 1] : new FormulaError("#NUM!");
    },
  },
  {
    name: "SMALL",
    minArgs: 2,
    maxArgs: 2,
    fn: (args, ctx) => {
      const nums = numbersIn([ctx.evaluate(args[0])]);
      const k = toNumber(ctx.evaluate(args[1]));
      if (isFormulaError(nums)) return nums;
      if (isFormulaError(k)) return k;
      const sorted = [...nums].sort((a, b) => a - b);
      return k >= 1 && k <= sorted.length ? sorted[k - 1] : new FormulaError("#NUM!");
    },
  },

  /* -------- Criteria aggregates -------- */
  {
    name: "COUNTIF",
    minArgs: 2,
    maxArgs: 2,
    fn: (args, ctx) => {
      const range = flatten([ctx.evaluate(args[0])]);
      const criterion = parseCriterion(ctx.evaluate(args[1]));
      if (isFormulaError(criterion)) return criterion;
      return range.filter((v) => matchCriterion(v, criterion)).length;
    },
  },
  {
    name: "SUMIF",
    minArgs: 2,
    maxArgs: 3,
    fn: (args, ctx) => {
      const range = flatten([ctx.evaluate(args[0])]);
      const criterion = parseCriterion(ctx.evaluate(args[1]));
      if (isFormulaError(criterion)) return criterion;
      const sumRangeRaw = args[2] ? flatten([ctx.evaluate(args[2])]) : range;
      const sumRange = sumRangeRaw.length === range.length ? sumRangeRaw : range;
      let total = 0;
      for (let i = 0; i < range.length; i += 1) {
        if (matchCriterion(range[i], criterion)) {
          const n = toNumber(sumRange[i] ?? null);
          if (isFormulaError(n)) return n;
          total += n;
        }
      }
      return total;
    },
  },
  {
    name: "COUNTIFS",
    minArgs: 2,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      if (args.length % 2 !== 0) return new FormulaError("#VALUE!");
      const pairs: Array<{ range: ReturnType<typeof flatten>; criterion: Criterion }> = [];
      for (let i = 0; i < args.length; i += 2) {
        const range = flatten([ctx.evaluate(args[i])]);
        const criterion = parseCriterion(ctx.evaluate(args[i + 1]));
        if (isFormulaError(criterion)) return criterion;
        pairs.push({ range, criterion });
      }
      const length = Math.min(...pairs.map((p) => p.range.length));
      let count = 0;
      for (let i = 0; i < length; i += 1) {
        if (pairs.every((p) => matchCriterion(p.range[i], p.criterion))) count += 1;
      }
      return count;
    },
  },
  {
    name: "SUMIFS",
    minArgs: 3,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      const sumRange = flatten([ctx.evaluate(args[0])]);
      if ((args.length - 1) % 2 !== 0) return new FormulaError("#VALUE!");
      const pairs: Array<{ range: ReturnType<typeof flatten>; criterion: Criterion }> = [];
      for (let i = 1; i < args.length; i += 2) {
        const range = flatten([ctx.evaluate(args[i])]);
        const criterion = parseCriterion(ctx.evaluate(args[i + 1]));
        if (isFormulaError(criterion)) return criterion;
        pairs.push({ range, criterion });
      }
      const length = Math.min(sumRange.length, ...pairs.map((p) => p.range.length));
      let total = 0;
      for (let i = 0; i < length; i += 1) {
        if (pairs.every((p) => matchCriterion(p.range[i], p.criterion))) {
          const n = toNumber(sumRange[i]);
          if (isFormulaError(n)) return n;
          total += n;
        }
      }
      return total;
    },
  },

  /* -------- Logical (lazy) -------- */
  {
    name: "IF",
    minArgs: 2,
    maxArgs: 3,
    fn: (args, ctx) => {
      const cond = toBoolean(ctx.evaluate(args[0]));
      if (isFormulaError(cond)) return cond;
      if (cond) return ctx.evaluate(args[1]);
      return args[2] ? ctx.evaluate(args[2]) : false;
    },
  },
  {
    name: "IFS",
    minArgs: 2,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      for (let i = 0; i < args.length; i += 2) {
        if (i + 1 >= args.length) return new FormulaError("#N/A");
        const cond = toBoolean(ctx.evaluate(args[i]));
        if (isFormulaError(cond)) return cond;
        if (cond) return ctx.evaluate(args[i + 1]);
      }
      return new FormulaError("#N/A");
    },
  },
  {
    name: "IFERROR",
    minArgs: 2,
    maxArgs: 2,
    fn: (args, ctx) => {
      const value = ctx.evaluate(args[0]);
      if (isFormulaError(value)) return ctx.evaluate(args[1]);
      return value;
    },
  },
  {
    name: "IFNA",
    minArgs: 2,
    maxArgs: 2,
    fn: (args, ctx) => {
      const value = ctx.evaluate(args[0]);
      if (isFormulaError(value) && value.code === "#N/A") return ctx.evaluate(args[1]);
      return value;
    },
  },
  {
    name: "AND",
    minArgs: 1,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      let result = true;
      for (const arg of args) {
        for (const v of flatten([ctx.evaluate(arg)])) {
          if (isFormulaError(v)) return v;
          if (typeof v === "boolean" || typeof v === "number") {
            if (!(v === true || (typeof v === "number" && v !== 0))) result = false;
          } else if (typeof v === "string") {
            const b = toBoolean(v);
            if (isFormulaError(b)) return b;
            if (!b) result = false;
          }
        }
      }
      return result;
    },
  },
  {
    name: "OR",
    minArgs: 1,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      let result = false;
      for (const arg of args) {
        for (const v of flatten([ctx.evaluate(arg)])) {
          if (isFormulaError(v)) return v;
          if (typeof v === "boolean" || typeof v === "number") {
            if (v === true || (typeof v === "number" && v !== 0)) result = true;
          } else if (typeof v === "string") {
            const b = toBoolean(v);
            if (isFormulaError(b)) return b;
            if (b) result = true;
          }
        }
      }
      return result;
    },
  },
  simple("NOT", 1, 1, (a, ctx) => {
    const b = toBoolean(ctx.evaluate(a[0]));
    return isFormulaError(b) ? b : !b;
  }),

  /* -------- Text -------- */
  simple("LEFT", 1, 2, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    if (isFormulaError(s)) return s;
    const n = a[1] ? toNumber(ctx.evaluate(a[1])) : 1;
    if (isFormulaError(n)) return n;
    return s.slice(0, Math.max(0, n));
  }),
  simple("RIGHT", 1, 2, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    if (isFormulaError(s)) return s;
    const n = a[1] ? toNumber(ctx.evaluate(a[1])) : 1;
    if (isFormulaError(n)) return n;
    return n <= 0 ? "" : s.slice(-n);
  }),
  simple("MID", 3, 3, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    const start = toNumber(ctx.evaluate(a[1]));
    const len = toNumber(ctx.evaluate(a[2]));
    if (isFormulaError(s)) return s;
    if (isFormulaError(start)) return start;
    if (isFormulaError(len)) return len;
    if (start < 1 || len < 0) return new FormulaError("#VALUE!");
    return s.slice(start - 1, start - 1 + len);
  }),
  simple("LEN", 1, 1, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    return isFormulaError(s) ? s : s.length;
  }),
  simple("TRIM", 1, 1, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    return isFormulaError(s) ? s : s.trim().replace(/\s+/g, " ");
  }),
  simple("UPPER", 1, 1, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    return isFormulaError(s) ? s : s.toUpperCase();
  }),
  simple("LOWER", 1, 1, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    return isFormulaError(s) ? s : s.toLowerCase();
  }),
  simple("PROPER", 1, 1, (a, ctx) => {
    const s = toStringValue(ctx.evaluate(a[0]));
    if (isFormulaError(s)) return s;
    return s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  }),
  {
    name: "CONCAT",
    minArgs: 1,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      let out = "";
      for (const v of flatten(args.map(ctx.evaluate))) {
        if (isFormulaError(v)) return v;
        out += v === null ? "" : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : String(v);
      }
      return out;
    },
  },
  {
    name: "CONCATENATE",
    minArgs: 1,
    maxArgs: UNBOUNDED,
    fn: (args, ctx) => {
      let out = "";
      for (const arg of args) {
        const s = toStringValue(ctx.evaluate(arg));
        if (isFormulaError(s)) return s;
        out += s;
      }
      return out;
    },
  },
  simple("TEXTJOIN", 3, UNBOUNDED, (a, ctx) => {
    const delimiter = toStringValue(ctx.evaluate(a[0]));
    const ignoreEmpty = toBoolean(ctx.evaluate(a[1]));
    if (isFormulaError(delimiter)) return delimiter;
    if (isFormulaError(ignoreEmpty)) return ignoreEmpty;
    const parts: string[] = [];
    for (const v of flatten(a.slice(2).map(ctx.evaluate))) {
      if (isFormulaError(v)) return v;
      const s = v === null ? "" : String(v);
      if (ignoreEmpty && s === "") continue;
      parts.push(s);
    }
    return parts.join(delimiter);
  }),
  simple("VALUE", 1, 1, (a, ctx) => toNumber(ctx.evaluate(a[0]))),
  simple("TEXT", 2, 2, (a, ctx) => {
    const value = ctx.evaluate(a[0]);
    const format = toStringValue(ctx.evaluate(a[1]));
    if (isFormulaError(format)) return format;
    return formatText(value, format);
  }),

  /* -------- Dates -------- */
  simple("DATE", 3, 3, (a, ctx) => {
    const y = toNumber(ctx.evaluate(a[0]));
    const m = toNumber(ctx.evaluate(a[1]));
    const d = toNumber(ctx.evaluate(a[2]));
    if (isFormulaError(y)) return y;
    if (isFormulaError(m)) return m;
    if (isFormulaError(d)) return d;
    if (y < 0 || y > 9999) return new FormulaError("#NUM!");
    return dateToSerial(new Date(Date.UTC(y, m - 1, d)));
  }),
  simple("YEAR", 1, 1, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    return isFormulaError(n) ? n : serialToDate(n).getUTCFullYear();
  }),
  simple("MONTH", 1, 1, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    return isFormulaError(n) ? n : serialToDate(n).getUTCMonth() + 1;
  }),
  simple("DAY", 1, 1, (a, ctx) => {
    const n = toNumber(ctx.evaluate(a[0]));
    return isFormulaError(n) ? n : serialToDate(n).getUTCDate();
  }),
  simple("TODAY", 0, 0, (_a, ctx) => dateToSerial(ctx.now ?? new Date())),
  simple("NOW", 0, 0, (_a, ctx) => {
    const d = ctx.now ?? new Date();
    return dateToSerial(d) + (d.getUTCHours() * 3600 + d.getUTCMinutes() * 60) / 86400;
  }),

  /* -------- Lookup -------- */
  simple("VLOOKUP", 3, 4, (a, ctx) => {
    const key = ctx.evaluate(a[0]);
    const table = ctx.evaluate(a[1]);
    if (!Array.isArray(table)) return new FormulaError("#VALUE!");
    const colIndex = toNumber(ctx.evaluate(a[2]));
    const approx = a[3] ? toBoolean(ctx.evaluate(a[3])) : true;
    if (isFormulaError(colIndex)) return colIndex;
    if (isFormulaError(approx)) return approx;
    const rows = toMatrix(table);
    if (rows.length === 0) return new FormulaError("#N/A");
    const col = colIndex - 1;
    if (col < 0 || col >= (rows[0]?.length ?? 0)) return new FormulaError("#REF!");
    if (!approx) {
      for (const row of rows) {
        if (scalarEquals(row[0], key)) return row[col] ?? null;
      }
      return new FormulaError("#N/A");
    }
    let candidate: (number | string | boolean | null) | undefined;
    for (const row of rows) {
      const cmp = compareValues(row[0], key);
      if (isFormulaError(cmp)) return cmp;
      if (cmp <= 0) candidate = row[col] ?? null;
      else break;
    }
    return candidate === undefined ? new FormulaError("#N/A") : candidate;
  }),
  simple("HLOOKUP", 3, 4, (a, ctx) => {
    const key = ctx.evaluate(a[0]);
    const table = ctx.evaluate(a[1]);
    if (!Array.isArray(table)) return new FormulaError("#VALUE!");
    const rowIndex = toNumber(ctx.evaluate(a[2]));
    const approx = a[3] ? toBoolean(ctx.evaluate(a[3])) : true;
    if (isFormulaError(rowIndex)) return rowIndex;
    if (isFormulaError(approx)) return approx;
    const rows = toMatrix(table);
    const row = rowIndex - 1;
    if (row < 0 || row >= rows.length) return new FormulaError("#REF!");
    const header = rows[0] ?? [];
    if (!approx) {
      for (let c = 0; c < header.length; c += 1) {
        if (scalarEquals(header[c], key)) return rows[row][c] ?? null;
      }
      return new FormulaError("#N/A");
    }
    let candidate: (number | string | boolean | null) | undefined;
    for (let c = 0; c < header.length; c += 1) {
      const cmp = compareValues(header[c], key);
      if (isFormulaError(cmp)) return cmp;
      if (cmp <= 0) candidate = rows[row][c] ?? null;
      else break;
    }
    return candidate === undefined ? new FormulaError("#N/A") : candidate;
  }),
  simple("INDEX", 2, 3, (a, ctx) => {
    const matrix = toMatrix(ctx.evaluate(a[0]));
    const rowNum = toNumber(ctx.evaluate(a[1]));
    if (isFormulaError(rowNum)) return rowNum;
    if (matrix.length === 0) return new FormulaError("#REF!");
    if (a.length === 2) {
      // Single-row or single-column array forms.
      if (matrix.length === 1) {
        const c = rowNum - 1;
        return c >= 0 && c < matrix[0].length ? matrix[0][c] : new FormulaError("#REF!");
      }
      const r = rowNum - 1;
      return r >= 0 && r < matrix.length ? matrix[r][0] : new FormulaError("#REF!");
    }
    const colNum = toNumber(ctx.evaluate(a[2]));
    if (isFormulaError(colNum)) return colNum;
    const r = rowNum - 1;
    const c = colNum - 1;
    if (r < 0 || r >= matrix.length || c < 0 || c >= matrix[r].length) {
      return new FormulaError("#REF!");
    }
    return matrix[r][c];
  }),
  simple("MATCH", 2, 3, (a, ctx) => {
    const key = ctx.evaluate(a[0]);
    const lookup = flatten([ctx.evaluate(a[1])]);
    const matchType = a[2] ? toNumber(ctx.evaluate(a[2])) : 1;
    if (isFormulaError(matchType)) return matchType;
    if (matchType === 0) {
      const idx = lookup.findIndex((v) => scalarEquals(v, key));
      return idx === -1 ? new FormulaError("#N/A") : idx + 1;
    }
    let best = -1;
    for (let i = 0; i < lookup.length; i += 1) {
      const cmp = compareValues(lookup[i], key);
      if (isFormulaError(cmp)) return cmp;
      if (matchType === 1 ? cmp <= 0 : cmp >= 0) best = i;
      else break;
    }
    return best === -1 ? new FormulaError("#N/A") : best + 1;
  }),
  simple("XLOOKUP", 3, 4, (a, ctx) => {
    const key = ctx.evaluate(a[0]);
    const lookup = flatten([ctx.evaluate(a[1])]);
    const returnArr = flatten([ctx.evaluate(a[2])]);
    const idx = lookup.findIndex((v) => scalarEquals(v, key));
    if (idx === -1) return a[3] ? ctx.evaluate(a[3]) : new FormulaError("#N/A");
    return returnArr[idx] ?? new FormulaError("#N/A");
  }),

  /* -------- Dynamic arrays -------- */
  {
    name: "UNIQUE",
    minArgs: 1,
    maxArgs: 3,
    fn: (args, ctx) => {
      const values = flatten([ctx.evaluate(args[0])]);
      const seen = new Set<string>();
      const out: EvalValue[] = [];
      for (const v of values) {
        if (isFormulaError(v)) return v;
        const key = `${typeof v}:${String(v)}`;
        if (!seen.has(key)) {
          seen.add(key);
          out.push(v);
        }
      }
      return out;
    },
  },
  {
    name: "SORT",
    minArgs: 1,
    maxArgs: 3,
    fn: (args, ctx) => {
      const values = flatten([ctx.evaluate(args[0])]).filter((v) => !isFormulaError(v));
      const order = args[1] ? toNumber(ctx.evaluate(args[1])) : 1;
      if (isFormulaError(order)) return order;
      const sorted = [...values].sort((a, b) => {
        const cmp = compareValues(a, b);
        return isFormulaError(cmp) ? 0 : cmp;
      });
      return order === -1 ? sorted.reverse() : sorted;
    },
  },
  simple("TRANSPOSE", 1, 1, (a, ctx) => {
    const matrix = toMatrix(ctx.evaluate(a[0]));
    if (matrix.length === 0) return [];
    const cols = matrix[0].length;
    const out: EvalValue[] = [];
    for (let c = 0; c < cols; c += 1) {
      const row: EvalValue[] = [];
      for (let r = 0; r < matrix.length; r += 1) row.push(matrix[r][c] ?? null);
      out.push(row as EvalValue);
    }
    return out;
  }),
];

/* --------------------------------- Helpers -------------------------------- */

function toMatrix(value: EvalValue): Array<Array<number | string | boolean | null>> {
  if (Array.isArray(value)) {
    if (value.length && Array.isArray(value[0])) {
      return value as Array<Array<number | string | boolean | null>>;
    }
    return (value as Array<number | string | boolean | null>).map((v) => [v]);
  }
  return [[value as number | string | boolean | null]];
}

function scalarEquals(a: EvalValue, b: EvalValue): boolean {
  const cmp = compareValues(a, b);
  return !isFormulaError(cmp) && cmp === 0;
}

function compareValues(a: EvalValue, b: EvalValue): number | FormulaError {
  const av = Array.isArray(a) ? a[0] ?? null : a;
  const bv = Array.isArray(b) ? b[0] ?? null : b;
  if (isFormulaError(av)) return av;
  if (isFormulaError(bv)) return bv;

  if (typeof av === "number" && typeof bv === "number") {
    return av < bv ? -1 : av > bv ? 1 : 0;
  }
  const na = av === null ? "" : String(av).toUpperCase();
  const nb = bv === null ? "" : String(bv).toUpperCase();
  return na < nb ? -1 : na > nb ? 1 : 0;
}

function formatText(value: EvalValue, format: string): string | FormulaError {
  const scalar = Array.isArray(value) ? value[0] ?? null : value;
  if (isFormulaError(scalar)) return scalar;

  if (format.includes("y") || format.includes("m") || format.includes("d")) {
    const n = toNumber(scalar);
    if (isFormulaError(n)) return n;
    const d = serialToDate(n);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return format
      .replace(/yyyy/gi, String(yyyy))
      .replace(/mmm/gi, months[d.getUTCMonth()])
      .replace(/mm/gi, mm)
      .replace(/dd/gi, dd);
  }

  const n = toNumber(scalar);
  if (isFormulaError(n)) return n;

  if (format.includes("%")) {
    const decimals = (format.split(".")[1] ?? "").replace(/[^0]/g, "").length;
    return `${(n * 100).toFixed(decimals)}%`;
  }
  const decimals = (format.split(".")[1] ?? "").replace(/[^0]/g, "").length;
  const grouped = format.includes(",");
  let out = n.toFixed(decimals);
  if (grouped) {
    const [intPart, decPart] = out.split(".");
    out = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (decPart ? `.${decPart}` : "");
  }
  return out;
}

/* ------------------------------- Registry API ------------------------------ */

export const FUNCTIONS: Record<string, FormulaFunction> = Object.fromEntries(
  registryList.map((f) => [f.name, f]),
);

export const SUPPORTED_FUNCTION_NAMES: string[] = registryList.map((f) => f.name).sort();

export function getFunction(name: string): FormulaFunction | undefined {
  return FUNCTIONS[name.toUpperCase()];
}
