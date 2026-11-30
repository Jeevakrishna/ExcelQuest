"use client";
import { EXERCISE_BY_ID, SKILL_BY_ID, SKILLS, WORLD_BY_ID, WORLDS } from "@/lib/content";
import { ACHIEVEMENTS } from "@/lib/domain/achievements";
import { overallMasterySummary } from "@/lib/domain/mastery";
import { getWorldProgress } from "@/lib/domain/progression";
import { dueReviewItems } from "@/lib/domain/review";
import type { LessonStatus, MasteryState, ReviewItem } from "@/lib/domain/types";
import { recentActivity, todayXp, worldStatus } from "@/lib/selectors";
import { useAppStore } from "@/lib/state/app-store";
import { cn, formatDateTime, formatDayKey, formatPercent } from "@/lib/utils";
import { AchievementBadge, DailyGoal } from "@/components/gamification";
import {
  MASTERY_LABEL,
  MASTERY_VARIANT,
  SkillProgressCard,
} from "@/components/skill-progress-card";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/states";

const WORLD_STATUS: Record<LessonStatus, { label: string; variant: BadgeVariant }> = {
  locked: { label: "Locked", variant: "neutral" },
  available: { label: "Ready", variant: "primary" },
  in_progress: { label: "In progress", variant: "accent" },
  completed: { label: "Completed", variant: "success" },
};

const MASTERY_ORDER: MasteryState[] = [
  "not_started",
  "learning",
  "developing",
  "proficient",
  "review_due",
];

const OUTCOME: Record<NonNullable<ReviewItem["lastOutcome"]>, { label: string; variant: BadgeVariant }> = {
  correct: { label: "Correct", variant: "success" },
  incorrect: { label: "Incorrect", variant: "danger" },
};

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular">{value}</p>
    </div>
  );
}

