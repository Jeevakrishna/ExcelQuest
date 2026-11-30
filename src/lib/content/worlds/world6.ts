import type { WorldModule } from "./types";

export const world6: WorldModule = {
  world: {
    id: "world-6",
    orderIndex: 5,
    number: 6,
    title: "Text, Date & Dynamic Array Functions",
    description: "Reshape text and dates and return dynamic results.",
    exitCapability: "Transform text/date values and create dynamic results.",
    availabilityNotes: [
      "UNIQUE and SORT require Microsoft 365 or Excel 2021 or later.",
    ],
    contentVersion: 1,
    lessons: [
      {
        id: "w6-l1",
        worldId: "world-6",
        orderIndex: 0,
        title: "Text functions",
        description: "Split, case-change and join text values.",
        objectives: [
          "Extract parts of a text value with LEFT, RIGHT and MID.",
          "Join and clean text with CONCAT and TEXTJOIN.",
        ],
        prerequisites: ["w5-l3"],
        skillIds: ["w6.text"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Cutting and building text",
            markdown:
              "Text functions treat characters as positions.\n\n- `LEFT(text, n)` takes the first n characters.\n- `RIGHT(text, n)` takes the last n characters.\n- `MID(text, start, n)` takes n characters starting at position `start`.\n- `LEN(text)` counts the characters.\n- `UPPER` / `LOWER` change case and `TRIM` removes extra spaces.\n- `CONCAT` joins values with no separator; `TEXTJOIN` joins with a **delimiter** you choose, such as a space.",
            keyTerms: [
              { term: "LEFT/RIGHT/MID", meaning: "Functions that extract a fixed number of characters from a text value." },
              { term: "CONCAT", meaning: "Joins several text values into one with no separator." },
              { term: "TEXTJOIN", meaning: "Joins text values with a chosen delimiter between them." },
            ],
          },
          {
            type: "example",
            title: "Splitting a product code",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Code", "Prefix", "Digits"],
              ["2", "AB-1234", "=LEFT(A2,2) → AB", "=MID(A2,4,4) → 1234"],
            ],
            annotations: {
              "B2": "LEFT reads the first 2 characters",
              "C2": "MID starts at the 4th character and reads 4, skipping the dash",
            },
            explanation:
              "The dash sits at position 3, so the digits begin at position 4. Changing the start position changes which part you extract.",
          },
          { type: "quiz", questionId: "q-w6-text-1" },
          { type: "quiz", questionId: "q-w6-text-2" },
          { type: "quiz", questionId: "q-w6-text-3" },
          { type: "spreadsheet", exerciseId: "w6-ex1" },
          {
            type: "summary",
            points: [
              "LEFT, RIGHT and MID extract characters by position.",
              "TEXTJOIN joins values with a delimiter; CONCAT joins without one.",
            ],
          },
        ],
      },
      {
        id: "w6-l2",
        worldId: "world-6",
        orderIndex: 1,
        title: "Date functions",
        description: "Build dates and pull out their parts.",
        objectives: [
          "Build a date with DATE from year, month and day.",
          "Extract the year, month and day from a date and use TODAY.",
        ],
        prerequisites: ["w6-l1"],
        skillIds: ["w6.dates"],
        estimatedMinutes: 7,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Building and taking apart dates",
            markdown:
              "Excel stores a date as a number, so real dates sort and calculate correctly.\n\n- `=DATE(2025,3,14)` builds the date 14 March 2025 from its parts.\n- `=YEAR(date)`, `=MONTH(date)` and `=DAY(date)` return the number of that part.\n- `=TODAY()` returns the current date and updates each time the sheet recalculates.\n\nUse DATE rather than typing dates as text, because text dates do not sort or add correctly.",
            keyTerms: [
              { term: "DATE", meaning: "Builds a date from a year, month and day." },
              { term: "YEAR/MONTH/DAY", meaning: "Return the number of the named part of a date." },
              { term: "TODAY", meaning: "Returns the current date." },
            ],
          },
          {
            type: "example",
            title: "One date, several parts",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Formula", "Result"],
              ["2", "=DATE(2025,3,14)", "14 Mar 2025"],
              ["3", "=YEAR(DATE(2025,3,14))", 2025],
              ["4", "=MONTH(DATE(2025,3,14))", 3],
              ["5", "=DAY(DATE(2025,3,14))", 14],
            ],
            annotations: {
              "A2": "DATE assembles a real date value from year, month and day",
            },
            explanation:
              "YEAR, MONTH and DAY peel one numbered part off a date so you can group or filter by it.",
          },
          { type: "quiz", questionId: "q-w6-date-1" },
          { type: "quiz", questionId: "q-w6-date-2" },
          { type: "quiz", questionId: "q-w6-date-3" },
          {
            type: "summary",
            points: [
              "DATE builds a real date from year, month and day.",
              "YEAR, MONTH and DAY extract a single part; TODAY returns the current date.",
            ],
          },
        ],
      },
      {
        id: "w6-l3",
        worldId: "world-6",
        orderIndex: 2,
        title: "Dynamic arrays: UNIQUE and SORT",
        description: "Return lists that spill automatically.",
        objectives: [
          "Use UNIQUE to return the distinct values of a range.",
          "Use SORT to return the values of a range in order.",
        ],
        prerequisites: ["w6-l2"],
        skillIds: ["w6.dynamic"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Formulas that spill",
            markdown:
              "A **dynamic array** function returns several values, not one. The result **spills** into the cells below (or beside) the formula, and the whole block resizes as the input range changes.\n\n- `=UNIQUE(A2:A6)` returns each distinct value once, in the order first seen.\n- `=SORT(B2:B5)` returns the same values sorted; ascending is the default.\n\nDynamic arrays are available in **Microsoft 365 and Excel 2021 or later**. Keep the spill area empty, because existing data behind it blocks the spill.",
            keyTerms: [
              { term: "Dynamic array", meaning: "A formula whose many results spill into neighbouring cells." },
              { term: "Spill", meaning: "The automatic filling of cells around a dynamic array formula." },
              { term: "UNIQUE", meaning: "Returns the distinct values of a range." },
            ],
          },
          {
            type: "example",
            title: "Distinct colours",
            columns: ["", "A"],
            rows: [
              ["1", "Colour"],
              ["2", "Red"],
              ["3", "Blue"],
              ["4", "Red"],
              ["5", "Green"],
              ["6", "Blue"],
              ["7", "=UNIQUE(A2:A6) → Red, Blue, Green (spills down)"],
            ],
            explanation:
              "UNIQUE keeps the first Red, skips the repeated Red and Blue, and returns Red, Blue and Green down the spill range.",
          },
          { type: "quiz", questionId: "q-w6-dynamic-1" },
          { type: "quiz", questionId: "q-w6-dynamic-2" },
          { type: "quiz", questionId: "q-w6-dynamic-3" },
          {
            type: "summary",
            points: [
              "UNIQUE returns each distinct value once; SORT returns values in order.",
              "Dynamic array results spill into the empty cells around the formula.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w6-text-1",
      type: "multiple-choice",
      skillIds: ["w6.text"],
      prompt: "Cell A2 contains the code AB-1234. What does the formula return?",
      stimulus: "=MID(A2,4,4)  with A2 = AB-1234",
      options: [
        { id: "a", text: "1234" },
        { id: "b", text: "AB-1" },
        { id: "c", text: "1" },
        { id: "d", text: "AB-1234" },
      ],
      correctOptionId: "a",
      explanation:
        "MID starts at position 4, which is the character 1, and takes 4 characters, returning 1234.",
      misconceptions: {
        b: "This would start at position 1, not 4.",
        c: "The length argument is 4, so more than one character is returned.",
        d: "MID returns a section of the text, not the whole value.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w6-text-2",
      type: "multiple-choice",
      skillIds: ["w6.text"],
      prompt: "Which formula joins the contents of A2, B2 and C2 with a single space between each value?",
      options: [
        { id: "a", text: "=TEXTJOIN(\" \",TRUE,A2:C2)" },
        { id: "b", text: "=SUM(A2:C2)" },
        { id: "c", text: "=LEFT(A2:C2,1)" },
        { id: "d", text: "=CONCAT(A2:C2)" },
      ],
      correctOptionId: "a",
      explanation:
        "TEXTJOIN takes a delimiter as its first argument, so \" \" places a space between the joined values.",
      misconceptions: {
        b: "SUM adds numbers; it does not join text.",
        c: "LEFT takes characters from one text value, not a range of cells.",
        d: "CONCAT joins the values but inserts no space between them.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w6-text-3",
      type: "fill-formula",
      skillIds: ["w6.text"],
      prompt:
        "Cell A2 holds the full code \"AB-1234\". Write a formula that returns just the first two characters, \"AB\".",
      stimulus: "A2 = AB-1234",
      accepted: ["=LEFT(A2,2)"],
      explanation: "LEFT(text, n) returns the first n characters, so LEFT(A2,2) gives \"AB\".",
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w6-date-1",
      type: "multiple-choice",
      skillIds: ["w6.dates"],
      prompt: "What does this formula return?",
      stimulus: "=DATE(2025,3,14)",
      options: [
        { id: "a", text: "A date representing 14 March 2025" },
        { id: "b", text: "The text \"2025-3-14\"" },
        { id: "c", text: "The number 143" },
        { id: "d", text: "#VALUE!" },
      ],
      correctOptionId: "a",
      explanation:
        "DATE assembles a real date value from the year, month and day arguments, giving 14 March 2025.",
      misconceptions: {
        b: "DATE returns a real date, not text.",
        c: "DATE builds a date; it does not merge the parts into one number like that.",
        d: "The arguments are valid, so there is no error.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w6-date-2",
      type: "multiple-choice",
      skillIds: ["w6.dates"],
      prompt: "What does this formula return?",
      stimulus: "=YEAR(DATE(2025,3,14))",
      options: [
        { id: "a", text: "2025" },
        { id: "b", text: "3" },
        { id: "c", text: "14" },
        { id: "d", text: "14 Mar 2025" },
      ],
      correctOptionId: "a",
      explanation: "YEAR extracts the year from a date, so it returns 2025.",
      misconceptions: {
        b: "3 is the month, which MONTH would return.",
        c: "14 is the day, which DAY would return.",
        d: "YEAR returns a number, not a formatted date.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w6-date-3",
      type: "multiple-choice",
      skillIds: ["w6.dates"],
      prompt: "What does this formula return?",
      stimulus: "=YEAR(TODAY())",
      options: [
        { id: "a", text: "The current year as a number" },
        { id: "b", text: "Today's full date" },
        { id: "c", text: "The first day of the current year" },
        { id: "d", text: "#VALUE!" },
      ],
      correctOptionId: "a",
      explanation:
        "TODAY returns the current date, and YEAR then takes just the year number from it.",
      misconceptions: {
        b: "TODAY alone returns the full date; YEAR keeps only the year.",
        c: "YEAR extracts the year, it does not build a date.",
        d: "TODAY and YEAR are both valid, so there is no error.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w6-dynamic-1",
      type: "multiple-choice",
      skillIds: ["w6.dynamic"],
      prompt: "A2:A6 holds Red, Blue, Red, Green, Blue. What does the formula return?",
      stimulus: "=UNIQUE(A2:A6)",
      options: [
        { id: "a", text: "A vertical list: Red, Blue, Green" },
        { id: "b", text: "The number 3" },
        { id: "c", text: "Red, Red, Blue, Blue, Green" },
        { id: "d", text: "#VALUE!" },
      ],
      correctOptionId: "a",
      explanation:
        "UNIQUE returns each distinct value once, in first-seen order: Red, Blue then Green.",
      misconceptions: {
        b: "UNIQUE returns the values, not a count.",
        c: "UNIQUE removes the repeated values.",
        d: "UNIQUE works with text as well as numbers.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w6-dynamic-2",
      type: "multiple-choice",
      skillIds: ["w6.dynamic"],
      prompt: "Which statement about a dynamic array formula is correct?",
      options: [
        { id: "a", text: "It returns a single value that you must copy down yourself" },
        { id: "b", text: "It spills its results into neighbouring cells automatically" },
        { id: "c", text: "It needs Ctrl+Shift+Enter to work" },
        { id: "d", text: "It only works with numbers" },
      ],
      correctOptionId: "b",
      explanation:
        "A dynamic array fills the cells below or beside the formula by itself, and resizes when the input changes.",
      misconceptions: {
        a: "Spilled formulas do not need to be copied down.",
        c: "Ctrl+Shift+Enter belonged to older array formulas; dynamic arrays spill on their own.",
        d: "Dynamic arrays work with text as well as numbers.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w6-dynamic-3",
      type: "multiple-choice",
      skillIds: ["w6.dynamic"],
      prompt: "B2:B5 holds 40, 10, 30, 20. In what order does the formula return the values?",
      stimulus: "=SORT(B2:B5)",
      options: [
        { id: "a", text: "10, 20, 30, 40" },
        { id: "b", text: "40, 30, 20, 10" },
        { id: "c", text: "40, 10, 30, 20" },
        { id: "d", text: "#VALUE!" },
      ],
      correctOptionId: "a",
      explanation:
        "SORT orders values ascending by default, so it returns 10, 20, 30, 40.",
      misconceptions: {
        b: "Descending order needs a second argument; the default is ascending.",
        c: "SORT reorders the values rather than returning them unchanged.",
        d: "SORT handles numbers without error.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w6-ex1",
      skillIds: ["w6.text"],
      title: "Split and reformat a code",
      objective: "Use LEFT, MID and UPPER to extract parts of a product code.",
      instructions:
        "Cell **A2** holds a product code in the form `AB-1234`. In row 2, extract parts of it:\n\n- **B2**: the two-letter prefix\n- **C2**: the four-digit number\n- **D2**: the whole code in uppercase",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 8,
            rows: 20,
            cells: {
              A1: "Code", B1: "Prefix", C1: "Digits", D1: "Upper",
              A2: "AB-1234",
            },
          },
        ],
      },
      supportedFeatures: ["LEFT", "MID", "UPPER"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "B2 uses =LEFT(A2,2).",
        "C2 uses =MID(A2,4,4) to start after the dash.",
        "D2 uses =UPPER(A2).",
      ],
      checks: [
        { id: "c1", label: "B2 extracts the prefix (AB)", target: "B2", expectedValue: "AB", tolerance: 0, requireFormula: true, formulaIncludes: ["LEFT"], failureHint: "B2 should be =LEFT(A2,2), giving AB.", },
        { id: "c2", label: "C2 extracts the digits (1234)", target: "C2", expectedValue: "1234", tolerance: 0, requireFormula: true, formulaIncludes: ["MID"], failureHint: "C2 should be =MID(A2,4,4), giving 1234.", },
        { id: "c3", label: "D2 shows the code in uppercase (AB-1234)", target: "D2", expectedValue: "AB-1234", tolerance: 0, requireFormula: true, formulaIncludes: ["UPPER"], failureHint: "D2 should be =UPPER(A2), giving AB-1234.", },
      ],
    },
  ],
};
