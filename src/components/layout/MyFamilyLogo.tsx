import Link from "next/link";
import { cn } from "@/lib/utils";

interface MyFamilyLogoProps {
  href?: string;
  compact?: boolean;
  subtitle?: string;
  className?: string;
}

export function MyFamilyLogo({
  href = "/",
  compact = false,
  subtitle,
  className,
}: MyFamilyLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-3 group", className)}>
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--mf-border-strong)] bg-gradient-to-br from-[#0E4A37] to-[#031711] shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 40 40"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mfGold" x1="8" y1="5" x2="32" y2="35" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F9E7B2" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#A67C21" />
            </linearGradient>
          </defs>
          <path
            d="M20 5L21.9 9.7L27 10.1L23.1 13.4L24.3 18.4L20 15.7L15.7 18.4L16.9 13.4L13 10.1L18.1 9.7L20 5Z"
            fill="url(#mfGold)"
          />
          <rect
            x="9.5"
            y="19"
            width="21"
            height="14.5"
            rx="3"
            stroke="url(#mfGold)"
            strokeWidth="1.9"
          />
          <path
            d="M8.5 19H31.5V23.2H8.5V19Z"
            fill="url(#mfGold)"
            fillOpacity="0.22"
            stroke="url(#mfGold)"
            strokeWidth="1.5"
          />
          <path d="M20 19V33.5" stroke="url(#mfGold)" strokeWidth="1.9" />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span className="mf-gold-text font-serif text-xl font-bold tracking-[0.14em] sm:text-2xl">
          MY FAMILY
        </span>
        {!compact && subtitle ? (
          <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--mf-fg-muted)] sm:block">
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="focus-visible:rounded-xl">
      {content}
    </Link>
  );
}
