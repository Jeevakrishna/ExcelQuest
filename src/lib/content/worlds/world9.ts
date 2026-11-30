import type { WorldModule } from "./types";

export const world9: WorldModule = {
  world: {
    id: "world-9",
    orderIndex: 8,
    number: 9,
    title: "Advanced Excel",
    description: "Advanced workflows and their platform limitations.",
    exitCapability: "Complete an advanced workflow and understand its limitations.",
    availabilityNotes: [
      "Power Query and Power Pivot require desktop Excel (Windows) with a suitable Microsoft 365 or Excel licence; they are not available in Excel for the web or in this browser simulator.",
      "VBA macros can only be authored and run in desktop Excel (Windows or Mac) with the macro feature enabled; VBA cannot run in this browser simulator, which evaluates only a fixed subset of worksheet functions.",
      "Some advanced features also depend on the Excel version and licence tier, so a tool that is present in one installation may be missing in another.",
    ],
    contentVersion: 1,
    lessons: [
      {
        id: "w9-l1",
        worldId: "world-9",
        orderIndex: 0,
        title: "Power Query and Power Pivot",
        description: "Shape data and model relationships, and know where they run.",
        objectives: [
          "Describe what Power Query and Power Pivot are used for.",
          "State the platform and licence requirements for these tools.",
        ],
        prerequisites: ["w8-l2"],
        skillIds: ["w9.power-query", "w9.power-pivot"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 20, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "Two desktop tools",
            markdown:
              "**Power Query** connects to a source, then records a series of **applied steps** that clean and shape the data. Refreshing replays those steps, so the result always matches the current source.\n\n**Power Pivot** loads tables into a **Data Model**, where you create **relationships** between tables and write **measures** that calculate across them.\n\nBoth are part of **desktop Excel** (Windows) and need a suitable Microsoft 365 or Excel licence. They are not available in Excel for the web, and this browser simulator does not include them, so here you can only read about them.",
            keyTerms: [
              { term: "Power Query", meaning: "A tool that connects to a source and records steps to shape data." },
              { term: "Applied step", meaning: "One saved transformation in a Power Query." },
              { term: "Data Model", meaning: "A set of related tables used by Power Pivot." },
              { term: "Measure", meaning: "A calculation defined over a data model's tables." },
            ],
          },
          {
            type: "example",
            title: "A query records its steps",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Applied step", "Effect"],
              ["2", "Source", "Read the sales file"],
              ["3", "Remove duplicates", "Drop repeated order ids"],
              ["4", "Change type", "Make Qty a number"],
              ["5", "Refresh", "Re-run these steps on the latest file"],
            ],
            annotations: { "A1": "Power Query keeps each step so it can be replayed" },
            explanation:
              "Because every step is saved, refreshing replays the whole chain against the newest data. This runs in desktop Excel with a suitable licence, not in the browser.",
          },
          { type: "quiz", questionId: "q-w9-pq-1" },
          { type: "quiz", questionId: "q-w9-pq-2" },
          { type: "quiz", questionId: "q-w9-pp-1" },
          {
            type: "summary",
            points: [
              "Power Query connects and shaped data by recording applied steps that refresh against the source.",
              "Power Pivot relates tables in a Data Model and defines measures.",
              "Both need desktop Excel with a suitable licence and cannot run in this browser simulator.",
            ],
          },
        ],
      },
      {
        id: "w9-l2",
        worldId: "world-9",
        orderIndex: 1,
        title: "What-If Analysis and VBA",
        description: "Explore possible outcomes and understand macros safely.",
        objectives: [
          "Choose the right What-If tool for a goal-seeking or scenario question.",
          "Explain why macros are disabled by default and why VBA cannot run in the browser.",
        ],
        prerequisites: ["w9-l1"],
        skillIds: ["w9.what-if", "w9.vba"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 20, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Asking what if — and automating it",
            markdown:
              "**What-If Analysis** explores how results change when inputs change:\n\n- **Goal Seek** finds the single input that makes a formula reach a target.\n- **Scenario Manager** stores named sets of inputs and switches between them.\n\nA **macro** is a recorded sequence of actions, written in **VBA** (Visual Basic for Applications). Because macros can carry harmful code, Excel disables them by default; you enable them only for files you trust.\n\nVBA can only be written and run in **desktop Excel**. It **cannot run in this browser simulator**, which supports a fixed subset of worksheet functions only.",
            keyTerms: [
              { term: "Goal Seek", meaning: "Finds the input value that makes a formula reach a target." },
              { term: "Scenario Manager", meaning: "Stores named sets of input values you can switch between." },
              { term: "Macro", meaning: "A recorded sequence of actions, written in VBA." },
              { term: "VBA", meaning: "Visual Basic for Applications, the language behind macros." },
            ],
          },
          {
            type: "example",
            title: "Goal Seek for a profit target",
            columns: ["", "A", "B"],
            rows: [
              ["1", "Item", "Value"],
              ["2", "Price", 50],
              ["3", "Cost", 400],
              ["4", "Units", 18],
              ["5", "Profit", "=A2*A4-A3"],
              ["6", "Goal Seek", "Set Profit to 1000 by changing Units, giving 28"],
            ],
            annotations: { "A6": "Goal Seek solves for the input that hits the target" },
            explanation:
              "At 18 units the profit is 50 × 18 − 400 = 500. To reach 1000, Goal Seek changes Units to 28, because 50 × 28 − 400 = 1000.",
          },
          { type: "quiz", questionId: "q-w9-wi-1" },
          { type: "quiz", questionId: "q-w9-wi-2" },
          { type: "quiz", questionId: "q-w9-vba-1" },
          {
            type: "summary",
            points: [
              "Goal Seek finds an input for a target; Scenario Manager stores named input sets.",
              "Macros are VBA and are disabled by default for security.",
              "VBA needs desktop Excel and cannot run in this browser simulator.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w9-pq-1",
      type: "multiple-choice",
      skillIds: ["w9.power-query"],
      prompt: "Where can you author and refresh a Power Query?",
      options: [
        { id: "a", text: "In desktop Excel with a suitable Microsoft 365 or Excel licence" },
        { id: "b", text: "In this browser simulator" },
        { id: "c", text: "In any text editor" },
        { id: "d", text: "Equally well in every version, including Excel for the web" },
      ],
      correctOptionId: "a",
      explanation:
        "Power Query is part of desktop Excel and needs a suitable Microsoft 365 or Excel licence. It is not available in Excel for the web or in this browser simulator.",
      misconceptions: {
        b: "The simulator evaluates only a fixed subset of worksheet functions and has no Power Query.",
        c: "A text editor cannot connect to or shape data.",
        d: "Excel for the web offers only limited data features and cannot author Power Query.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w9-pq-2",
      type: "multiple-choice",
      skillIds: ["w9.power-query"],
      prompt: "What does refreshing a Power Query do?",
      options: [
        { id: "a", text: "Re-runs the saved steps so the result matches the current source" },
        { id: "b", text: "Deletes all the steps you built" },
        { id: "c", text: "Emails the workbook to colleagues" },
        { id: "d", text: "Turns the query into a chart" },
      ],
      correctOptionId: "a",
      explanation:
        "Refreshing replays the recorded applied steps against the latest source data, keeping the result up to date.",
      misconceptions: {
        b: "The steps are kept; refreshing replays them.",
        c: "Refreshing has nothing to do with sending the file.",
        d: "A query returns a table, not a chart.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w9-pp-1",
      type: "multiple-choice",
      skillIds: ["w9.power-pivot"],
      prompt: "What is the main purpose of Power Pivot and the Data Model?",
      options: [
        { id: "a", text: "Relating several tables and building measures across them" },
        { id: "b", text: "Formatting cells with colours" },
        { id: "c", text: "Replacing all formulas with text" },
        { id: "d", text: "Printing a worksheet faster" },
      ],
      correctOptionId: "a",
      explanation:
        "Power Pivot loads tables into a Data Model, links them with relationships and defines measures that calculate across the related tables.",
      misconceptions: {
        b: "Cell formatting is unrelated to the Data Model.",
        c: "Measures are calculations, not plain text.",
        d: "Power Pivot is about analysis, not printing speed.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w9-wi-1",
      type: "multiple-choice",
      skillIds: ["w9.what-if"],
      prompt: "You know the result you want and need Excel to find the input that produces it. Which tool do you use?",
      options: [
        { id: "a", text: "Goal Seek" },
        { id: "b", text: "Scenario Manager" },
        { id: "c", text: "PivotTable" },
        { id: "d", text: "Slicer" },
      ],
      correctOptionId: "a",
      explanation:
        "Goal Seek adjusts one input until a formula reaches the target you specify.",
      misconceptions: {
        b: "Scenario Manager switches between input sets you already defined; it does not solve for a target.",
        c: "A PivotTable summarises existing data.",
        d: "A slicer filters a summary; it does not solve for an input.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w9-wi-2",
      type: "multiple-choice",
      skillIds: ["w9.what-if"],
      prompt: "Which What-If tool stores several named sets of input values and lets you switch between them?",
      options: [
        { id: "a", text: "Scenario Manager" },
        { id: "b", text: "Goal Seek" },
        { id: "c", text: "A PivotChart" },
        { id: "d", text: "Conditional formatting" },
      ],
      correctOptionId: "a",
      explanation:
        "Scenario Manager saves named scenarios, each with its own input values, so you can compare them.",
      misconceptions: {
        b: "Goal Seek finds one input for one target; it does not store named scenarios.",
        c: "A PivotChart visualises a summary.",
        d: "Conditional formatting changes cell appearance based on rules.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w9-vba-1",
      type: "multiple-choice",
      skillIds: ["w9.vba"],
      prompt: "A colleague emails a workbook containing macros. By default, what happens when you open it, and can the macros run here?",
      options: [
        { id: "a", text: "Macros are disabled by default, and VBA cannot run in this browser simulator" },
        { id: "b", text: "Macros run automatically and the simulator supports them" },
        { id: "c", text: "The macros are deleted from the file" },
        { id: "d", text: "The workbook cannot be opened at all" },
      ],
      correctOptionId: "a",
      explanation:
        "Excel disables macros by default for security and you enable them only for files you trust. VBA requires desktop Excel and cannot run in this browser simulator.",
      misconceptions: {
        b: "Macros do not run automatically, and the simulator cannot run VBA.",
        c: "The macros stay in the file; they are simply disabled.",
        d: "The workbook still opens; only the macros are blocked.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
  ],
  exercises: [],
};
