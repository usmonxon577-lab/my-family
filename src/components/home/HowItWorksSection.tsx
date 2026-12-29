"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HowItWorksSection() {
  const { messages } = useFamilyPlatform();

  return (
    <section
      id="how-it-works"
      className="mf-glass-panel rounded-[2rem] border border-[var(--mf-border)] p-6 sm:p-10 lg:p-12"
    >
      <SectionHeading
        eyebrow={messages.home.howItWorksEyebrow}
        title={messages.home.howItWorksTitle}
        subtitle={messages.home.howItWorksSubtitle}
        align="center"
      />

      <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {messages.home.steps.map((step) => (
          <li
            key={step.number}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--mf-border)] bg-[#041912]/80 p-5 transition-all duration-300 hover:border-[var(--mf-border-strong)] hover:bg-[#07261C]/90"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="mf-gold-text font-mono text-2xl font-bold">
                  {step.number}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-[var(--mf-gold)]/45 to-transparent" />
              </div>

              <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-[var(--mf-fg)]">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--mf-fg-muted)] sm:text-sm">
                {step.description}
              </p>
            </div>

            <Link
              href={step.href}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--mf-gold-bright)] transition hover:underline"
            >
              <span>{step.actionLabel}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
