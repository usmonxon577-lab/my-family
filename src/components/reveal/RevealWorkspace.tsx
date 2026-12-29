"use client";

import {
  CheckCircle2,
  Clock,
  Gift,
  Lock,
  PartyPopper,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { NewYearCountdown } from "@/components/christmas/NewYearCountdown";
import { MemoriesPanel } from "@/components/memories/MemoriesPanel";
import { SANTA_EXCLUDED_IDS } from "@/lib/santa-config";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getInitials } from "@/lib/utils";

export function RevealWorkspace() {
  const { snapshot, messages, currentUser, isSyncing, mutateEndpoint } =
    useFamilyPlatform();

  const isUnlocked = snapshot.timeGate.isRevealUnlocked;

  async function handleOpenBox(memberId: string) {
    await mutateEndpoint(
      "/api/reveal",
      { memberId },
      messages.reveal.boxOpenedToast
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow={messages.reveal.eyebrow}
        title={messages.reveal.title}
        subtitle={messages.reveal.subtitle}
        action={
          <Badge variant={isUnlocked ? "gold" : "crimson"}>
            {isUnlocked ? (
              <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {isUnlocked
                ? messages.reveal.unlockedBannerTitle
                : messages.reveal.lockedBannerTitle}
            </span>
          </Badge>
        }
      />

      {/* Server-Controlled Countdown */}
      {!isUnlocked ? (
        <NewYearCountdown targetDateIso={snapshot.timeGate.revealUnlockAtIso} />
      ) : null}

      {/* Main Reveal Banner */}
      <Card highlighted className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/15 text-[var(--mf-gold-bright)]">
              {isUnlocked ? (
                <PartyPopper className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Lock className="h-6 w-6" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--mf-gold-bright)]">
                {isUnlocked
                  ? messages.reveal.unlockedBannerTitle
                  : messages.reveal.lockedBannerTitle}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--mf-fg-muted)]">
                {isUnlocked
                  ? messages.reveal.unlockedBannerDescription
                  : messages.reveal.lockedBannerDescription}
              </p>
            </div>
          </div>

          {!currentUser && isUnlocked ? (
            <Link
              href="/login"
              className="inline-flex h-10 shrink-0 items-center rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-4 text-xs font-semibold text-[#041812]"
            >
              {messages.nav.login}
            </Link>
          ) : null}
        </div>
      </Card>

      <Link
        href="/party"
        className="mx-auto inline-flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-6 text-sm font-semibold text-[#041812]"
      >
        <PartyPopper className="h-4 w-4" aria-hidden="true" />
        <span>Katta ekranda ochish</span>
      </Link>

      {/* 6 Family Member Reveal Gift Boxes */}
      <div className="grid gap-6 lg:grid-cols-2">
        {snapshot.revealEntries.map((entry) => {
          const { member } = entry;

          return (
            <Card
              key={member.id}
              highlighted={entry.isOpened}
              className="flex flex-col justify-between gap-6"
            >
              {/* Member Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mf-border)] pb-4">
                <div className="flex items-center gap-3">
                  {member.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="h-12 w-12 rounded-2xl border border-[var(--mf-border-strong)] object-cover"
                    />
                  ) : (
                    <span
                      className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-[#041812]"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {getInitials(member.name)}
                    </span>
                  )}
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[var(--mf-fg)]">
                      {member.name}
                    </h3>
                    <p className="text-xs text-[var(--mf-gold-bright)]">
                      {member.kinship}
                    </p>
                  </div>
                </div>

                {entry.isOpened ? (
                  <Badge variant="gold">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>{messages.reveal.openedBadge}</span>
                  </Badge>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={entry.hasWishlist ? "emerald" : "subtle"}>
                      {entry.hasWishlist ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>Wishlist</span>
                    </Badge>
                    {SANTA_EXCLUDED_IDS.includes(member.id) ? null : (
                    <Badge variant={entry.hasSantaGift ? "gold" : "subtle"}>
                      <Gift className="h-3 w-3" aria-hidden="true" />
                      <span>Santa</span>
                    </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Box Body: Locked vs Unwrapped Side-by-Side */}
              {!isUnlocked ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <div className="mf-gold-pulse flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-[var(--mf-gold-bright)] bg-gradient-to-br from-[#0F4936] to-[#041912] text-[var(--mf-gold-bright)]">
                    <Gift className="h-9 w-9" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-serif text-lg font-medium text-[var(--mf-fg-muted)]">
                    {messages.reveal.sealedUntilLabel}
                  </p>
                </div>
              ) : !entry.isOpened ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <div className="mf-float-gentle mf-gold-pulse flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[var(--mf-gold-bright)] bg-gradient-to-br from-[#9F2939] via-[#7A1B29] to-[#4A0E17] text-[var(--mf-gold-bright)] shadow-2xl">
                    <Gift className="h-10 w-10" aria-hidden="true" />
                  </div>

                  <div className="mt-6">
                    {currentUser ? (
                      <Button
                        size="lg"
                        loading={isSyncing}
                        onClick={() => void handleOpenBox(member.id)}
                        leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                      >
                        {messages.reveal.openBoxButton}
                      </Button>
                    ) : (
                      <Link
                        href="/login"
                        className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-6 text-sm font-semibold text-[#041812]"
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>{messages.profile.loginButton}</span>
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                /* Side-by-Side Wished Gift vs Santa's Gift */
                <div className="mf-unwrap-reveal relative grid gap-4 sm:grid-cols-2">
                  {/* Celebratory Golden Sparkle Dust */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-2 flex items-center gap-1.5 text-[var(--mf-gold-bright)]"
                  >
                    <Sparkles className="h-4 w-4 animate-pulse" />
                  </div>
                  {/* Left: Member's Wished Gift */}
                  <div className="rounded-2xl border border-emerald-400/30 bg-[#031711]/90 p-4 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      {messages.reveal.wishedSideTitle}
                    </p>
                    {entry.wishlist ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={entry.wishlist.imageUrl}
                          alt={entry.wishlist.title}
                          className="h-44 w-full rounded-xl border border-[var(--mf-border)] object-cover"
                        />
                        <h4 className="font-serif text-xl font-semibold text-[var(--mf-fg)]">
                          {entry.wishlist.title}
                        </h4>
                        {entry.wishlist.note ? (
                          <p className="text-xs text-[var(--mf-fg-muted)]">
                            {entry.wishlist.note}
                          </p>
                        ) : null}
                      </>
                    ) : (
                      <p className="py-6 text-center text-xs text-[var(--mf-fg-subtle)]">
                        {messages.reveal.noWishlistText}
                      </p>
                    )}
                  </div>

                  {/* Right: Santa's Gift */}
                  {SANTA_EXCLUDED_IDS.includes(member.id) ? null : (
                  <div className="rounded-2xl border border-[var(--mf-border-strong)] bg-[#031711]/90 p-4 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--mf-gold-bright)]">
                      {messages.reveal.adminSideTitle}
                    </p>
                    {entry.santaGift ? (
                      <>
                        {entry.santaGift.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={entry.santaGift.imageUrl}
                            alt={entry.santaGift.title}
                            className="h-44 w-full rounded-xl border border-[var(--mf-border-strong)] object-cover"
                          />
                        ) : null}
                        <h4 className="font-serif text-xl font-semibold text-[var(--mf-gold-bright)]">
                          {entry.santaGift.title}
                        </h4>
                        {entry.santaGift.message ? (
                          <blockquote className="rounded-xl border border-[var(--mf-border)] bg-[#05231A] p-3 text-xs italic text-[var(--mf-fg-muted)]">
                            “{entry.santaGift.message}”
                          </blockquote>
                        ) : null}
                      </>
                    ) : (
                      <p className="py-6 text-center text-xs text-[var(--mf-fg-subtle)]">
                        {messages.reveal.noAdminGiftText}
                      </p>
                    )}
                  </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Memories / Xotiralar Section right below Reveal */}
      <MemoriesPanel />
    </div>
  );
}
