"use client";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div
      className="flex flex-1 items-center gap-1.5"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      aria-label={`Step ${current + 1} of ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-2 flex-1 rounded-full transition-colors",
            i < current ? "bg-primary" : i === current ? "bg-primary/60" : "bg-surface-muted",
          )}
        />
      ))}
    </div>
  );
}

export interface LessonHeaderProps {
  worldTitle: string;
  lessonTitle: string;
  stepIndex: number;
  stepCount: number;
  onExit: () => void;
}

export function LessonHeader({
  worldTitle,
  lessonTitle,
  stepIndex,
  stepCount,
  onExit,
}: LessonHeaderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          aria-label="Exit lesson"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {worldTitle}
          </p>
          <h1 className="truncate text-lg font-semibold">{lessonTitle}</h1>
        </div>
      </div>
      <StepProgress current={stepIndex} total={stepCount} />
    </div>
  );
}
