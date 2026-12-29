"use client";

import { useState, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  Gift,
  Lock,
  Shield,
  Sparkles,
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
import type { FamilyMemberPublic } from "@/types/family";

interface MemberDashboardWorkspaceProps {
  memberId?: string;
}

export function MemberDashboardWorkspace({
  memberId,
}: MemberDashboardWorkspaceProps) {
  const { snapshot, messages, currentUser, isSyncing, mutateEndpoint } =
    useFamilyPlatform();

  const targetMember: FamilyMemberPublic | null = memberId
    ? (snapshot.members.find((m) => m.id === memberId) ?? null)
    : currentUser;

  const isOwnDashboard =
    currentUser !== null &&
    targetMember !== null &&
    currentUser.id === targetMember.id;

  const [prevMemberKey, setPrevMemberKey] = useState(
    targetMember ? `${targetMember.id}:${targetMember.updatedAt}` : ""
  );
  const [avatarUrl, setAvatarUrl] = useState(targetMember?.avatarUrl ?? "");
  const [bio, setBio] = useState(targetMember?.bio ?? "");
  const [favoriteNote, setFavoriteNote] = useState(
    targetMember?.favoriteNote ?? ""
  );


  const nextMemberKey = targetMember
    ? `${targetMember.id}:${targetMember.updatedAt}`
    : "";
  if (prevMemberKey !== nextMemberKey) {
    setPrevMemberKey(nextMemberKey);
    setAvatarUrl(targetMember?.avatarUrl ?? "");
    setBio(targetMember?.bio ?? "");
    setFavoriteNote(targetMember?.favoriteNote ?? "");
  }

  if (!targetMember) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-14 text-center sm:px-6">
        <Card highlighted className="p-8">
          <Lock
            className="mx-auto h-10 w-10 text-[var(--mf-gold-bright)]"
            aria-hidden="true"
          />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--mf-fg)]">
            {messages.profile.guestTitle}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--mf-fg-muted)]">
            {messages.profile.guestDescription}
          </p>
          <div className="mt-6">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-6 text-sm font-semibold text-[#041812] shadow-lg"
            >
              {messages.profile.loginButton}
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const wishStatus = snapshot.wishlistStatuses.find(
    (s) => s.memberId === targetMember.id
  );
  const memberMemories = snapshot.memories.filter(
    (mem) => mem.uploaderId === targetMember.id
  );
  const revealEntry = snapshot.timeGate.isRevealUnlocked
    ? snapshot.revealEntries.find((r) => r.member.id === targetMember.id)
    : null;

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    await mutateEndpoint(
      "/api/profile",
      {
        action: "update_profile",
        avatarUrl: avatarUrl || null,
        bio,
        favoriteNote,
      },
      messages.profile.profileSavedToast
    );
  }


  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow={messages.profile.eyebrow}
        title={targetMember.name}
        subtitle={targetMember.kinship}
        action={
          isOwnDashboard ? (
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/wishlist"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-4 text-xs font-semibold text-[#041812]"
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>{messages.profile.openWishlistButton}</span>
              </Link>
              
            </div>
          ) : null
        }
      />

      {/* Profile Summary Header Card */}
      <Card highlighted className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            {targetMember.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={targetMember.avatarUrl}
                alt={targetMember.name}
                className="h-20 w-20 shrink-0 rounded-3xl border-2 border-[var(--mf-border-strong)] object-cover shadow-xl"
              />
            ) : (
              <span
                className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-bold text-[#041812] shadow-xl"
                style={{ backgroundColor: targetMember.avatarColor }}
              >
                {getInitials(targetMember.name)}
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-3xl font-bold text-[var(--mf-fg)]">
                  {targetMember.name}
                </h2>
                {targetMember.role === "admin" ? (
                  <Badge variant="gold">
                    <Shield className="h-3 w-3" aria-hidden="true" />
                    <span>{messages.family.adminBadge}</span>
                  </Badge>
                ) : null}
                {isOwnDashboard ? (
                  <Badge variant="emerald">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>{messages.profile.dashboardTitle}</span>
                  </Badge>
                ) : null}
              </div>

              <p className="mt-1 text-sm text-[var(--mf-gold-bright)]">
                {targetMember.kinship}
              </p>

              {targetMember.bio ? (
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--mf-fg-muted)]">
                  {targetMember.bio}
                </p>
              ) : null}

              {targetMember.favoriteNote ? (
                <p className="mt-2 text-xs text-emerald-200/90">
                  {messages.profile.favoriteNoteLabel}:{" "}
                  <span className="font-medium">{targetMember.favoriteNote}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--mf-border)] bg-[#031711]/90 px-4 py-3 sm:items-end">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--mf-fg-subtle)]">
              Wishlist
            </span>
            <Badge variant={wishStatus?.hasSubmitted ? "emerald" : "subtle"}>
              {wishStatus?.hasSubmitted ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {wishStatus?.hasSubmitted
                  ? messages.family.submittedBadge
                  : messages.family.pendingBadge}
              </span>
            </Badge>
            {wishStatus?.updatedAt ? (
              <span className="font-mono text-[10px] text-[var(--mf-fg-subtle)]">
                {formatShortDateUz(wishStatus.updatedAt)}
              </span>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Own Dashboard Controls */}
      {isOwnDashboard ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
          {/* Edit Profile & Avatar Upload */}
          <Card>
            <h3 className="mb-5 font-serif text-2xl font-semibold text-[var(--mf-fg)]">
              {messages.profile.editProfileTitle}
            </h3>

            <form
              onSubmit={(e) => void handleSaveProfile(e)}
              className="space-y-5"
            >
              <ImageUploadField
                id="profile-avatar-upload"
                label={messages.profile.avatarLabel}
                bucket="avatars"
                value={avatarUrl}
                onUploaded={(url) => setAvatarUrl(url)}
              />

              <TextArea
                id="profile-bio"
                label={messages.profile.bioLabel}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />

              <Input
                id="profile-favorite"
                label={messages.profile.favoriteNoteLabel}
                value={favoriteNote}
                onChange={(e) => setFavoriteNote(e.target.value)}
              />

              <Button type="submit" loading={isSyncing}>
                {messages.profile.saveProfileButton}
              </Button>
            </form>
          </Card>

          <div className="space-y-6">
            {/* Personal Wishlist Quick Card (owner-only!) */}
            <Card highlighted>
              <h3 className="font-serif text-2xl font-semibold text-[var(--mf-gold-bright)]">
                {messages.profile.myWishlistSummaryTitle}
              </h3>

              {snapshot.ownWishlist ? (
                <div className="mt-4 space-y-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={snapshot.ownWishlist.imageUrl}
                    alt={snapshot.ownWishlist.title}
                    className="h-44 w-full rounded-2xl border border-[var(--mf-border)] object-cover"
                  />
                  <p className="font-serif text-xl font-semibold text-[var(--mf-fg)]">
                    {snapshot.ownWishlist.title}
                  </p>
                  {snapshot.ownWishlist.note ? (
                    <p className="text-xs text-[var(--mf-fg-muted)]">
                      {snapshot.ownWishlist.note}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-sm text-[var(--mf-fg-muted)]">
                  {messages.family.pendingBadge}
                </p>
              )}

              <div className="mt-5">
                <Link
                  href="/wishlist"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--mf-border-strong)] bg-[var(--mf-surface-muted)] px-4 text-xs font-semibold text-[var(--mf-gold-bright)] hover:bg-[#134E3C]"
                >
                  <Gift className="h-4 w-4" aria-hidden="true" />
                  <span>{messages.profile.openWishlistButton}</span>
                </Link>
              </div>
            </Card>

          </div>
        </div>
      ) : null}

      {/* Revealed Gift Pair on/after Dec 31 */}
      {revealEntry ? (
        <Card highlighted className="space-y-4">
          <h3 className="font-serif text-2xl font-semibold text-[var(--mf-gold-bright)]">
            {messages.reveal.unlockedBannerTitle}
          </h3>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--mf-border)] bg-[#031711] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                {messages.reveal.wishedSideTitle}
              </p>
              {revealEntry.wishlist ? (
                <div className="mt-3 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={revealEntry.wishlist.imageUrl}
                    alt={revealEntry.wishlist.title}
                    className="h-44 w-full rounded-xl object-cover"
                  />
                  <p className="font-serif text-xl font-semibold text-[var(--mf-fg)]">
                    {revealEntry.wishlist.title}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[var(--mf-fg-muted)]">
                  {messages.reveal.noWishlistText}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--mf-border-strong)] bg-[#031711] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--mf-gold-bright)]">
                {messages.reveal.adminSideTitle}
              </p>
              {revealEntry.santaGift ? (
                <div className="mt-3 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={revealEntry.santaGift.imageUrl}
                    alt={revealEntry.santaGift.title}
                    className="h-44 w-full rounded-xl object-cover"
                  />
                  <p className="font-serif text-xl font-semibold text-[var(--mf-gold-bright)]">
                    {revealEntry.santaGift.title}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[var(--mf-fg-muted)]">
                  {messages.reveal.noAdminGiftText}
                </p>
              )}
            </div>
          </div>
        </Card>
      ) : null}

      {/* Member's Uploaded Memories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[var(--mf-fg)]">
            <Camera className="h-5 w-5 text-[var(--mf-gold)]" aria-hidden="true" />
            <span>
              {messages.profile.uploadedMemoriesTitle} ({memberMemories.length})
            </span>
          </h3>
          <Link
            href="/memories"
            className="text-xs font-semibold text-[var(--mf-gold-bright)] hover:underline"
          >
            {messages.nav.memories} →
          </Link>
        </div>

        {memberMemories.length === 0 ? (
          <Card className="py-10 text-center text-sm text-[var(--mf-fg-muted)]">
            {messages.memories.emptyTitle}
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memberMemories.map((mem) => (
              <Card key={mem.id} className="overflow-hidden p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mem.imageUrl}
                  alt={mem.caption || targetMember.name}
                  className="h-48 w-full rounded-2xl object-cover"
                />
                {mem.caption ? (
                  <p className="mt-3 text-xs text-[var(--mf-fg-muted)]">
                    {mem.caption}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
