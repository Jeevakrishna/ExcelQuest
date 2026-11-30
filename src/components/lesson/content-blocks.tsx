"use client";
import type { ReactNode } from "react";
import { BookOpen, CheckCircle2 } from "lucide-react";
import type { CellValue } from "@/lib/content/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Minimal inline formatting: `code` and **bold**. */
function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`")) {
      parts.push(
        <code key={key++} className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    }
    last = match.index + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** Render simple markdown-ish text: paragraphs and "- " bullet lists. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return (
    <div className={cn("space-y-3 text-sm leading-relaxed", className)}>
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        if (lines.every((line) => line.trim().startsWith("- "))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.replace(/^\s*-\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{renderInline(block)}</p>;
      })}
    </div>
  );
}

export function ExplanationBlock({
  title,
  markdown,
  keyTerms,
}: {
  title: string;
  markdown: string;
  keyTerms?: Array<{ term: string; meaning: string }>;
}) {
  return (
    <Card>
      <CardHeader className="gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-strong">
          <BookOpen className="h-4 w-4" aria-hidden />
          Explanation
        </span>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <RichText text={markdown} className="text-[15px]" />
        {keyTerms && keyTerms.length > 0 ? (
          <dl className="grid gap-2 sm:grid-cols-2">
            {keyTerms.map((term) => (
              <div key={term.term} className="rounded-md border border-border bg-surface-muted/60 p-3">
                <dt className="text-sm font-semibold">{term.term}</dt>
                <dd className="text-sm text-muted-foreground">{term.meaning}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </CardContent>
    </Card>
  );
}

function displayCell(value: CellValue): string {
  if (value === null) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return String(value);
}

export function ExampleBlock({
  title,
  description,
  columns,
  rows,
  annotations,
  explanation,
}: {
  title: string;
  description?: string;
  columns: string[];
  rows: CellValue[][];
  annotations?: Record<string, string>;
  explanation: string;
}) {
  const columnLetters = columns.map((_, i) => String.fromCharCode(65 + i));
  return (
    <Card>
      <CardHeader className="gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary-strong">
          Worked example
        </span>
        <CardTitle className="text-lg">{title}</CardTitle>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="border border-border bg-surface-muted px-2 py-1 text-xs font-medium text-muted-foreground" />
                {columns.map((column, i) => (
                  <th
                    key={i}
                    className="border border-border bg-surface-muted px-3 py-1 text-left text-xs font-semibold"
                  >
                    {column}
                    <span className="ml-1 font-normal text-muted-foreground">{columnLetters[i]}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th className="border border-border bg-surface-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
                    {rowIndex + 1}
                  </th>
                  {row.map((cell, colIndex) => {
                    const address = `${columnLetters[colIndex]}${rowIndex + 1}`;
                    const annotation = annotations?.[address];
                    const numeric = typeof cell === "number" || (cell !== null && !Number.isNaN(Number(cell)));
                    return (
                      <td
                        key={colIndex}
                        className={cn(
                          "border border-border px-3 py-1",
                          numeric && "text-right tabular",
                          annotation && "bg-info/5",
                        )}
                      >
                        <span>{displayCell(cell)}</span>
                        {annotation ? (
                          <span className="mt-0.5 block text-xs text-info">{annotation}</span>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{explanation}</p>
      </CardContent>
    </Card>
  );
}

export function SummaryBlock({ points }: { points: string[] }) {
  return (
    <Card>
      <CardHeader className="gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary-strong">
          Summary
        </span>
        <CardTitle className="text-lg">What you learned</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {points.map((point, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
