"use client";

import { useState } from "react";
import {
  Camera,
  Gift,
  Home,
  LogIn,
  LogOut,
  Menu,
  Mail,
  PartyPopper,
  Trophy,
  Snowflake,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChristmasLights } from "@/components/christmas/ChristmasLights";
import { MyFamilyLogo } from "@/components/layout/MyFamilyLogo";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { cn, getInitials } from "@/lib/utils";
import { SUPPORTED_LOCALES } from "@/types/family";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    locale,
    messages,
    effectsEnabled,
    currentUser,
    isSyncing,
    setLocale,
    toggleEffects,
    mutateEndpoint,
  } = useFamilyPlatform();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: messages.nav.home, icon: Home },
    { href: "/wishlist", label: messages.nav.wishlist, icon: Gift },
    { href: "/santa", label: "Santa", icon: PartyPopper },
    { href: "/greetings", label: "Tabriklar", icon: Mail },
    { href: "/quiz", label: "O‘yin", icon: Trophy },
    { href: "/reveal", label: messages.nav.reveal, icon: Sparkles },
    { href: "/family", label: messages.nav.family, icon: Users },
    { href: "/memories", label: messages.nav.memories, icon: Camera },
  ] as const;

  async function handleLogout() {
    const res = await mutateEndpoint(
      "/api/auth/logout",
      {},
      messages.auth.loggedOutToast
    );
    if (res.ok) {
      setMobileMenuOpen(false);
      router.push("/login");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--mf-border)] bg-[#031711]/90 backdrop-blur-xl">
      <ChristmasLights />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <MyFamilyLogo href="/" subtitle={messages.brand.seasonBadge} />

        {/* Desktop Navigation */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden items-center gap-1 rounded-2xl border border-[var(--mf-border)] bg-[#06241b]/80 p-1 xl:flex"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all",
                  isActive
                    ? "bg-gradient-to-r from-[#E6C35D] to-[#C99B2B] text-[#041812] shadow-sm"
                    : "text-[var(--mf-fg-muted)] hover:bg-[var(--mf-surface-muted)]/70 hover:text-[var(--mf-fg)]"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleEffects()}
            title={
              effectsEnabled ? messages.nav.effectsOn : messages.nav.effectsOff
            }
            aria-label={
              effectsEnabled ? messages.nav.effectsOn : messages.nav.effectsOff
            }
            aria-pressed={effectsEnabled}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer",
              effectsEnabled
                ? "border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/15 text-[var(--mf-gold-bright)]"
                : "border-[var(--mf-border)] bg-[var(--mf-surface)]/70 text-[var(--mf-fg-muted)] hover:text-[var(--mf-fg)]"
            )}
          >
            <Snowflake className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Language Switcher (UZ default) */}
          <div
            role="group"
            aria-label="Tilni tanlash"
            className="hidden items-center gap-0.5 rounded-xl border border-[var(--mf-border)] bg-[#06241b]/80 p-1 sm:inline-flex"
          >
            {SUPPORTED_LOCALES.map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => void setLocale(code)}
                  className={cn(
                    "rounded-lg px-2 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer",
                    active
                      ? "bg-[var(--mf-gold)] text-[#041812]"
                      : "text-[var(--mf-fg-muted)] hover:text-[var(--mf-fg)]"
                  )}
                >
                  {code}
                </button>
              );
            })}
          </div>

          {/* Authenticated User Pill OR Login CTA */}
          {currentUser ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/profile"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--mf-border-strong)] bg-[var(--mf-surface)]/90 px-2.5 text-xs font-semibold text-[var(--mf-fg)] transition hover:bg-[var(--mf-surface-muted)]"
              >
                {currentUser.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="h-6 w-6 rounded-lg object-cover"
                  />
                ) : (
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-bold text-[#041812]"
                    style={{ backgroundColor: currentUser.avatarColor }}
                  >
                    {getInitials(currentUser.name)}
                  </span>
                )}
                <span className="hidden max-w-[120px] truncate md:inline">
                  {currentUser.name}
                </span>
              </Link>

              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void handleLogout()}
                title={messages.nav.logout}
                aria-label={messages.nav.logout}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--mf-border)] bg-[#06241b] px-2.5 text-xs font-semibold text-[var(--mf-fg-muted)] transition hover:border-rose-400/50 hover:text-rose-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{messages.nav.logout}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-3.5 text-xs font-semibold text-[#041812] shadow-sm transition hover:brightness-105"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{messages.nav.login}</span>
            </Link>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menyu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--mf-border)] bg-[var(--mf-surface)]/80 text-[var(--mf-fg)] xl:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen ? (
        <div className="border-t border-[var(--mf-border)] bg-[#041d15]/98 px-4 py-4 xl:hidden">
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-gradient-to-r from-[#E6C35D] to-[#C99B2B] font-semibold text-[#041812]"
                      : "text-[var(--mf-fg-muted)] hover:bg-white/5 hover:text-[var(--mf-fg)]"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--mf-border)] pt-3 sm:hidden">
            <span className="text-xs text-[var(--mf-fg-muted)]">Til:</span>
            <div className="inline-flex gap-1">
              {SUPPORTED_LOCALES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => void setLocale(code)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-bold uppercase",
                    locale === code
                      ? "bg-[var(--mf-gold)] text-[#041812]"
                      : "border border-[var(--mf-border)] text-[var(--mf-fg-muted)]"
                  )}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
