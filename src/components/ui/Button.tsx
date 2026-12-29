import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "gold" | "emerald" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: "border-transparent bg-gradient-to-r from-[#E8C868] via-[#D4AF37] to-[#C29727] text-[#041812] shadow-[0_8px_24px_rgba(212,175,55,0.28)] hover:brightness-105",
  emerald:
    "border-[var(--mf-border-strong)] bg-[var(--mf-emerald-accent)] text-[var(--mf-fg)] shadow-sm hover:bg-[#1E8F68]",
  outline:
    "border-[var(--mf-border-strong)] bg-[var(--mf-surface)]/70 text-[var(--mf-fg)] hover:border-[var(--mf-gold-bright)] hover:bg-[var(--mf-surface-muted)]",
  ghost:
    "border-transparent bg-transparent text-[var(--mf-fg-muted)] hover:bg-[var(--mf-surface-muted)]/70 hover:text-[var(--mf-fg)]",
  danger:
    "border-rose-400/35 bg-rose-900/60 text-rose-100 hover:bg-rose-800/80",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 rounded-xl px-3.5 text-xs gap-1.5",
  md: "h-10.5 rounded-xl px-4.5 text-sm gap-2",
  lg: "h-12 rounded-2xl px-6 text-sm gap-2.5",
};

export function Button({
  variant = "gold",
  size = "md",
  loading = false,
  disabled,
  leftIcon,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center border font-semibold transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
    </button>
  );
}
