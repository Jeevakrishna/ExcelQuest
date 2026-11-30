import type { WorldModule } from "./types";

export const world3: WorldModule = {
  world: {
    id: "world-3",
    orderIndex: 2,
    number: 3,
    title: "Formula Fundamentals",
    description:
      "Write formulas, use core aggregation functions and control references when copying.",
    exitCapability: "Build and copy basic formulas correctly.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w3-l1",
        worldId: "world-3",
        orderIndex: 0,
        title: "Writing your first formula",
        description: "Start with = and let cells do the arithmetic.",
        objectives: [
          "Write a formula that begins with = and references other cells.",
          "Predict the result of simple arithmetic formulas.",
        ],
        prerequisites: ["w1-l2"],
        skillIds: ["w3.syntax", "w3.operators"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 20, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Formulas are instructions",
            markdown:
              "Every formula starts with **=**. After that you combine **cell references** and **operators**: `+` add, `-` subtract, `*` multiply, `/` divide, `^` power and `&` join text.\n\nUse references such as `A1` instead of typing numbers, so the formula updates automatically when the data changes.",
            keyTerms: [
              { term: "Formula", meaning: "An instruction that begins with = and calculates a result." },
              { term: "Operator", meaning: "A symbol such as + or * that performs a calculation." },
            ],
          },
          {
            type: "example",
            title: "Revenue from units and price",
            columns: ["", "A", "B", "C", "D"],
            rows: [
              ["1", "Item", "Units", "Price", "Revenue"],
              ["2", "Widget", 10, 4.5, "=B2*C2"],
            ],
            annotations: { "D2": "=B2*C2 evaluates to 45" },
            explanation:
              "The formula multiplies the units by the price. If either value changes, D2 recalculates immediately.",
          },
          { type: "quiz", questionId: "q-w3-syntax" },
          { type: "quiz", questionId: "q-w3-precedence" },
          { type: "spreadsheet", exerciseId: "w3-ex1" },
          {
            type: "summary",
            points: [
              "Formulas begin with = and use references rather than fixed numbers.",
              "Use parentheses to control which part calculates first.",
            ],
          },
        ],
      },
      {
        id: "w3-l2",
        worldId: "world-3",
        orderIndex: 1,
        title: "Aggregating: SUM, AVERAGE, MIN, MAX",
        description: "Summarise a range with four essential functions.",
        objectives: [
          "Use SUM, AVERAGE, MIN and MAX on a range.",
          "Explain what each aggregation returns.",
        ],
        prerequisites: ["w3-l1"],
        skillIds: ["w3.aggregates"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 20, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Four functions, one range",
            markdown:
              "Every function takes **arguments** inside parentheses. Passing a **range** such as `A1:A10` hands the function ten values at once.\n\n- `=SUM(A1:A10)` adds them\n- `=AVERAGE(A1:A10)` finds the mean\n- `=MIN(A1:A10)` returns the smallest\n- `=MAX(A1:A10)` returns the largest\n\nText and blanks inside the range are ignored by these functions.",
            keyTerms: [
              { term: "Argument", meaning: "An input inside a function's parentheses." },
              { term: "SUM", meaning: "Adds all numbers in the given range." },
            ],
          },
          {
            type: "example",
            title: "Aggregating a column",
            columns: ["", "A"],
            rows: [
              ["1", 12],
              ["2", 7],
              ["3", 19],
              ["4", "=SUM(A1:A3) → 38"],
            ],
            explanation:
              "SUM adds 12 + 7 + 19. AVERAGE would give about 12.67, MIN 7 and MAX 19.",
          },
          { type: "quiz", questionId: "q-w3-sum" },
          { type: "spreadsheet", exerciseId: "w3-ex2" },
          {
            type: "summary",
            points: [
              "Pass a range to SUM, AVERAGE, MIN or MAX to summarise many cells at once.",
              "These functions ignore text and blank cells in a range.",
            ],
          },
        ],
      },
      {
        id: "w3-l3",
        worldId: "world-3",
        orderIndex: 2,
        title: "Counting with COUNT and COUNTA",
        description: "Measure how much data you actually have.",
        objectives: [
          "Distinguish COUNT from COUNTA.",
          "Choose the right counting function for a task.",
        ],
        prerequisites: ["w3-l2"],
        skillIds: ["w3.counting"],
        estimatedMinutes: 6,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 15, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Counting numbers versus counting anything",
            markdown:
              "- `COUNT` counts cells that hold **numbers**.\n- `COUNTA` counts cells that are **not empty**, including text.\n\nSo a column of ten labels returns `COUNTA = 10` but `COUNT = 0`. Choosing the wrong one hides data-quality problems.",
            keyTerms: [
              { term: "COUNT", meaning: "Counts numeric cells only." },
              { term: "COUNTA", meaning: "Counts all non-empty cells." },
            ],
          },
          {
            type: "example",
            title: "Why the totals differ",
            columns: ["", "A"],
            rows: [
              ["1", "North"],
              ["2", 120],
              ["3", "South"],
              ["4", 90],
            ],
            annotations: { "A1": "text", "A2": "number" },
            explanation:
              "COUNT(A1:A4) = 2 because only two cells are numeric. COUNTA(A1:A4) = 4 because all four are filled.",
          },
          { type: "quiz", questionId: "q-w3-count" },
          {
            type: "summary",
            points: [
              "COUNT counts numbers; COUNTA counts non-empty cells.",
              "Mismatched COUNT and COUNTA totals often reveal text stored as numbers.",
            ],
          },
        ],
      },
      {
        id: "w3-l4",
        worldId: "world-3",
        orderIndex: 3,
        title: "Relative, absolute and mixed references",
        description: "Use $ to lock a reference when you copy a formula.",
        objectives: [
          "Explain what the $ symbol locks in a reference.",
          "Write a formula that always points at one fixed cell.",
        ],
        prerequisites: ["w3-l1"],
        skillIds: ["w3.references"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 22, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "References shift when you copy",
            markdown:
              "When you copy a formula down a column, a reference like `A1` **shifts** to `A2`, `A3` and so on — that is a **relative** reference.\n\nAdd a **$** to stop the shift: `$A$1` locks both the column and the row. `$A1` locks only the column; `A$1` locks only the row.\n\nUse an absolute reference when every copied formula must point at the *same* cell, such as a single tax rate.",
            keyTerms: [
              { term: "Relative reference", meaning: "A reference that shifts when the formula is copied." },
              { term: "Absolute reference", meaning: "A reference locked with $ so it never shifts." },
              { term: "Mixed reference", meaning: "A reference with only the column or only the row locked." },
            ],
          },
          {
            type: "example",
            title: "One rate, many rows",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Rate", 0.2, ""],
              ["2", "Sales", "Commission", ""],
              ["3", 100, "=A3*$B$1", "→ 20"],
              ["4", 250, "=A4*$B$1", "→ 50"],
            ],
            annotations: { "B3": "$B$1 stays fixed when copied down" },
            explanation:
              "Because $B$1 is absolute, copying the formula down keeps pointing at the single rate cell in B1.",
          },
          { type: "quiz", questionId: "q-w3-abs" },
          { type: "spreadsheet", exerciseId: "w3-ex3" },
          {
            type: "summary",
            points: [
              "Relative references shift when copied; absolute references stay put.",
              "$A$1 locks column and row, $A1 locks the column only, A$1 locks the row only.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w3-syntax",
      type: "multiple-choice",
      skillIds: ["w3.syntax"],
      prompt: "Which text has Excel treat it as a formula?",
      options: [
        { id: "a", text: "B2*C2" },
        { id: "b", text: "=B2*C2" },
        { id: "c", text: "SUM B2 C2" },
        { id: "d", text: "(B2*C2)" },
      ],
      correctOptionId: "b",
      explanation:
        "A formula must begin with =. Without the leading =, Excel stores the text just as you typed it.",
      misconceptions: {
        a: "Without =, Excel sees plain text and does not calculate.",
        c: "Functions need the name, parentheses and commas, e.g. SUM(B2:C2).",
        d: "Parentheses alone do not tell Excel to calculate.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w3-precedence",
      type: "multiple-choice",
      skillIds: ["w3.operators"],
      prompt: "What does =2+3*4 return?",
      stimulus: "=2+3*4",
      options: [
        { id: "a", text: "20" },
        { id: "b", text: "14" },
        { id: "c", text: "24" },
        { id: "d", text: "9" },
      ],
      correctOptionId: "b",
      explanation:
        "Multiplication happens before addition, so 3*4 = 12, then 2 + 12 = 14. Use (2+3)*4 to get 20.",
      misconceptions: {
        a: "That would need parentheses around 2+3.",
        c: "There is no multiplication of the sum here.",
        d: "That skips the multiplication entirely.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w3-sum",
      type: "multiple-choice",
      skillIds: ["w3.aggregates"],
      prompt: "Cells A1:A4 contain 5, 10, 15 and the text 'total'. What does =SUM(A1:A4) return?",
      options: [
        { id: "a", text: "30" },
        { id: "b", text: "#VALUE!" },
        { id: "c", text: "45" },
        { id: "d", text: "0" },
      ],
      correctOptionId: "a",
      explanation:
        "SUM ignores text inside a range, so it adds 5 + 10 + 15 = 30 and skips 'total'.",
      misconceptions: {
        b: "SUM ignores text in ranges rather than returning an error.",
        c: "That treats the word 'total' as a number.",
        d: "Only an empty range would give 0.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w3-count",
      type: "multiple-choice",
      skillIds: ["w3.counting"],
      prompt: "A column has six text labels and four numbers. What do COUNTA and COUNT return?",
      options: [
        { id: "a", text: "COUNTA = 10, COUNT = 4" },
        { id: "b", text: "COUNTA = 4, COUNT = 10" },
        { id: "c", text: "COUNTA = 10, COUNT = 10" },
        { id: "d", text: "COUNTA = 6, COUNT = 4" },
      ],
      correctOptionId: "a",
      explanation:
        "COUNTA counts every non-empty cell (10), while COUNT counts only the numeric cells (4).",
      misconceptions: {
        b: "COUNT counts numbers, so it cannot be 10 here.",
        c: "COUNT only counts numbers, not labels.",
        d: "COUNTA includes the numbers too, so it is 10.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w3-abs",
      type: "multiple-choice",
      skillIds: ["w3.references"],
      prompt: "You copy the formula =A3*$B$1 from B3 down to B4. What does the copied formula in B4 reference?",
      options: [
        { id: "a", text: "=A4*$B$1" },
        { id: "b", text: "=A3*$B$2" },
        { id: "c", text: "=A4*$B$2" },
        { id: "d", text: "=A3*$B$1" },
      ],
      correctOptionId: "a",
      explanation:
        "The relative A3 shifts to A4, but $B$1 is absolute so it stays fixed.",
      misconceptions: {
        b: "The relative reference A3 shifts to A4, and $B$1 does not shift to $B$2.",
        c: "Both references would only shift if neither used $.",
        d: "A relative reference does shift when copied down.",
      },
      difficulty: "stretch",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w3-ex1",
      skillIds: ["w3.syntax", "w3.aggregates"],
      title: "Build a revenue column",
      objective: "Multiply units by price for each row, then total the column.",
      instructions:
        "The sheet lists three products. In column **D**, write a formula that multiplies units (column B) by price (column C). Then total column D in **D5**.\n\n- **D2** to **D4**: units × price\n- **D5**: the total revenue",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 6,
            rows: 12,
            cells: {
              A1: "Item", B1: "Units", C1: "Price", D1: "Revenue",
              A2: "Widget", B2: 10, C2: 4.5,
              A3: "Gadget", B3: 5, C3: 12,
              A4: "Bracket", B4: 8, C4: 2.5,
            },
          },
        ],
      },
      supportedFeatures: ["*", "SUM"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "Start each revenue formula with =.",
        "In D2 try =B2*C2, then repeat for D3 and D4.",
        "In D5 try =SUM(D2:D4).",
      ],
      checks: [
        { id: "c1", label: "D2 calculates Widget revenue (45)", target: "D2", expectedValue: 45, failureHint: "D2 should be =B2*C2, giving 45.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["*"] },
        { id: "c2", label: "D3 calculates Gadget revenue (60)", target: "D3", expectedValue: 60, failureHint: "D3 should be =B3*C3, giving 60.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["*"] },
        { id: "c3", label: "D4 calculates Bracket revenue (20)", target: "D4", expectedValue: 20, failureHint: "D4 should be =B4*C4, giving 20.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["*"] },
        { id: "c4", label: "D5 totals revenue (125)", target: "D5", expectedValue: 125, failureHint: "D5 should total the column with =SUM(D2:D4), giving 125.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["SUM"] },
      ],
    },
    {
      id: "w3-ex2",
      skillIds: ["w3.aggregates", "w3.counting"],
      title: "Summarise a data column",
      objective: "Use SUM, AVERAGE, MIN, MAX and COUNT on the same range.",
      instructions:
        "Column A holds five values. In column C, produce these summaries:\n\n- **C1**: the total\n- **C2**: the average\n- **C3**: the smallest value\n- **C4**: the largest value\n- **C5**: how many numbers there are",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 6,
            rows: 12,
            cells: { A1: 12, A2: 7, A3: 19, A4: 4, A5: 8, B1: "Total", B2: "Average", B3: "Minimum", B4: "Maximum", B5: "Count" },
          },
        ],
      },
      supportedFeatures: ["SUM", "AVERAGE", "MIN", "MAX", "COUNT"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "Each summary uses a range such as A1:A5.",
        "C1 =SUM(A1:A5), C2 =AVERAGE(A1:A5) and so on.",
      ],
      checks: [
        { id: "c1", label: "C1 totals the column (50)", target: "C1", expectedValue: 50, failureHint: "C1 should be =SUM(A1:A5), giving 50.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["SUM"] },
        { id: "c2", label: "C2 averages the column (10)", target: "C2", expectedValue: 10, failureHint: "C2 should be =AVERAGE(A1:A5), giving 10.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["AVERAGE"] },
        { id: "c3", label: "C3 finds the minimum (4)", target: "C3", expectedValue: 4, failureHint: "C3 should be =MIN(A1:A5), giving 4.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["MIN"] },
        { id: "c4", label: "C4 finds the maximum (19)", target: "C4", expectedValue: 19, failureHint: "C4 should be =MAX(A1:A5), giving 19.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["MAX"] },
        { id: "c5", label: "C5 counts the numbers (5)", target: "C5", expectedValue: 5, failureHint: "C5 should be =COUNT(A1:A5), giving 5.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["COUNT"] },
      ],
    },
    {
      id: "w3-ex3",
      skillIds: ["w3.references"],
      title: "Lock the commission rate",
      objective: "Use an absolute reference so one rate applies to every row.",
      instructions:
        "B2 holds the commission rate. In **C3:C5** calculate sales × rate, and make sure the rate reference is **absolute** so it would not shift if copied.\n\n- **C3**, **C4**, **C5**: sales × the rate in `$B$2`",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 6,
            rows: 12,
            cells: { A1: "Sales", B1: "Rate", C1: "Commission", B2: 0.2, A3: 100, A4: 250, A5: 400 },
          },
        ],
      },
      supportedFeatures: ["*", "Absolute references ($)"],
      difficulty: "stretch",
      contentVersion: 1,
      hints: [
        "In C3 try =A3*$B$2.",
        "Use $ before both the column and the row to make the reference absolute.",
      ],
      checks: [
        { id: "c1", label: "C3 is sales × rate (20) using $B$2", target: "C3", expectedValue: 20, failureHint: "C3 should be =A3*$B$2, giving 20.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["$B$2"] },
        { id: "c2", label: "C4 is sales × rate (50) using $B$2", target: "C4", expectedValue: 50, failureHint: "C4 should be =A4*$B$2, giving 50.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["$B$2"] },
        { id: "c3", label: "C5 is sales × rate (80) using $B$2", target: "C5", expectedValue: 80, failureHint: "C5 should be =A5*$B$2, giving 80.", tolerance: 0.001, requireFormula: true, formulaIncludes: ["$B$2"] },
      ],
    },
  ],
};
