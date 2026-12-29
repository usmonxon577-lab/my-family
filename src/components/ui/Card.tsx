import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  highlighted?: boolean;
}

export function Card({
  children,
  className,
  highlighted = false,
}: CardProps) {
  return (
    <div
      className={cn(
        "mf-glass-panel rounded-3xl border p-6 transition-all duration-300",
        highlighted
          ? "border-[var(--mf-border-strong)] shadow-[0_24px_60px_rgba(212,175,55,0.12)]"
          : "border-[var(--mf-border)]",
        className
      )}
    >
      {children}
    </div>
  );
}
