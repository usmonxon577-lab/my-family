"use client";

import type { CSSProperties } from "react";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";

const BULB_COUNT = 22;

const BULB_COLORS = [
  { hex: "#F7E5A8", glow: "rgba(247, 229, 168, 0.72)" },
  { hex: "#D4AF37", glow: "rgba(212, 175, 55, 0.72)" },
  { hex: "#38C98F", glow: "rgba(56, 201, 143, 0.65)" },
  { hex: "#FFE49E", glow: "rgba(255, 228, 158, 0.75)" },
];

export function ChristmasLights() {
  const { effectsEnabled } = useFamilyPlatform();

  if (!effectsEnabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-6 w-full overflow-hidden border-b border-[var(--mf-border)]/40 bg-gradient-to-b from-[#041d15] to-transparent"
    >
      {/* Delicate gold garland wire */}
      <svg
        className="absolute inset-x-0 top-0 h-5 w-full text-[var(--mf-gold)]/35"
        preserveAspectRatio="none"
        viewBox="0 0 1200 24"
        fill="none"
      >
        <path
          d="M0 4 Q 75 20 150 4 T 300 4 T 450 4 T 600 4 T 750 4 T 900 4 T 1050 4 T 1200 4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      {/* Twinkling bulbs */}
      <div className="mx-auto flex max-w-7xl items-start justify-between px-4 sm:px-8">
        {Array.from({ length: BULB_COUNT }, (_, idx) => {
          const palette = BULB_COLORS[idx % BULB_COLORS.length]!;
          const dropOffset = idx % 2 === 0 ? "translate-y-1.5" : "translate-y-2.5";
          const style: CSSProperties = {
            backgroundColor: palette.hex,
            boxShadow: `0 0 12px 3px ${palette.glow}`,
            "--bulb-duration": `${2.4 + (idx % 5) * 0.45}s`,
            "--bulb-delay": `${(idx * 0.23) % 2.4}s`,
          } as CSSProperties;

          return (
            <div
              key={idx}
              className={`flex flex-col items-center ${dropOffset} ${idx > 11 ? "hidden sm:flex" : "flex"}`}
            >
              <span className="h-1.5 w-1.5 rounded-t-sm bg-[#8A6D22]" />
              <span
                className="mf-light-bulb h-2.5 w-2 rounded-full"
                style={style}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
