"use client";

import { useState } from "react";
import { ArrowRight, Shield, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn, getInitials } from "@/lib/utils";

export function LoginWorkspace() {
  const router = useRouter();
  const {
    snapshot,
    messages,
    currentUser,
    isSyncing,
    mutateEndpoint,
  } = useFamilyPlatform();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const selected = snapshot.members.find((m) => m.id === selectedId);

  async function signIn(memberId: string, name: string) {
    setErrorMsg(null);
    const res = await mutateEndpoint(
      "/api/auth/login",
      { memberId, code },
      messages.auth.loggedInToast.replace("{name}", name)
    );
    if (!res.ok) {
      setErrorMsg(res.error ?? "Kirib bo‘lmadi.");
      return;
    }
    router.push("/profile");
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow={messages.auth.eyebrow}
        title={messages.auth.title}
        subtitle={messages.auth.subtitle}
      />

      {currentUser ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-emerald-400/35 bg-emerald-950/60 p-5">
          <div className="flex items-center gap-3">
            <Sparkles
              className="h-5 w-5 text-[var(--mf-gold-bright)]"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-[var(--mf-fg)]">
              {messages.auth.alreadySignedIn.replace("{name}", currentUser.name)}
            </span>
          </div>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-4 py-2 text-xs font-semibold text-[#041812]"
          >
            <span>{messages.auth.goToProfile}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Card>
      ) : null}

      <div className="space-y-8">
        {/* Select Family Member */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mf-gold)]">
            {messages.auth.selectMemberLabel}
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snapshot.members.map((member) => {
              const isSelected = member.id === (selectedId ?? currentUser?.id);
              return (
                <button
                  key={member.id}
                  type="button"
                  disabled={isSyncing}
                  onClick={() => {
                    if (!snapshot.codesRequired) return void signIn(member.id, member.name);
                    setSelectedId(member.id);
                    setCode("");
                    setErrorMsg(null);
                  }}
                  aria-pressed={isSelected}
                  className={cn(
                    "mf-glass-panel flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    isSelected
                      ? "border-[var(--mf-gold-bright)] bg-[var(--mf-gold)]/12 shadow-[0_12px_32px_rgba(212,175,55,0.2)]"
                      : "border-[var(--mf-border)] hover:border-[var(--mf-border-strong)]"
                  )}
                >
                  {member.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="h-12 w-12 shrink-0 rounded-2xl border border-[var(--mf-border-strong)] object-cover"
                    />
                  ) : (
                    <span
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-[#041812] shadow-md"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {getInitials(member.name)}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-serif text-lg font-semibold text-[var(--mf-fg)]">
                        {member.name}
                      </p>
                    </div>
                    <p className="truncate text-xs text-[var(--mf-fg-muted)]">
                      {member.kinship}
                    </p>
                    {member.role === "admin" ? (
                      <Badge variant="gold" className="mt-1.5 px-2 py-0.5 text-[10px]">
                        <Shield className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>{messages.auth.adminBadge}</span>
                      </Badge>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {snapshot.codesRequired && selected ? (
          <Card highlighted className="mx-auto max-w-xl">
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void signIn(selected.id, selected.name);
              }}
            >
              <Input
                key={selected.id}
                id="login-code"
                type="password"
                autoFocus
                required
                autoComplete="current-password"
                label={`${selected.name}: maxfiy kod`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <Button type="submit" size="lg" loading={isSyncing} className="w-full">Kirish</Button>
            </form>
          </Card>
        ) : null}

        {errorMsg ? (
          <div role="alert" className="rounded-xl border border-rose-400/35 bg-rose-950/60 px-4 py-2.5 text-xs font-medium text-rose-200">
            {errorMsg}
          </div>
        ) : null}
      </div>
    </div>
  );
}
