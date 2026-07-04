/* ==================================================================
   Impressions Area Chart (Pure SVG)
   ─────────────────────────────────
   A 30-day impressions chart rendered entirely in SVG.
   Cyberpunk theme: dark grid, cyan area fill with glow,
   vertical scan line, and tooltip-on-hover dots.
   Zero dependencies.
   ================================================================== */

"use client";

import { useState, useMemo } from "react";
import type { DailyImpression } from "@/lib/mock-analytics";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ImpressionsChartProps {
  data: DailyImpression[];
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const PADDING = { top: 20, right: 16, bottom: 36, left: 52 };
const CHART_W = 720;
const CHART_H = 220;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ImpressionsChart({ data, className = "" }: ImpressionsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const { points, areaPath, linePath, yTicks, xLabels, maxX, maxY } = useMemo(() => {
    const plotW = CHART_W - PADDING.left - PADDING.right;
    const plotH = CHART_H - PADDING.top - PADDING.bottom;
    const maxImp = Math.max(...data.map((d) => d.impressions));
    const maxYVal = Math.ceil(maxImp / 1000) * 1000;

    const pts = data.map((d, i) => ({
      x: PADDING.left + (i / (data.length - 1)) * plotW,
      y: PADDING.top + (1 - d.impressions / maxYVal) * plotH,
      ...d,
    }));

    const line = pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${PADDING.top + plotH} L ${PADDING.left} ${PADDING.top + plotH} Z`;

    // Y-axis ticks (5 levels)
    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const val = (maxYVal / 4) * i;
      const y = PADDING.top + (1 - val / maxYVal) * plotH;
      return { val, y, label: formatNumber(val) };
    });

    // X-axis labels (every 5 days)
    const xLabels = data
      .filter((_, i) => i % 5 === 0 || i === data.length - 1)
      .map((d, _, arr) => {
        const idx = data.indexOf(d);
        const x = PADDING.left + (idx / (data.length - 1)) * plotW;
        const dateStr = new Date(d.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        return { x, label: dateStr };
      });

    return {
      points: pts,
      areaPath: area,
      linePath: line,
      yTicks,
      xLabels,
      maxX: CHART_W,
      maxY: CHART_H,
    };
  }, [data]);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 p-5 backdrop-blur-sm ${className}`}
    >
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-[14px] font-semibold text-white">Impressions Over Time</h3>
          <p className="mt-0.5 text-[12px] text-slate-500">Last 30 days — AI-generated content reach</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
          <span className="text-[11px] font-medium text-slate-400">Impressions</span>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${maxX} ${maxY}`}
          className="w-full min-w-[500px]"
          fill="none"
        >
          <defs>
            {/* Area gradient */}
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(34,211,238,0.18)" />
              <stop offset="100%" stopColor="rgba(34,211,238,0)" />
            </linearGradient>
            {/* Glow filter */}
            <filter id="lineGlow">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines (horizontal) */}
          {yTicks.map((tick) => (
            <line
              key={tick.val}
              x1={PADDING.left}
              y1={tick.y}
              x2={maxX - PADDING.right}
              y2={tick.y}
              stroke="rgba(148,163,184,0.08)"
              strokeWidth={1}
            />
          ))}

          {/* Y-axis labels */}
          {yTicks.map((tick) => (
            <text
              key={tick.val}
              x={PADDING.left - 8}
              y={tick.y + 4}
              textAnchor="end"
              fill="rgba(148,163,184,0.5)"
              fontSize={10}
              fontFamily="monospace"
            >
              {tick.label}
            </text>
          ))}

          {/* X-axis labels */}
          {xLabels.map((xl, i) => (
            <text
              key={i}
              x={xl.x}
              y={maxY - 8}
              textAnchor="middle"
              fill="rgba(148,163,184,0.4)"
              fontSize={10}
              fontFamily="monospace"
            >
              {xl.label}
            </text>
          ))}

          {/* Area fill */}
          <path d={areaPath} fill="url(#areaGrad)" />

          {/* Line stroke with glow */}
          <path
            d={linePath}
            stroke="rgba(34,211,238,0.85)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#lineGlow)"
          />

          {/* Hover crosshair + dot */}
          {hoveredIdx !== null && points[hoveredIdx] && (
            <g>
              {/* Vertical line */}
              <line
                x1={points[hoveredIdx].x}
                y1={PADDING.top}
                x2={points[hoveredIdx].x}
                y2={maxY - PADDING.bottom}
                stroke="rgba(34,211,238,0.25)"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
              {/* Dot */}
              <circle
                cx={points[hoveredIdx].x}
                cy={points[hoveredIdx].y}
                r={5}
                fill="rgba(34,211,238,0.9)"
                stroke="rgba(15,23,42,0.8)"
                strokeWidth={2}
              />
            </g>
          )}

          {/* Invisible hit areas for hover */}
          {points.map((p, i) => (
            <rect
              key={i}
              x={p.x - (CHART_W - PADDING.left - PADDING.right) / (data.length * 2)}
              y={PADDING.top}
              width={(CHART_W - PADDING.left - PADDING.right) / data.length}
              height={maxY - PADDING.top - PADDING.bottom}
              fill="transparent"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}
        </svg>
      </div>

      {/* Tooltip */}
      {hoveredIdx !== null && points[hoveredIdx] && (
        <div className="absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-lg border border-cyan-500/30 bg-slate-800/95 px-3 py-2 text-center shadow-[0_0_16px_rgba(34,211,238,0.12)] backdrop-blur-sm">
          <p className="font-mono text-[13px] font-bold text-white">
            {points[hoveredIdx].impressions.toLocaleString()}
          </p>
          <p className="text-[10.5px] text-slate-400">
            {new Date(points[hoveredIdx].date).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
      )}
    </div>
  );
}