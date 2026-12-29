"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#f4dc95", "#d4af37", "#38c98f", "#ff6b7a", "#ffffff"];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

/** Butun ekran bo‘ylab salyut; `durationMs` dan keyin to‘xtaydi. */
export function Fireworks({ durationMs = 4000 }: { durationMs?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let sparks: Spark[] = [];
    let frame = 0;
    let tick = 0;
    const started = performance.now();

    function burst() {
      const x = canvas!.width * (0.15 + Math.random() * 0.7);
      const y = canvas!.height * (0.1 + Math.random() * 0.45);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]!;
      for (let i = 0; i < 70; i += 1) {
        const angle = (Math.PI * 2 * i) / 70;
        const speed = 1.5 + Math.random() * 4.5;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
      }
    }

    function draw(now: number) {
      context!.clearRect(0, 0, canvas!.width, canvas!.height);
      const active = now - started < durationMs;
      if (active && tick % 22 === 0) burst();
      tick += 1;
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.vx *= 0.98;
        s.life -= 0.014;
        context!.globalAlpha = Math.max(0, s.life);
        context!.fillStyle = s.color;
        context!.fillRect(s.x, s.y, 3, 3);
      }
      if (active || sparks.length > 0) frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [durationMs]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]" />;
}
