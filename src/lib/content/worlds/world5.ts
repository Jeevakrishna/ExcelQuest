import type { WorldModule } from "./types";

export const world5: WorldModule = {
  world: {
    id: "world-5",
    orderIndex: 4,
    number: 5,
    title: "Lookup Specialist",
    description: "Retrieve the right record from a reference table.",
    exitCapability: "Retrieve the correct record from a reference table.",
    availabilityNotes: [
      "XLOOKUP requires Microsoft 365 or Excel 2021 or later.",
    ],
    contentVersion: 1,
    lessons: [
      {
        id: "w5-l1",
        worldId: "world-5",
        orderIndex: 0,
        title: "VLOOKUP with an exact match",
        description: "Find a value in the first column and return another column.",
        objectives: [
          "Use VLOOKUP to return a value from a reference table by exact match.",
          "Explain what the column index and the exact-match argument control.",
        ],
        prerequisites: ["w4-l3"],
        skillIds: ["w5.vlookup"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Finding a record by its key",
            markdown:
              "**VLOOKUP** searches the **first column** of a range for a lookup value, then returns a value from the same row.\n\nThe syntax is `=VLOOKUP(lookup_value, table_range, column_index, match_type)`.\n\n- `lookup_value` is what you search for.\n- `table_range` must start at the key column.\n- `column_index` counts from the left of the range (1 is the key column).\n- `match_type` FALSE (or 0) forces an **exact match**, which is what you almost always want.",
            keyTerms: [
              { term: "Lookup value", meaning: "The value you search for in the first column." },
              { term: "Column index", meaning: "The position of the returned column within the table range, starting at 1." },
              { term: "Exact match", meaning: "The FALSE (or 0) setting that requires an identical value." },
            ],
          },
          {
            type: "example",
            title: "Price from a code",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Code", "Price", ""],
              ["2", "P-100", 25, ""],
              ["3", "P-200", 40, ""],
              ["4", "P-300", 15, ""],
              ["5", "=VLOOKUP(\"P-200\",A2:B4,2,FALSE) → 40", "", ""],
            ],
            annotations: {
              "A5": "P-200 is in row 3; column 2 of the range is Price, so the result is 40",
            },
            explanation:
              "VLOOKUP finds the key in the first column and returns the value from column 2 of the same row.",
          },
          { type: "quiz", questionId: "q-w5-vlookup-1" },
          { type: "quiz", questionId: "q-w5-vlookup-2" },
          { type: "quiz", questionId: "q-w5-vlookup-3" },
          { type: "spreadsheet", exerciseId: "w5-ex1" },
          {
            type: "summary",
            points: [
              "VLOOKUP searches the first column of the range and returns a numbered column.",
              "Use FALSE (or 0) as the last argument to require an exact match.",
            ],
          },
        ],
      },
      {
        id: "w5-l2",
        worldId: "world-5",
        orderIndex: 1,
        title: "INDEX and MATCH together",
        description: "Look up a value in any direction.",
        objectives: [
          "Use MATCH to find the position of a value in a range.",
          "Combine INDEX and MATCH to return a value from any column.",
        ],
        prerequisites: ["w5-l1"],
        skillIds: ["w5.index-match"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Position, then value",
            markdown:
              "`MATCH` returns the **position** of a value inside a range. `INDEX` returns the value at a given position inside a range. Used together they can look in any direction, including to the left of the key.\n\n- `=MATCH(\"P-300\",A2:A4,0)` returns 3 because P-300 is the third item.\n- `=INDEX(B2:B4,3)` returns the third value of B2:B4.\n\nCombined, `=INDEX(B2:B4,MATCH(\"P-300\",A2:A4,0))` returns the price for P-300. The `0` in MATCH means exact match.",
            keyTerms: [
              { term: "MATCH", meaning: "Returns the position of a value within a range." },
              { term: "INDEX", meaning: "Returns the value at a given position within a range." },
            ],
          },
          {
            type: "example",
            title: "Position then value",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Code", "Price", ""],
              ["2", "P-100", 25, ""],
              ["3", "P-200", 40, ""],
              ["4", "P-300", 15, ""],
              ["5", "=MATCH(\"P-300\",A2:A4,0) → 3", "=INDEX(B2:B4,3) → 15", ""],
            ],
            annotations: {
              "A5": "MATCH reports that P-300 sits at position 3",
              "B5": "INDEX then returns the third value of the price range, 15",
            },
            explanation:
              "Adjusting the MATCH range lets the pair search a different column than the one it returns, unlike VLOOKUP.",
          },
          { type: "quiz", questionId: "q-w5-index-match-1" },
          { type: "quiz", questionId: "q-w5-index-match-2" },
          {
            type: "summary",
            points: [
              "MATCH finds a position; INDEX returns the value at that position.",
              "INDEX plus MATCH can look in any direction, not just to the right.",
            ],
          },
        ],
      },
      {
        id: "w5-l3",
        worldId: "world-5",
        orderIndex: 2,
        title: "XLOOKUP and handling lookup errors",
        description: "A modern lookup, and what to do when nothing matches.",
        objectives: [
          "Use XLOOKUP to return a value from a chosen column with a built-in not-found result.",
          "Recognise #N/A and hide it with IFERROR.",
        ],
        prerequisites: ["w5-l2"],
        skillIds: ["w5.xlookup", "w5.errors"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "XLOOKUP and not-found values",
            markdown:
              "**XLOOKUP** takes the lookup value, the range to search and the range to return: `=XLOOKUP(lookup_value, lookup_range, return_range, [if_not_found])`. It matches exactly by default and can return a column to the left or right of the key.\n\nXLOOKUP is available in **Microsoft 365 and Excel 2021 or later**. In older versions use VLOOKUP or INDEX plus MATCH.\n\nWhen a lookup finds nothing, VLOOKUP returns **#N/A**. Wrap a lookup in `=IFERROR(lookup, \"Not found\")` to show a friendly message instead of an error.",
            keyTerms: [
              { term: "XLOOKUP", meaning: "A modern lookup that returns a chosen range and supports a not-found result." },
              { term: "#N/A", meaning: "The error shown when a lookup cannot find the value." },
              { term: "IFERROR", meaning: "Replaces an error result with a value you supply." },
            ],
          },
          {
            type: "example",
            title: "XLOOKUP returns the price directly",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Code", "Price", ""],
              ["2", "P-100", 25, ""],
              ["3", "P-200", 40, ""],
              ["4", "P-300", 15, ""],
              ["5", "=XLOOKUP(\"P-300\",A2:A4,B2:B4) → 15", "", ""],
            ],
            annotations: {
              "A5": "XLOOKUP searches A2:A4 and returns the matching entry from B2:B4, giving 15",
            },
            explanation:
              "There is no column index to count: you name the return range directly. Add a fourth argument to replace a not-found #N/A.",
          },
          { type: "quiz", questionId: "q-w5-xlookup-1" },
          { type: "quiz", questionId: "q-w5-xlookup-2" },
          { type: "quiz", questionId: "q-w5-errors-1" },
          {
            type: "summary",
            points: [
              "XLOOKUP names the return range directly and matches exactly by default.",
              "IFERROR turns a not-found #N/A into a message you choose.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w5-vlookup-1",
      type: "multiple-choice",
      skillIds: ["w5.vlookup"],
      prompt:
        "The table below sits in A1:B4 (headers in row 1). What does the formula return?",
      stimulus: "Code | Price\nP-100 | 25\nP-200 | 40\nP-300 | 15\n\n=VLOOKUP(\"P-200\",A2:B4,2,FALSE)",
      options: [
        { id: "a", text: "25" },
        { id: "b", text: "40" },
        { id: "c", text: "15" },
        { id: "d", text: "#N/A" },
      ],
      correctOptionId: "b",
      explanation:
        "P-200 is found in the first column of A2:B4, and column 2 of that range is Price, which is 40.",
      misconceptions: {
        a: "25 belongs to P-100, not P-200.",
        c: "15 belongs to P-300.",
        d: "P-200 exists in the table, so there is no #N/A.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w5-vlookup-2",
      type: "multiple-choice",
      skillIds: ["w5.vlookup"],
      prompt: "In VLOOKUP, what does a last argument of FALSE (or 0) mean?",
      options: [
        { id: "a", text: "Return an approximate match" },
        { id: "b", text: "Return only an exact match" },
        { id: "c", text: "Return the first column of the table" },
        { id: "d", text: "Ignore the table range" },
      ],
      correctOptionId: "b",
      explanation:
        "FALSE (or 0) requires the lookup value to match exactly. TRUE (or 1) allows an approximate match.",
      misconceptions: {
        a: "TRUE or 1 requests an approximate match.",
        c: "The column to return is set by the third argument.",
        d: "The second argument always gives the table range.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w5-vlookup-3",
      type: "fill-formula",
      skillIds: ["w5.vlookup"],
      prompt:
        "In the table A1:B4 (headers in row 1), write a formula in D2 that returns the price for the code in C2 using an exact-match VLOOKUP.",
      stimulus: "Code | Price\nP-100 | 25\nP-200 | 40\nP-300 | 15",
      accepted: [
        "=VLOOKUP(C2,A2:B4,2,FALSE)",
        "=VLOOKUP(C2,A2:B4,2,0)",
        "=VLOOKUP(C2,$A$2:$B$4,2,FALSE)",
        "=VLOOKUP(C2,$A$2:$B$4,2,0)",
      ],
      explanation:
        "VLOOKUP searches the first column of A2:B4 for the code in C2; column 2 of the range is Price. FALSE forces an exact match.",
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w5-index-match-1",
      type: "multiple-choice",
      skillIds: ["w5.index-match"],
      prompt:
        "You must look up a price by product code, but the code column sits to the RIGHT of the price. Which approach works?",
      options: [
        { id: "a", text: "VLOOKUP with the price as its first column" },
        { id: "b", text: "INDEX with MATCH, because MATCH finds the position and INDEX returns that position from any range" },
        { id: "c", text: "VLOOKUP with a negative column index" },
        { id: "d", text: "COUNTIF over the two columns" },
      ],
      correctOptionId: "b",
      explanation:
        "VLOOKUP can only return columns to the right of the lookup column. INDEX with MATCH separates the search range from the return range, so it works in any direction.",
      misconceptions: {
        a: "VLOOKUP searches its first column and can only return columns to the right of it.",
        c: "VLOOKUP column indexes are positive and cannot be negative.",
        d: "COUNTIF counts matches; it does not retrieve a value.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w5-index-match-2",
      type: "multiple-choice",
      skillIds: ["w5.index-match"],
      prompt: "What does the formula below return?",
      stimulus: "A2:A4 = P-100, P-200, P-300 ; B2:B4 = 25, 40, 15\n=INDEX(B2:B4,MATCH(\"P-300\",A2:A4,0))",
      options: [
        { id: "a", text: "25" },
        { id: "b", text: "40" },
        { id: "c", text: "15" },
        { id: "d", text: "#N/A" },
      ],
      correctOptionId: "c",
      explanation:
        "MATCH finds P-300 at position 3, and INDEX returns the third value of B2:B4, which is 15.",
      misconceptions: {
        a: "P-300 is the third entry, not the first.",
        b: "40 belongs to P-200.",
        d: "P-300 exists, so MATCH does not fail.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w5-xlookup-1",
      type: "multiple-choice",
      skillIds: ["w5.xlookup"],
      prompt: "What does this XLOOKUP return?",
      stimulus: "A2:A4 = P-100, P-200, P-300 ; B2:B4 = 25, 40, 15\n=XLOOKUP(\"P-200\",A2:A4,B2:B4)",
      options: [
        { id: "a", text: "25" },
        { id: "b", text: "40" },
        { id: "c", text: "15" },
        { id: "d", text: "#N/A" },
      ],
      correctOptionId: "b",
      explanation:
        "XLOOKUP finds P-200 in the lookup range and returns the matching entry from the return range, which is 40.",
      misconceptions: {
        a: "25 matches P-100.",
        c: "15 matches P-300.",
        d: "XLOOKUP matches exactly by default, and P-200 exists.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w5-xlookup-2",
      type: "multiple-choice",
      skillIds: ["w5.xlookup"],
      prompt: "What is a key advantage of XLOOKUP over VLOOKUP?",
      options: [
        { id: "a", text: "It is available in every version of Excel" },
        { id: "b", text: "It can return a range in any direction and accepts a not-found result argument" },
        { id: "c", text: "It only works with numbers" },
        { id: "d", text: "It replaces SUM for totals" },
      ],
      correctOptionId: "b",
      explanation:
        "XLOOKUP names the return range directly, so it can look left or right, and its fourth argument replaces a not-found #N/A.",
      misconceptions: {
        a: "XLOOKUP requires Microsoft 365 or Excel 2021 or later.",
        c: "XLOOKUP handles text and numbers equally.",
        d: "XLOOKUP retrieves a value; it is not an aggregation function.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w5-errors-1",
      type: "multiple-choice",
      skillIds: ["w5.errors"],
      prompt:
        "A VLOOKUP cannot find its code and shows #N/A. Which formula hides the error and shows \"Not found\" instead?",
      options: [
        { id: "a", text: "=IFERROR(VLOOKUP(C2,A2:B4,2,FALSE),\"Not found\")" },
        { id: "b", text: "=IF(VLOOKUP(C2,A2:B4,2,FALSE),\"Not found\")" },
        { id: "c", text: "=VLOOKUP(C2,A2:B4,2,FALSE,\"Not found\")" },
        { id: "d", text: "=SUM(VLOOKUP(C2,A2:B4,2,FALSE))" },
      ],
      correctOptionId: "a",
      explanation:
        "IFERROR evaluates the lookup and, only if it errors, returns the second argument instead of the error.",
      misconceptions: {
        b: "IF would still evaluate the failing lookup and can pass the error through.",
        c: "VLOOKUP has four arguments; a not-found message is not one of them.",
        d: "SUM cannot replace an error with text.",
      },
      difficulty: "stretch",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w5-ex1",
      skillIds: ["w5.vlookup"],
      title: "Look up prices by code",
      objective: "Use VLOOKUP with an exact match to return a price from a reference table.",
      instructions:
        "Columns A and B hold a price list. In column **E**, write a VLOOKUP that returns the price for the code shown in column D. Use an **exact match**.\n\n- **E2**: price for the code in D2\n- **E3**: price for the code in D3",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 8,
            rows: 20,
            cells: {
              A1: "Code", B1: "Price",
              A2: "P-100", B2: 25,
              A3: "P-200", B3: 40,
              A4: "P-300", B4: 15,
              A5: "P-400", B5: 60,
              D1: "Lookup", E1: "Result",
              D2: "P-200",
              D3: "P-400",
            },
          },
        ],
      },
      supportedFeatures: ["VLOOKUP"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "Start the formula with =VLOOKUP(",
        "The lookup value is D2 and the table range is A2:B5.",
        "Use 2 for the price column and FALSE for an exact match.",
      ],
      checks: [
        { id: "c1", label: "E2 returns the price for P-200 (40)", target: "E2", expectedValue: 40, tolerance: 0.001, requireFormula: true, formulaIncludes: ["VLOOKUP"], failureHint: "E2 should be =VLOOKUP(D2,$A$2:$B$5,2,FALSE), giving 40.", },
        { id: "c2", label: "E3 returns the price for P-400 (60)", target: "E3", expectedValue: 60, tolerance: 0.001, requireFormula: true, formulaIncludes: ["VLOOKUP"], failureHint: "E3 should be =VLOOKUP(D3,$A$2:$B$5,2,FALSE), giving 60.", },
      ],
    },
  ],
};
