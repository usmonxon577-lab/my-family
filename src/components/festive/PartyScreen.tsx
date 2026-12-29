"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize, X } from "lucide-react";
import { NewYearCountdown } from "@/components/christmas/NewYearCountdown";
import { Fireworks } from "@/components/festive/Fireworks";
import { LoginNeeded } from "@/components/festive/shared";
import { SANTA_EXCLUDED_IDS } from "@/lib/santa-config";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Button } from "@/components/ui/Button";

/** Katta ekran: oila a’zolari navbat bilan, ← → tugmalari bilan. */
export function PartyScreen() {
  const { snapshot, mutateEndpoint, currentUser } = useFamilyPlatform();
  const [index, setIndex] = useState(0);
  const [openedHere, setOpenedHere] = useState<string[]>([]);
  const [opening, setOpening] = useState<string | null>(null);
  const unlocked = snapshot.timeGate.isRevealUnlocked;
  const entries = snapshot.revealEntries;
  const entry = entries[index];
  const isOpen = entry ? openedHere.includes(entry.member.id) : false;
  const name = (id: string) => snapshot.members.find((m) => m.id === id)?.name ?? "";
  const greetings = snapshot.festive.greetings.filter((g) => g.toId === entry?.member.id);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") setIndex((i) => Math.min(entries.length - 1, i + 1));
      if (event.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entries.length]);

  if (!entry) return <LoginNeeded />;

  function open() {
    const id = entry!.member.id;
    setOpening(id);
    setTimeout(() => {
      setOpenedHere((prev) => [...prev, id]);
      setOpening(null);
      if (currentUser) void mutateEndpoint("/api/reveal", { memberId: id });
    }, 1700);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[radial-gradient(ellipse_at_top,#0f4936,#031711_60%)] p-6">
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" leftIcon={<Maximize className="h-4 w-4" />} onClick={() => void document.documentElement.requestFullscreen?.()}>
          To‘liq ekran
        </Button>
        <Link href="/reveal" aria-label="Yopish" className="rounded-xl border border-[var(--mf-border)] p-2">
          <X className="h-5 w-5" />
        </Link>
      </div>

      {!unlocked ? (
        <div className="m-auto w-full max-w-4xl space-y-6 text-center">
          <h1 className="mf-gold-text font-serif text-6xl font-bold">Bayramga oz qoldi!</h1>
          <NewYearCountdown targetDateIso={snapshot.timeGate.revealUnlockAtIso} />
          <p className="text-[var(--mf-fg-muted)]">Vaqt kelganda sahifani yangilang.</p>
        </div>
      ) : (
        <div className="m-auto flex w-full max-w-5xl flex-col items-center gap-6 text-center">
          <h1 className="mf-gold-text font-serif text-6xl font-bold">{entry.member.name}</h1>
          {!isOpen ? (
            <>
              <button
                type="button"
                onClick={open}
                disabled={opening !== null}
                aria-label="Sovg‘a qutisini ochish"
                className={`relative h-64 w-64 cursor-pointer ${opening ? "mf-box-shake" : "mf-float-gentle"}`}
              >
                <span className="absolute inset-x-4 bottom-0 h-40 rounded-2xl border-2 border-[var(--mf-gold-bright)] bg-gradient-to-br from-[#9f2939] to-[#4a0e17]" />
                <span className="absolute bottom-0 left-1/2 h-40 w-8 -translate-x-1/2 bg-[var(--mf-gold)]" />
                <span className={`absolute inset-x-0 bottom-40 h-12 ${opening ? "mf-box-lid" : ""}`}>
                  <span className="absolute inset-0 rounded-xl border-2 border-[var(--mf-gold-bright)] bg-[#b33245]" />
                  <span className="absolute top-0 left-1/2 h-12 w-8 -translate-x-1/2 bg-[var(--mf-gold)]" />
                  <span className="absolute -top-10 left-1/2 -translate-x-1/2 text-5xl">🎀</span>
                </span>
              </button>
              <p className="text-[var(--mf-fg-muted)]">Ochish uchun qutini bosing</p>
            </>
          ) : (
            <>
              <Fireworks key={entry.member.id} />
              <div className="mf-unwrap-reveal grid w-full gap-4 md:grid-cols-2">
                <GiftPanel heading="Orzu qilgan sovg‘asi" title={entry.wishlist?.title} image={entry.wishlist?.imageUrl} text={entry.wishlist?.note} />
                {SANTA_EXCLUDED_IDS.includes(entry.member.id) ? null : (
                <GiftPanel
                  heading={entry.santaGift ? `Santa: ${name(entry.santaGift.giverId)}` : "Santa sovg‘asi"}
                  title={entry.santaGift?.title}
                  image={entry.santaGift?.imageUrl}
                  text={entry.santaGift?.message}
                />
                )}
              </div>
              {greetings.map((g) => (
                <blockquote key={g.id} className="w-full rounded-2xl border border-[var(--mf-border-strong)] bg-black/25 p-4 text-left">
                  <p className="whitespace-pre-wrap text-lg">{g.message}</p>
                  {g.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.imageUrl} alt="Tabrik rasmi" className="mt-3 max-h-72 rounded-xl" />
                  ) : null}
                  <footer className="mt-2 text-sm text-[var(--mf-gold-bright)]">— {name(g.fromId)}</footer>
                </blockquote>
              ))}
            </>
          )}
        </div>
      )}

      {unlocked ? (
        <div className="flex items-center justify-center gap-4 pt-6">
          <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)} aria-label="Oldingi">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="font-mono">{index + 1} / {entries.length}</span>
          <Button variant="outline" disabled={index === entries.length - 1} onClick={() => setIndex(index + 1)} aria-label="Keyingi">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function GiftPanel({ heading, title, image, text }: { heading: string; title?: string; image?: string; text?: string }) {
  return (
    <div className="space-y-3 rounded-3xl border border-[var(--mf-border-strong)] bg-black/25 p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--mf-gold-bright)]">{heading}</p>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={title ?? heading} className="h-64 w-full rounded-2xl object-cover" />
      ) : null}
      <p className="font-serif text-3xl">{title ?? "Kiritilmagan"}</p>
      {text ? <p className="text-sm text-[var(--mf-fg-muted)]">{text}</p> : null}
    </div>
  );
}
