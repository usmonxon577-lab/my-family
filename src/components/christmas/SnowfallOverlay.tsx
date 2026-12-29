"use client";

import type { CSSProperties } from "react";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";

interface FlakeSpec {
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
  isGoldDust: boolean;
}

// Deterministic particle list avoids hydration mismatches on SSR/CSR
const SNOWFLAKES: FlakeSpec[] = Array.from({ length: 34 }, (_, i) => ({
  leftPercent: ((i * 29 + 7) % 97) + 1.5,
  sizePx: 3 + (i % 4) * 1.4,
  durationSec: 12 + (i % 7) * 2.2,
  delaySec: -((i * 1.37) % 16),
  driftPx: (i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 6),
  opacity: 0.24 + (i % 5) * 0.11,
  isGoldDust: i % 6 === 0,
}));

export function SnowfallOverlay() {
  const { effectsEnabled } = useFamilyPlatform();

  if (!effectsEnabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {SNOWFLAKES.map((flake, index) => {
        const style: CSSProperties = {
          left: `${flake.leftPercent}%`,
          top: "-12px",
          width: `${flake.sizePx}px`,
          height: `${flake.sizePx}px`,
          "--snow-duration": `${flake.durationSec}s`,
          "--snow-delay": `${flake.delaySec}s`,
          "--snow-drift": `${flake.driftPx}px`,
          "--snow-opacity": `${flake.opacity}`,
        } as CSSProperties;

        return (
          <span
            key={index}
            style={style}
            className={`mf-snowflake absolute rounded-full ${
              flake.isGoldDust
                ? "bg-[#F4DC95] shadow-[0_0_8px_rgba(244,220,149,0.75)]"
                : "bg-[#E9F5F0] shadow-[0_0_6px_rgba(233,245,240,0.5)]"
            }`}
          />
        );
      })}
    </div>
  );
}
