"use client";

import { ArrowUpRight, Gift, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HubSectionsGrid() {
  const { snapshot, messages } = useFamilyPlatform();

  const submittedCount = snapshot.wishlistStatuses.filter(
    (s) => s.hasSubmitted
  ).length;

  const cards = [
    {
      key: "wishlist",
      href: "/wishlist",
      icon: Gift,
      badge: messages.home.hubCards.wishlist.badge,
      title: messages.home.hubCards.wishlist.title,
      description: messages.home.hubCards.wishlist.description,
      action: messages.home.hubCards.wishlist.action,
      metric: `${submittedCount} / ${snapshot.members.length} topshirilgan`,
    },
    {
      key: "reveal",
      href: "/reveal",
      icon: Sparkles,
      badge: messages.home.hubCards.reveal.badge,
      title: messages.home.hubCards.reveal.title,
      description: messages.home.hubCards.reveal.description,
      action: messages.home.hubCards.reveal.action,
      metric: snapshot.timeGate.isRevealUnlocked
        ? messages.reveal.unlockedBannerTitle
        : "31-dekabr 2026",
    },
    {
      key: "family",
      href: "/family",
      icon: Users,
      badge: messages.home.hubCards.family.badge,
      title: messages.home.hubCards.family.title,
      description: messages.home.hubCards.family.description,
      action: messages.home.hubCards.family.action,
      metric: `${snapshot.members.length} ta profil · ${snapshot.memories.length} xotira`,
    },
  ] as const;

  return (
    <section className="space-y-8">
      <SectionHeading
        eyebrow="MY FAMILY Ekotizimi"
        title={messages.home.hubTitle}
        subtitle={messages.home.hubSubtitle}
      />

      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.key}
              href={card.href}
              className="mf-glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--mf-border)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--mf-border-strong)] hover:shadow-[0_24px_60px_rgba(212,175,55,0.14)] sm:p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[var(--mf-gold)]/10 blur-2xl transition-opacity group-hover:opacity-100"
              />

              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/12 text-[var(--mf-gold-bright)] transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <Badge variant="gold">{card.badge}</Badge>
                </div>

                <h3 className="mt-5 font-serif text-3xl font-semibold text-[var(--mf-fg)] transition-colors group-hover:text-[var(--mf-gold-bright)]">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--mf-fg-muted)]">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--mf-border)] pt-4 text-xs">
                <span className="font-mono text-[var(--mf-fg-subtle)]">
                  {card.metric}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--mf-gold-bright)]">
                  <span>{card.action}</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
