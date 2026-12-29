import { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { FestiveBackground } from "@/components/christmas/FestiveBackground";
import { SnowfallOverlay } from "@/components/christmas/SnowfallOverlay";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FamilyPlatformProvider } from "@/components/providers/FamilyPlatformProvider";
import { buildSafeSnapshotForRequest } from "@/lib/session";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-mf-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mf-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-mf-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MY FAMILY — Oilaviy Yangi yil sovg‘alari platformasi",
  description:
    "Luxury Emerald & Gold oilaviy Yangi yil sovg‘alari, Wishlist, Reveal va Xotiralar platformasi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#031711",
};

function ShellFallback() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-20 border-b border-[var(--mf-border)] bg-[#031711]/90" />
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--mf-gold)] border-t-transparent" />
      </main>
    </div>
  );
}

async function PlatformShell({ children }: { children: ReactNode }) {
  const { locale, effectsEnabled, snapshot } =
    await buildSafeSnapshotForRequest();

  return (
    <FamilyPlatformProvider
      initialSnapshot={snapshot}
      initialLocale={locale}
      initialEffectsEnabled={effectsEnabled}
    >
      <FestiveBackground />
      <SnowfallOverlay />
      <div className="relative z-20 flex min-h-screen flex-col">
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </FamilyPlatformProvider>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uz"
      className={`${cormorant.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[var(--mf-gold)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#041812]"
        >
          Asosiy tarkibga o‘tish
        </a>
        <Suspense fallback={<ShellFallback />}>
          <PlatformShell>{children}</PlatformShell>
        </Suspense>
      </body>
    </html>
  );
}
