"use client";

import {
  ArrowRight,
  Gift,
  LogIn,
  ShieldCheck,
  Sparkles,
  TreePine,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Badge } from "@/components/ui/Badge";

export function HeroSection() {
  const { snapshot, messages, currentUser } = useFamilyPlatform();

  const submittedCount = snapshot.wishlistStatuses.filter(
    (s) => s.hasSubmitted
  ).length;

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-[var(--mf-border-strong)] bg-gradient-to-br from-[#0B3C2D]/95 via-[#05231A]/95 to-[#03150F]/98 p-6 shadow-[0_32px_80px_rgba(0,0,0,0.55)] sm:p-10 lg:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--mf-gold)]/12 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-10 h-60 w-60 rounded-full bg-emerald-400/10 blur-[80px]"
      />

      <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
        <div>
          <Badge variant="gold" className="px-3.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{messages.home.eyebrow}</span>
          </Badge>

          <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[var(--mf-fg)] sm:text-5xl lg:text-6xl">
            {messages.home.heroTitlePrefix}
            <span className="mf-gold-text italic">
              {messages.home.heroTitleGold}
            </span>
            {messages.home.heroTitleSuffix}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--mf-fg-muted)] sm:text-lg">
            {messages.home.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/wishlist"
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#E8C868] via-[#D4AF37] to-[#C29727] px-6 text-sm font-semibold text-[#041812] shadow-[0_10px_28px_rgba(212,175,55,0.3)] transition hover:brightness-105"
            >
              <Gift className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{messages.home.ctaWishlist}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/reveal"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--mf-border-strong)] bg-[#0A3527]/85 px-5 text-sm font-semibold text-[var(--mf-gold-bright)] transition hover:bg-[#0F4735]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{messages.home.ctaReveal}</span>
            </Link>

            {currentUser ? (
              <Link
                href="/family"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--mf-border)] bg-white/5 px-5 text-sm font-semibold text-[var(--mf-fg)] transition hover:border-[var(--mf-gold)] hover:bg-white/10"
              >
                <Users className="h-4 w-4 text-[var(--mf-gold)]" aria-hidden="true" />
                <span>{messages.home.ctaFamily}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--mf-border)] bg-white/5 px-5 text-sm font-semibold text-[var(--mf-fg)] transition hover:border-[var(--mf-gold)] hover:bg-white/10"
              >
                <LogIn className="h-4 w-4 text-[var(--mf-gold)]" aria-hidden="true" />
                <span>{messages.home.ctaLogin}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right Luxury Holiday Centerpiece Card */}
        <div className="mf-float-gentle relative">
          <div className="relative rounded-3xl border border-[var(--mf-border-strong)] bg-gradient-to-b from-[#0E3F30]/95 to-[#041B14]/95 p-6 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-[var(--mf-border)] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/15 text-[var(--mf-gold-bright)]">
                  <TreePine className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--mf-gold)]">
                    {messages.home.celebrationCardTag}
                  </p>
                  <p className="font-serif text-lg font-semibold text-[var(--mf-fg)]">
                    {snapshot.settings.familyName}
                  </p>
                </div>
              </div>
              <span className="rounded-xl border border-[var(--mf-border)] bg-[#031711] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--mf-gold-bright)]">
                {snapshot.members.length} a’zo
              </span>
            </div>

            <h2 className="font-serif text-2xl font-semibold text-[var(--mf-gold-bright)]">
              {messages.home.celebrationCardTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--mf-fg-muted)]">
              {messages.home.celebrationCardMeta}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[var(--mf-border)] bg-[#031711]/75 p-3.5">
                <dt className="text-[11px] font-medium text-[var(--mf-fg-subtle)]">
                  {messages.nav.family}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-bold text-[var(--mf-fg)]">
                  {snapshot.members.length}
                </dd>
              </div>
              <div className="rounded-2xl border border-[var(--mf-border)] bg-[#031711]/75 p-3.5">
                <dt className="text-[11px] font-medium text-[var(--mf-fg-subtle)]">
                  {messages.nav.wishlist}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-bold text-[var(--mf-gold-bright)]">
                  {submittedCount} / {snapshot.members.length}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--mf-border)] bg-[#06241B]/90 px-4 py-3 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>31-dekabrgacha yashirin</span>
              </span>
              <span className="font-semibold text-[var(--mf-gold-bright)]">
                {snapshot.timeGate.isRevealUnlocked
                  ? messages.reveal.unlockedBannerTitle
                  : "Server himoyasida"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
