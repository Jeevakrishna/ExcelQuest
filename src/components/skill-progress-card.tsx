"use client";
import type { Skill } from "@/lib/content/schema";
import type { MasteryState, SkillMastery } from "@/lib/domain/types";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { formatPercent } from "@/lib/utils";

export const MASTERY_LABEL: Record<MasteryState, string> = {
  not_started: "Not started",
  learning: "Learning",
  developing: "Developing",
  proficient: "Proficient",
  review_due: "Review due",
};

export const MASTERY_VARIANT: Record<MasteryState, BadgeVariant> = {
  not_started: "neutral",
  learning: "info",
  developing: "accent",
  proficient: "success",
  review_due: "warning",
};

export function SkillProgressCard({
  skill,
  mastery,
}: {
  skill: Skill;
  mastery: SkillMastery | undefined;
}) {
  const state: MasteryState = mastery?.state ?? "not_started";
  const confidence = mastery?.confidence ?? 0;
  const evidence =
    (mastery?.correct ?? 0) +
    (mastery?.incorrect ?? 0) +
    (mastery?.applicationCorrect ?? 0) +
    (mastery?.reviewCorrect ?? 0) +
    (mastery?.reviewIncorrect ?? 0);

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold">{skill.name}</h4>
          <p className="text-xs text-muted-foreground">{skill.description}</p>
        </div>
        <Badge variant={MASTERY_VARIANT[state]}>{MASTERY_LABEL[state]}</Badge>
      </div>
      <div className="mt-3 space-y-1.5">
        <ProgressBar
          value={confidence * 100}
          label={`${skill.name} confidence`}
          barClassName={state === "proficient" ? "bg-success" : undefined}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span className="tabular">{formatPercent(confidence)} confidence</span>
          <span className="tabular">
            {evidence} evidence point{evidence === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
}
