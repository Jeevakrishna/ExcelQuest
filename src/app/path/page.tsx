"use client";
/**
 * Learning Path screen: the ten-world journey with each world's lessons as
 * openable nodes.
 */
import { WORLDS } from "@/lib/content";
import { getWorldProgress, resolveLessonStatus } from "@/lib/domain/progression";
import { worldStatus } from "@/lib/selectors";
import { useAppStore } from "@/lib/state/app-store";
import { Badge } from "@/components/ui/badge";
import { LearningPathNode, WorldCard } from "@/components/world-card";

export default function LearningPathPage() {
  const { state } = useAppStore();

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Learning path</h1>
        <p className="text-sm text-muted-foreground">
          A ten-world journey that takes you from spreadsheet basics to confident, capable Excel
          use. Finish the lessons in a world to unlock the next one.
        </p>
      </header>

      <div className="space-y-6">
        {WORLDS.map((world) => {
          const status = worldStatus(state, world);
          const locked = status === "locked";
          const { completed, total } = getWorldProgress(state, world.id);
          const lessons = [...world.lessons].sort((a, b) => a.orderIndex - b.orderIndex);
          const nextLesson = lessons.find((lesson) => resolveLessonStatus(state, lesson) !== "completed");
          const nextLessonId = nextLesson?.id ?? lessons[0]?.id;

          return (
            <section key={world.id} id={`world-${world.number}`} className="scroll-mt-6 space-y-4">
              <WorldCard
                world={world}
                status={status}
                completed={completed}
                total={total}
                nextLessonId={locked ? undefined : nextLessonId}
              />

              {world.availabilityNotes.length > 0 ? (
                <div
                  className="flex flex-wrap items-center gap-2"
                  aria-label="Desktop Excel only features"
                >
                  <span className="text-xs text-muted-foreground">
                    These features are only available in desktop Excel or Microsoft 365 — the
                    simulator cannot practise them:
                  </span>
                  {world.availabilityNotes.map((note) => (
                    <Badge key={note} variant="warning">
                      {note}
                    </Badge>
                  ))}
                </div>
              ) : null}

              {!locked ? (
                <ul className="space-y-2" aria-label={`World ${world.number} lessons`}>
                  {lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <LearningPathNode
                        lesson={lesson}
                        status={resolveLessonStatus(state, lesson)}
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
