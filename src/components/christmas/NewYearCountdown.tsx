"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Sparkles } from "lucide-react";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { REVEAL_UNLOCK_AT_ISO } from "@/lib/time-gate";
import { calculateCountdown, type CountdownParts } from "@/lib/utils";

interface NewYearCountdownProps {
  targetDateIso?: string;
}

export function NewYearCountdown({ targetDateIso }: NewYearCountdownProps) {
  const { messages } = useFamilyPlatform();
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  const targetDate = useMemo(() => {
    return new Date(targetDateIso ?? REVEAL_UNLOCK_AT_ISO);
  }, [targetDateIso]);

  useEffect(() => {
    const update = () => {
      setCountdown(calculateCountdown(targetDate, new Date()));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const cells = [
    {
      value: countdown ? String(countdown.days).padStart(2, "0") : "--",
      label: messages.home.days,
    },
    {
      value: countdown ? String(countdown.hours).padStart(2, "0") : "--",
      label: messages.home.hours,
    },
    {
      value: countdown ? String(countdown.minutes).padStart(2, "0") : "--",
      label: messages.home.minutes,
    },
    {
      value: countdown ? String(countdown.seconds).padStart(2, "0") : "--",
      label: messages.home.seconds,
    },
  ];

  return (
    <section
      aria-label={messages.home.countdownTitle}
      className="mf-glass-panel relative overflow-hidden rounded-3xl border border-[var(--mf-border-strong)] p-6 sm:p-8"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-[var(--mf-gold)]/12 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-md space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--mf-gold-bright)]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>31-DEKABR · 2026</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--mf-fg)] sm:text-3xl">
            {messages.home.countdownTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--mf-fg-muted)]">
            {countdown?.isCelebrationTime
              ? messages.home.countdownCelebrationReady
              : messages.home.countdownSubtitle}
          </p>
        </div>

        {countdown?.isCelebrationTime ? (
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/15 px-6 py-4 text-[var(--mf-gold-bright)]">
            <Sparkles className="h-6 w-6 shrink-0" aria-hidden="true" />
            <p className="font-serif text-xl font-semibold">
              {messages.home.countdownCelebrationReady}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2.5 sm:gap-4" aria-live="off">
            {cells.map((cell) => (
              <div
                key={cell.label}
                className="flex min-w-[68px] flex-col items-center justify-center rounded-2xl border border-[var(--mf-border-strong)] bg-[#041912]/90 px-3 py-3.5 text-center shadow-inner sm:min-w-[92px] sm:px-4 sm:py-4"
              >
                <span className="mf-gold-text font-mono text-2xl font-bold tracking-tight sm:text-4xl">
                  {cell.value}
                </span>
                <span className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-[var(--mf-fg-muted)]">
                  {cell.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
