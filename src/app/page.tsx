"use client";
import Link from "next/link";
import { ArrowRight, Clock, Repeat, Sparkles } from "lucide-react";
import { getLessonWorld, WORLDS } from "@/lib/content";
import { getNextLesson } from "@/lib/domain/progression";
import { useAppStore } from "@/lib/state/app-store";
import {
  dueCount,
  greeting,
  recentActivity,
  streak,
  todayXp,
  worldStatus,
} from "@/lib/selectors";
import { formatDayKey } from "@/lib/utils";
import { AchievementBadge, DailyGoal, StreakIndicator, XPReward } from "@/components/gamification";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";

export default function HomePage() {
  const { state } = useAppStore();

  const resume = getNextLesson(state);
  const world = resume ? getLessonWorld(resume.id) : undefined;
  const weekly = recentActivity(state, 7);
  const maxXp = Math.max(20, ...weekly.map((d) => d.xp));
  const xpToday = todayXp(state);
  const streakDays = streak(state);
  const due = dueCount(state);
  const recentAchievements = state.achievements.slice(-3).reverse();

  const completedLessons = Object.values(state.lessons).filter((l) => l.status === "completed").length;
  const totalLessons = WORLDS.reduce((sum, w) => sum + w.lessons.length, 0);
  const currentWorldNumber = world?.number ?? WORLDS.length;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">
          {greeting()}
          {state.profile.displayName ? `, ${state.profile.displayName}` : ""}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {completedLessons === 0 ? "Start your Excel journey" : "Welcome back to ExcelQuest"}
        </h1>
        <p className="text-sm text-muted-foreground">
          You are on World {currentWorldNumber} · {completedLessons} of {totalLessons} lessons complete.
        </p>
      </header>

      {/* Continue learning */}
      <Card className="border-primary/30">
        <CardHeader className="gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary-strong">
            {resume ? "Continue learning" : "All caught up"}
          </span>
          {resume && world ? (
            <>
              <CardTitle className="text-lg">
                World {world.number}: {world.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{world.description}</p>
            </>
          ) : (
            <CardTitle className="text-lg">You have completed every lesson</CardTitle>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {resume && world ? (
            <>
              <div className="rounded-md border border-border bg-surface-muted/60 p-4">
                <p className="text-sm font-medium">{resume.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{resume.objectives[0]}</p>
                <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" aria-hidden />
                  About {resume.estimatedMinutes} minutes
                </p>
              </div>
              <ButtonLink href={`/lesson/${resume.id}`} size="lg">
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </>
          ) : (
            <ButtonLink href="/review" size="lg">
              Go to review
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          )}
        </CardContent>
      </Card>

      {/* Snapshot */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="gap-3">
            <CardTitle>This week</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <DailyGoal xp={xpToday} goal={state.profile.dailyGoalXp} />
            <div className="flex items-end gap-1.5" aria-hidden>
              {weekly.map((day) => (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-primary/70"
                    style={{ height: `${Math.max(4, (day.xp / maxXp) * 56)}px` }}
                    title={`${day.xp} XP`}
                  />
                  <span className="text-[10px] text-muted-foreground">{formatDayKey(day.key)}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {weekly.reduce((sum, d) => sum + d.xp, 0)} XP earned in the last 7 days.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-3">
            <CardTitle>Your momentum</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <StreakIndicator current={streakDays} longest={state.streak.longest} />
            <div className="flex items-center justify-between rounded-md border border-border bg-surface-muted/60 p-3">
              <span className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-accent" aria-hidden />
                Total XP
              </span>
              <span className="text-sm font-semibold tabular">{state.xp.total}</span>
            </div>
            <Link
              href="/review"
              className="flex items-center justify-between rounded-md border border-border p-3 transition-colors hover:bg-surface-muted"
            >
              <span className="flex items-center gap-2 text-sm">
                <Repeat className="h-4 w-4 text-warning" aria-hidden />
                Reviews due
              </span>
              <Badge variant={due > 0 ? "warning" : "neutral"}>{due}</Badge>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Recent achievements</CardTitle>
          <Link href="/progress" className="text-sm font-medium text-primary-strong hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {recentAchievements.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {recentAchievements.map((id) => (
                <AchievementBadge key={id} id={id} earned showDescription />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <XPReward amount={0} />
              Complete your first lesson to start earning achievements.
            </div>
          )}
        </CardContent>
      </Card>

      {/* World progress */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>World progress</CardTitle>
          <Link href="/path" className="text-sm font-medium text-primary-strong hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          {WORLDS.slice(0, 3).map((w) => {
            const status = worldStatus(state, w);
            const done = w.lessons.filter((l) => state.lessons[l.id]?.status === "completed").length;
            return (
              <div key={w.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    World {w.number}: {w.title}
                  </span>
                  <span className="tabular text-muted-foreground">
                    {done}/{w.lessons.length}
                  </span>
                </div>
                <ProgressBar
                  value={done}
                  max={w.lessons.length}
                  label={`${w.title} progress`}
                  barClassName={status === "completed" ? "bg-success" : undefined}
                />
              </div>
            );
          })}
          <ButtonLink href="/path" variant="outline" size="sm">
            See all worlds
            <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </CardContent>
      </Card>
    </div>
  );
}
