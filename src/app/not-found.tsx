import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className="mf-glass-panel w-full rounded-3xl border border-[var(--mf-border-strong)] p-8">
        <Sparkles
          className="mx-auto h-10 w-10 text-[var(--mf-gold-bright)]"
          aria-hidden="true"
        />
        <p className="mt-4 font-mono text-xs font-bold tracking-[0.25em] text-[var(--mf-gold)] uppercase">
          404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--mf-fg)]">
          Sahifa topilmadi
        </h1>
        <p className="mt-2 text-sm text-[var(--mf-fg-muted)]">
          Siz qidirgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-6 py-3 text-sm font-semibold text-[#041812] shadow-lg transition hover:brightness-105"
        >
          Bosh sahifaga qaytish
        </Link>
      </div>
    </div>
  );
}
