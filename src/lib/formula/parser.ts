/**
 * Tokenizer and recursive-descent parser for a restricted Excel formula subset.
 * No dynamic evaluation of any kind is used here.
 */
import {
  FormulaError,
  type FormulaErrorCode,
  isErrorCode,
} from "./types";

/* ---------------------------------- AST ---------------------------------- */

export interface RefNode {
  type: "ref";
  sheet?: string;
  address: string; // normalised, without leading $
}

export interface RangeNode {
  type: "range";
  sheet?: string;
  start: string;
  end: string;
}

export type Node =
  | { type: "num"; value: number }
  | { type: "str"; value: string }
  | { type: "bool"; value: boolean }
  | { type: "err"; value: FormulaErrorCode }
  | RefNode
  | RangeNode
  | { type: "call"; name: string; args: Node[] }
  | { type: "binary"; op: string; left: Node; right: Node }
  | { type: "unary"; op: string; operand: Node }
  | { type: "percent"; operand: Node };

/* -------------------------------- Tokens --------------------------------- */

type TokenType = "num" | "str" | "ident" | "punct" | "error";
interface Token {
  type: TokenType;
  value: string;
  num?: number;
}

export class ParseError extends Error {
  constructor(message: string, public position = 0) {
    super(message);
    this.name = "ParseError";
  }
}

const PUNCT_2 = new Set(["<=", ">=", "<>"]);
const PUNCT_1 = new Set(["(", ")", ",", ":", "!", "+", "-", "*", "/", "^", "&", "%", "=", "<", ">"]);

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}
function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch);
}
function isIdentPart(ch: string): boolean {
  return /[A-Za-z0-9_$.]/.test(ch);
}

export function tokenize(input: string): Token[] {
  let src = input.trim();
  if (src.startsWith("=")) src = src.slice(1);

  const tokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      i += 1;
      continue;
    }

    // String literal
    if (ch === '"') {
      let value = "";
      i += 1;
      while (i < src.length) {
        if (src[i] === '"') {
          if (src[i + 1] === '"') {
            value += '"';
            i += 2;
            continue;
          }
          i += 1;
          break;
        }
        value += src[i];
        i += 1;
      }
      tokens.push({ type: "str", value });
      continue;
    }

    // Number literal
    if (isDigit(ch) || (ch === "." && isDigit(src[i + 1] ?? ""))) {
      let raw = "";
      while (i < src.length && /[0-9.]/.test(src[i])) {
        raw += src[i];
        i += 1;
      }
      if (src[i] === "e" || src[i] === "E") {
        raw += src[i];
        i += 1;
        if (src[i] === "+" || src[i] === "-") {
          raw += src[i];
          i += 1;
        }
        while (i < src.length && isDigit(src[i])) {
          raw += src[i];
          i += 1;
        }
      }
      const num = Number(raw);
      if (Number.isNaN(num)) {
        throw new ParseError(`Invalid number: ${raw}`, i);
      }
      tokens.push({ type: "num", value: raw, num });
      continue;
    }

    // Quoted sheet name 'Sheet 1'
    if (ch === "'") {
      let value = "";
      i += 1;
      while (i < src.length && src[i] !== "'") {
        if (src[i] === "'" && src[i + 1] === "'") {
          value += "'";
          i += 2;
          continue;
        }
        value += src[i];
        i += 1;
      }
      i += 1; // closing quote
      tokens.push({ type: "ident", value: value.trim() });
      continue;
    }

    // Error literal (#NAME?, #DIV/0!, ...)
    if (ch === "#") {
      let raw = "";
      while (i < src.length && /[A-Za-z0-9/!?]/.test(src[i])) {
        raw += src[i];
        i += 1;
      }
      if (isErrorCode(raw)) {
        tokens.push({ type: "error", value: raw });
      } else {
        throw new ParseError(`Unknown error value: ${raw}`, i);
      }
      continue;
    }

    // Identifier / cell reference / function name
    if (isIdentStart(ch)) {
      let raw = "";
      while (i < src.length && isIdentPart(src[i])) {
        raw += src[i];
        i += 1;
      }
      tokens.push({ type: "ident", value: raw });
      continue;
    }

    // Two-char punctuation
    const two = src.slice(i, i + 2);
    if (PUNCT_2.has(two)) {
      tokens.push({ type: "punct", value: two });
      i += 2;
      continue;
    }

    if (PUNCT_1.has(ch)) {
      tokens.push({ type: "punct", value: ch });
      i += 1;
      continue;
    }

    throw new ParseError(`Unexpected character: ${ch}`, i);
  }

  return tokens;
}

/* -------------------------------- Parser --------------------------------- */

const CELL_RE = /^(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})$/;

function normaliseRef(raw: string): string | null {
  const m = CELL_RE.exec(raw);
  if (!m) return null;
  const [, , letters, , digits] = m;
  return `${letters.toUpperCase()}${digits}`;
}

class Parser {
  private pos = 0;

  constructor(private tokens: Token[]) {}

  private peek(offset = 0): Token | undefined {
    return this.tokens[this.pos + offset];
  }

  private next(): Token {
    const token = this.tokens[this.pos];
    if (!token) throw new ParseError("Unexpected end of formula");
    this.pos += 1;
    return token;
  }

  private matchPunct(value: string): boolean {
    const token = this.peek();
    if (token && token.type === "punct" && token.value === value) {
      this.pos += 1;
      return true;
    }
    return false;
  }

  parse(): Node {
    const node = this.parseComparison();
    if (this.pos < this.tokens.length) {
      throw new ParseError(`Unexpected token: ${this.peek()?.value}`, this.pos);
    }
    return node;
  }

