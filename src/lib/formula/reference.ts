/** Helpers for A1-style cell references. */

export function columnIndexToLetters(index: number): string {
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

export function columnLettersToIndex(letters: string): number {
  let index = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i += 1) {
    index = index * 26 + (upper.charCodeAt(i) - 64);
  }
  return index - 1;
}

export interface ParsedAddress {
  col: number; // 0-based
  row: number; // 0-based
  absCol: boolean;
  absRow: boolean;
}

const ADDRESS_RE = /^(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})$/;

export function parseAddress(address: string): ParsedAddress | null {
  const match = ADDRESS_RE.exec(address.trim());
  if (!match) return null;
  const [, absCol, letters, absRow, digits] = match;
  return {
    col: columnLettersToIndex(letters),
    row: Number(digits) - 1,
    absCol: absCol === "$",
    absRow: absRow === "$",
  };
}

export function isValidAddress(address: string): boolean {
  return parseAddress(address) !== null;
}

export function makeAddress(col: number, row: number): string {
  return `${columnIndexToLetters(col)}${row + 1}`;
}

export function compareAddresses(a: string, b: string): boolean {
  const pa = parseAddress(a);
  const pb = parseAddress(b);
  if (!pa || !pb) return false;
  return pa.col === pb.col && pa.row === pb.row;
}
