import { describe, expect, it } from "vitest";
import { FormulaEngine } from "./engine";
import { FormulaError } from "./types";

function engineWith(cells: Record<string, number | string | boolean | null> = {}) {
  const engine = new FormulaEngine();
  engine.loadWorkbook({ sheets: [{ name: "Sheet1", columns: 10, rows: 20, cells }] });
  return engine;
}

function errorCode(value: unknown): string | null {
  return value instanceof FormulaError ? value.code : null;
}

describe("FormulaEngine arithmetic", () => {
  it("evaluates operator precedence", () => {
    const e = engineWith();
    expect(e.evaluateFormula("Sheet1", "A1", "=2+3*4")).toBe(14);
    expect(e.evaluateFormula("Sheet1", "A1", "=(2+3)*4")).toBe(20);
    expect(e.evaluateFormula("Sheet1", "A1", "=2^3^2")).toBe(512);
  });

  it("supports unary minus and percent", () => {
    const e = engineWith();
    expect(e.evaluateFormula("Sheet1", "A1", "=-5+10")).toBe(5);
    expect(e.evaluateFormula("Sheet1", "A1", "=50%")).toBe(0.5);
  });

  it("returns #DIV/0! for division by zero", () => {
    const e = engineWith();
    expect(errorCode(e.evaluateFormula("Sheet1", "A1", "=1/0"))).toBe("#DIV/0!");
  });

  it("concatenates text with &", () => {
    const e = engineWith({ A1: "Hello", B1: "World" });
    expect(e.evaluateFormula("Sheet1", "C1", '=A1&" "&B1')).toBe("Hello World");
  });
});

describe("FormulaEngine ranges and aggregates", () => {
  it("sums a range", () => {
    const e = engineWith({ A1: 1, A2: 2, A3: 3 });
    expect(e.evaluateFormula("Sheet1", "B1", "=SUM(A1:A3)")).toBe(6);
  });

  it("ignores text inside an aggregated range", () => {
    const e = engineWith({ A1: 10, A2: "note", A3: 5 });
    expect(e.evaluateFormula("Sheet1", "B1", "=SUM(A1:A3)")).toBe(15);
    expect(e.evaluateFormula("Sheet1", "B1", "=COUNT(A1:A3)")).toBe(2);
    expect(e.evaluateFormula("Sheet1", "B1", "=COUNTA(A1:A3)")).toBe(3);
  });

  it("computes average, min and max", () => {
    const e = engineWith({ A1: 4, A2: 8, A3: 12 });
    expect(e.evaluateFormula("Sheet1", "B1", "=AVERAGE(A1:A3)")).toBe(8);
    expect(e.evaluateFormula("Sheet1", "B1", "=MIN(A1:A3)")).toBe(4);
    expect(e.evaluateFormula("Sheet1", "B1", "=MAX(A1:A3)")).toBe(12);
  });
});

describe("FormulaEngine logic", () => {
  it("evaluates IF with comparison", () => {
    const e = engineWith({ A1: 15 });
    expect(e.evaluateFormula("Sheet1", "B1", '=IF(A1>10,"High","Low")')).toBe("High");
    expect(e.evaluateFormula("Sheet1", "B1", '=IF(A1<=10,"High","Low")')).toBe("Low");
  });

  it("supports AND / OR / nested IF", () => {
    const e = engineWith({ A1: 5, B1: 3 });
    expect(e.evaluateFormula("Sheet1", "C1", '=IF(AND(A1>0,B1>0),"ok","no")')).toBe("ok");
    expect(e.evaluateFormula("Sheet1", "C1", '=IF(OR(A1>10,B1>10),"ok","no")')).toBe("no");
  });

  it("supports IFERROR", () => {
    const e = engineWith();
    expect(e.evaluateFormula("Sheet1", "A1", '=IFERROR(1/0,"n/a")')).toBe("n/a");
  });
});

describe("FormulaEngine text functions", () => {
  it("handles LEFT / RIGHT / MID / LEN / TRIM / UPPER", () => {
    const e = engineWith({ A1: "  ExcelQuest  " });
    expect(e.evaluateFormula("Sheet1", "B1", "=LEN(TRIM(A1))")).toBe(10);
    expect(e.evaluateFormula("Sheet1", "B1", "=UPPER(LEFT(TRIM(A1),5))")).toBe("EXCEL");
    expect(e.evaluateFormula("Sheet1", "B1", "=MID(TRIM(A1),6,5)")).toBe("Quest");
  });
});

describe("FormulaEngine criteria", () => {
  it("counts with COUNTIF", () => {
    const e = engineWith({ A1: 5, A2: 12, A3: 8, A4: 20 });
    expect(e.evaluateFormula("Sheet1", "B1", '=COUNTIF(A1:A4,">10")')).toBe(2);
  });

  it("sums with SUMIF", () => {
    const e = engineWith({ A1: "North", A2: "South", A3: "North", B1: 10, B2: 20, B3: 30 });
    expect(e.evaluateFormula("Sheet1", "C1", '=SUMIF(A1:A3,"North",B1:B3)')).toBe(40);
  });
});

describe("FormulaEngine lookup", () => {
  it("performs an exact VLOOKUP", () => {
    const e = engineWith({
      A1: "ID", B1: "Name",
      A2: 101, B2: "Ava",
      A3: 102, B3: "Ben",
      A4: 103, B4: "Cara",
    });
    expect(e.evaluateFormula("Sheet1", "D1", "=VLOOKUP(102,A2:B4,2,FALSE)")).toBe("Ben");
    expect(e.evaluateFormula("Sheet1", "D1", "=VLOOKUP(999,A2:B4,2,FALSE)")).toBeInstanceOf(FormulaError);
  });

  it("supports INDEX and MATCH", () => {
    const e = engineWith({ A1: 10, A2: 20, A3: 30 });
    expect(e.evaluateFormula("Sheet1", "B1", "=INDEX(A1:A3,MATCH(20,A1:A3,0))")).toBe(20);
  });
});

describe("FormulaEngine safety", () => {
  it("returns #NAME? for unknown functions", () => {
    const e = engineWith();
    expect(errorCode(e.evaluateFormula("Sheet1", "A1", "=FOOBAR(1,2)"))).toBe("#NAME?");
  });

  it("returns #NOTSUPPORTED! for known but unsupported functions", () => {
    const e = engineWith();
    expect(errorCode(e.evaluateFormula("Sheet1", "A1", "=FILTER(A1:A3,A1:A3>0)"))).toBe("#NOTSUPPORTED!");
  });

  it("detects circular references", () => {
    const e = engineWith();
    e.setCellFormula("Sheet1", "A1", "=B1");
    e.setCellFormula("Sheet1", "B1", "=A1");
    expect(errorCode(e.getCellValue("Sheet1", "A1"))).toBe("#REF!");
  });

  it("rejects formulas that are too long", () => {
    const e = engineWith();
    const long = "=1" + "+1".repeat(2000);
    expect(errorCode(e.evaluateFormula("Sheet1", "A1", long))).toBe("#VALUE!");
  });

  it("propagates errors through arithmetic", () => {
    const e = engineWith();
    expect(errorCode(e.evaluateFormula("Sheet1", "A1", "=1/0+5"))).toBe("#DIV/0!");
  });
});
