"use client";
import Link from "next/link";
import { Check, ChevronRight, Lock, Play } from "lucide-react";
import type { Lesson, World } from "@/lib/content/schema";
import type { LessonStatus } from "@/lib/domain/types";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const WORLD_STATUS_LABEL: Record<string, string> = {
  locked: "Locked",
  available: "Ready",
  in_progress: "In progress",
  completed: "Completed",
};

export function WorldCard({
  world,
  status,
  completed,
  total,
  nextLessonId,
}: {
  world: World;
  status: LessonStatus;
  completed: number;
  total: number;
  nextLessonId?: string;
}) {
  const locked = status === "locked";
  const done = status === "completed";
  return (
    <div
      className={cn(
        "rounded-lg border bg-surface p-5 shadow-card",
        locked ? "border-border opacity-70" : "border-border",
        done && "border-success/40",
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-lg font-bold",
            locked
              ? "bg-surface-muted text-muted-foreground"
              : done
                ? "bg-success/15 text-success"
                : "bg-primary/12 text-primary-strong",
          )}
        >
          {done ? <Check className="h-6 w-6" aria-hidden /> : locked ? <Lock className="h-5 w-5" aria-hidden /> : world.number}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold">
              World {world.number}: {world.title}
            </h3>
            <Badge
              variant={done ? "success" : locked ? "neutral" : status === "in_progress" ? "accent" : "primary"}
            >
              {WORLD_STATUS_LABEL[status] ?? status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{world.description}</p>
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Goal:</span> {world.exitCapability}
          </p>
          <ProgressBar value={completed} max={total} label={`${world.title} progress`} />
          <p className="text-xs tabular text-muted-foreground">
            {completed} of {total} lessons complete
          </p>
        </div>
      </div>

      {!locked && nextLessonId ? (
        <div className="mt-4">
          <Link
            href={`/lesson/${nextLessonId}`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong"
          >
            {status === "in_progress" ? (
              <Play className="h-4 w-4" aria-hidden />
            ) : (
              <ChevronRight className="h-4 w-4" aria-hidden />
            )}
            {status === "in_progress" ? "Continue world" : done ? "Review a lesson" : "Start world"}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

const LESSON_STATUS_STYLE: Record<LessonStatus, { ring: string; icon: string }> = {
  locked: { ring: "border-border bg-surface-muted text-muted-foreground", icon: "text-muted-foreground" },
  available: { ring: "border-primary/40 bg-primary/10 text-primary-strong", icon: "text-primary-strong" },
  in_progress: { ring: "border-accent/50 bg-accent/15 text-accent-foreground", icon: "text-accent-foreground" },
  completed: { ring: "border-success/50 bg-success/12 text-success", icon: "text-success" },
};

const LESSON_STATUS_LABEL: Record<LessonStatus, string> = {
  locked: "Locked",
  available: "Start",
  in_progress: "In progress",
  completed: "Completed",
};

export function LearningPathNode({
  lesson,
  status,
}: {
  lesson: Lesson;
  status: LessonStatus;
}) {
  const style = LESSON_STATUS_STYLE[status];
  const locked = status === "locked";
  const inner = (
    <>
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2",
          style.ring,
        )}
        aria-hidden
      >
        {status === "completed" ? (
          <Check className="h-5 w-5" />
        ) : locked ? (
          <Lock className="h-4 w-4" />
        ) : status === "in_progress" ? (
          <Play className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-5 w-5" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{lesson.title}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {lesson.estimatedMinutes} min · {LESSON_STATUS_LABEL[status]}
        </span>
      </span>
    </>
  );

  if (locked) {
    return (
      <div
        className="flex items-center gap-3 rounded-lg border border-border bg-surface/60 px-4 py-3 opacity-70"
        aria-label={`${lesson.title}, locked`}
      >
        {inner}
      </div>
    );
  }

  return (
    <Link
      href={`/lesson/${lesson.id}`}
      className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-primary/40 hover:bg-surface-muted"
    >
      {inner}
      <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
    </Link>
  );
}
