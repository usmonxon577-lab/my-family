"use client";

import { useState, type FormEvent } from "react";
import { HandOverButton, LoginNeeded } from "@/components/festive/shared";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { Input, TextArea } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function SantaWorkspace() {
  const { snapshot, currentUser } = useFamilyPlatform();
  const santa = snapshot.festive.santa;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <SectionHeading
        as="h1"
        eyebrow="Secret Santa"
        title="Sizga kim tushdi?"
        subtitle="Har kim bitta odamga sir sovg‘a tayyorlaydi. Buni faqat siz ko‘rasiz."
      />
      {!currentUser ? (
        <LoginNeeded />
      ) : santa ? (
        <SantaContent key={currentUser.id} />
      ) : (
        <Card className="text-center text-sm text-[var(--mf-fg-muted)]">Siz Secret Santa o‘yinida qatnashmaysiz.</Card>
      )}
      <HandOverButton />
    </div>
  );
}

function SantaContent() {
  const { snapshot, mutateEndpoint, isSyncing } = useFamilyPlatform();
  const santa = snapshot.festive.santa!;
  const recipient = snapshot.members.find((m) => m.id === santa.recipientId)!;
  const locked = snapshot.timeGate.isRevealUnlocked;

  const [shown, setShown] = useState(false);
  const [title, setTitle] = useState(santa.myGift?.title ?? "");
  const [message, setMessage] = useState(santa.myGift?.message ?? "");
  const [imageUrl, setImageUrl] = useState(santa.myGift?.imageUrl ?? "");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void mutateEndpoint("/api/festive", { action: "santa", title, message, imageUrl }, "Sovg‘angiz saqlandi!");
  }

  if (!shown) {
    return (
      <Card highlighted className="flex flex-col items-center gap-4 py-12 text-center">
        <span className="mf-float-gentle text-7xl" aria-hidden="true">🎅</span>
        <p className="text-sm text-[var(--mf-fg-muted)]">Atrofda hech kim qaramayotganiga ishonch hosil qiling.</p>
        <Button size="lg" onClick={() => setShown(true)}>Kim tushganini ko‘rish</Button>
      </Card>
    );
  }

  return (
    <>
      <Card highlighted className="mf-unwrap-reveal space-y-4 text-center">
        <p className="text-sm text-[var(--mf-fg-muted)]">Siz Santasiz:</p>
        <h2 className="mf-gold-text font-serif text-5xl font-bold">{recipient.name}</h2>
        {santa.recipientWish ? (
          <div className="mx-auto max-w-sm space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={santa.recipientWish.imageUrl} alt={santa.recipientWish.title} className="h-56 w-full rounded-2xl object-cover" />
            <p className="font-serif text-2xl text-[var(--mf-gold-bright)]">{santa.recipientWish.title}</p>
            {santa.recipientWish.note ? <p className="text-sm text-[var(--mf-fg-muted)]">{santa.recipientWish.note}</p> : null}
          </div>
        ) : (
          <p className="text-sm text-[var(--mf-fg-muted)]">
            Hali wishlist kiritmagan. Keyinroq qayta qarang. Qiziqishlari: {recipient.favoriteNote}
          </p>
        )}
      </Card>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input id="santa-title" label="Qanday sovg‘a tayyorladingiz?" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} disabled={locked} />
          <TextArea id="santa-message" label="Santa xati (31-dekabrda o‘qiladi)" value={message} onChange={(e) => setMessage(e.target.value)} disabled={locked} />
          <ImageUploadField id="santa-image" label="Sovg‘a rasmi (ixtiyoriy)" bucket="santa" value={imageUrl} onUploaded={setImageUrl} disabled={locked} />
          <Button type="submit" loading={isSyncing} disabled={locked}>Saqlash</Button>
        </form>
      </Card>
    </>
  );
}
