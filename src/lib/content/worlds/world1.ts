import type { WorldModule } from "./types";

export const world1: WorldModule = {
  world: {
    id: "world-1",
    orderIndex: 0,
    number: 1,
    title: "Spreadsheet Foundations",
    description:
      "Learn the grid, how to address a cell and how to move around a workbook confidently.",
    exitCapability: "Navigate a workbook and identify or edit cells and ranges.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w1-l1",
        worldId: "world-1",
        orderIndex: 0,
        title: "Cells, rows and columns",
        description: "Understand the grid and how every cell gets its address.",
        objectives: [
          "Name a cell using its column letter and row number.",
          "Explain the difference between a cell, a row and a column.",
        ],
        prerequisites: [],
        skillIds: ["w1.cells", "w1.navigation"],
        estimatedMinutes: 6,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 15, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "A grid of cells",
            markdown:
              "A worksheet is a grid. Columns run across the top and are lettered **A, B, C…**. Rows run down the side and are numbered **1, 2, 3…**.\n\nWhere a column and a row meet, you get a **cell**. Every cell has an address made of its column letter followed by its row number, so column C and row 5 meet at **C5**.",
            keyTerms: [
              { term: "Cell", meaning: "The box where a column and a row meet; it holds one value." },
              { term: "Address", meaning: "The name of a cell, written as a column letter then a row number." },
              { term: "Worksheet", meaning: "One grid of cells; a workbook can hold many worksheets." },
            ],
          },
          {
            type: "example",
            title: "Reading addresses from the grid",
            description: "The Name Box (top-left) always shows the address of the active cell.",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Region", "Units", "Price"],
              ["2", "North", 120, 4.5],
              ["3", "South", 90, 4.5],
            ],
            annotations: {
              "C1": "Column C, row 1",
              "A2": "Column A, row 2",
            },
            explanation:
              "C1 is the header in the third column. A2 holds the label \u201cNorth\u201d. Notice the letter always comes before the number.",
          },
          { type: "quiz", questionId: "q-w1-address" },
          {
            type: "summary",
            points: [
              "Columns are letters, rows are numbers, and a cell is their meeting point.",
              "A cell address is written letter-first, for example B7.",
            ],
          },
        ],
      },
      {
        id: "w1-l2",
        worldId: "world-1",
        orderIndex: 1,
        title: "Navigating and selecting ranges",
        description: "Move quickly and select more than one cell at a time.",
        objectives: [
          "Move around a worksheet using the keyboard.",
          "Select a rectangular range and read its address.",
        ],
        prerequisites: ["w1-l1"],
        skillIds: ["w1.navigation", "w1.ranges"],
        estimatedMinutes: 7,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 15, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Moving and selecting",
            markdown:
              "Use the **arrow keys** to move one cell at a time and **Ctrl + arrow** to jump to the edge of a block of data.\n\nA **range** is a rectangle of cells. You write it with a colon: **A1:C3** means everything from A1 across to C3. To select it, drag with the mouse or type the range into the Name Box.",
            keyTerms: [
              { term: "Range", meaning: "A rectangular block of cells such as A1:C3." },
              { term: "Ctrl + Arrow", meaning: "Jumps to the last filled cell in a direction." },
            ],
          },
          {
            type: "example",
            title: "One range, many cells",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", 10, 20, 30],
              ["2", 40, 50, 60],
              ["3", 70, 80, 90],
            ],
            annotations: { "A1": "Top-left of A1:C3", "C3": "Bottom-right of A1:C3" },
            explanation:
              "A1:C3 contains nine cells in total: three columns wide and three rows tall.",
          },
          { type: "quiz", questionId: "q-w1-range" },
          { type: "spreadsheet", exerciseId: "w1-ex1" },
          {
            type: "summary",
            points: [
              "Ctrl + Arrow jumps to data edges; arrow keys move one cell.",
              "A range like A1:C3 selects a whole rectangle of cells.",
            ],
          },
        ],
      },
      {
        id: "w1-l3",
        worldId: "world-1",
        orderIndex: 2,
        title: "Entering and editing data",
        description: "Type values and labels, then correct mistakes cleanly.",
        objectives: [
          "Enter text and numbers into specific cells.",
          "Edit an existing cell without retyping everything.",
        ],
        prerequisites: ["w1-l2"],
        skillIds: ["w1.entry"],
        estimatedMinutes: 7,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.6, requiresPractical: true, xp: 20, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Typing values in",
            markdown:
              "Type into a cell and press **Enter** to confirm. Text lines up on the left; numbers line up on the right. That alignment is your first clue about whether Excel stored a value as text or as a number.\n\nTo change a cell, select it and either type a new value or press **F2** to edit without clearing it. **Escape** cancels an edit.",
            keyTerms: [
              { term: "F2", meaning: "Puts the active cell into edit mode." },
              { term: "Escape", meaning: "Cancels the current edit." },
            ],
          },
          {
            type: "example",
            title: "Text versus numbers",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Region", "Units"],
              ["2", "North", 120],
              ["3", "South", 90],
            ],
            annotations: { "A2": "Text aligns left", "B2": "Numbers align right" },
            explanation:
              "If a number sits on the left, Excel likely stored it as text, which can break later formulas.",
          },
          { type: "quiz", questionId: "q-w1-f2" },
          { type: "spreadsheet", exerciseId: "w1-ex2" },
          {
            type: "summary",
            points: [
              "Enter confirms a value; F2 edits in place; Escape cancels.",
              "Numbers align right, text aligns left — a quick check of data types.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w1-address",
      type: "multiple-choice",
      skillIds: ["w1.cells"],
      prompt: "Which address refers to the cell where column C meets row 5?",
      options: [
        { id: "a", text: "5C" },
        { id: "b", text: "C5" },
        { id: "c", text: "R5C3" },
        { id: "d", text: "C-5" },
      ],
      correctOptionId: "b",
      explanation:
        "A cell address is always written column letter first, then row number, so column C and row 5 is C5.",
      misconceptions: {
        a: "Row number comes after the column letter, not before.",
        c: "R5C3 is a programming style, not a spreadsheet address.",
        d: "Addresses do not use a dash.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w1-range",
      type: "multiple-choice",
      skillIds: ["w1.ranges"],
      prompt: "How many cells are selected by the range A1:C3?",
      options: [
        { id: "a", text: "3" },
        { id: "b", text: "6" },
        { id: "c", text: "9" },
        { id: "d", text: "12" },
      ],
      correctOptionId: "c",
      explanation:
        "A1:C3 is three columns wide (A, B, C) and three rows tall (1, 2, 3), so 3 × 3 = 9 cells.",
      misconceptions: {
        a: "That counts only one row or column, not the whole rectangle.",
        b: "That would be two rows; the range covers three.",
        d: "That is four rows; the range ends at row 3.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w1-f2",
      type: "multiple-choice",
      skillIds: ["w1.entry", "w1.navigation"],
      prompt: "You selected a cell that already contains a value. Which key lets you edit it without deleting it first?",
      options: [
        { id: "a", text: "F2" },
        { id: "b", text: "Enter" },
        { id: "c", text: "Delete" },
        { id: "d", text: "Ctrl + S" },
      ],
      correctOptionId: "a",
      explanation:
        "F2 places the cursor inside the existing contents so you can adjust them. Pressing Enter just confirms a value.",
      misconceptions: {
        b: "Enter confirms whatever is typed; it does not open the existing text for editing.",
        c: "Delete clears the cell.",
        d: "Ctrl + S saves the workbook.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w1-ex1",
      skillIds: ["w1.entry", "w1.cells"],
      title: "Enter cells and ranges",
      objective: "Place labels and values in the exact cells named by the instructions.",
      instructions:
        "Type each value into the cell named below, then press **Check task**.\n\n- **A1**: `Region`\n- **B1**: `Units`\n- **A2**: `North`\n- **B2**: `120`\n- **A3**: `South`\n- **B3**: `90`",
      workbook: { sheets: [{ name: "Sheet1", columns: 6, rows: 12, cells: {} }] },
      supportedFeatures: ["Typing values", "Cell addresses"],
      difficulty: "intro",
      contentVersion: 1,
      hints: [
        "Click a cell, type the value, then press Enter.",
        "Text like North goes in as typed; numbers can be typed directly.",
      ],
      checks: [
        { id: "c1", label: "A1 contains the header Region", target: "A1", expectedValue: "Region", failureHint: "A1 should contain the text Region.", tolerance: 0, requireFormula: false },
        { id: "c2", label: "B1 contains the header Units", target: "B1", expectedValue: "Units", failureHint: "B1 should contain the text Units.", tolerance: 0, requireFormula: false },
        { id: "c3", label: "A2 holds the first region", target: "A2", expectedValue: "North", failureHint: "A2 should hold the label North.", tolerance: 0, requireFormula: false },
        { id: "c4", label: "B2 holds the numeric value 120", target: "B2", expectedValue: 120, failureHint: "B2 should be the number 120, not text.", tolerance: 0, requireFormula: false },
        { id: "c5", label: "A3 holds the second region", target: "A3", expectedValue: "South", failureHint: "A3 should hold the label South.", tolerance: 0, requireFormula: false },
        { id: "c6", label: "B3 holds the numeric value 90", target: "B3", expectedValue: 90, failureHint: "B3 should be the number 90, not text.", tolerance: 0, requireFormula: false },
      ],
    },
    {
      id: "w1-ex2",
      skillIds: ["w1.entry"],
      title: "Fix a small data-entry mistake",
      objective: "Correct existing values using editing rather than clearing everything.",
      instructions:
        "The starting sheet has two typos. Correct them and add the missing row.\n\n- **B2** should be `120` (currently wrong)\n- **A3** should be `South` (currently misspelled)\n- **B4** should be `150`",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 6,
            rows: 12,
            cells: {
              A1: "Region",
              B1: "Units",
              A2: "North",
              B2: 12,
              A3: "Souht",
            },
          },
        ],
      },
      supportedFeatures: ["Typing values", "Editing cells"],
      difficulty: "intro",
      contentVersion: 1,
      hints: ["Select the cell and type the corrected value.", "The typo Souht should read South."],
      checks: [
        { id: "c1", label: "B2 corrected to 120", target: "B2", expectedValue: 120, failureHint: "B2 should be 120, not 12.", tolerance: 0, requireFormula: false },
        { id: "c2", label: "A3 corrected to South", target: "A3", expectedValue: "South", failureHint: "A3 should read South.", tolerance: 0, requireFormula: false },
        { id: "c3", label: "B4 added as 150", target: "B4", expectedValue: 150, failureHint: "Add 150 in B4.", tolerance: 0, requireFormula: false },
      ],
    },
  ],
};
