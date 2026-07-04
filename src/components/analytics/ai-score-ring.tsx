/* ==================================================================
   AI Score Ring (SVG)
   ───────────────────
   A circular gauge that shows the AI Performance Score as a
   neon-cyan arc on a dark track. Includes the score number in the
   center with a subtle pulse glow.
   ================================================================== */

"use client";

import { useEffect, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AIScoreRingProps {
  score: number;           // 0–100
  size?: number;
  strokeWidth?: number;
  label?: string;
  change?: number;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AIScoreRing({
  score,
  size = 160,
  strokeWidth = 10,
  label = "AI Score",
  change,
  className = "",
}: AIScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;
  const center = size / 2;

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const duration = 1400;

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));
      if (progress < 1) raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const scoreColor =
    animatedScore >= 75
      ? { stroke: "rgba(34,211,238,0.9)", glow: "rgba(34,211,238,0.35)" }
      : animatedScore >= 55
        ? { stroke: "rgba(167,139,250,0.9)", glow: "rgba(167,139,250,0.3)" }
        : { stroke: "rgba(251,191,36,0.9)", glow: "rgba(251,191,36,0.25)" };

  return (
    <div
      className={`relative inline-flex flex-col items-center ${className}`}
    >
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <filter id="ringGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={scoreColor.stroke} />
              <stop offset="100%" stopColor="rgba(34,211,238,0.5)" />
            </linearGradient>
          </defs>

          {/* Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(51,65,85,0.4)"
            strokeWidth={strokeWidth}
          />

          {/* Score arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            filter="url(#ringGlow)"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-mono text-3xl font-bold"
            style={{ color: scoreColor.stroke }}
          >
            {animatedScore}
          </span>
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {label}
          </span>
        </div>
      </div>

      {/* Change indicator */}
      {change !== undefined && (
        <div
          className={`mt-2 flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
            change > 0
              ? "bg-emerald-500/10 text-emerald-400"
              : change < 0
                ? "bg-red-500/10 text-red-400"
                : "bg-slate-700/50 text-slate-400"
          }`}
        >
          {change > 0 ? "+" : ""}
          {change}%
          <span className="text-[10.5px] text-slate-500">vs last month</span>
        </div>
      )}
    </div>
  );
}