/* ==================================================================
   AI Breakdown Bars
   ──────────────────
   Horizontal grouped bar chart showing the breakdown of the overall
   AI Performance Score into its sub-components.
   Cyberpunk styled with dark tracks and neon fills.
   ================================================================== */

"use client";

interface BreakdownItem {
  label: string;
  value: number;
  max: number;
  color: string;
  glow: string;
  weight: string;
}

interface AIBreakdownBarsProps {
  className?: string;
}

const BREAKDOWN: BreakdownItem[] = [
  {
    label: "Student Engagement",
    value: 78,
    max: 100,
    color: "bg-cyan-400",
    glow: "shadow-[0_0_10px_rgba(34,211,238,0.35)]",
    weight: "25%",
  },
  {
    label: "Quiz Pass Rate",
    value: 71,
    max: 100,
    color: "bg-emerald-400",
    glow: "shadow-[0_0_10px_rgba(52,211,153,0.3)]",
    weight: "25%",
  },
  {
    label: "Content Quality",
    value: 86,
    max: 100,
    color: "bg-violet-400",
    glow: "shadow-[0_0_10px_rgba(167,139,250,0.3)]",
    weight: "20%",
  },
  {
    label: "Impressions Reach",
    value: 68,
    max: 100,
    color: "bg-amber-400",
    glow: "shadow-[0_0_10px_rgba(251,191,36,0.25)]",
    weight: "30%",
  },
];

export default function AIBreakdownBars({ className = "" }: AIBreakdownBarsProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 p-5 backdrop-blur-sm ${className}`}
    >
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />

      <h3 className="text-[14px] font-semibold text-white">Score Breakdown</h3>
      <p className="mt-0.5 mb-5 text-[12px] text-slate-500">
        How the composite AI Performance Score is calculated
      </p>

      <div className="space-y-4">
        {BREAKDOWN.map((item) => (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${item.color} ${item.glow}`}
                />
                <span className="text-[12.5px] font-medium text-slate-300">
                  {item.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
                  weight: {item.weight}
                </span>
                <span className="font-mono text-[13px] font-bold text-white">
                  {item.value}
                </span>
              </div>
            </div>

            {/* Bar */}
            <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-800/80">
              <div
                className={`absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out ${item.color} ${item.glow}`}
                style={{ width: `${item.value}%` }}
              >
                {/* Shimmer */}
                <div
                  className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  style={{ animationDuration: "3s" }}
                />
              </div>

              {/* Grid lines */}
              <div
                className="absolute inset-0 rounded-full opacity-10"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(148,163,184,0.25) 4px, rgba(148,163,184,0.25) 5px)",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}