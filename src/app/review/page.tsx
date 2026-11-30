"use client";

import { useState } from "react";
import { Clock, Repeat } from "lucide-react";
import { QUESTION_BY_ID, SKILL_BY_ID, type Question } from "@/lib/content";
import { dueReviewItems, estimateReviewMinutes } from "@/lib/domain/review";
import type { ReviewItem } from "@/lib/domain/types";
import type { AssessmentResult } from "@/lib/domain/assessment";
import { useAppStore } from "@/lib/state/app-store";
import { ReviewQueueItem } from "@/components/review-queue-item";
import { QuestionCard } from "@/components/lesson/question-card";
import { FeedbackPanel } from "@/components/lesson/feedback-panel";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";

/** The first recall question that teaches a given skill. */
function questionForSkill(skillId: string): Question | undefined {
  return Object.values(QUESTION_BY_ID).find((question) => question.skillIds.includes(skillId));
}

/** Human-readable explanation of why a skill is showing up for review. */
function reviewReason(item: ReviewItem): string {
  if (item.reviewCount <= 1) return "Learn it early to lock it in.";
  return `You last reviewed this ${item.intervalDays} day(s) after the previous review — time to revisit.`;
}

interface PlayableEntry {
  item: ReviewItem;
  question: Question;
}

export default function ReviewPage() {
  const { state, recordQuestion, submitReview } = useAppStore();

  const [session, setSession] = useState<ReviewItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<AssessmentResult | null>(null);
  const [response, setResponse] = useState<string[]>([]);
  const [correctCount, setCorrectCount] = useState(0);

  const due = dueReviewItems(state);

  // Skills without an available question are skipped, so the session only
  // advances through items that can actually be practised.
  const playable: PlayableEntry[] = [];
  if (session) {
    for (const item of session) {
      const question = questionForSkill(item.skillId);
      if (question) playable.push({ item, question });
    }
  }

  const startSession = (items: ReviewItem[]) => {
    setSession(items);
    setIndex(0);
    setResponse([]);
    setFeedback(null);
    setCorrectCount(0);
  };

  const exitSession = () => {
    setSession(null);
    setIndex(0);
    setResponse([]);
    setFeedback(null);
    setCorrectCount(0);
  };

  // ---- Review session ----
  if (session) {
    const current = playable[index];

    if (!current) {
      const total = playable.length;
      return (
        <div className="mx-auto max-w-2xl space-y-6 py-6">
          <header className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
          </header>
          <Card className="border-success/40">
            <CardHeader className="items-center gap-3 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                <Repeat className="h-7 w-7" aria-hidden />
              </span>
              <CardTitle className="text-xl">Review complete</CardTitle>
              <p className="text-sm text-muted-foreground">
                You reviewed {total} skill{total === 1 ? "" : "s"} and answered {correctCount}{" "}
                correctly.
              </p>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button size="lg" onClick={exitSession}>
                Done
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    const { item, question } = current;
    const skill = SKILL_BY_ID[item.skillId];
    const isLast = index === playable.length - 1;
    const submitted = feedback !== null;

    const handleCheck = () => {
      const result = recordQuestion(question, response, "review");
      submitReview(item.skillId, result.isCorrect);
      setFeedback(result);
      if (result.isCorrect) setCorrectCount((count) => count + 1);
    };

    const handleNext = () => {
      setResponse([]);
      setFeedback(null);
      setIndex((current) => current + 1);
    };

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{skill ? skill.name : "Review session"}</h2>
            <Badge variant="primary">
              Question {index + 1} of {playable.length}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{reviewReason(item)}</p>
        </header>

        <div className="space-y-4">
          <QuestionCard
            question={question}
            value={response}
            onChange={setResponse}
            result={feedback}
          />
          {feedback ? <FeedbackPanel result={feedback} /> : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          {submitted ? (
            <Button size="lg" onClick={handleNext}>
              {isLast ? "Finish" : "Next"}
            </Button>
          ) : (
            <Button size="lg" onClick={handleCheck} disabled={response.length === 0}>
              Check answer
            </Button>
          )}
          <Button size="lg" variant="ghost" onClick={exitSession}>
            Exit review
          </Button>
        </div>
      </div>
    );
  }

  // ---- Nothing due ----
  if (due.length === 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
          <p className="text-sm text-muted-foreground">
            Spaced review keeps your Excel skills sharp.
          </p>
        </header>
        <EmptyState
          title="Nothing due right now"
          description="Come back after a few more lessons, or practise a skill you find tricky."
          action={<ButtonLink href="/path">Back to learning path</ButtonLink>}
        />
      </div>
    );
  }

  // ---- Due list ----
  const minutes = estimateReviewMinutes(due);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
        <p className="text-sm text-muted-foreground">
          Spaced review keeps your Excel skills sharp.
        </p>
      </header>

      <Card className="border-warning/30">
        <CardHeader className="gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-warning">
            <Repeat className="h-4 w-4" aria-hidden />
            Due for review
          </span>
          <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
            {due.length} skill{due.length === 1 ? "" : "s"} ready to revisit
            <Badge variant="warning">{due.length}</Badge>
          </CardTitle>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" aria-hidden />
            About {minutes} minutes
          </p>
        </CardHeader>
        <CardContent>
          <Button size="lg" onClick={() => startSession(due)}>
            Review all due
          </Button>
        </CardContent>
      </Card>

      <ul className="space-y-3">
        {due.map((item) => {
          const skill = SKILL_BY_ID[item.skillId];
          if (!skill) return null;
          return (
            <li key={item.id}>
              <ReviewQueueItem
                skill={skill}
                dueAt={item.dueAt}
                reason={reviewReason(item)}
                onReview={() => startSession([item])}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
