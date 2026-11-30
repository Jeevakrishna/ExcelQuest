"use client";
import { useCallback, useMemo, useState } from "react";
import { CheckCircle2, Circle, Lightbulb, Play, RotateCcw, XCircle } from "lucide-react";
import type { Exercise } from "@/lib/content/schema";
import { evaluateExercise, type ExerciseResult, type UserCells } from "@/lib/domain/exercise";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { SpreadsheetGrid, FormulaBar, type CellState } from "./spreadsheet-grid";
import { useSpreadsheetModel } from "./use-spreadsheet";

export interface SpreadsheetWorkspaceProps {
  exercise: Exercise;
  /** Called every time the learner checks their work. */
  onChecked?: (result: ExerciseResult) => void;
  /** Called when the learner has passed and presses continue. */
  onContinue?: () => void;
  continueLabel?: string;
}

export function ExerciseInstructionPanel({
  exercise,
  revealedHints,
  onRevealHint,
  className,
}: {
  exercise: Exercise;
  revealedHints: number;
  onRevealHint: () => void;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="gap-2">
        <CardTitle>{exercise.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{exercise.objective}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed">{exercise.instructions}</p>

        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Success criteria
          </h4>
          <ul className="space-y-1.5">
            {exercise.checks.map((check) => (
              <li key={check.id} className="flex items-start gap-2 text-sm">
                <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <span>
                  {check.label} <span className="text-muted-foreground">({check.target})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {exercise.supportedFeatures.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {exercise.supportedFeatures.map((feature) => (
              <Badge key={feature} variant="outline">
                {feature}
              </Badge>
            ))}
          </div>
        ) : null}

        {exercise.hints.length > 0 ? (
          <div className="space-y-2">
            {exercise.hints.slice(0, revealedHints).map((hint, index) => (
              <p
                key={index}
                className="flex items-start gap-2 rounded-md border border-info/30 bg-info/5 p-2 text-sm"
              >
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden />
                {hint}
              </p>
            ))}
            {revealedHints < exercise.hints.length ? (
              <Button variant="ghost" size="sm" onClick={onRevealHint}>
                <Lightbulb className="h-4 w-4" aria-hidden />
                Show hint ({revealedHints + 1}/{exercise.hints.length})
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function ExerciseResultPanel({ result }: { result: ExerciseResult | null }) {
  if (!result) return null;
  return (
    <Card className={cn(result.passed ? "border-success/40" : "border-danger/40")}>
      <CardHeader className="gap-1">
        <CardTitle className="flex items-center gap-2">
          {result.passed ? (
            <>
              <CheckCircle2 className="h-5 w-5 text-success" aria-hidden />
              Task passed
            </>
          ) : (
            <>
              <XCircle className="h-5 w-5 text-danger" aria-hidden />
              Not quite yet
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {result.checks.map((check) => (
            <li key={check.checkId} className="flex items-start gap-2 text-sm">
              {check.passed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
              )}
              <span className={check.passed ? "text-muted-foreground" : ""}>
                <span className="font-medium">{check.label}:</span>{" "}
                {check.passed ? "passed" : check.message}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function SpreadsheetWorkspace({
  exercise,
  onChecked,
  onContinue,
  continueLabel = "Continue",
}: SpreadsheetWorkspaceProps) {
  const [userCells, setUserCells] = useState<UserCells>({});
  const [result, setResult] = useState<ExerciseResult | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [selected, setSelected] = useState<string>(exercise.checks[0]?.target ?? "A1");

  const model = useSpreadsheetModel(exercise, userCells);

  const cellState = useCallback(
    (address: string): CellState => {
      if (result) {
        const exerciseCheck = exercise.checks.find((c) => c.target === address);
        if (exerciseCheck) {
          const checkResult = result.checks.find((c) => c.checkId === exerciseCheck.id);
          if (checkResult) return checkResult.passed ? "correct" : "incorrect";
        }
      }
      if (exercise.checks.some((c) => c.target === address)) return "target";
      return "default";
    },
    [result, exercise.checks],
  );

  const handleChange = useCallback((address: string, value: string) => {
    setUserCells((prev) => {
      const next = { ...prev };
      if (value === "") delete next[address];
      else next[address] = value;
      return next;
    });
    setResult(null);
  }, []);

  const handleCheck = useCallback(() => {
    const outcome = evaluateExercise(exercise, userCells);
    setResult(outcome);
    onChecked?.(outcome);
  }, [exercise, userCells, onChecked]);

  const handleReset = useCallback(() => {
    setUserCells({});
    setResult(null);
    setSelected(exercise.checks[0]?.target ?? "A1");
  }, [exercise.checks]);

  const selectedRaw = useMemo(() => model.raw(selected), [model, selected]);

  return (
    <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
      <ExerciseInstructionPanel
        exercise={exercise}
        revealedHints={revealedHints}
        onRevealHint={() => setRevealedHints((n) => Math.min(n + 1, exercise.hints.length))}
      />

      <div className="space-y-3">
        <FormulaBar
          selected={selected}
          value={selectedRaw}
          isFormula={model.isFormula(selected)}
          onCommit={(value) => handleChange(selected, value)}
        />
        <SpreadsheetGrid
          model={model}
          selected={selected}
          onSelect={setSelected}
          onChange={handleChange}
          cellState={cellState}
        />
        <p className="text-xs text-muted-foreground">
          Tip: click a cell and type, or press Enter to edit. Use the arrow keys to move. This is a
          practice simulator — it is not Microsoft Excel and supports a limited set of functions.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            Reset
          </Button>
          <Button onClick={handleCheck}>
            <Play className="h-4 w-4" aria-hidden />
            Check task
          </Button>
          {result?.passed && onContinue ? (
            <Button variant="success" onClick={onContinue}>
              {continueLabel}
            </Button>
          ) : null}
        </div>

        <ExerciseResultPanel result={result} />
      </div>
    </div>
  );
}
