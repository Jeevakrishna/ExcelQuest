import type { Skill } from "./schema";

/**
 * The skill registry. Every question and exercise maps to one or more of these
 * skills so mastery can be tracked separately from XP (Rules.md §2.13).
 */
export const SKILLS: Skill[] = [
  // World 1
  { id: "w1.cells", name: "Cells and addresses", description: "Identify cells by column letter and row number.", worldId: "world-1" },
  { id: "w1.navigation", name: "Workbook navigation", description: "Move around worksheets with keyboard shortcuts.", worldId: "world-1" },
  { id: "w1.ranges", name: "Ranges", description: "Select and describe rectangular ranges.", worldId: "world-1" },
  { id: "w1.entry", name: "Data entry and editing", description: "Enter and edit values and labels confidently.", worldId: "world-1" },

  // World 2
  { id: "w2.number-formats", name: "Number formats", description: "Apply number, currency and percentage formats.", worldId: "world-2" },
  { id: "w2.styles", name: "Cell styles and alignment", description: "Use fonts, alignment, borders and fills for readability.", worldId: "world-2" },
  { id: "w2.conditional", name: "Conditional formatting", description: "Highlight cells that meet a rule.", worldId: "world-2" },
  { id: "w2.validation", name: "Data validation", description: "Restrict input to allowed values and lists.", worldId: "world-2" },
  { id: "w2.dates", name: "Dates and currency", description: "Format and interpret date and currency values.", worldId: "world-2" },

  // World 3
  { id: "w3.syntax", name: "Formula syntax", description: "Write formulas beginning with = using arguments.", worldId: "world-3" },
  { id: "w3.operators", name: "Operators and precedence", description: "Use arithmetic and comparison operators correctly.", worldId: "world-3" },
  { id: "w3.aggregates", name: "SUM, AVERAGE, MIN, MAX", description: "Aggregate numeric ranges.", worldId: "world-3" },
  { id: "w3.counting", name: "COUNT and COUNTA", description: "Count numeric and non-empty cells.", worldId: "world-3" },
  { id: "w3.references", name: "Relative and absolute references", description: "Use $ to lock columns and rows when copying.", worldId: "world-3" },

  // World 4
  { id: "w4.if", name: "IF", description: "Return one value when a test is true and another when false.", worldId: "world-4" },
  { id: "w4.logical", name: "AND, OR, NOT", description: "Combine conditions inside logical tests.", worldId: "world-4" },
  { id: "w4.nested", name: "Nested logic and IFS", description: "Layer conditions without repeating the outer test.", worldId: "world-4" },
  { id: "w4.criteria", name: "SUMIF and COUNTIF", description: "Aggregate values that meet a single criterion.", worldId: "world-4" },
  { id: "w4.criteria-multi", name: "SUMIFS and COUNTIFS", description: "Aggregate values that meet multiple criteria.", worldId: "world-4" },

  // World 5
  { id: "w5.vlookup", name: "VLOOKUP", description: "Find a value in the first column of a table and return a column.", worldId: "world-5" },
  { id: "w5.index-match", name: "INDEX and MATCH", description: "Look up values in any direction with two functions.", worldId: "world-5" },
  { id: "w5.xlookup", name: "XLOOKUP", description: "Look up values with a modern, flexible function.", worldId: "world-5" },
  { id: "w5.errors", name: "Lookup error handling", description: "Recognise and handle #N/A and #REF!.", worldId: "world-5" },

  // World 6
  { id: "w6.text", name: "Text functions", description: "Split, join and clean text values.", worldId: "world-6" },
  { id: "w6.dates", name: "Date functions", description: "Build and extract parts of dates.", worldId: "world-6" },
  { id: "w6.dynamic", name: "Dynamic arrays", description: "Return spilling arrays with UNIQUE, SORT and FILTER.", worldId: "world-6" },

  // World 7
  { id: "w7.duplicates", name: "Removing duplicates", description: "Find and remove repeated records.", worldId: "world-7" },
  { id: "w7.sort-filter", name: "Sorting and filtering", description: "Reorder and isolate rows of interest.", worldId: "world-7" },
  { id: "w7.quality", name: "Data quality checks", description: "Detect blanks, inconsistency and outliers.", worldId: "world-7" },

  // World 8
  { id: "w8.pivot", name: "PivotTables", description: "Summarise data by dragging fields into areas.", worldId: "world-8" },
  { id: "w8.pivot-charts", name: "PivotCharts and slicers", description: "Visualise and filter a summary interactively.", worldId: "world-8" },
  { id: "w8.interpret", name: "Report interpretation", description: "Explain what a summary says about the data.", worldId: "world-8" },

  // World 9
  { id: "w9.power-query", name: "Power Query", description: "Connect, shape and refresh data.", worldId: "world-9" },
  { id: "w9.power-pivot", name: "Power Pivot and data models", description: "Relate tables and create measures.", worldId: "world-9" },
  { id: "w9.what-if", name: "What-If Analysis", description: "Use Goal Seek and Scenario Manager.", worldId: "world-9" },
  { id: "w9.vba", name: "VBA fundamentals", description: "Understand macros, the editor and security.", worldId: "world-9" },

  // World 10
  { id: "w10.reporting", name: "Business reporting", description: "Turn raw records into a clear report.", worldId: "world-10" },
  { id: "w10.reconciliation", name: "Reconciliation", description: "Match records across two lists.", worldId: "world-10" },
  { id: "w10.kpi", name: "KPIs and dashboards", description: "Choose and present measures that matter.", worldId: "world-10" },
];

export const SKILL_BY_ID: Record<string, Skill> = Object.fromEntries(
  SKILLS.map((s) => [s.id, s]),
);
