import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const FIELD_BASE_CLASSES =
  "w-full rounded-xl border border-[var(--mf-border)] bg-[var(--mf-bg-deep)]/85 px-3.5 py-2.5 text-sm text-[var(--mf-fg)] placeholder:text-[var(--mf-fg-subtle)] transition-colors focus:border-[var(--mf-gold-bright)] focus:outline-none";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string;
}

export function Input({ id, label, hint, className, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--mf-gold-bright)]/90"
      >
        {label}
      </label>
      <input id={id} className={cn(FIELD_BASE_CLASSES, className)} {...props} />
      {hint ? (
        <p className="text-xs text-[var(--mf-fg-subtle)]">{hint}</p>
      ) : null}
    </div>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
}

export function TextArea({ id, label, className, ...props }: TextAreaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--mf-gold-bright)]/90"
      >
        {label}
      </label>
      <textarea
        id={id}
        className={cn(FIELD_BASE_CLASSES, "min-h-[88px] resize-y", className)}
        {...props}
      />
    </div>
  );
}
