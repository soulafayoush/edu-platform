"use client";

import { cn } from "@/lib/utils";

/* ==================================================================
   MediaSkeleton — High-Tech Glowing Skeleton Loader
   ───────────────────────────────────────────────
   A pulsing dark skeleton with layered neon glow borders and a
   scanning-line animation. The text overlay fades in/out.
   ================================================================== */

interface MediaSkeletonProps {
  /** "image" renders a 4:3 skeleton, "video" renders 9:16 */
  variant: "image" | "video";
  /** Optional custom overlay text */
  message?: string;
  className?: string;
}

export default function MediaSkeleton({
  variant,
  message = "AI Agent rendering media modules..",
  className,
}: MediaSkeletonProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-slate-800",
        "animate-pulse",
        variant === "image" ? "aspect-[4/3]" : "aspect-[9/16]",
        className
      )}
    >
      {/* ── Base dark fill ── */}
      <div className="absolute inset-0 bg-slate-900/80" />

      {/* ── Scanning line (top to bottom sweep) ── */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent 0%, transparent 45%, rgba(34,211,238,0.06) 49%, rgba(34,211,238,0.06) 51%, transparent 55%, transparent 100%)",
          backgroundSize: "100% 200%",
          animation: "skeleton-scan 2.5s linear infinite",
        }}
      />

      {/* ── Horizontal scan beam ── */}
      <div
        className="absolute left-0 right-0 h-px opacity-60"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(34,211,238,0.7), transparent)",
          animation: "skeleton-beam 2s ease-in-out infinite",
        }}
      />

      {/* ── Corner brackets (tech-frame aesthetic) ── */}
      <div className="absolute top-2 left-2 h-4 w-4 border-l-2 border-t-2 border-cyan-500/40 rounded-tl-sm" />
      <div className="absolute top-2 right-2 h-4 w-4 border-r-2 border-t-2 border-cyan-500/40 rounded-tr-sm" />
      <div className="absolute bottom-2 left-2 h-4 w-4 border-l-2 border-b-2 border-cyan-500/40 rounded-bl-sm" />
      <div className="absolute bottom-2 right-2 h-4 w-4 border-r-2 border-b-2 border-cyan-500/40 rounded-br-sm" />

      {/* ── Fake content lines (visual rhythm) ── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
        {/* Top bars */}
        <div className="h-2 w-3/4 rounded-full bg-slate-800/90" />
        <div className="h-2 w-1/2 rounded-full bg-slate-800/90" />

        {/* Center icon placeholder */}
        <div className="my-4 flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700/60 bg-slate-800/50">
          <div
            className="h-6 w-6 rounded-md bg-slate-700/80"
            style={{
              boxShadow: "0 0 12px rgba(34,211,238,0.15), inset 0 0 8px rgba(34,211,238,0.08)",
            }}
          />
        </div>

        {/* Bottom bars */}
        <div className="h-2 w-2/3 rounded-full bg-slate-800/90" />
        <div className="h-2 w-1/3 rounded-full bg-slate-800/90" />
      </div>

      {/* ── Neon text overlay ── */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center">
        <div
          className="rounded-md border border-cyan-500/20 bg-slate-950/90 px-4 py-2 backdrop-blur-sm"
          style={{
            boxShadow: "0 0 20px rgba(34,211,238,0.08), inset 0 0 20px rgba(34,211,238,0.03)",
            animation: "skeleton-text-pulse 2s ease-in-out infinite",
          }}
        >
          <div className="flex items-center gap-2">
            {/* Animated dots */}
            <span className="flex gap-0.5">
              <span
                className="inline-block h-1 w-1 rounded-full bg-cyan-400"
                style={{ animation: "skeleton-dot 1.4s ease-in-out infinite" }}
              />
              <span
                className="inline-block h-1 w-1 rounded-full bg-cyan-400"
                style={{ animation: "skeleton-dot 1.4s ease-in-out 0.2s infinite" }}
              />
              <span
                className="inline-block h-1 w-1 rounded-full bg-cyan-400"
                style={{ animation: "skeleton-dot 1.4s ease-in-out 0.4s infinite" }}
              />
            </span>

            <span
              className="text-[11px] font-medium tracking-wide text-cyan-400/90"
              style={{
                textShadow: "0 0 8px rgba(34,211,238,0.4)",
              }}
            >
              {message}
            </span>
          </div>
        </div>
      </div>

      {/* ── Outer neon border glow (subtle) ── */}
      <div
        className="pointer-events-none absolute inset-0 rounded-lg"
        style={{
          boxShadow:
            "inset 0 0 30px rgba(34,211,238,0.03), 0 0 15px rgba(34,211,238,0.04)",
          animation: "skeleton-border-glow 3s ease-in-out infinite",
        }}
      />
    </div>
  );
}

/* ==================================================================
   Keyframe styles
   ================================================================== */

export function MediaSkeletonStyles() {
  return (
    <style jsx global>{`
      @keyframes skeleton-scan {
        0%   { background-position: 0% -100%; }
        100% { background-position: 0% 200%; }
      }

      @keyframes skeleton-beam {
        0%   { top: -2px;  opacity: 0; }
        10%  { opacity: 0.7; }
        90%  { opacity: 0.7; }
        100% { top: calc(100% + 2px); opacity: 0; }
      }

      @keyframes skeleton-text-pulse {
        0%, 100% { opacity: 0.7; transform: translateY(0); }
        50%      { opacity: 1;   transform: translateY(-1px); }
      }

      @keyframes skeleton-dot {
        0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
        40%           { opacity: 1;   transform: scale(1.2); }
      }

      @keyframes skeleton-border-glow {
        0%, 100% { opacity: 0.5; }
        50%      { opacity: 1; }
      }
    `}</style>
  );
}