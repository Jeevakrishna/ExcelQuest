import type { WorldModule } from "./types";

export const world7: WorldModule = {
  world: {
    id: "world-7",
    orderIndex: 6,
    number: 7,
    title: "Data Cleaning & Analysis",
    description: "Turn messy data into a trustworthy dataset.",
    exitCapability: "Clean a messy dataset and explain the changes.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w7-l1",
        worldId: "world-7",
        orderIndex: 0,
        title: "Removing duplicates and sorting/filtering",
        description: "Reduce repeated rows and put the list in order.",
        objectives: [
          "Identify duplicate records and remove repeated rows.",
          "Sort a whole table and filter it to the rows of interest.",
        ],
        prerequisites: ["w6-l3"],
        skillIds: ["w7.duplicates", "w7.sort-filter"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Duplicates, sorting and filtering",
            markdown:
              "A **duplicate** is a row that repeats an identifier you expected to be unique. Counting each value helps spot them: `=COUNTIF(A2:A10,A2)` tells you how many times the value in A2 appears.\n\nRemoving duplicates keeps the first occurrence of each row and deletes the rest; decide which columns define a duplicate before you run it.\n\n**Sorting** reorders rows by one or more columns. Always select the whole table first so each row stays together. **Filtering** hides rows that fail a condition, leaving only the records you need.",
            keyTerms: [
              { term: "Duplicate", meaning: "A row that repeats another record's key." },
              { term: "Sort", meaning: "Rearranging rows by the values in one or more columns." },
              { term: "Filter", meaning: "Showing only the rows that meet a condition." },
            ],
          },
          {
            type: "example",
            title: "Spotting repeated order ids",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Order ID", "Notes"],
              ["2", "101", "keep"],
              ["3", "102", "keep"],
              ["4", "101", "duplicate"],
              ["5", "103", "keep"],
              ["6", "102", "duplicate"],
            ],
            annotations: {
              "A4": "101 already appeared in row 2",
              "A6": "102 already appeared in row 3",
            },
            explanation:
              "Rows 4 and 6 repeat earlier order ids. Removing duplicates would keep rows 2, 3 and 5 and drop the repeats.",
          },
          { type: "quiz", questionId: "q-w7-dupes-1" },
          { type: "quiz", questionId: "q-w7-countif-dupes-1" },
          { type: "quiz", questionId: "q-w7-sort-1" },
          {
            type: "summary",
            points: [
              "COUNTIF helps reveal how many times each value repeats.",
              "Removing duplicates keeps the first occurrence of each row.",
              "Select the whole table before sorting so rows stay intact.",
            ],
          },
        ],
      },
      {
        id: "w7-l2",
        worldId: "world-7",
        orderIndex: 1,
        title: "Data-quality checks",
        description: "Find blanks and values stored the wrong way.",
        objectives: [
          "Detect blank cells and text-vs-number problems in a column.",
          "Explain how a data-quality check protects later calculations.",
        ],
        prerequisites: ["w7-l1"],
        skillIds: ["w7.quality"],
        estimatedMinutes: 7,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Checking the data before you trust it",
            markdown:
              "Clean data needs three quick checks.\n\n- **Blanks**: `=COUNTBLANK(A2:A11)` counts empty cells that may hide missing values.\n- **Text stored as numbers**: numbers align to the right, text to the left. If `COUNT` is smaller than `COUNTA` on the same range, some numbers are stored as text and will not add up.\n- **Inconsistent values**: variations such as \"North\", \"north\" or \"N. \" split one category into several. `TRIM` and `UPPER` help standardise them.",
            keyTerms: [
              { term: "COUNTBLANK", meaning: "Counts empty cells in a range." },
              { term: "Text stored as numbers", meaning: "Digits entered as text, which align left and break arithmetic." },
              { term: "Consistency", meaning: "Using one spelling and format for each category." },
            ],
          },
          {
            type: "example",
            title: "Small checks, big clues",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Cell", "Value"],
              ["2", "A2", "120 (number)"],
              ["3", "A3", "\"120\" (text)"],
              ["4", "A4", "(blank)"],
              ["5", "=COUNT(A2:A4) → 1, =COUNTA(A2:A4) → 2, =COUNTBLANK(A2:A4) → 1", ""],
            ],
            annotations: {
              "A3": "Left-aligned text that only looks like a number",
              "A4": "An empty cell that hides a missing value",
            },
            explanation:
              "COUNT is smaller than COUNTA, so one number is stored as text. COUNTBLANK finds the empty cell that must be filled before totalling.",
          },
          { type: "quiz", questionId: "q-w7-quality-1" },
          { type: "quiz", questionId: "q-w7-quality-2" },
          { type: "quiz", questionId: "q-w7-quality-3" },
          {
            type: "summary",
            points: [
              "COUNTBLANK reveals missing values before they distort a total.",
              "When COUNT is below COUNTA, some numbers are stored as text.",
              "Standardising spelling and case keeps one category from splitting in two.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w7-dupes-1",
      type: "multiple-choice",
      skillIds: ["w7.duplicates"],
      prompt:
        "A list of order ids reads 101, 102, 101, 103, 102. Remove Duplicates keeps the first occurrence of each value. How many rows remain?",
      options: [
        { id: "a", text: "3" },
        { id: "b", text: "2" },
        { id: "c", text: "5" },
        { id: "d", text: "1" },
      ],
      correctOptionId: "a",
      explanation:
        "The distinct ids are 101, 102 and 103, so three rows remain after the repeats are removed.",
      misconceptions: {
        b: "There are three distinct ids, not two.",
        c: "The repeated rows are removed, so all five do not remain.",
        d: "More than one distinct id exists.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w7-countif-dupes-1",
      type: "multiple-choice",
      skillIds: ["w7.duplicates"],
      prompt: "Which formula counts how many times the value in A2 appears within the range A2:A10?",
      options: [
        { id: "a", text: "=COUNTIF(A2:A10,A2)" },
        { id: "b", text: "=COUNT(A2:A10)" },
        { id: "c", text: "=COUNTA(A2:A10)" },
        { id: "d", text: "=SUM(A2:A10)" },
      ],
      correctOptionId: "a",
      explanation:
        "COUNTIF counts the cells that match a criterion, so it counts the occurrences of the value in A2.",
      misconceptions: {
        b: "COUNT counts numeric cells, not occurrences of a specific value.",
        c: "COUNTA counts all non-empty cells.",
        d: "SUM adds the values rather than counting matches.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w7-sort-1",
      type: "multiple-choice",
      skillIds: ["w7.sort-filter"],
      prompt: "You want to sort a table by its Region column. What should you do first?",
      options: [
        { id: "a", text: "Select the whole table, including every column" },
        { id: "b", text: "Sort only the Region column on its own" },
        { id: "c", text: "Delete the Region column first" },
        { id: "d", text: "Convert all the values to text" },
      ],
      correctOptionId: "a",
      explanation:
        "Selecting the whole table keeps each row's values together when the rows are reordered.",
      misconceptions: {
        b: "Sorting a single column can detach values from the rows they belong to.",
        c: "Deleting the column removes the very field you are sorting by.",
        d: "Changing formats does not keep rows together.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w7-quality-1",
      type: "multiple-choice",
      skillIds: ["w7.quality"],
      prompt:
        "A Quantity column shows some entries aligned to the left and others to the right. What is the most likely problem?",
      options: [
        { id: "a", text: "Some numbers are stored as text" },
        { id: "b", text: "The column is hidden" },
        { id: "c", text: "The font is too small" },
        { id: "d", text: "The numbers are negative" },
      ],
      correctOptionId: "a",
      explanation:
        "Numbers align to the right by default and text aligns to the left, so mixed alignment signals numbers stored as text.",
      misconceptions: {
        b: "Hiding a column does not change the alignment of its values.",
        c: "Font size does not affect left or right alignment.",
        d: "Negative numbers still align to the right.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w7-quality-2",
      type: "multiple-choice",
      skillIds: ["w7.quality"],
      prompt: "Which function counts the empty cells in the range A2:A11?",
      options: [
        { id: "a", text: "=COUNTBLANK(A2:A11)" },
        { id: "b", text: "=COUNT(A2:A11)" },
        { id: "c", text: "=ISBLANK(A2:A11)" },
        { id: "d", text: "=COUNTA(A2:A11)" },
      ],
      correctOptionId: "a",
      explanation: "COUNTBLANK counts the empty cells in a range.",
      misconceptions: {
        b: "COUNT counts numeric cells, not blanks.",
        c: "ISBLANK tests a single cell and returns TRUE or FALSE.",
        d: "COUNTA counts non-empty cells, the opposite of what is needed.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w7-quality-3",
      type: "fill-formula",
      skillIds: ["w7.quality"],
      prompt:
        "The range A2:A11 may contain blanks and text. Write a formula that returns the number of blank cells in that range.",
      stimulus: "Range: A2:A11",
      accepted: ["=COUNTBLANK(A2:A11)"],
      explanation: "COUNTBLANK counts empty cells in a range, so it returns the number of blanks.",
      difficulty: "core",
      contentVersion: 1,
    },
  ],
  exercises: [],
};
