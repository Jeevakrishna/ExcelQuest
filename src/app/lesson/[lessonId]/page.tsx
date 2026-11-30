"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { EXERCISE_BY_ID, getLesson, getLessonWorld, getNextLesson, getQuestion } from "@/lib/content";
import { accuracy, type AssessmentResult } from "@/lib/domain/assessment";
import { isLessonUnlocked } from "@/lib/domain/progression";
import { useAppStore, type LessonOutcome } from "@/lib/state/app-store";
import { ACHIEVEMENT_BY_ID } from "@/lib/domain/achievements";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import { AchievementBadge, XPReward } from "@/components/gamification";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { ExplanationBlock, ExampleBlock, SummaryBlock } from "@/components/lesson/content-blocks";
import { QuestionCard } from "@/components/lesson/question-card";
import { FeedbackPanel } from "@/components/lesson/feedback-panel";
import { SpreadsheetWorkspace } from "@/components/spreadsheet/exercise-workspace";

export default function LessonPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;
  const lesson = getLesson(lessonId);
  const world = lesson ? getLessonWorld(lesson.id) : undefined;

  const { state, startLesson, setStepIndex, recordQuestion, recordExercise, finishLesson } =
    useAppStore();

  const [stepIndex, setLocalStepIndex] = useState(0);
  const [response, setResponse] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<AssessmentResult | null>(null);
  const [quizResults, setQuizResults] = useState<Record<string, boolean>>({});
  const [practicalPassed, setPracticalPassed] = useState(false);
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);

  const unlocked = lesson ? isLessonUnlocked(state, lesson) : false;

  // Begin (or resume) the lesson once the store is ready.
  useEffect(() => {
    if (!lesson || !unlocked) return;
    startLesson(lesson.id, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id, unlocked]);

  useEffect(() => {
    setResponse([]);
    setFeedback(null);
  }, [stepIndex]);

  const quizSteps = useMemo(
    () => (lesson ? lesson.steps.filter((s) => s.type === "quiz") : []),
    [lesson],
  );

  if (!lesson) {
    return (
      <EmptyState
        title="Lesson not found"
        description="This lesson does not exist or may have moved."
        action={<ButtonLink href="/path">Back to learning path</ButtonLink>}
      />
    );
  }

  if (!unlocked) {
    return (
      <EmptyState
        icon={<Lock className="h-5 w-5" aria-hidden />}
        title="This lesson is locked"
        description="Complete the earlier lessons in this world first. Prerequisites must be finished in order."
        action={<ButtonLink href="/path">Back to learning path</ButtonLink>}
      />
    );
  }

  const step = lesson.steps[stepIndex];
  const isLastStep = stepIndex === lesson.steps.length - 1;
  const nextLesson = getNextLesson(lesson.id);

  const goNext = () => {
    const next = Math.min(stepIndex + 1, lesson.steps.length - 1);
    setLocalStepIndex(next);
    setStepIndex(next);
  };

  const handleQuizSubmit = () => {
    if (step.type !== "quiz") return;
    const question = getQuestion(step.questionId);
    if (!question) return;
    const result = recordQuestion(question, response, lesson.id);
    setFeedback(result);
    setQuizResults((prev) => ({ ...prev, [question.id]: result.isCorrect }));
  };

  const handleFinish = () => {
    const results = quizSteps.map((s) => {
      const qid = s.type === "quiz" ? s.questionId : "";
      return { isCorrect: quizResults[qid] ?? false };
    });
    const quizAccuracy = quizSteps.length > 0 ? accuracy(results) : 1;
    const result = finishLesson(lesson, { quizAccuracy, practicalPassed });
    setOutcome(result);
  };

  const canContinueQuiz = feedback !== null;
  const canFinish = outcome === null;

  // ---- Completion screen ----
  if (outcome) {
    const passed = outcome.completed || outcome.xpAwarded > 0;
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-6">
        <Card className={passed ? "border-success/40" : "border-warning/40"}>
          <CardHeader className="items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" aria-hidden />
            </span>
            <CardTitle className="text-xl">
              {outcome.completed ? "Lesson complete" : "Lesson attempted"}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {outcome.completed
                ? "You met the completion requirements. Nice work."
                : "You did not meet the completion requirement yet. Review the feedback and try again."}
            </p>
            <XPReward amount={outcome.xpAwarded} className="mt-1" />
          </CardHeader>
          <CardContent className="space-y-4">
            {outcome.achievements.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Achievements unlocked
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {outcome.achievements
                    .filter((id) => ACHIEVEMENT_BY_ID[id])
                    .map((id) => (
                      <AchievementBadge key={id} id={id} earned showDescription />
                    ))}
                </div>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-3">
              {passed && nextLesson ? (
                <ButtonLink href={`/lesson/${nextLesson.id}`} size="lg">
                  Next lesson
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </ButtonLink>
              ) : (
                <ButtonLink href="/path" size="lg">
                  Back to path
                </ButtonLink>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  setOutcome(null);
                  setLocalStepIndex(0);
                  setStepIndex(0);
                  setQuizResults({});
                  setPracticalPassed(false);
                }}
              >
                Retry lesson
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <LessonHeader
        worldTitle={world ? `World ${world.number}: ${world.title}` : "Lesson"}
        lessonTitle={lesson.title}
        stepIndex={stepIndex}
        stepCount={lesson.steps.length}
        onExit={() => router.push("/path")}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-4">
          {step.type === "explanation" && (
            <ExplanationBlock title={step.title} markdown={step.markdown} keyTerms={step.keyTerms} />
          )}

          {step.type === "example" && (
            <ExampleBlock
              title={step.title}
              description={step.description}
              columns={step.columns}
              rows={step.rows}
              annotations={step.annotations}
              explanation={step.explanation}
            />
          )}

          {step.type === "quiz" &&
            (() => {
              const question = getQuestion(step.questionId);
              if (!question) return null;
              return (
                <div className="space-y-4">
                  <QuestionCard
                    question={question}
                    value={response}
                    onChange={setResponse}
                    result={feedback}
                  />
                  {feedback ? <FeedbackPanel result={feedback} /> : null}
                </div>
              );
            })()}

          {step.type === "spreadsheet" &&
            (() => {
              const exercise = EXERCISE_BY_ID[step.exerciseId];
              if (!exercise) return null;
              return (
                <SpreadsheetWorkspace
                  exercise={exercise}
                  onChecked={(result) => {
                    if (result.passed) {
                      setPracticalPassed(true);
                      recordExercise(exercise, true, lesson.id);
                    }
                  }}
                  onContinue={goNext}
                  continueLabel="Continue"
                />
              );
            })()}

          {step.type === "summary" && <SummaryBlock points={step.points} />}

          {/* Primary action bar */}
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            {step.type === "quiz" ? (
              canContinueQuiz ? (
                <Button size="lg" onClick={goNext}>
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              ) : (
                <Button size="lg" onClick={handleQuizSubmit} disabled={response.length === 0}>
                  Check answer
                </Button>
              )
            ) : step.type === "summary" ? (
              <Button size="lg" onClick={handleFinish} disabled={!canFinish}>
                Finish lesson
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            ) : step.type === "spreadsheet" ? (
              <p className="text-sm text-muted-foreground">
                Complete the task above, then press Continue.
              </p>
            ) : (
              <Button size="lg" onClick={goNext}>
                {isLastStep ? "Continue" : "Continue"}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            )}
          </div>
        </div>

        {/* Objective side panel */}
        <aside className="space-y-4">
          <Card>
            <CardHeader className="gap-2">
              <CardTitle className="text-sm">Lesson objective</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {lesson.objectives.map((objective, index) => (
                  <li key={index} className="text-sm text-muted-foreground">
                    {objective}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="gap-2">
              <CardTitle className="text-sm">Completion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                Quiz accuracy needed: {Math.round(lesson.completionPolicy.minQuizAccuracy * 100)}%.
              </p>
              {lesson.completionPolicy.requiresPractical ? (
                <p className="flex items-center gap-2">
                  Practical task required{" "}
                  {practicalPassed ? (
                    <Badge variant="success">Passed</Badge>
                  ) : (
                    <Badge variant="neutral">Pending</Badge>
                  )}
                </p>
              ) : null}
              <p>XP for completion: {lesson.completionPolicy.xp}.</p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        ExcelQuest uses a practice simulator with a limited set of functions. It is not Microsoft
        Excel.
      </p>
      <div className="sr-only" aria-live="polite">
        {feedback ? (feedback.isCorrect ? "Correct answer." : "Incorrect answer.") : ""}
      </div>
      <Link href="/path" className="sr-only">
        Back to learning path
      </Link>
    </div>
  );
}
