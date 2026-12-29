"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { Input, TextArea } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatShortDateUz, getInitials } from "@/lib/utils";

export function WishlistWorkspace() {
  const { snapshot, messages, currentUser, isSyncing, mutateEndpoint } =
    useFamilyPlatform();

  const canEdit = snapshot.timeGate.canEditWishlist;
  const ownWish = snapshot.ownWishlist;

  const [prevWishKey, setPrevWishKey] = useState(
    `${currentUser?.id ?? "guest"}:${ownWish?.updatedAt ?? ""}`
  );
  const [title, setTitle] = useState(ownWish?.title ?? "");
  const [note, setNote] = useState(ownWish?.note ?? "");
  const [imageUrl, setImageUrl] = useState(ownWish?.imageUrl ?? "");

  const nextWishKey = `${currentUser?.id ?? "guest"}:${ownWish?.updatedAt ?? ""}`;
  if (prevWishKey !== nextWishKey) {
    setPrevWishKey(nextWishKey);
    setTitle(ownWish?.title ?? "");
    setNote(ownWish?.note ?? "");
    setImageUrl(ownWish?.imageUrl ?? "");
  }

  const statusMap = new Map(
    snapshot.wishlistStatuses.map((s) => [s.memberId, s])
  );

  const canSubmitForm =
    Boolean(currentUser) &&
    canEdit &&
    title.trim().length >= 2 &&
    imageUrl.trim().length > 0 &&
    !isSyncing;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmitForm) {
      return;
    }

    await mutateEndpoint(
      "/api/wishlist",
      {
        title: title.trim(),
        note: note.trim(),
        imageUrl: imageUrl.trim(),
      },
      messages.wishlist.savedToast
    );
  }

  async function handleDelete() {
    if (!currentUser || !canEdit || !ownWish) {
      return;
    }

    const res = await mutateEndpoint(
      "/api/wishlist",
      {},
      messages.wishlist.deletedToast,
      "DELETE"
    );
    if (res.ok) {
      setTitle("");
      setNote("");
      setImageUrl("");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow={messages.wishlist.eyebrow}
        title={messages.wishlist.title}
        subtitle={messages.wishlist.subtitle}
        action={
          <Badge variant={canEdit ? "emerald" : "crimson"}>
            {canEdit ? (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {canEdit
                ? messages.wishlist.deadlineOpenBadge
                : messages.wishlist.deadlineLockedBadge}
            </span>
          </Badge>
        }
      />

      {/* Strict Privacy Banner */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-3.5 text-xs text-emerald-100 sm:text-sm">
        <ShieldCheck
          className="h-5 w-5 shrink-0 text-[var(--mf-gold-bright)]"
          aria-hidden="true"
        />
        <span>{messages.wishlist.privacyBanner}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)]">
        {/* Left: Own Wishlist Form or Login Prompt */}
        {!currentUser ? (
          <Card highlighted className="flex flex-col items-center justify-center p-8 text-center">
            <Lock
              className="h-10 w-10 text-[var(--mf-gold-bright)]"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--mf-fg)]">
              {messages.wishlist.guestTitle}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--mf-fg-muted)]">
              {messages.wishlist.guestDescription}
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-6 text-sm font-semibold text-[#041812] shadow-lg"
            >
              {messages.profile.loginButton}
            </Link>
          </Card>
        ) : (
          <Card highlighted className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mf-border)] pb-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--mf-gold-bright)]">
                  {ownWish
                    ? messages.wishlist.formTitleEdit
                    : messages.wishlist.formTitleCreate}
                </h2>
                <p className="mt-1 text-xs text-[var(--mf-fg-muted)]">
                  {messages.wishlist.oneGiftRuleNote}
                </p>
              </div>
              <Badge variant="gold">{currentUser.name}</Badge>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-5"
            >
              <Input
                id="wishlist-title"
                required
                minLength={2}
                disabled={!canEdit}
                label={messages.wishlist.giftTitleLabel}
                placeholder={messages.wishlist.giftTitlePlaceholder}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <ImageUploadField
                id="wishlist-image-upload"
                bucket="wishlist"
                label={messages.wishlist.giftImageLabel}
                value={imageUrl}
                disabled={!canEdit}
                hint={messages.wishlist.uploadRequiredHint}
                onUploaded={(url) => setImageUrl(url)}
              />

              <TextArea
                id="wishlist-note"
                disabled={!canEdit}
                label={messages.wishlist.giftNoteLabel}
                placeholder={messages.wishlist.giftNotePlaceholder}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />

              {!canEdit ? (
                <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-950/60 px-4 py-3 text-xs font-medium text-rose-200">
                  <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{messages.wishlist.deadlineLockedBadge}</span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="submit"
                  size="lg"
                  disabled={!canSubmitForm}
                  loading={isSyncing}
                  leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                  className="flex-1"
                >
                  {ownWish
                    ? messages.wishlist.updateButton
                    : messages.wishlist.submitButton}
                </Button>

                {ownWish && canEdit ? (
                  <Button
                    type="button"
                    variant="danger"
                    size="lg"
                    disabled={isSyncing}
                    onClick={() => void handleDelete()}
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    {messages.wishlist.deleteButton}
                  </Button>
                ) : null}
              </div>
            </form>
          </Card>
        )}

        {/* Right: Safe Submission Status Tracker for All 6 Members (ZERO gift details!) */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--mf-border)] pb-4">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[var(--mf-fg)]">
              <Gift className="h-5 w-5 text-[var(--mf-gold)]" aria-hidden="true" />
              <span>{messages.wishlist.familyStatusTitle}</span>
            </h2>
          </div>

          <ul className="space-y-3">
            {snapshot.members.map((member) => {
              const status = statusMap.get(member.id);
              const submitted = Boolean(status?.hasSubmitted);
              const isMe = currentUser?.id === member.id;

              return (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--mf-border)] bg-[#031711]/85 p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="h-9 w-9 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-[#041812]"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {getInitials(member.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--mf-fg)]">
                        {member.name} {isMe ? "•" : ""}
                      </p>
                      <p className="truncate text-[11px] text-[var(--mf-fg-subtle)]">
                        {status?.updatedAt
                          ? formatShortDateUz(status.updatedAt)
                          : member.kinship}
                      </p>
                    </div>
                  </div>

                  <Badge variant={submitted ? "emerald" : "subtle"}>
                    {submitted ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>
                      {submitted
                        ? messages.wishlist.submittedStatus
                        : messages.wishlist.pendingStatus}
                    </span>
                  </Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}
