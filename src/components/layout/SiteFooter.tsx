"use client";

import Link from "next/link";
import { MyFamilyLogo } from "@/components/layout/MyFamilyLogo";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";

export function SiteFooter() {
  const { snapshot, messages } = useFamilyPlatform();

  return (
    <footer className="relative z-20 mt-16 border-t border-[var(--mf-border)] bg-[#02120d]/95 pb-16 sm:pb-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-md space-y-3">
          <MyFamilyLogo
            href="/"
            compact
            subtitle={messages.brand.subtitle}
          />
          <p className="text-sm leading-relaxed text-[var(--mf-fg-muted)]">
            {messages.footer.tagline}
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:items-end">
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-[var(--mf-fg-muted)]">
            <Link href="/" className="transition hover:text-[var(--mf-gold-bright)]">
              {messages.nav.home}
            </Link>
            <Link
              href="/wishlist"
              className="transition hover:text-[var(--mf-gold-bright)]"
            >
              {messages.nav.wishlist}
            </Link>
            <Link
              href="/reveal"
              className="transition hover:text-[var(--mf-gold-bright)]"
            >
              {messages.nav.reveal}
            </Link>
            <Link
              href="/family"
              className="transition hover:text-[var(--mf-gold-bright)]"
            >
              {messages.nav.family}
            </Link>
            <Link
              href="/memories"
              className="transition hover:text-[var(--mf-gold-bright)]"
            >
              {messages.nav.memories}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--mf-fg-subtle)]">
            <span className="rounded-full border border-[var(--mf-border)] px-3 py-1 text-[var(--mf-gold)]">
              {snapshot.settings.familyName}
            </span>
            <span>{messages.footer.traditionNote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
