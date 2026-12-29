"use client";

import { useState } from "react";
import { HandOverButton, LoginNeeded } from "@/components/festive/shared";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { QUIZ_QUESTIONS } from "@/lib/quiz-questions";

export function QuizWorkspace() {
  const { snapshot, currentUser } = useFamilyPlatform();
  const { quiz } = snapshot.festive;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10">
      <SectionHeading
        as="h1"
        eyebrow="Oilaviy o‘yin"
        title="Oilani kim yaxshiroq biladi?"
        subtitle="Har savolga bir kishini tanlang. Javobingiz ko‘pchilik bilan mos kelsa, 1 ball."
      />
      <p className="text-center text-sm text-[var(--mf-gold-bright)]">
        Ovoz berdi: {quiz.votedIds.length} / {snapshot.members.length}
      </p>
      {quiz.results ? (
        <QuizScores />
      ) : !currentUser ? (
        <LoginNeeded />
      ) : quiz.myAnswers ? (
        <Card className="text-center text-sm">Ovozingiz qabul qilindi. Natijalar 31-dekabrda ochiladi 🏆</Card>
      ) : (
        <QuizForm key={currentUser.id} />
      )}
      <HandOverButton />
    </div>
  );
}

function QuizForm() {
  const { snapshot, mutateEndpoint, isSyncing } = useFamilyPlatform();
  const [answers, setAnswers] = useState<string[]>(() => QUIZ_QUESTIONS.map(() => ""));

  return (
    <>
      {QUIZ_QUESTIONS.map((question, q) => (
        <Card key={question} className="space-y-3">
          <h2 className="font-serif text-xl">{q + 1}. {question}</h2>
          <div className="flex flex-wrap gap-2">
            {snapshot.members.map((member) => (
              <Button
                key={member.id}
                size="sm"
                variant={answers[q] === member.id ? "gold" : "outline"}
                aria-pressed={answers[q] === member.id}
                onClick={() => setAnswers((prev) => prev.map((a, i) => (i === q ? member.id : a)))}
              >
                {member.name}
              </Button>
            ))}
          </div>
        </Card>
      ))}
      <Button
        size="lg"
        loading={isSyncing}
        disabled={answers.includes("")}
        onClick={() => void mutateEndpoint("/api/festive", { action: "quiz", answers }, "Ovozingiz saqlandi!")}
      >
        Yuborish
      </Button>
    </>
  );
}

function QuizScores() {
  const { snapshot } = useFamilyPlatform();
  const results = snapshot.festive.quiz.results!;
  const name = (id: string) => snapshot.members.find((m) => m.id === id)?.name ?? "";
  const ranking = Object.entries(results.scores).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <Card highlighted className="space-y-3">
        <h2 className="mf-gold-text font-serif text-3xl font-bold">Ballar jadvali</h2>
        {ranking.length === 0 ? <p className="text-sm">Hech kim o‘ynamadi.</p> : null}
        {ranking.map(([id, score]) => (
          <p key={id} className="flex justify-between border-b border-[var(--mf-border)] pb-2">
            <span>{score === ranking[0]![1] ? "🏆 " : ""}{name(id)}</span>
            <span className="font-mono text-[var(--mf-gold-bright)]">{score}</span>
          </p>
        ))}
      </Card>
      <Card className="space-y-3">
        {QUIZ_QUESTIONS.map((question, q) => (
          <p key={question} className="text-sm">
            {question}{" "}
            <strong className="text-[var(--mf-gold-bright)]">{results.winners[q]!.map(name).join(", ") || "—"}</strong>
          </p>
        ))}
      </Card>
    </>
  );
}
