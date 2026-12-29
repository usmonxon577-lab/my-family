"use client";

import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function LoginNeeded() {
  return (
    <Card className="mx-auto max-w-md space-y-4 text-center">
      <p className="text-sm text-[var(--mf-fg-muted)]">Bu bo‘lim sir! Avval o‘z kodingiz bilan kiring.</p>
      <Link
        href="/login"
        className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-6 text-sm font-semibold text-[#041812]"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span>Kirish</span>
      </Link>
    </Card>
  );
}

/** Bitta kompyuter: keyingi odamga navbat berishdan oldin chiqish. */
export function HandOverButton() {
  const router = useRouter();
  const { mutateEndpoint, currentUser } = useFamilyPlatform();

  if (!currentUser) return null;

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-[var(--mf-fg-muted)]">
        {currentUser.name}, tugatdingizmi? Sir saqlanishi uchun chiqib keting.
      </p>
      <Button
        variant="outline"
        leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
        onClick={() =>
          void mutateEndpoint("/api/auth/logout", {}).then((res) => {
            if (res.ok) router.push("/login");
          })
        }
      >
        Chiqish
      </Button>
    </Card>
  );
}
