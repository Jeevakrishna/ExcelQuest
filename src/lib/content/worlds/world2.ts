import type { WorldModule } from "./types";

export const world2: WorldModule = {
  world: {
    id: "world-2",
    orderIndex: 1,
    number: 2,
    title: "Formatting Mastery",
    description:
      "Make data readable and control how values are stored, displayed and validated.",
    exitCapability: "Format a dataset clearly and apply basic input controls.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w2-l1",
        worldId: "world-2",
        orderIndex: 0,
        title: "Number formats and percentages",
        description: "Separate what a value is from how it appears.",
        objectives: [
          "Explain that a format changes display, not the stored value.",
          "Recognise that 25% is stored as the number 0.25.",
        ],
        prerequisites: ["w1-l1"],
        skillIds: ["w2.number-formats"],
        estimatedMinutes: 7,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Display versus value",
            markdown:
              "A **number format** changes how a value looks, never what it stores. The value `0.25` can be shown as **25%**, as **0.25** or as **one quarter of one** — the underlying number is unchanged.\n\nThis matters: percentages are stored as decimals, so 50% is really `0.5`. When you multiply, use the decimal value.",
            keyTerms: [
              { term: "Number format", meaning: "A rule for displaying a value without changing it." },
              { term: "Percentage", meaning: "A value displayed as a fraction of 100; 25% is stored as 0.25." },
            ],
          },
          {
            type: "example",
            title: "Same value, three formats",
            columns: ["Value", "General", "Percent"],
            rows: [
              [0.25, "0.25", "25%"],
              [0.5, "0.5", "50%"],
            ],
            explanation:
              "The left column is the stored number. The right column just presents it as a percentage.",
          },
          { type: "quiz", questionId: "q-w2-percent" },
          { type: "spreadsheet", exerciseId: "w2-ex1" },
          {
            type: "summary",
            points: [
              "Formats change appearance, not the stored value.",
              "Percentages are stored as decimals: 25% is 0.25.",
            ],
          },
        ],
      },
      {
        id: "w2-l2",
        worldId: "world-2",
        orderIndex: 1,
        title: "Currency, dates and readability",
        description: "Apply consistent formats so a dataset is easy to scan.",
        objectives: [
          "Choose an appropriate number format for money and dates.",
          "Explain why consistent formatting supports analysis.",
        ],
        prerequisites: ["w2-l1"],
        skillIds: ["w2.dates", "w2.styles"],
        estimatedMinutes: 6,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 15, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Formats people can read",
            markdown:
              "Use **currency** for money, **dates** for calendar values and a consistent **decimal place count** for quantities. A right-aligned wall of numbers with two decimals is far easier to compare than a mix of formats.\n\nDates are stored as **serial numbers** — day 1 is 1 January 1900 — and the format decides whether you see `45292` or `15/01/2024`.",
            keyTerms: [
              { term: "Currency format", meaning: "Shows a currency symbol and fixed decimals." },
              { term: "Serial number", meaning: "How Excel stores a date internally." },
            ],
          },
          {
            type: "example",
            title: "A tidy table",
            columns: ["Item", "Price", "Date"],
            rows: [
              ["Notebook", "£4.50", "15 Jan 2024"],
              ["Pen", "£1.20", "15 Jan 2024"],
            ],
            explanation:
              "Money uses one currency format and dates use one date format, so the columns read cleanly.",
          },
          { type: "quiz", questionId: "q-w2-format" },
          {
            type: "summary",
            points: [
              "Match the format to the meaning: currency for money, date for calendar values.",
              "Consistent formats make comparison and analysis faster.",
            ],
          },
        ],
      },
      {
        id: "w2-l3",
        worldId: "world-2",
        orderIndex: 2,
        title: "Conditional formatting and data validation",
        description: "Guide the eye and protect data entry.",
        objectives: [
          "Describe when conditional formatting is useful.",
          "Explain how data validation restricts input.",
        ],
        prerequisites: ["w2-l2"],
        skillIds: ["w2.conditional", "w2.validation"],
        estimatedMinutes: 6,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 15, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Rules that react to data",
            markdown:
              "**Conditional formatting** changes a cell's appearance when a rule is met — for example, colouring every value below the target red.\n\n**Data validation** limits what can be typed into a cell, such as a whole number between 1 and 100 or an item from a list. Use it to stop bad data at the source.\n\n> Accessibility note: never rely on colour alone. Add an icon or text so the meaning survives for colour-blind readers and in print.",
            keyTerms: [
              { term: "Conditional formatting", meaning: "Formatting that applies only when a rule is true." },
              { term: "Data validation", meaning: "A rule that restricts what a cell accepts." },
            ],
          },
          {
            type: "example",
            title: "Highlighting below target",
            columns: ["Team", "Score", "Target"],
            rows: [
              ["Blue", 82, 80],
              ["Green", 64, 80],
            ],
            annotations: { "B2": "82 ≥ 80 — no highlight", "B3": "64 < 80 — flagged" },
            explanation:
              "A rule such as 'format cells less than the target' flags Blue's 64 instantly. Validation could also warn when a score is not a whole number.",
          },
          { type: "quiz", questionId: "q-w2-conditional" },
          {
            type: "summary",
            points: [
              "Conditional formatting highlights values that meet a rule.",
              "Data validation prevents invalid entries before they are saved.",
              "Pair colour with an icon or text, not colour alone.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w2-percent",
      type: "multiple-choice",
      skillIds: ["w2.number-formats"],
      prompt: "When you type 25% into a cell and press Enter, what number does the cell actually store?",
      options: [
        { id: "a", text: "25" },
        { id: "b", text: "0.25" },
        { id: "c", text: "2.5" },
        { id: "d", text: "\"25%\"" },
      ],
      correctOptionId: "b",
      explanation:
        "A percentage is a decimal in disguise. 25% is stored as 0.25; the % format only changes how it looks.",
      misconceptions: {
        a: "25 would be 2500%. Excel divides the percent value by 100 when storing it.",
        c: "2.5 would be 250%.",
        d: "It is stored as a number, not text.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w2-format",
      type: "multiple-choice",
      skillIds: ["w2.dates", "w2.number-formats"],
      prompt: "A cell shows 45292 instead of a date. What is the most likely reason?",
      options: [
        { id: "a", text: "The date was entered as text" },
        { id: "b", text: "The cell is using the General format, so the date's serial number is shown" },
        { id: "c", text: "Excel cannot store dates" },
        { id: "d", text: "The workbook is corrupted" },
      ],
      correctOptionId: "b",
      explanation:
        "Dates are stored as serial numbers. If the cell is set to General, you see the serial; applying a date format shows the calendar date.",
      misconceptions: {
        a: "Text would usually show the characters you typed, not a five-digit number.",
        c: "Excel stores dates as numbers, which is why a serial number appears.",
        d: "A serial number is normal behaviour, not corruption.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w2-conditional",
      type: "multiple-choice",
      skillIds: ["w2.conditional", "w2.validation"],
      prompt: "Which feature stops a user typing 'abc' into a cell that should hold a score from 1 to 100?",
      options: [
        { id: "a", text: "Conditional formatting" },
        { id: "b", text: "Data validation" },
        { id: "c", text: "Number format" },
        { id: "d", text: "Freeze panes" },
      ],
      correctOptionId: "b",
      explanation:
        "Data validation restricts what can be entered. Conditional formatting only changes appearance after a value is already there.",
      misconceptions: {
        a: "Conditional formatting reacts to values; it does not block them.",
        c: "A number format changes display; 'abc' is still accepted.",
        d: "Freeze panes only affects scrolling.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w2-ex1",
      skillIds: ["w2.number-formats"],
      title: "Store percentages correctly",
      objective: "Record percentage inputs as decimals and compute a weighted total.",
      instructions:
        "A shop applies three discounts. Enter each discount as a decimal number (25% becomes 0.25), then total the discounts.\n\n- **B1**: `0.25` for a 25% discount\n- **B2**: `0.1` for a 10% discount\n- **B3**: `0.05` for a 5% discount\n- **B4**: a formula that adds B1:B3",
      workbook: {
        sheets: [{ name: "Sheet1", columns: 6, rows: 12, cells: { A1: "Discount 1", A2: "Discount 2", A3: "Discount 3", A4: "Total" } }],
      },
      supportedFeatures: ["Typing numbers", "SUM"],
      difficulty: "intro",
      contentVersion: 1,
      hints: [
        "Type 0.25 rather than 25 for 25%.",
        "In B4 use =SUM(B1:B3).",
      ],
      checks: [
        { id: "c1", label: "B1 stores 25% as the number 0.25", target: "B1", expectedValue: 0.25, failureHint: "B1 should be the number 0.25, not 25.", tolerance: 0.0001, requireFormula: false },
        { id: "c2", label: "B2 stores 10% as 0.1", target: "B2", expectedValue: 0.1, failureHint: "B2 should be the number 0.1.", tolerance: 0.0001, requireFormula: false },
        { id: "c3", label: "B3 stores 5% as 0.05", target: "B3", expectedValue: 0.05, failureHint: "B3 should be the number 0.05.", tolerance: 0.0001, requireFormula: false },
        { id: "c4", label: "B4 totals the discounts (0.4)", target: "B4", expectedValue: 0.4, failureHint: "B4 should add B1:B3 with =SUM(B1:B3), giving 0.4.", tolerance: 0.0001, requireFormula: true, formulaIncludes: ["SUM"] },
      ],
    },
  ],
};
