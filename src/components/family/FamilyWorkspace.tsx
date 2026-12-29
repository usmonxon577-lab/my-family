"use client";

import { ArrowUpRight, CheckCircle2, Clock, Shield, Sparkles } from "lucide-react";
import Link from "next/link";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getInitials } from "@/lib/utils";

export function FamilyWorkspace() {
  const { snapshot, messages, currentUser } = useFamilyPlatform();

  const statusMap = new Map(
    snapshot.wishlistStatuses.map((s) => [s.memberId, s])
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow={messages.family.eyebrow}
        title={messages.family.title}
        subtitle={messages.family.subtitle}
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {snapshot.members.map((member) => {
          const isMe = currentUser?.id === member.id;
          const status = statusMap.get(member.id);
          const hasSubmitted = Boolean(status?.hasSubmitted);

          return (
            <Card
              key={member.id}
              highlighted={isMe}
              className="flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="h-14 w-14 shrink-0 rounded-2xl border border-[var(--mf-border-strong)] object-cover shadow-md"
                      />
                    ) : (
                      <span
                        className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-[#041812] shadow-md"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {getInitials(member.name)}
                      </span>
                    )}

                    <div>
                      <p className="font-mono text-[11px] font-bold text-[var(--mf-gold)]">
                        #{member.sortOrder}
                      </p>
                      <h2 className="font-serif text-2xl font-semibold text-[var(--mf-fg)]">
                        {member.name}
                      </h2>
                      <p className="text-xs text-[var(--mf-gold-bright)]">
                        {member.kinship}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {member.role === "admin" ? (
                    <Badge variant="gold">
                      <Shield className="h-3 w-3" aria-hidden="true" />
                      <span>{messages.family.adminBadge}</span>
                    </Badge>
                  ) : null}

                  {isMe ? (
                    <Badge variant="emerald">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>{messages.family.myDashboardBadge}</span>
                    </Badge>
                  ) : null}

                  <Badge variant={hasSubmitted ? "emerald" : "subtle"}>
                    {hasSubmitted ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>
                      {hasSubmitted
                        ? messages.family.submittedBadge
                        : messages.family.pendingBadge}
                    </span>
                  </Badge>
                </div>

                {member.bio ? (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--mf-fg-muted)]">
                    {member.bio}
                  </p>
                ) : null}
              </div>

              <div className="border-t border-[var(--mf-border)] pt-4">
                <Link
                  href={`/family/${member.id}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--mf-border-strong)] bg-[var(--mf-surface-muted)]/70 px-4 text-xs font-semibold text-[var(--mf-gold-bright)] transition hover:bg-[#134E3C]"
                >
                  <span>{messages.family.viewProfileButton}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
