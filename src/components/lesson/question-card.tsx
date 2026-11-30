"use client";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import type { Question } from "@/lib/content/schema";
import type { AssessmentResult } from "@/lib/domain/assessment";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type OptionState = "default" | "correct" | "incorrect";

export function AnswerOption({
  selected,
  state,
  disabled,
  onClick,
  children,
  role = "radio",
}: {
  selected: boolean;
  state: OptionState;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: "radio" | "checkbox";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left text-sm transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-default",
        state === "correct" && "border-success bg-success/5",
        state === "incorrect" && "border-danger bg-danger/5",
        state === "default" && selected && "border-primary bg-primary/5",
        state === "default" && !selected && "border-border hover:bg-surface-muted",
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
          state === "correct" && "border-success bg-success text-success-foreground",
          state === "incorrect" && "border-danger bg-danger text-danger-foreground",
          state === "default" && selected && "border-primary bg-primary text-primary-foreground",
          state === "default" && !selected && "border-border",
        )}
        aria-hidden
      >
        {state === "correct" ? (
          <Check className="h-3.5 w-3.5" />
        ) : state === "incorrect" ? (
          <X className="h-3.5 w-3.5" />
        ) : null}
      </span>
      <span className="flex-1">{children}</span>
    </button>
  );
}

export interface QuestionCardProps {
  question: Question;
  value: string[];
  onChange: (value: string[]) => void;
  result: AssessmentResult | null;
  disabled?: boolean;
}

export function QuestionCard({ question, value, onChange, result, disabled }: QuestionCardProps) {
  const submitted = result !== null;

  return (
    <Card>
      <CardHeader className="gap-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary-strong">
          Question
        </span>
        <CardTitle className="text-lg leading-snug">{question.prompt}</CardTitle>
        {question.stimulus ? (
          <pre className="mt-1 overflow-x-auto rounded-md border border-border bg-surface-muted px-3 py-2 font-mono text-sm">
            {question.stimulus}
          </pre>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-2">
        {question.type === "multiple-choice" &&
          question.options.map((option) => {
            const selected = value[0] === option.id;
            const state: OptionState = !submitted
              ? "default"
              : option.id === question.correctOptionId
                ? "correct"
                : selected
                  ? "incorrect"
                  : "default";
            return (
              <AnswerOption
                key={option.id}
                selected={selected}
                state={state}
                disabled={disabled || submitted}
                onClick={() => onChange([option.id])}
              >
                {option.text}
              </AnswerOption>
            );
          })}

        {question.type === "multi-select" &&
          question.options.map((option) => {
            const selected = value.includes(option.id);
            const shouldBe = question.correctOptionIds.includes(option.id);
            const state: OptionState = !submitted
              ? "default"
              : shouldBe
                ? "correct"
                : selected
                  ? "incorrect"
                  : "default";
            return (
              <AnswerOption
                key={option.id}
                role="checkbox"
                selected={selected}
                state={state}
                disabled={disabled || submitted}
                onClick={() =>
                  onChange(
                    selected ? value.filter((id) => id !== option.id) : [...value, option.id],
                  )
                }
              >
                {option.text}
              </AnswerOption>
            );
          })}

        {question.type === "order-steps" && (
          <OrderSteps
            question={question}
            value={value}
            onChange={onChange}
            disabled={disabled || submitted}
            submitted={submitted}
          />
        )}

        {question.type === "fill-formula" && (
          <div className="space-y-2">
            <label htmlFor="fill-formula-input" className="text-sm font-medium">
              Your formula
            </label>
            <input
              id="fill-formula-input"
              value={value[0] ?? ""}
              onChange={(event) => onChange([event.target.value])}
              disabled={disabled || submitted}
              placeholder="e.g. =SUM(B2:B10)"
              className={cn(
                "h-11 w-full rounded-md border bg-surface px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70",
                submitted
                  ? result?.isCorrect
                    ? "border-success"
                    : "border-danger"
                  : "border-input",
              )}
            />
            <p className="text-xs text-muted-foreground">
              Start with = and use a supported function. Spacing and letter case do not matter.
            </p>
          </div>
        )}

        {submitted && (question.type === "multiple-choice" || question.type === "multi-select") ? (
          <p className="sr-only" aria-live="polite">
            Answer submitted.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function OrderSteps({
  question,
  value,
  onChange,
  disabled,
  submitted,
}: {
  question: Extract<Question, { type: "order-steps" }>;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  submitted: boolean;
}) {
  const orderedIds = value.length > 0 ? value : question.items.map((item) => item.id);
  const textOf = (id: string) => question.items.find((item) => item.id === id)?.text ?? id;

  const move = (index: number, delta: number) => {
    const next = [...orderedIds];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        Arrange the steps in the correct order using the arrows.
      </p>
      <ol className="space-y-2">
        {orderedIds.map((id, index) => {
          const correctIndex = question.correctOrder.indexOf(id);
          const isCorrectPosition = submitted && correctIndex === index;
          return (
            <li
              key={id}
              className={cn(
                "flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-sm",
                submitted
                  ? isCorrectPosition
                    ? "border-success bg-success/5"
                    : "border-danger bg-danger/5"
                  : "border-border",
              )}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold tabular">
                {index + 1}
              </span>
              <span className="flex-1">{textOf(id)}</span>
              {!disabled ? (
                <span className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                    aria-label={`Move "${textOf(id)}" up`}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === orderedIds.length - 1}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                    aria-label={`Move "${textOf(id)}" down`}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden />
                  </button>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
