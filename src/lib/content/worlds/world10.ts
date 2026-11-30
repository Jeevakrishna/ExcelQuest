import type { WorldModule } from "./types";

export const world10: WorldModule = {
  world: {
    id: "world-10",
    orderIndex: 9,
    number: 10,
    title: "Business Simulation",
    description: "Deliver a coherent business report from raw records.",
    exitCapability: "Deliver a coherent business report from raw data.",
    availabilityNotes: [],
    contentVersion: 1,
    lessons: [
      {
        id: "w10-l1",
        worldId: "world-10",
        orderIndex: 0,
        title: "From raw records to a report",
        description: "Give a dataset structure, totals and cross-checks.",
        objectives: [
          "Structure raw records into a report with a clear title, groups and totals.",
          "Cross-check group totals against the grand total to catch missing or double-counted rows.",
        ],
        prerequisites: ["w9-l2"],
        skillIds: ["w10.reporting", "w10.reconciliation"],
        estimatedMinutes: 8,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: true, xp: 20, isCheckpoint: false },
        steps: [
          {
            type: "explanation",
            title: "A report answers a question",
            markdown:
              "A report starts by naming the question it answers, then presents the figures that question needs.\n\nA reliable report has three parts:\n\n- A **title** and the **period** it covers, so the reader knows the scope.\n- **Grouped totals**, such as total amount by category.\n- **Cross-checks** that prove nothing was lost: the group totals must add up to the **grand total**, and the row count should match the raw records.",
            keyTerms: [
              { term: "Grand total", meaning: "The total of the whole dataset, which group totals must add up to." },
              { term: "Cross-check", meaning: "A comparison that proves the report matches the source." },
            ],
          },
          {
            type: "example",
            title: "Raw rows grouped into a report",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Order", "Category", "Amount"],
              ["2", "1001", "Hardware", 500],
              ["3", "1002", "Services", 300],
              ["4", "1003", "Hardware", 200],
              ["5", "Hardware total", "", 700],
              ["6", "Services total", "", 300],
              ["7", "Grand total", "", 1000],
            ],
            annotations: { "C7": "The two group totals must add up to the grand total" },
            explanation:
              "Hardware totals 700 and Services 300, which add to the 1000 grand total. If they did not match, a row would have been missed or counted twice.",
          },
          { type: "quiz", questionId: "q-w10-report-1" },
          { type: "quiz", questionId: "q-w10-report-order" },
          { type: "quiz", questionId: "q-w10-cross-1" },
          { type: "spreadsheet", exerciseId: "w10-ex1" },
          {
            type: "summary",
            points: [
              "A report names the question it answers and the period it covers.",
              "Group totals should be cross-checked against the grand total and the row count.",
              "A mismatch between the checks signals missing or double-counted rows.",
            ],
          },
        ],
      },
      {
        id: "w10-l2",
        worldId: "world-10",
        orderIndex: 1,
        title: "Reconciliation and KPI dashboards",
        description: "Match two lists and choose the measures that matter.",
        objectives: [
          "Match records across two lists and flag the differences.",
          "Choose a small set of measures that a dashboard should show.",
        ],
        prerequisites: ["w10-l1"],
        skillIds: ["w10.reconciliation", "w10.kpi"],
        estimatedMinutes: 9,
        contentVersion: 1,
        completionPolicy: { minQuizAccuracy: 0.7, requiresPractical: false, xp: 20, isCheckpoint: true },
        steps: [
          {
            type: "explanation",
            title: "Reconciling lists and picking KPIs",
            markdown:
              "**Reconciliation** compares two lists that should agree. Use a shared **key** (such as an account code) and a lookup or count — `VLOOKUP`, `XLOOKUP` or `COUNTIF` — to test whether each key exists in the other list, then compare the amounts.\n\nA **KPI** (key performance indicator) is a single measure tied to a goal, such as revenue target achieved or customers who churned this month.\n\nA good **dashboard** shows a few KPIs that matter, not every column. A bare total with no target or context is not yet a KPI.",
            keyTerms: [
              { term: "Reconciliation", meaning: "Matching records across two lists to find differences." },
              { term: "Key", meaning: "A shared identifier used to match records between lists." },
              { term: "KPI", meaning: "A measure tied to a goal that signals performance." },
            ],
          },
          {
            type: "example",
            title: "Matching two amounts per account",
            columns: ["", "A", "B", "C"],
            rows: [
              ["1", "Key", "Our amount", "Their amount"],
              ["2", "ACC-1001", 500, 500],
              ["3", "ACC-1002", 300, 320],
              ["4", "ACC-1003", 150, 150],
            ],
            annotations: { "A3": "The difference of -20 makes ACC-1002 a mismatch" },
            explanation:
              "Comparing the two amounts per account flags ACC-1002 as a mismatch, while the others match and need no follow-up.",
          },
          { type: "quiz", questionId: "q-w10-recon-1" },
          { type: "quiz", questionId: "q-w10-kpi-1" },
          {
            type: "summary",
            points: [
              "Reconciliation matches records on a shared key and compares the amounts.",
              "Lookups and COUNTIF test whether each key exists in the other list.",
              "A dashboard shows a few KPIs tied to goals, not every column.",
            ],
          },
        ],
      },
    ],
  },
  questions: [
    {
      id: "q-w10-report-1",
      type: "multiple-choice",
      skillIds: ["w10.reporting"],
      prompt: "What should a business report present first?",
      options: [
        { id: "a", text: "A clear title, the period it covers and the totals it summarises" },
        { id: "b", text: "Every raw row so nothing is hidden" },
        { id: "c", text: "Only charts and no numbers" },
        { id: "d", text: "A list of unrelated facts" },
      ],
      correctOptionId: "a",
      explanation:
        "A report leads with the question it answers: what it covers, over what period, and the headline totals.",
      misconceptions: {
        b: "Dumping every raw row hides the message; a report summarises.",
        c: "Charts need the underlying figures to be trustworthy.",
        d: "Unrelated facts do not answer the report's question.",
      },
      difficulty: "intro",
      contentVersion: 1,
    },
    {
      id: "q-w10-report-order",
      type: "order-steps",
      skillIds: ["w10.reporting"],
      prompt: "Put the steps of turning raw records into a report in the correct order.",
      items: [
        { id: "a", text: "Understand the question the report must answer" },
        { id: "b", text: "Select and clean the relevant records" },
        { id: "c", text: "Compute the totals and cross-checks" },
        { id: "d", text: "Present the figures with a clear title and summary" },
      ],
      correctOrder: ["a", "b", "c", "d"],
      explanation:
        "Start from the question, prepare the records, calculate and cross-check the totals, then present the result.",
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w10-cross-1",
      type: "multiple-choice",
      skillIds: ["w10.reconciliation"],
      prompt: "Why cross-check the group totals and row count against the raw records?",
      options: [
        { id: "a", text: "To catch rows that were dropped or double-counted" },
        { id: "b", text: "To make the report longer" },
        { id: "c", text: "To change the underlying data" },
        { id: "d", text: "To slow the workbook down" },
      ],
      correctOptionId: "a",
      explanation:
        "If the group totals do not add up to the grand total, or the row count differs, some records were lost or counted twice.",
      misconceptions: {
        b: "Length is not the goal; accuracy is.",
        c: "Cross-checking compares figures, it does not edit data.",
        d: "The check protects correctness, not performance.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w10-recon-1",
      type: "multiple-choice",
      skillIds: ["w10.reconciliation"],
      prompt: "Two lists should contain the same records. Which approach best finds items missing from one list?",
      options: [
        { id: "a", text: "Use a lookup or COUNTIF to test whether each key exists in the other list" },
        { id: "b", text: "Make a pie chart of both lists" },
        { id: "c", text: "Change the font colour of the lists" },
        { id: "d", text: "Sort each list alphabetically on its own" },
      ],
      correctOptionId: "a",
      explanation:
        "Testing each key against the other list with a lookup or COUNTIF reveals the entries that have no match.",
      misconceptions: {
        b: "A chart shows proportions but not which specific keys are missing.",
        c: "Font colour does not identify unmatched records.",
        d: "Sorting alone does not tell you which keys are absent from the other list.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
    {
      id: "q-w10-kpi-1",
      type: "multi-select",
      skillIds: ["w10.kpi"],
      prompt: "Which of these make a good KPI on a dashboard? Select all that apply.",
      options: [
        { id: "a", text: "A measure tied to a goal, such as revenue target achieved" },
        { id: "b", text: "A simple total with no context or target" },
        { id: "c", text: "A count of customers who churned this month" },
        { id: "d", text: "Every column in the dataset" },
      ],
      correctOptionIds: ["a", "c"],
      explanation:
        "A KPI is a measure tied to a goal, such as target achieved or churn this month. A bare total and every column add noise, not insight.",
      misconceptions: {
        b: "A total with no target or context is not yet a KPI.",
        d: "A dashboard highlights a few measures that matter, not every column.",
      },
      difficulty: "core",
      contentVersion: 1,
    },
  ],
  exercises: [
    {
      id: "w10-ex1",
      skillIds: ["w10.reconciliation", "w10.reporting"],
      title: "Reconcile two lists",
      objective: "Compare our ledger with a statement, flag mismatches and cross-check the total.",
      instructions:
        "Each row compares our ledger amount with the statement amount for one account.\n\n- **D2:D5**: the difference, our amount (column B) minus the statement amount (column C)\n- **E2:E5**: `Match` when the difference is 0, otherwise `Mismatch`\n- **B6**: the total of the ledger column\n- **B8**: how many accounts are mismatched (count the `Mismatch` entries)",
      workbook: {
        sheets: [
          {
            name: "Sheet1",
            columns: 8,
            rows: 20,
            cells: {
              A1: "Account", B1: "Ledger", C1: "Statement", D1: "Difference", E1: "Status",
              A2: "ACC-1001", B2: 500, C2: 500,
              A3: "ACC-1002", B3: 300, C3: 320,
              A4: "ACC-1003", B4: 150, C4: 150,
              A5: "ACC-1004", B5: 220, C5: 200,
              A6: "Total",
              A8: "Mismatches",
            },
          },
        ],
      },
      supportedFeatures: ["-", "IF", "SUM", "COUNTIF"],
      difficulty: "core",
      contentVersion: 1,
      hints: [
        "The difference is our amount minus the statement amount, for example =B2-C2.",
        "Flag a mismatch with =IF(D3=0,\"Match\",\"Mismatch\").",
        "In B6 total the ledger with =SUM(B2:B5), and count mismatches with =COUNTIF(E2:E5,\"Mismatch\").",
      ],
      checks: [
        { id: "c1", label: "D2 difference is 0 (500-500)", target: "D2", expectedValue: 0, failureHint: "D2 should be =B2-C2, giving 0.", tolerance: 0, requireFormula: true, formulaIncludes: ["-"] },
        { id: "c2", label: "D3 difference is -20 (300-320)", target: "D3", expectedValue: -20, failureHint: "D3 should be =B3-C3, giving -20.", tolerance: 0, requireFormula: true, formulaIncludes: ["-"] },
        { id: "c3", label: "E3 flags a mismatch", target: "E3", expectedValue: "Mismatch", failureHint: "E3 should be =IF(D3=0,\"Match\",\"Mismatch\"), giving Mismatch.", tolerance: 0, requireFormula: true, formulaIncludes: ["IF"] },
        { id: "c4", label: "B6 totals the ledger (1170)", target: "B6", expectedValue: 1170, failureHint: "B6 should be =SUM(B2:B5), giving 1170.", tolerance: 0, requireFormula: true, formulaIncludes: ["SUM"] },
        { id: "c5", label: "B8 counts the mismatches (2)", target: "B8", expectedValue: 2, failureHint: "B8 should be =COUNTIF(E2:E5,\"Mismatch\"), giving 2.", tolerance: 0, requireFormula: true, formulaIncludes: ["COUNTIF"] },
      ],
    },
  ],
};