export default function ProgressPage() {
  const { state } = useAppStore();

  const lessonsCompleted = Object.values(state.lessons).filter((l) => l.status === "completed").length;
  const reviewsCompleted = state.reviews.reduce((sum, r) => sum + r.reviewCount, 0);
  const mastery = overallMasterySummary(state);

  const attempts = [...state.questionAttempts].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const quizTotal = attempts.length;
  const quizCorrect = attempts.filter((a) => a.isCorrect).length;
  const accuracy = quizTotal > 0 ? quizCorrect / quizTotal : 0;
  const recentAttempts = attempts.slice(-20);
  const recentCorrect = recentAttempts.filter((a) => a.isCorrect).length;

  const passedExercises = new Set(
    state.exerciseAttempts.filter((a) => a.passed).map((a) => a.exerciseId),
  ).size;
  const totalExercises = Object.keys(EXERCISE_BY_ID).length;

  const reviews = [...state.reviews].sort((a, b) => {
    const at = a.lastReviewedAt ? new Date(a.lastReviewedAt).getTime() : 0;
    const bt = b.lastReviewedAt ? new Date(b.lastReviewedAt).getTime() : 0;
    return bt - at;
  });
  const due = dueReviewItems(state).length;

  const weekly = recentActivity(state, 7);
  const maxXp = Math.max(20, ...weekly.map((d) => d.xp));

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Progress</h1>
        <p className="text-sm text-muted-foreground">
          How your skills are developing across the curriculum — mastery and accuracy, not just XP.
        </p>
      </header>

      {/* 1. Overview stats */}
      <section aria-labelledby="overview-heading" className="space-y-3">
        <h2 id="overview-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Overview
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Total XP" value={state.xp.total} />
          <StatCard label="Lessons completed" value={lessonsCompleted} />
          <StatCard label="Skills proficient" value={mastery.proficient} />
          <StatCard label="Reviews completed" value={reviewsCompleted} />
        </div>
      </section>

      {/* 2. World completion */}
      <Card>
        <CardHeader>
          <CardTitle>World completion</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {WORLDS.map((world) => {
            const { completed, total } = getWorldProgress(state, world.id);
            const status = worldStatus(state, world);
            return (
              <div key={world.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">
                    World {world.number}: {world.title}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular text-muted-foreground">
                      {completed}/{total}
                    </span>
                    <Badge variant={WORLD_STATUS[status].variant}>{WORLD_STATUS[status].label}</Badge>
                  </span>
                </div>
                <ProgressBar
                  value={completed}
                  max={total}
                  label={`${world.title} completion`}
                  barClassName={status === "completed" ? "bg-success" : undefined}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* 3. Skill mastery map */}
      <Card>
        <CardHeader className="gap-3">
          <CardTitle>Skill mastery map</CardTitle>
          <div className="flex flex-wrap gap-2">
            {MASTERY_ORDER.map((m) => (
              <Badge key={m} variant={MASTERY_VARIANT[m]}>
                {MASTERY_LABEL[m]}
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {WORLDS.map((world) => {
            const worldSkills = SKILLS.filter((s) => s.worldId === world.id);
            if (worldSkills.length === 0) return null;
            return (
              <div key={world.id} className="space-y-3">
                <h3 className="text-sm font-semibold">
                  {WORLD_BY_ID[world.id]?.title ?? world.title}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {worldSkills.map((skill) => (
                    <SkillProgressCard
                      key={skill.id}
                      skill={skill}
                      mastery={state.skills[skill.id]}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* 4. Accuracy trend */}
      <Card>
        <CardHeader>
          <CardTitle>Accuracy trend</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {quizTotal > 0 ? (
            <>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-semibold tabular">{formatPercent(accuracy)}</span>
                <span className="text-sm text-muted-foreground">
                  {quizCorrect} of {quizTotal} quiz answers correct
                </span>
                <span className="text-xs text-muted-foreground">
                  Last {recentAttempts.length}: {formatPercent(recentCorrect / recentAttempts.length)}
                </span>
              </div>
              <div
                className="flex flex-wrap gap-1"
                role="group"
                aria-label={`Recent quiz attempts: ${recentCorrect} correct of ${recentAttempts.length}`}
              >
                {recentAttempts.map((attempt) => (
                  <span
                    key={attempt.id}
                    role="img"
                    aria-label={attempt.isCorrect ? "Correct answer" : "Incorrect answer"}
                    className={cn(
                      "h-4 w-4 rounded-sm",
                      attempt.isCorrect ? "bg-success" : "bg-danger",
                    )}
                  />
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No quiz attempts yet</p>
          )}
        </CardContent>
      </Card>

      {/* 5. Practical tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Practical tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Exercises passed</span>
            <span className="tabular text-muted-foreground">
              {passedExercises}/{totalExercises}
            </span>
          </div>
          <ProgressBar
            value={passedExercises}
            max={totalExercises}
            label="Practical exercises passed"
            barClassName={passedExercises === totalExercises && totalExercises > 0 ? "bg-success" : undefined}
          />
          <p className="text-xs text-muted-foreground">
            Distinct spreadsheet exercises you have completed successfully in the simulator.
          </p>
        </CardContent>
      </Card>

      {/* 6. Review history */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Review history</CardTitle>
          <Badge variant={due > 0 ? "warning" : "neutral"}>{due} due</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {reviews.length > 0 ? (
            reviews.map((item) => {
              const skill = SKILL_BY_ID[item.skillId];
              const outcome = item.lastOutcome ? OUTCOME[item.lastOutcome] : undefined;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-md border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {skill?.name ?? item.skillId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Every {item.intervalDays} day{item.intervalDays === 1 ? "" : "s"} ·{" "}
                      {item.reviewCount} review{item.reviewCount === 1 ? "" : "s"} · last{" "}
                      {formatDateTime(item.lastReviewedAt)}
                    </p>
                  </div>
                  <Badge variant={outcome?.variant ?? "neutral"}>
                    {outcome?.label ?? "Not reviewed"}
                  </Badge>
                </div>
              );
            })
          ) : (
            <EmptyState
              title="No reviews yet"
              description="Reviews are scheduled automatically as you practise skills. Complete a lesson to start building your review history."
            />
          )}
        </CardContent>
      </Card>

      {/* 7. XP & achievements */}
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>XP &amp; achievements</CardTitle>
          <span className="text-sm font-semibold tabular">{state.xp.total} XP</span>
        </CardHeader>
        <CardContent className="space-y-5">
          <DailyGoal xp={todayXp(state)} goal={state.profile.dailyGoalXp} />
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
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {ACHIEVEMENTS.map((achievement) => (
              <AchievementBadge
                key={achievement.id}
                id={achievement.id}
                earned={state.achievements.includes(achievement.id)}
                showDescription
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
