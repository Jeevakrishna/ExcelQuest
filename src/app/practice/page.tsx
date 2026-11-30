"use client";
/**
 * Practice screen.
 *
 * Lets the learner freely repeat any exercise outside the lesson order. The
 * list is grouped by the world each exercise belongs to, and selecting one
 * opens the shared spreadsheet workspace.
 */
import { useMemo, useState } from "react";
import { ArrowLeft, Play } from "lucide-react";
import {
  CURRICULUM,
  SKILL_BY_ID,
  WORLD_BY_ID,
  type Exercise,
  type World,
} from "@/lib/content";
import { useAppStore } from "@/lib/state/app-store";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import { SpreadsheetWorkspace } from "@/components/spreadsheet/exercise-workspace";

const DIFFICULTY: Record<Exercise["difficulty"], { variant: BadgeVariant; label: string }> = {
  intro: { variant: "neutral", label: "Intro" },
  core: { variant: "info", label: "Core" },
  stretch: { variant: "accent", label: "Stretch" },
};

interface ExerciseGroup {
  id: string;
  title: string;
  order: number;
  exercises: Exercise[];
}

/**
 * Group exercises by the world derived from each exercise's first skill,
 * falling back to an "Other" bucket when the world cannot be resolved.
 */
function groupExercises(exercises: Exercise[]): ExerciseGroup[] {
  const groups = new Map<string, ExerciseGroup>();
  for (const exercise of exercises) {
    const worldId = SKILL_BY_ID[exercise.skillIds[0]]?.worldId;
    const world: World | undefined = worldId ? WORLD_BY_ID[worldId] : undefined;
    const id = world?.id ?? "other";
    let group = groups.get(id);
    if (!group) {
      group = {
        id,
        title: world ? `World ${world.number}: ${world.title}` : "Other",
        order: world?.number ?? Number.MAX_SAFE_INTEGER,
        exercises: [],
      };
      groups.set(id, group);
    }
    group.exercises.push(exercise);
  }
  return [...groups.values()].sort((a, b) => a.order - b.order);
}

export default function PracticePage() {
  const { recordExercise } = useAppStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  const groups = useMemo(() => groupExercises(CURRICULUM.exercises), []);
  const activeExercise = activeId
    ? CURRICULUM.exercises.find((exercise) => exercise.id === activeId) ?? null
    : null;

  if (activeExercise) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Button variant="outline" onClick={() => setActiveId(null)}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to practice list
        </Button>
        <SpreadsheetWorkspace
          exercise={activeExercise}
          onChecked={(result) => {
            if (result.passed) recordExercise(activeExercise, true, null);
          }}
          continueLabel="Done"
          onContinue={() => setActiveId(null)}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Practice</h1>
        <p className="text-sm text-muted-foreground">
          Optional extra repetition outside the lesson order. Pick any exercise to practise it in the
          practice simulator, which supports a limited set of functions — it is not Microsoft Excel.
        </p>
      </header>

      {CURRICULUM.exercises.length === 0 ? (
        <EmptyState
          title="No exercises yet"
          description="There are no exercises to practise yet. They will appear here as worlds are added."
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Recommended: practise the skills you find hard.
          </p>

          <div className="space-y-6">
            {groups.map((group) => (
              <section key={group.id} className="space-y-3">
                <h2 className="text-lg font-semibold tracking-tight">{group.title}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {group.exercises.map((exercise) => {
                    const difficulty = DIFFICULTY[exercise.difficulty];
                    return (
                      <Card key={exercise.id}>
                        <CardHeader className="gap-2">
                          <div className="flex items-start justify-between gap-3">
                            <CardTitle>{exercise.title}</CardTitle>
                            <Badge variant={difficulty.variant}>{difficulty.label}</Badge>
                          </div>
                          <CardDescription>{exercise.objective}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between gap-3">
                          <span className="text-xs text-muted-foreground">
                            {exercise.checks.length} check
                            {exercise.checks.length === 1 ? "" : "s"}
                          </span>
                          <Button size="sm" onClick={() => setActiveId(exercise.id)}>
                            <Play className="h-4 w-4" aria-hidden />
                            Practise
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
