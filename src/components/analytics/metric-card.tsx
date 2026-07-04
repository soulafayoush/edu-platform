/* ==================================================================
   Metric Card
   ───────────
   Cyberpunk-styled KPI card with:
     - Dark glass-morphism background (bg-slate-900/80)
     - Cyan accent glow on top border
     - Animated number counter on mount
     - Sparkline or mini bar chart
     - Trend indicator (up/down arrow + percentage)
   ================================================================== */

"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import SparklineChart from "./sparkline-chart";
import NeonProgressBar from "./neon-progress-bar";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface MetricCardProps {
  label: string;
  value: number;
  formattedValue?: string;
  suffix?: string;          // e.g. "%", "ms"
  change?: number;          // percentage change, e.g. +14.3
  trend?: "up" | "down" | "stable";
  icon: ReactNode;
  sparklineData?: number[];
  /** For progress-bar style display (0–100) */
  progressBarValue?: number;
  /** Override the default progress bar color */
  barColor?: string;
  barGlow?: string;
  /** Subtitle / description line */
  subtitle?: string;
}

/* ------------------------------------------------------------------ */
/*  Animated counter hook                                              */
/* ------------------------------------------------------------------ */

function useAnimatedCounter(target: number, duration = 1200) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    startRef.current = performance.now();

    function tick(now: number) {
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return display;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function MetricCard({
  label,
  value,
  formattedValue,
  suffix = "",
  change,
  trend,
  icon,
  sparklineData,
  progressBarValue,
  barColor,
  barGlow,
  subtitle,
}: MetricCardProps) {
  const animatedValue = useAnimatedCounter(value);

  const displayValue = formattedValue
    ? formattedValue
    : animatedValue.toLocaleString() + suffix;

  const trendIcon = trend === "up"
    ? <TrendingUp size={14} />
    : trend === "down"
      ? <TrendingDown size={14} />
      : <Minus size={14} />;

  const trendColor = trend === "up"
    ? "text-emerald-400"
    : trend === "down"
      ? "text-red-400"
      : "text-slate-400";

  return (
    <div className="group relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 p-5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.08)]">
      {/* Top accent glow line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

      {/* Scanning beam (subtle) */}
      <div className="absolute inset-0 -translate-x-full animate-[scanBeam_4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-cyan-400/3 to-transparent" />

      <div className="relative z-10 space-y-3">
        {/* Header: icon + trend */}
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
            {icon}
          </div>

          {change !== undefined && (
            <div className={`flex items-center gap-1 text-[12px] font-semibold ${trendColor}`}>
              {trendIcon}
              <span>{change > 0 ? "+" : ""}{change}%</span>
            </div>
          )}
        </div>

        {/* Value */}
        <div>
          <p className="font-mono text-2xl font-bold tracking-tight text-white">
            {displayValue}
          </p>
          <p className="mt-0.5 text-[12px] font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
        </div>

        {/* Sparkline */}
        {sparklineData && sparklineData.length > 1 && (
          <SparklineChart data={sparklineData} width={180} height={40} />
        )}

        {/* Progress bar (for engagement / AI score) */}
        {progressBarValue !== undefined && (
          <NeonProgressBar
            value={progressBarValue}
            height={6}
            showLabel={false}
            colorClass={barColor || "bg-cyan-400"}
            glowClass={barGlow || "shadow-[0_0_10px_rgba(34,211,238,0.4)]"}
          />
        )}

        {/* Subtitle */}
        {subtitle && (
          <p className="text-[11.5px] leading-relaxed text-slate-500">{subtitle}</p>
        )}
      </div>
    </div>
  );
}