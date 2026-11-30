import { BookOpen, Flame, Repeat, Sparkles, Target, Trophy } from "lucide-react";
import { ACHIEVEMENT_BY_ID, type Achievement } from "@/lib/domain/achievements";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const ICONS = {
  sparkles: Sparkles,
  flame: Flame,
  trophy: Trophy,
  target: Target,
  book: BookOpen,
  repeat: Repeat,
} as const;

export function XPReward({ amount, className }: { amount: number; className?: string }) {
  if (amount <= 0) return null;
  return (
    <span
      className={cn(
        "animate-xp-pop inline-flex items-center gap-1 rounded-full bg-accent/20 px-3 py-1 text-sm font-semibold text-accent-foreground tabular",
        className,
      )}
      role="status"
      aria-label={`Plus ${amount} XP`}
    >
      <Sparkles className="h-4 w-4" aria-hidden />+{amount} XP
    </span>
  );
}

export function StreakIndicator({
  current,
  longest,
  className,
}: {
  current: number;
  longest?: number;
  className?: string;
}) {
  const active = current > 0;
  return (
    <div
      className={cn("flex items-center gap-2", className)}
      aria-label={`Streak: ${current} day${current === 1 ? "" : "s"}`}
    >
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          active ? "bg-accent/20 text-accent-foreground" : "bg-surface-muted text-muted-foreground",
        )}
      >
        <Flame className="h-4 w-4" aria-hidden />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-semibold tabular">{current} day{current === 1 ? "" : "s"}</p>
        {typeof longest === "number" ? (
          <p className="text-xs text-muted-foreground">Best {longest}</p>
        ) : null}
      </div>
    </div>
  );
}

export function DailyGoal({
  xp,
  goal,
  className,
}: {
  xp: number;
  goal: number;
  className?: string;
}) {
  const reached = goal > 0 && xp >= goal;
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">Daily goal</span>
        <span className="tabular text-muted-foreground">
          {xp} / {goal} XP
        </span>
      </div>
      <ProgressBar
        value={xp}
        max={goal}
        label="Daily XP goal progress"
        barClassName={reached ? "bg-success" : undefined}
      />
      {reached ? (
        <p className="text-xs font-medium text-success">Goal reached — well done.</p>
      ) : (
        <p className="text-xs text-muted-foreground">{Math.max(0, goal - xp)} XP to go today.</p>
      )}
    </div>
  );
}

export function AchievementBadge({
  id,
  earned,
  showDescription,
}: {
  id: string;
  earned: boolean;
  showDescription?: boolean;
}) {
  const achievement: Achievement | undefined = ACHIEVEMENT_BY_ID[id];
  if (!achievement) return null;
  const Icon = ICONS[achievement.icon];
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border p-3",
        earned ? "border-accent/40 bg-accent/10" : "border-border bg-surface-muted/50 opacity-60",
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          earned ? "bg-accent/25 text-accent-foreground" : "bg-surface-muted text-muted-foreground",
        )}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{achievement.name}</p>
        {showDescription ? (
          <p className="text-xs text-muted-foreground">{achievement.description}</p>
        ) : null}
      </div>
      {earned ? <Badge variant="accent" className="ml-auto shrink-0">Earned</Badge> : null}
    </div>
  );
}
