import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "gold" | "emerald" | "crimson" | "subtle";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  gold: "border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/15 text-[var(--mf-gold-bright)]",
  emerald: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
  crimson:
    "border-rose-400/35 bg-[var(--mf-cranberry-soft)] text-rose-200",
  subtle:
    "border-[var(--mf-border)] bg-[var(--mf-surface-muted)]/70 text-[var(--mf-fg-muted)]",
};

export function Badge({
  children,
  variant = "subtle",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
