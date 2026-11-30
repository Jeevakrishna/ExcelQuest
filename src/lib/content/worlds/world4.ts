import type { WorldModule } from "./types";

export const world4: WorldModule = {
  world: {
    id: "world-4",
    orderIndex: 3,
    number: 4,
    title: "Logical & Conditional Formulas",
    description: "Make decisions and aggregate by criteria.",
    exitCapability: "Solve rule-based and criteria-based calculations.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w4-l1",
        worldId: "world-4",
        orderIndex: 0,
        title: "IF with a single test",
        description: "Make a decision from one condition.",
        objectives: [
          "Write an IF formula that returns one value when a test is true and another when it is false.",
          "Predict which branch of an IF formula is returned for a given value.",
        ],
        prerequisites: ["w3-l4"],
        skillIds: ["w4.if"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Decisions with IF",
            markdown:
              "**IF** chooses between two results based on a **logical test**. A test is something that is either TRUE or FALSE, such as `B2>=60`.\n\nThe syntax is `=IF(test, value_if_true, value_if_false)`. Excel evaluates the test first, then returns the matching result.\n\nText results must be wrapped in double quotes, for example `\"Pass\"`.",
            keyTerms: [
              { term: "Logical test", meaning: "A comparison that evaluates to TRUE or FALSE." },
              { term: "IF", meaning: "Returns one value when a test is true and another when it is false." },
            ],
          },
          {
            type: "example",
            title: "Pass or fail on a score",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Name", "Score", "Result"],
              ["2", "Ada", 72, "=IF(B2>=60,\"Pass\",\"Fail\")"],
              ["3", "Ben", 45, "=IF(B3>=60,\"Pass\",\"Fail\")"],
            ],
            annotations: {
              "C2": "72 >= 60 is TRUE, so \"Pass\" is returned",
              "C3": "45 >= 60 is FALSE, so \"Fail\" is returned",
            },
            explanation:
              "The same formula is copied down the column; only the result of the test changes.",
          },
          { type: "quiz", questionId: "q-w4-if-1" },
          { type: "quiz", questionId: "q-w4-if-2" },
          { type: "spreadsheet", exerciseId: "w4-ex1" },
          {
            type: "summary",
            points: [
              "IF takes a test, a value for TRUE and a value for FALSE.",
              "Text results must be in double quotes so Excel treats them as text.",
            ],
          },
        ],
      },
      {
        id: "w4-l2",
        worldId: "world-4",
        orderIndex: 1,
        title: "AND, OR, NOT, nested IF and IFS",
        description: "Combine and layer conditions.",
        objectives: [
          "Combine two or more tests with AND, OR and NOT.",
          "Write nested IF and IFS formulas to choose among several outcomes.",
        ],
        prerequisites: ["w4-l1"],
        skillIds: ["w4.logical", "w4.nested"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Combining and layering tests",
            markdown:
              "Some decisions depend on more than one condition.\n\n- `AND(a,b)` is TRUE only when both tests are true.\n- `OR(a,b)` is TRUE when at least one test is true.\n- `NOT(a)` flips a test: what was TRUE becomes FALSE.\n\nWhen there are more than two outcomes, stack the tests. A **nested IF** puts a second `IF` inside the first; `IFS` lists test/result pairs left to right and stops at the first match. `IFS` uses a final `TRUE` pair as the catch-all.",
            keyTerms: [
              { term: "AND", meaning: "TRUE only when every condition is true." },
              { term: "OR", meaning: "TRUE when at least one condition is true." },
              { term: "Nested IF", meaning: "An IF placed inside another IF to add more outcomes." },
              { term: "IFS", meaning: "A function that tests several conditions in order and returns the first match." },
            ],
          },
          {
            type: "example",
            title: "Grading with two approaches",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Name", "Score", "Grade"],
              ["2", "Ada", 85, "=IF(B2>=90,\"A\",IF(B2>=80,\"B\",\"C\"))"],
              ["3", "Ben", 92, "=IFS(B3>=90,\"A\",B3>=80,\"B\",TRUE,\"C\")"],
            ],
            annotations: {
              "C2": "85 fails the first test but passes the second, so \"B\" is returned",
              "C3": "92 passes the first IFS test, so \"A\" is returned",
            },
            explanation:
              "Both formulas reach the same answer; the nested IF chains tests and IFS lists them in order.",
          },
          { type: "quiz", questionId: "q-w4-and" },
          { type: "quiz", questionId: "q-w4-not" },
          { type: "quiz", questionId: "q-w4-nested" },
          {
            type: "summary",
            points: [
              "AND needs every condition true; OR needs just one; NOT flips a test.",
              "Nested IF and IFS handle several outcomes in a fixed order.",
            ],
          },
        ],
      },
      {
        id: "w4-l3",
        worldId: "world-4",
        orderIndex: 2,
        title: "SUMIF, COUNTIF, SUMIFS and COUNTIFS",
        description: "Aggregate only the values that meet your criteria.",
        objectives: [
          "Use SUMIF and COUNTIF to aggregate rows that meet a single criterion.",
          "Use SUMIFS and COUNTIFS to aggregate rows that meet several criteria.",
        ],
        prerequisites: ["w4-l2"],
        skillIds: ["w4.criteria", "w4.criteria-multi"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 18, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Adding and counting by criteria",
            markdown:
              "A **criterion** is a value a row must match. `SUMIF` and `COUNTIF` take a range to test and a criterion.\n\n- `=COUNTIF(A2:A5,\"North\")` counts rows equal to North.\n- `=SUMIF(A2:A5,\"North\",C2:C5)` adds the Amount for those same rows.\n\n`s` means *several*: `SUMIFS` and `COUNTIFS` take extra criteria ranges and criteria pairs. The order differs — in `SUMIFS` the sum range comes first, then each criteria range followed by its criterion.",
            keyTerms: [
              { term: "Criterion", meaning: "A value a row must match to be included." },
              { term: "SUMIF", meaning: "Adds values in rows that meet one criterion." },
              { term: "SUMIFS", meaning: "Adds values in rows that meet several criteria." },
            ],
          },
          {
            type: "example",
            title: "Totals by region and product",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Region", "Product", "Amount"],
              ["2", "North", "Widget", 10],
              ["3", "North", "Gadget", 20],
              ["4", "South", "Widget", 30],
              ["5", "North", "Widget", 40],
              ["6", "=SUMIF(A2:A5,\"North\",C2:C5)", "=COUNTIF(A2:A5,\"North\")", "=SUMIFS(C2:C5,A2:A5,\"North\",B2:B5,\"Widget\")"],
            ],
            annotations: {
              "A6": "North rows add to 70",
              "B6": "Three rows are North",
              "C6": "North and Widget together give 50",
            },
            explanation:
              "SUMIF totals the Amount for rows matching one condition; SUMIFS adds a second condition to narrow the rows further.",
          },
          { type: "quiz", questionId: "q-w4-countif" },
          { type: "quiz", questionId: "q-w4-sumif" },
          { type: "quiz", questionId: "q-w4-sumifs" },
          {
            type: "summary",
            points: [
              "SUMIF and COUNTIF aggregate rows that meet a single criterion.",
              "SUMIFS and COUNTIFS add more criteria ranges and criteria pairs.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w4-if-1",
      type: "multiple-choice",
      skillIds: ["w4.if"],
      prompt: "A cell holds the value 40. What does this formula return?",
      stimulus: "=IF(A1>=50,\"High\",\"Low\")  with A1 = 40",
      options: [
        { id: "a", text: "High" },
        { id: "b", text: "Low" },
        { id: "c", text: "#VALUE!" },
        { id: "d", text: "40" },
      ],
      correctOptionId: "b",
      explanation:
        "40 is not greater than or equal to 50, so the test is FALSE and IF returns the FALSE branch, \"Low\".",
      misconceptions: {
        a: "The TRUE branch is used only when the test is true, and 40 < 50.",
        c: "IF returns the FALSE value rather than an error.",
        d: "IF returns one of the two text values you supply, not the input.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w4-if-2",
      type: "fill-formula",
      skillIds: ["w4.if"],
      prompt: "Write a formula in C2 that returns \"Pass\" when B2 is 60 or more and \"Fail\" otherwise.",
      stimulus: "B2 = 72",
      accepted: [
        "=IF(B2>=60,\"Pass\",\"Fail\")",
        "=IF(60<=B2,\"Pass\",\"Fail\")",
      ],
      explanation:
        "The test B2>=60 is TRUE for 72, so IF returns \"Pass\"; for a smaller score it would return \"Fail\".",
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w4-and",
      type: "multiple-choice",
      skillIds: ["w4.logical"],
      prompt:
        "Which formula returns \"Bonus\" only when the units in B2 are at least 100 AND the region in A2 is \"North\"?",
      options: [
        { id: "a", text: "=IF(A2=\"North\",\"Bonus\",\"No\")" },
        { id: "b", text: "=IF(AND(B2>=100,A2=\"North\"),\"Bonus\",\"No\")" },
        { id: "c", text: "=IF(OR(B2>=100,A2=\"North\"),\"Bonus\",\"No\")" },
        { id: "d", text: "=IF(AND(B2>=100),\"Bonus\",\"No\")" },
      ],
      correctOptionId: "b",
      explanation:
        "Both conditions must be true, so AND combines the units test and the region test inside the IF.",
      misconceptions: {
        a: "This checks only the region and ignores the units.",
        c: "OR returns TRUE when either condition holds, so it is too permissive.",
        d: "AND needs at least two tests; one test alone is not a combination.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w4-not",
      type: "multiple-choice",
      skillIds: ["w4.logical"],
      prompt: "What does this formula return when B2 is 45?",
      stimulus: "=IF(NOT(B2>=60),\"Retake\",\"Pass\")  with B2 = 45",
      options: [
        { id: "a", text: "Retake" },
        { id: "b", text: "Pass" },
        { id: "c", text: "TRUE" },
        { id: "d", text: "#VALUE!" },
      ],
      correctOptionId: "a",
      explanation:
        "45>=60 is FALSE, and NOT flips it to TRUE, so IF returns the TRUE branch, \"Retake\".",
      misconceptions: {
        b: "\"Pass\" needs the test to be TRUE before NOT is applied.",
        c: "IF returns the branch value, not the boolean itself.",
        d: "NOT is a valid logical function and does not cause an error.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w4-nested",
      type: "multiple-choice",
      skillIds: ["w4.nested"],
      prompt: "What does this formula return when B2 is 85?",
      stimulus: "=IF(B2>=90,\"A\",IF(B2>=80,\"B\",\"C\"))  with B2 = 85",
      options: [
        { id: "a", text: "A" },
        { id: "b", text: "B" },
        { id: "c", text: "C" },
        { id: "d", text: "#N/A" },
      ],
      correctOptionId: "b",
      explanation:
        "85 is not 90 or more, so the first test fails; the inner test 85>=80 is TRUE, returning \"B\".",
      misconceptions: {
        a: "85 is below the A threshold of 90.",
        c: "The final \"C\" only applies when the inner test also fails.",
        d: "There is no lookup here, so no #N/A can appear.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w4-countif",
      type: "multiple-choice",
      skillIds: ["w4.criteria"],
      prompt: "Region values in A2:A5 are North, South, North, North. What does the formula return?",
      stimulus: "=COUNTIF(A2:A5,\"North\")",
      options: [
        { id: "a", text: "1" },
        { id: "b", text: "2" },
        { id: "c", text: "3" },
        { id: "d", text: "4" },
      ],
      correctOptionId: "c",
      explanation: "Three of the four cells equal North, so COUNTIF returns 3.",
      misconceptions: {
        a: "There is more than one North entry.",
        b: "Count again: North appears three times.",
        d: "The range holds four rows, but only three equal North.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w4-sumif",
      type: "multiple-choice",
      skillIds: ["w4.criteria"],
      prompt:
        "A2:A5 holds North, South, North, North and B2:B5 holds 10, 20, 30, 40. What does the formula return?",
      stimulus: "=SUMIF(A2:A5,\"North\",B2:B5)",
      options: [
        { id: "a", text: "60" },
        { id: "b", text: "70" },
        { id: "c", text: "80" },
        { id: "d", text: "100" },
      ],
      correctOptionId: "c",
      explanation:
        "The North rows are rows 2, 4 and 5, so SUMIF adds 10 + 30 + 40 = 80.",
      misconceptions: {
        a: "10 + 30 + 40 adds to 80, not 60.",
        b: "Check which rows match North before adding.",
        d: "That would include the South value of 20 as well.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w4-sumifs",
      type: "multiple-choice",
      skillIds: ["w4.criteria-multi"],
      prompt:
        "Region A2:A5 = North, North, South, North; Product B2:B5 = Widget, Gadget, Widget, Widget; Amount C2:C5 = 10, 20, 30, 40. What does the formula return?",
      stimulus: "=SUMIFS(C2:C5,A2:A5,\"North\",B2:B5,\"Widget\")",
      options: [
        { id: "a", text: "40" },
        { id: "b", text: "50" },
        { id: "c", text: "70" },
        { id: "d", text: "100" },
      ],
      correctOptionId: "b",
      explanation:
        "Rows that are both North and Widget are row 2 (10) and row 5 (40), so the total is 50.",
      misconceptions: {
        a: "One of the two matching rows has been left out.",
        c: "That ignores the North requirement and counts the South Widget.",
        d: "That adds every row regardless of the criteria.",
      },
      difficulty: "stretch",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w4-ex1",
      skillIds: ["w4.if"],
      title: "Flag passing scores",
      objective: "Use IF to label each score as Pass or Fail.",
      instructions:
        "The sheet lists student scores. In column **C**, return **Pass** when the score in column B is 60 or more and **Fail** otherwise.\n\n- **C2**, **C3**, **C4**: an IF formula that tests the score in column B",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 8,
            rows: 20,
            cells: {
              A1: "Student", B1: "Score", C1: "Result",
              A2: "Ada", B2: 72,
              A3: "Ben", B3: 45,
              A4: "Cleo", B4: 90,
            },
          },
        ],
      },
      supportedFeatures: ["IF", "comparison operators (>=)"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "Start the formula with =IF(",
        "The test compares the score with 60, for example B2>=60.",
        "Quote the text results so Excel stores them as text: \"Pass\" and \"Fail\".",
      ],
      checks: [
        { id: "c1", label: "C2 labels Ada as Pass (72)", target: "C2", expectedValue: "Pass", tolerance: 0, requireFormula: true, formulaIncludes: ["IF"], failureHint: "C2 should be =IF(B2>=60,\"Pass\",\"Fail\"), giving Pass.", },
        { id: "c2", label: "C3 labels Ben as Fail (45)", target: "C3", expectedValue: "Fail", tolerance: 0, requireFormula: true, formulaIncludes: ["IF"], failureHint: "C3 should be =IF(B3>=60,\"Pass\",\"Fail\"), giving Fail.", },
        { id: "c3", label: "C4 labels Cleo as Pass (90)", target: "C4", expectedValue: "Pass", tolerance: 0, requireFormula: true, formulaIncludes: ["IF"], failureHint: "C4 should be =IF(B4>=60,\"Pass\",\"Fail\"), giving Pass.", },
      ],
    },
  ],
};
