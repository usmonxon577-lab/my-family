"use client";

import { useState, type FormEvent } from "react";
import { Camera, Lock, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { Input } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatShortDateUz, getInitials } from "@/lib/utils";

export function MemoriesPanel({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  const { snapshot, messages, currentUser, isSyncing, mutateEndpoint } =
    useFamilyPlatform();

  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");

  async function handlePublish(event: FormEvent) {
    event.preventDefault();
    if (!imageUrl) {
      return;
    }

    const res = await mutateEndpoint(
      "/api/memories",
      {
        imageUrl,
        caption: caption.trim(),
      },
      messages.memories.publishedToast
    );
    if (res.ok) {
      setImageUrl("");
      setCaption("");
    }
  }

  async function handleDelete(memoryId: string) {
    await mutateEndpoint(
      `/api/memories?id=${encodeURIComponent(memoryId)}`,
      {},
      messages.memories.deletedToast,
      "DELETE"
    );
  }

  return (
    <section className="space-y-8">
      <SectionHeading
        as={headingAs}
        eyebrow={messages.memories.eyebrow}
        title={messages.memories.title}
        subtitle={messages.memories.subtitle}
      />

      {/* Upload Memory Card */}
      {currentUser ? (
        <Card highlighted className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[var(--mf-gold-bright)]">
              <Camera className="h-5 w-5" aria-hidden="true" />
              <span>{messages.memories.uploadTitle}</span>
            </h3>
            <span className="text-xs font-semibold text-[var(--mf-fg-muted)]">
              {currentUser.name}
            </span>
          </div>

          <form
            onSubmit={(e) => void handlePublish(e)}
            className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
          >
            <ImageUploadField
              id="memory-image-upload"
              bucket="memories"
              label={messages.memories.photoLabel}
              value={imageUrl}
              onUploaded={(url) => setImageUrl(url)}
            />

            <div className="flex flex-col justify-between gap-4">
              <Input
                id="memory-caption"
                label={messages.memories.captionLabel}
                placeholder={messages.memories.captionPlaceholder}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />

              <Button
                type="submit"
                size="lg"
                disabled={!imageUrl || isSyncing}
                loading={isSyncing}
                leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              >
                {messages.memories.publishButton}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3 text-sm text-[var(--mf-fg-muted)]">
            <Lock className="h-4.5 w-4.5 text-[var(--mf-gold)]" aria-hidden="true" />
            <span>{messages.memories.loginToUpload}</span>
          </div>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-4 text-xs font-semibold text-[#041812]"
          >
            {messages.nav.login}
          </Link>
        </Card>
      )}

      {/* Memories Gallery */}
      {snapshot.memories.length === 0 ? (
        <Card className="py-12 text-center">
          <Camera
            className="mx-auto h-10 w-10 text-[var(--mf-gold)]"
            aria-hidden="true"
          />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-[var(--mf-fg)]">
            {messages.memories.emptyTitle}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--mf-fg-muted)]">
            {messages.memories.emptyDescription}
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.memories.map((memory) => {
            const canDelete =
              currentUser !== null &&
              (currentUser.id === memory.uploaderId ||
                currentUser.role === "admin");

            return (
              <Card key={memory.id} className="flex flex-col justify-between gap-4 p-4">
                <div className="space-y-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={memory.imageUrl}
                    alt={memory.caption || memory.uploaderName}
                    className="h-56 w-full rounded-2xl border border-[var(--mf-border)] object-cover"
                  />
                  {memory.caption ? (
                    <p className="text-sm leading-relaxed text-[var(--mf-fg)]">
                      {memory.caption}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--mf-border)] pt-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {memory.uploaderAvatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={memory.uploaderAvatarUrl}
                        alt={memory.uploaderName}
                        className="h-7 w-7 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-[#041812]"
                        style={{ backgroundColor: memory.uploaderAvatarColor }}
                      >
                        {getInitials(memory.uploaderName)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--mf-fg)]">
                        {memory.uploaderName}
                      </p>
                      <p className="font-mono text-[10px] text-[var(--mf-fg-subtle)]">
                        {formatShortDateUz(memory.createdAt)}
                      </p>
                    </div>
                  </div>

                  {canDelete ? (
                    <button
                      type="button"
                      disabled={isSyncing}
                      onClick={() => void handleDelete(memory.id)}
                      aria-label="Xotirani o‘chirish"
                      className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 transition hover:bg-rose-900/50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
