import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  as = "h2",
  action,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  const HeadingTag = as;

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        centered
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="max-w-2xl">
        {eyebrow ? (
          <p
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--mf-gold)]",
              centered ? "justify-center" : ""
            )}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{eyebrow}</span>
          </p>
        ) : null}
        <HeadingTag className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--mf-fg)] sm:text-4xl">
          {title}
        </HeadingTag>
        {subtitle ? (
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--mf-fg-muted)] sm:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
