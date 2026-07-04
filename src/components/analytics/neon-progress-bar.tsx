/* ==================================================================
   Neon Progress Bar
   ─────────────────
   A cyberpunk-styled progress bar with a glowing cyan fill,
   animated shimmer scan-line, and optional label/value display.
   Zero external dependencies — pure CSS + React.
   ================================================================== */

"use client";

import { useEffect, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface NeonProgressBarProps {
  /** Current value (0–100) */
  value: number;
  /** Optional animated entrance (0 → value on mount) */
  animate?: boolean;
  /** Bar height in pixels */
  height?: number;
  /** Show percentage label on the right */
  showLabel?: boolean;
  /** Custom color class (default: cyan) */
  colorClass?: string;
  /** Glow color class for the fill */
  glowClass?: string;
  /** Additional CSS classes */
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function NeonProgressBar({
  value,
  animate = true,
  height = 8,
  showLabel = true,
  colorClass = "bg-cyan-400",
  glowClass = "shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  className = "",
}: NeonProgressBarProps) {
  const [current, setCurrent] = useState(animate ? 0 : value);

  useEffect(() => {
    if (!animate) return;
    const raf = requestAnimationFrame(() => setCurrent(value));
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, animate]);

  const clamped = Math.min(Math.max(current, 0), 100);

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Track */}
      <div
        className="relative flex-1 overflow-hidden rounded-full bg-slate-800/80"
        style={{ height }}
      >
        {/* Fill */}
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out ${colorClass} ${glowClass}`}
          style={{ width: `${clamped}%` }}
        >
          {/* Shimmer scan-line */}
          <div
            className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
            style={{
              animationDuration: "2.5s",
            }}
          />
        </div>

        {/* Subtle grid overlay on track */}
        <div
          className="absolute inset-0 rounded-full opacity-10"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(148,163,184,0.3) 4px, rgba(148,163,184,0.3) 5px)",
          }}
        />
      </div>

      {/* Label */}
      {showLabel && (
        <span className="min-w-[3.5rem] text-right font-mono text-[13px] font-semibold text-cyan-400">
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  );
}