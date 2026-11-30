"use client";
import { CheckCircle2, XCircle } from "lucide-react";
import type { AssessmentResult } from "@/lib/domain/assessment";
import { cn } from "@/lib/utils";

export function FeedbackPanel({ result }: { result: AssessmentResult }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "animate-fade-in rounded-lg border-2 p-4",
        result.isCorrect ? "border-success/50 bg-success/5" : "border-danger/50 bg-danger/5",
      )}
    >
      <div className="flex items-start gap-3">
        {result.isCorrect ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
        ) : (
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden />
        )}
        <div className="space-y-2">
          <p className="text-sm font-semibold">
            {result.isCorrect ? "Correct." : "Not quite."}
          </p>
          {!result.isCorrect && result.expected ? (
            <p className="text-sm">
              <span className="font-medium">Correct answer:</span> {result.expected}
            </p>
          ) : null}
          {result.misconception ? (
            <p className="text-sm text-muted-foreground">{result.misconception}</p>
          ) : null}
          <p className="text-sm leading-relaxed">{result.explanation}</p>
        </div>
      </div>
    </div>
  );
}
