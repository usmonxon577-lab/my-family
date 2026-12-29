"use client";

import { useState, type FormEvent } from "react";
import { HandOverButton, LoginNeeded } from "@/components/festive/shared";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { TextArea } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function GreetingsWorkspace() {
  const { snapshot, currentUser } = useFamilyPlatform();
  const unlocked = snapshot.timeGate.isRevealUnlocked;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <SectionHeading
        as="h1"
        eyebrow="Tabriklar"
        title={unlocked ? "Tabriklar ochildi!" : "Yaqinlaringizga tabrik yozing"}
        subtitle={unlocked ? "Hammaga yozilgan iliq so‘zlar." : "Tabriklar 31-dekabrgacha yopiq turadi."}
      />
      {unlocked ? (
        <GreetingList />
      ) : currentUser ? (
        <GreetingForm key={currentUser.id} />
      ) : (
        <LoginNeeded />
      )}
      <HandOverButton />
    </div>
  );
}

function GreetingForm() {
  const { snapshot, currentUser } = useFamilyPlatform();
  const others = snapshot.members.filter((m) => m.id !== currentUser!.id);
  const [toId, setToId] = useState(others[0]!.id);

  return (
    <>
      <p className="text-center text-sm text-[var(--mf-gold-bright)]">
        Sizni {snapshot.festive.incomingGreetingCount} ta tabrik kutyapti 💌
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {others.map((member) => {
          const written = snapshot.festive.greetings.some((g) => g.toId === member.id);
          return (
            <Button key={member.id} size="sm" variant={member.id === toId ? "gold" : "outline"} onClick={() => setToId(member.id)}>
              {written ? "✓ " : ""}{member.name}
            </Button>
          );
        })}
      </div>
      <GreetingEditor key={toId} toId={toId} />
    </>
  );
}

function GreetingEditor({ toId }: { toId: string }) {
  const { snapshot, mutateEndpoint, isSyncing } = useFamilyPlatform();
  const existing = snapshot.festive.greetings.find((g) => g.toId === toId);
  const [message, setMessage] = useState(existing?.message ?? "");
  const [imageUrl, setImageUrl] = useState(existing?.imageUrl ?? "");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void mutateEndpoint("/api/festive", { action: "greeting", toId, message, imageUrl }, "Tabrik saqlandi!");
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextArea id="greeting-message" label="Tabrik matni" value={message} onChange={(e) => setMessage(e.target.value)} required minLength={2} maxLength={1000} />
        <ImageUploadField id="greeting-image" label="Rasm (ixtiyoriy)" bucket="greetings" value={imageUrl} onUploaded={setImageUrl} />
        <Button type="submit" loading={isSyncing}>Tabrikni saqlash</Button>
      </form>
    </Card>
  );
}

function GreetingList() {
  const { snapshot } = useFamilyPlatform();
  const name = (id: string) => snapshot.members.find((m) => m.id === id)?.name ?? "";

  if (snapshot.festive.greetings.length === 0) {
    return <p className="text-center text-sm text-[var(--mf-fg-muted)]">Hali tabrik yozilmagan.</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {snapshot.festive.greetings.map((g) => (
        <Card key={g.id} highlighted className="mf-unwrap-reveal space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--mf-gold-bright)]">
            {name(g.fromId)} → {name(g.toId)}
          </p>
          {g.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={g.imageUrl} alt="Tabrik rasmi" className="h-48 w-full rounded-xl object-cover" />
          ) : null}
          <p className="whitespace-pre-wrap text-sm">{g.message}</p>
        </Card>
      ))}
    </div>
  );
}
