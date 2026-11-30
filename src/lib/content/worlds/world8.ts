import type { WorldModule } from "./types";

export const world8: WorldModule = {
  world: {
    id: "world-8",
    orderIndex: 7,
    number: 8,
    title: "PivotTable & Data Analytics",
    description: "Summarise a dataset and read what it says.",
    exitCapability: "Summarise a dataset and build a useful analysis.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w8-l1",
        worldId: "world-8",
        orderIndex: 0,
        title: "Building a PivotTable",
        description: "Group a dataset with rows and columns, then aggregate the values.",
        objectives: [
          "Place fields in the Rows, Columns and Values areas to summarise a dataset.",
          "Read a PivotTable summary and describe what it says about the data.",
        ],
        prerequisites: ["w7-l2"],
        skillIds: ["w8.pivot", "w8.interpret"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 20, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Summarising with a PivotTable",
            markdown:
              "A **PivotTable** summarises a large table without changing the source data. You drag **fields** into four areas:\n\n- **Rows** groups the data down the page, one row per unique value.\n- **Columns** groups the data across the page.\n- **Values** is what gets aggregated, such as the sum of units.\n- **Filters** limits the whole table to certain values.\n\nExcel guesses the aggregation: numbers default to **Sum**, text defaults to **Count**. You choose the summary you want, such as Sum, Count or Average.",
            keyTerms: [
              { term: "PivotTable", meaning: "An interactive summary that groups and aggregates a dataset." },
              { term: "Rows area", meaning: "The area that creates one summary row per unique value." },
              { term: "Values area", meaning: "The area holding the aggregated numbers." },
            ],
          },
          {
            type: "example",
            title: "Units by region",
            description: "The same rows, grouped by region.",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Region", "Product", "Units"],
              ["2", "North", "Widget", 10],
              ["3", "North", "Gadget", 5],
              ["4", "South", "Widget", 8],
              ["5", "South", "Gadget", 12],
            ],
            annotations: { "A1": "Source data; drag Region to Rows and Units to Values" },
            explanation:
              "With Region in Rows and Units in Values, the PivotTable shows North 15 and South 20, with a grand total of 35.",
          },
          { type: "quiz", questionId: "q-w8-pivot-1" },
          { type: "quiz", questionId: "q-w8-pivot-order" },
          { type: "quiz", questionId: "q-w8-pivot-interpret" },
          { type: "spreadsheet", exerciseId: "w8-ex1" },
          {
            type: "summary",
            points: [
              "A PivotTable groups data by dragging fields into Rows, Columns, Values and Filters.",
              "Numbers default to Sum and text defaults to Count, but you choose the aggregation.",
              "Reading a PivotTable means naming which group is largest and how the total is split.",
            ],
          },
        ],
      },
      {
        id: "w8-l2",
        worldId: "world-8",
        orderIndex: 1,
        title: "PivotCharts and slicers",
        description: "Make a summary interactive with charts and filter buttons.",
        objectives: [
          "Add a PivotChart that stays linked to its PivotTable.",
          "Use a slicer to filter a summary interactively.",
        ],
        prerequisites: ["w8-l1"],
        skillIds: ["w8.pivot-charts", "w8.interpret"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 20, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Charts and buttons that move together",
            markdown:
              "A **PivotChart** is a chart tied to a PivotTable. When the summary changes, the chart redraws to match, so the picture and the numbers never disagree.\n\nA **slicer** is a set of buttons for one field. Clicking a button filters the PivotTable, and the PivotChart updates with it. A **timeline** does the same job for date fields.\n\nCrucially, a slicer only changes what is shown; it never edits the underlying source data.",
            keyTerms: [
              { term: "PivotChart", meaning: "A chart linked to a PivotTable that updates with the summary." },
              { term: "Slicer", meaning: "Filter buttons that show only the selected values in a summary." },
              { term: "Timeline", meaning: "A slicer-like control used to filter by date." },
            ],
          },
          {
            type: "example",
            title: "Slicer driving a chart",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Slicer: Region", "Total units"],
              ["2", "North", 15],
              ["3", "South", 20],
              ["4", "East", 5],
            ],
            annotations: { "A1": "Clicking a slicer button shows only that region" },
            explanation:
              "Choosing South in the slicer narrows both the PivotTable and its PivotChart to 20 units, so the visual matches the filtered summary.",
          },
          { type: "quiz", questionId: "q-w8-slicer" },
          { type: "quiz", questionId: "q-w8-chart" },
          {
            type: "summary",
            points: [
              "A PivotChart stays linked to its PivotTable and redraws when the summary changes.",
              "Slicers filter a summary with clickable buttons and update the chart at the same time.",
              "Slicers change what is displayed, not the source data.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w8-pivot-1",
      type: "multiple-choice",
      skillIds: ["w8.pivot"],
      prompt: "In a PivotTable, where do you drag a field to create one summary row per unique value?",
      options: [
        { id: "a", text: "The Values area" },
        { id: "b", text: "The Rows area" },
        { id: "c", text: "The Filters area" },
        { id: "d", text: "The source column header" },
      ],
      correctOptionId: "b",
      explanation: "The Rows area creates one row for each unique value of the field.",
      misconceptions: {
        a: "Values holds the aggregated numbers, not the grouping.",
        c: "Filters limit the whole table rather than grouping it into rows.",
        d: "Source headers are not draggable areas of the PivotTable layout.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w8-pivot-order",
      type: "order-steps",
      skillIds: ["w8.pivot"],
      prompt: "Put the steps for building a PivotTable in the correct order.",
      items: [
        { id: "a", text: "Select the source data range" },
        { id: "b", text: "Choose Insert, then PivotTable" },
        { id: "c", text: "Pick where the PivotTable will be placed" },
        { id: "d", text: "Drag fields into the Rows and Values areas" },
      ],
      correctOrder: ["a", "b", "c", "d"],
      explanation:
        "You start from the data, insert a PivotTable, choose its location, and only then arrange the fields in the areas.",
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w8-pivot-interpret",
      type: "multiple-choice",
      skillIds: ["w8.interpret"],
      prompt: "A PivotTable shows total units by region. Which statement is correct?",
      stimulus: "North: 15\nSouth: 20\nEast: 5",
      options: [
        { id: "a", text: "North has the largest total" },
        { id: "b", text: "South has the largest total" },
        { id: "c", text: "East has the largest total" },
        { id: "d", text: "Every region has the same total" },
      ],
      correctOptionId: "b",
      explanation: "South is 20, which is larger than North's 15 and East's 5.",
      misconceptions: {
        a: "North is 15, which is less than South's 20.",
        c: "East is the smallest at 5.",
        d: "The totals differ, so they are not equal.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w8-slicer",
      type: "multi-select",
      skillIds: ["w8.pivot-charts"],
      prompt: "Which statements about slicers and PivotCharts are correct? Select all that apply.",
      options: [
        { id: "a", text: "A slicer is a set of buttons that filters a PivotTable." },
        { id: "b", text: "Clicking a slicer button filters the PivotTable and its PivotChart together." },
        { id: "c", text: "A PivotChart stays linked to its PivotTable summary." },
        { id: "d", text: "A slicer edits the underlying source data." },
      ],
      correctOptionIds: ["a", "b", "c"],
      explanation:
        "Slicers filter what is displayed and update the linked PivotChart, but they never change the source data.",
      misconceptions: {
        d: "A slicer only filters the view; the source records are left untouched.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w8-chart",
      type: "multiple-choice",
      skillIds: ["w8.pivot-charts"],
      prompt: "What is a PivotChart?",
      options: [
        { id: "a", text: "A chart linked to a PivotTable that updates as the summary changes" },
        { id: "b", text: "A chart that must always be a pie chart" },
        { id: "c", text: "A picture pasted from another file" },
        { id: "d", text: "A chart made only from formulas you type yourself" },
      ],
      correctOptionId: "a",
      explanation:
        "A PivotChart is tied to its PivotTable, so any change to the summary is reflected in the chart.",
      misconceptions: {
        b: "A PivotChart can use many chart types, not just pie.",
        c: "A pasted picture is not linked to the summary.",
        d: "Typing manual formulas does not connect a chart to a PivotTable.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w8-ex1",
      skillIds: ["w8.pivot", "w8.interpret"],
      title: "Reproduce a PivotTable with formulas",
      objective: "Recreate a pivot-style summary by region, plus a total, using SUMIF and COUNTIF.",
      instructions:
        "The sheet holds four sales rows. In column **F** total the units for each region, and in column **G** count the rows for each region — the same numbers a PivotTable would show.\n\n- **F2**: total units for North\n- **F3**: total units for South\n- **F4**: grand total of the two regions\n- **G2**: how many rows belong to North",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 8,
            rows: 20,
            cells: {
              A1: "Region", B1: "Product", C1: "Units",
              A2: "North", B2: "Widget", C2: 10,
              A3: "North", B3: "Gadget", C3: 5,
              A4: "South", B4: "Widget", C4: 8,
              A5: "South", B5: "Gadget", C5: 12,
              E1: "Region", F1: "Total Units", G1: "Orders",
              E2: "North", E3: "South", E4: "Grand Total",
            },
          },
        ],
      },
      supportedFeatures: ["SUMIF", "COUNTIF", "SUM"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "SUMIF takes a range of regions, the criterion, then the range of units to add.",
        "In F2 try =SUMIF($A$2:$A$5,E2,$C$2:$C$5).",
        "In G2 count the matching rows with =COUNTIF($A$2:$A$5,E2).",
      ],
      checks: [
        { id: "c1", label: "F2 totals North units (15)", target: "F2", expectedValue: 15, failureHint: "F2 should be =SUMIF($A$2:$A$5,E2,$C$2:$C$5), giving 15.", tolerance: 0, requireFormula: true, formulaIncludes: ["SUMIF"] },
        { id: "c2", label: "F3 totals South units (20)", target: "F3", expectedValue: 20, failureHint: "F3 should be =SUMIF($A$2:$A$5,E3,$C$2:$C$5), giving 20.", tolerance: 0, requireFormula: true, formulaIncludes: ["SUMIF"] },
        { id: "c3", label: "F4 shows the grand total (35)", target: "F4", expectedValue: 35, failureHint: "F4 should add the two region totals with =SUM(F2:F3), giving 35.", tolerance: 0, requireFormula: true, formulaIncludes: ["SUM"] },
        { id: "c4", label: "G2 counts North rows (2)", target: "G2", expectedValue: 2, failureHint: "G2 should be =COUNTIF($A$2:$A$5,E2), giving 2.", tolerance: 0, requireFormula: true, formulaIncludes: ["COUNTIF"] },
      ],
    },
  ],
};