  private parseComparison(): Node {
    let left = this.parseConcat();
    while (true) {
      const token = this.peek();
      if (
        token &&
        token.type === "punct" &&
        ["=", "<>", "<", ">", "<=", ">="].includes(token.value)
      ) {
        this.pos += 1;
        const right = this.parseConcat();
        left = { type: "binary", op: token.value, left, right };
      } else {
        return left;
      }
    }
  }

  private parseConcat(): Node {
    let left = this.parseAdditive();
    while (this.matchPunct("&")) {
      const right = this.parseAdditive();
      left = { type: "binary", op: "&", left, right };
    }
    return left;
  }

  private parseAdditive(): Node {
    let left = this.parseMultiplicative();
    while (true) {
      const token = this.peek();
      if (token?.type === "punct" && (token.value === "+" || token.value === "-")) {
        this.pos += 1;
        const right = this.parseMultiplicative();
        left = { type: "binary", op: token.value, left, right };
      } else {
        return left;
      }
    }
  }

  private parseMultiplicative(): Node {
    let left = this.parseExponent();
    while (true) {
      const token = this.peek();
      if (token?.type === "punct" && (token.value === "*" || token.value === "/")) {
        this.pos += 1;
        const right = this.parseExponent();
        left = { type: "binary", op: token.value, left, right };
      } else {
        return left;
      }
    }
  }

  private parseExponent(): Node {
    const left = this.parseUnary();
    if (this.matchPunct("^")) {
      const right = this.parseExponent(); // right associative
      return { type: "binary", op: "^", left, right };
    }
    return left;
  }

  private parseUnary(): Node {
    const token = this.peek();
    if (token?.type === "punct" && (token.value === "-" || token.value === "+")) {
      this.pos += 1;
      const operand = this.parseUnary();
      if (token.value === "+") return operand;
      return { type: "unary", op: "-", operand };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Node {
    let node = this.parsePrimary();
    while (this.matchPunct("%")) {
      node = { type: "percent", operand: node };
    }
    return node;
  }

  private parsePrimary(): Node {
    const token = this.next();

    if (token.type === "num") {
      return { type: "num", value: token.num ?? Number(token.value) };
    }
    if (token.type === "str") {
      return { type: "str", value: token.value };
    }
    if (token.type === "error") {
      return { type: "err", value: token.value as FormulaErrorCode };
    }

    if (token.type === "punct" && token.value === "(") {
      const node = this.parseComparison();
      if (!this.matchPunct(")")) {
        throw new ParseError("Missing closing parenthesis", this.pos);
      }
      return node;
    }

    if (token.type === "ident") {
      const upper = token.value.toUpperCase();

      // Function call
      if (this.peek()?.type === "punct" && this.peek()?.value === "(") {
        this.pos += 1;
        const args: Node[] = [];
        if (!this.matchPunct(")")) {
          do {
            args.push(this.parseComparison());
          } while (this.matchPunct(","));
          if (!this.matchPunct(")")) {
            throw new ParseError("Missing closing parenthesis", this.pos);
          }
        }
        return { type: "call", name: upper, args };
      }

      // Sheet-qualified reference: Sheet1!A1
      let sheet: string | undefined;
      if (this.peek()?.type === "punct" && this.peek()?.value === "!") {
        this.pos += 1;
        sheet = token.value;
        const refToken = this.next();
        if (refToken.type !== "ident") {
          throw new ParseError("Expected cell reference after '!'", this.pos);
        }
        return this.buildRef(sheet, refToken.value);
      }

      if (upper === "TRUE") return { type: "bool", value: true };
      if (upper === "FALSE") return { type: "bool", value: false };

      return this.buildRef(undefined, token.value);
    }

    throw new ParseError(`Unexpected token: ${token.value}`, this.pos);
  }

  private buildRef(sheet: string | undefined, raw: string): Node {
    const address = normaliseRef(raw);
    if (!address) {
      throw new ParseError(`Invalid cell reference: ${raw}`, this.pos);
    }
    // Possible range A1:B5
    if (this.peek()?.type === "punct" && this.peek()?.value === ":") {
      this.pos += 1;
      const endToken = this.next();
      // Allow a sheet prefix on the end reference of a cross-sheet range.
      let endSheet = sheet;
      let endRaw = endToken.value;
      if (endToken.type === "ident" && this.peek()?.value === "!") {
        this.pos += 1;
        endSheet = endToken.value;
        const t = this.next();
        endRaw = t.value;
      }
      const endAddress = normaliseRef(endRaw);
      if (!endAddress) {
        throw new ParseError(`Invalid cell reference: ${endRaw}`, this.pos);
      }
      return { type: "range", sheet: endSheet ?? sheet, start: address, end: endAddress };
    }
    return { type: "ref", sheet, address };
  }
}

export function parseFormula(formula: string): Node {
  const tokens = tokenize(formula);
  if (tokens.length === 0) {
    throw new ParseError("Empty formula");
  }
  return new Parser(tokens).parse();
}

/** Extract referenced addresses (used for dependency / cycle detection). */
export function collectReferences(node: Node, out: string[] = []): string[] {
  switch (node.type) {
    case "ref":
      out.push(node.address);
      break;
    case "range":
      out.push(`${node.start}:${node.end}`);
      break;
    case "call":
      node.args.forEach((a) => collectReferences(a, out));
      break;
    case "binary":
      collectReferences(node.left, out);
      collectReferences(node.right, out);
      break;
    case "unary":
      collectReferences(node.operand, out);
      break;
    case "percent":
      collectReferences(node.operand, out);
      break;
    default:
      break;
  }
  return out;
}

export { FormulaError };
