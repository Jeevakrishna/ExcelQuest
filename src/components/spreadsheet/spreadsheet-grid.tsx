"use client";
import { useEffect, useRef, useState } from "react";
import { columnIndexToLetters, makeAddress, parseAddress } from "@/lib/formula";
import { cn } from "@/lib/utils";
import type { SpreadsheetModel } from "./use-spreadsheet";

export type CellState = "default" | "target" | "correct" | "incorrect";

export interface SpreadsheetGridProps {
  model: SpreadsheetModel;
  selected: string;
  onSelect: (address: string) => void;
  onChange: (address: string, value: string) => void;
  cellState?: (address: string) => CellState;
  readOnly?: boolean;
}

const stateRing: Record<CellState, string> = {
  default: "",
  target: "ring-2 ring-inset ring-info/60 bg-info/5",
  correct: "ring-2 ring-inset ring-success/60 bg-success/5",
  incorrect: "ring-2 ring-inset ring-danger/60 bg-danger/5",
};

export function SpreadsheetGrid({
  model,
  selected,
  onSelect,
  onChange,
  cellState,
  readOnly = false,
}: SpreadsheetGridProps) {
  const [editing, setEditing] = useState<{ address: string; value: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const isNumericCell = (address: string): boolean => {
    const text = model.display(address);
    return text !== "" && !model.hasError(address) && !Number.isNaN(Number(text.replace(/,/g, "")));
  };

  const move = (address: string, dCol: number, dRow: number): string => {
    const parsed = parseAddress(address);
    if (!parsed) return address;
    const colCount = model.columns.length;
    const rowCount = model.rows.length;
    const col = Math.min(Math.max(parsed.col + dCol, 0), colCount - 1);
    const row = Math.min(Math.max(parsed.row + dRow, 0), rowCount - 1);
    return makeAddress(col, row);
  };

  const startEdit = (address: string, initial?: string) => {
    if (readOnly) return;
    setEditing({ address, value: initial ?? model.raw(address) });
  };

  const commitEdit = (moveTo?: string) => {
    if (!editing) return;
    onChange(editing.address, editing.value);
    setEditing(null);
    if (moveTo) onSelect(moveTo);
    containerRef.current?.focus();
  };

  const handleCellKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (editing) return;
    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        onSelect(move(selected, 0, -1));
        break;
      case "ArrowDown":
        event.preventDefault();
        onSelect(move(selected, 0, 1));
        break;
      case "ArrowLeft":
        event.preventDefault();
        onSelect(move(selected, -1, 0));
        break;
      case "ArrowRight":
        event.preventDefault();
        onSelect(move(selected, 1, 0));
        break;
      case "Tab":
        event.preventDefault();
        onSelect(move(selected, event.shiftKey ? -1 : 1, 0));
        break;
      case "Enter":
      case "F2":
        event.preventDefault();
        startEdit(selected);
        break;
      case "Backspace":
      case "Delete":
        event.preventDefault();
        onChange(selected, "");
        break;
      default:
        if (!readOnly && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          event.preventDefault();
          startEdit(selected, event.key);
        }
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleCellKeyDown}
      className="max-h-[26rem] overflow-auto rounded-md border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      role="grid"
      aria-label="Spreadsheet grid. Use arrow keys to move and type to enter a value."
      aria-readonly={readOnly}
    >
      <table className="w-max border-collapse text-sm">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 top-0 z-20 h-8 w-10 border border-border bg-surface-muted text-xs font-medium text-muted-foreground"
            >
              <span className="sr-only">Row</span>
            </th>
            {model.columns.map((label) => (
              <th
                key={label}
                scope="col"
                className="sticky top-0 z-10 h-8 min-w-[6rem] border border-border bg-surface-muted px-2 text-center text-xs font-semibold text-muted-foreground"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.map((rowNumber, rowIndex) => (
            <tr key={rowNumber}>
              <th
                scope="row"
                className="sticky left-0 z-10 h-8 w-10 border border-border bg-surface-muted px-1 text-center text-xs font-semibold text-muted-foreground"
              >
                {rowNumber}
              </th>
              {model.columns.map((label, colIndex) => {
                const address = makeAddress(colIndex, rowIndex);
                const isSelected = address === selected;
                const state = cellState?.(address) ?? "default";
                const value = model.display(address);
                const error = model.hasError(address);
                const editingThis = editing?.address === address;
                const id = `cell-${address}`;
                return (
                  <td
                    key={address}
                    id={id}
                    role="gridcell"
                    aria-selected={isSelected}
                    aria-label={`${address}${value ? `, ${value}` : ", empty"}`}
                    onClick={() => {
                      if (editing && editing.address !== address) commitEdit();
                      onSelect(address);
                      containerRef.current?.focus();
                    }}
                    onDoubleClick={() => startEdit(address)}
                    className={cn(
                      "relative h-8 min-w-[6rem] cursor-cell border border-border px-2 text-left",
                      isNumericCell(address) && "text-right tabular",
                      error && "text-danger",
                      stateRing[state],
                      isSelected && "outline outline-2 -outline-offset-2 outline-primary",
                    )}
                  >
                    {editingThis ? (
                      <input
                        ref={inputRef}
                        value={editing.value}
                        onChange={(event) => setEditing({ address, value: event.target.value })}
                        onBlur={() => commitEdit()}
                        onKeyDown={(event) => {
                          event.stopPropagation();
                          if (event.key === "Enter") {
                            event.preventDefault();
                            commitEdit(move(address, 0, 1));
                          } else if (event.key === "Escape") {
                            event.preventDefault();
                            setEditing(null);
                            containerRef.current?.focus();
                          } else if (event.key === "Tab") {
                            event.preventDefault();
                            commitEdit(move(address, event.shiftKey ? -1 : 1, 0));
                          }
                        }}
                        className="absolute inset-0 h-full w-full rounded-none border-2 border-primary bg-surface px-2 text-inherit outline-none"
                        aria-label={`Edit ${address}`}
                      />
                    ) : (
                      <span className="block truncate">{value}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface FormulaBarProps {
  selected: string;
  value: string;
  isFormula: boolean;
  onCommit: (value: string) => void;
  disabled?: boolean;
}

export function FormulaBar({ selected, value, isFormula, onCommit, disabled }: FormulaBarProps) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(value);
  }, [value, selected, focused]);

  return (
    <div className="flex items-stretch gap-2">
      <div className="flex h-9 min-w-[4rem] items-center justify-center rounded-md border border-border bg-surface-muted px-3 text-sm font-semibold tabular">
        {selected}
      </div>
      <div className="flex h-9 flex-1 items-center gap-2 rounded-md border border-border bg-surface px-3">
        <span className="text-sm text-muted-foreground">{isFormula ? "fx" : "="}</span>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setDraft(value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onCommit(draft);
              (event.target as HTMLInputElement).blur();
            } else if (event.key === "Escape") {
              setDraft(value);
              (event.target as HTMLInputElement).blur();
            }
          }}
          disabled={disabled}
          className="h-full flex-1 bg-transparent text-sm outline-none disabled:opacity-60"
          aria-label={`Formula or value for ${selected}`}
          placeholder="Enter a value or formula, e.g. =SUM(B2:B10)"
        />
      </div>
    </div>
  );
}
