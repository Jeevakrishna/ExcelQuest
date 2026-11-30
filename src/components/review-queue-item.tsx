"use client";
import { Clock, Repeat } from "lucide-react";
import type { Skill } from "@/lib/content/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ReviewQueueItem({
  skill,
  dueAt,
  reason,
  onReview,
  disabled,
}: {
  skill: Skill;
  dueAt: string;
  reason: string;
  onReview: () => void;
  disabled?: boolean;
}) {
  const daysOverdue = Math.floor((Date.now() - new Date(dueAt).getTime()) / 86_400_000);
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning">
        <Repeat className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-semibold">{skill.name}</h4>
          {daysOverdue > 0 ? <Badge variant="warning">Due {daysOverdue}d ago</Badge> : null}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">{reason}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" aria-hidden />
          About 1–2 minutes
        </p>
      </div>
      <Button size="sm" onClick={onReview} disabled={disabled}>
        Review
      </Button>
    </div>
  );
}
