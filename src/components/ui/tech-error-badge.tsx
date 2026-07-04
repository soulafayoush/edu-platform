/* ==================================================================
   TechErrorBadge — Cyberpunk-styled fallback notification
   ────────────────────────────────────────────────────────
   Renders when a service returned mode: "fallback" — meaning
   the live API failed but the system recovered with mock data.

   Severity-based color coding:
     auth       → amber/amber    (key invalid)
     rate_limit → amber/amber    (throttled)
     timeout    → orange/orange  (slow upstream)
     network    → red/red        (unreachable)
     server     → red/red        (5xx upstream)
     parse      → violet/violet  (malformed response)
     unknown    → slate/slate    (catch-all)

   Design:
     - Thin 1px border with matching glow
     - Small pulsing dot (dot-pulse animation)
     - Monospace error message in muted text
     - Icon per severity (Lucide-style inline SVG)
     - Compact: 1 line on desktop, 2 lines on mobile
     - Zero layout shift: always renders, visibility controlled by data
   ================================================================== */

"use client";

import React from "react";

/* ------------------------------------------------------------------
   Types — mirrors the ServiceError from service-result.ts
------------------------------------------------------------------ */

export interface FallbackMeta {
  mode: "live" | "mock" | "fallback";
  error?: {
    severity: "auth" | "rate_limit" | "timeout" | "network" | "server" | "parse" | "unknown";
    message: string;
    provider: string;
  };
}

interface TechErrorBadgeProps {
  meta: FallbackMeta;
  /** Additional context label (e.g. "AI Text Generation", "Image Render") */
  label?: string;
  /** "compact" = single line, no icon. "full" = icon + message. Default: "full" */
  variant?: "compact" | "full";
  /** CSS class for the outer wrapper */
  className?: string;
}

/* ------------------------------------------------------------------
   Severity config
------------------------------------------------------------------ */

const SEVERITY_CONFIG = {
  auth: {
    icon: ShieldExclamationSVG,
    border: "border-amber-500/30",
    bg: "bg-amber-950/40",
    text: "text-amber-400",
    dot: "bg-amber-400",
    glow: "shadow-[0_0_12px_rgba(245,158,11,0.15)]",
    label: "AUTH ERROR",
  },
  rate_limit: {
    icon: ClockSVG,
    border: "border-amber-500/25",
    bg: "bg-amber-950/30",
    text: "text-amber-300",
    dot: "bg-amber-300",
    glow: "shadow-[0_0_10px_rgba(252,211,77,0.12)]",
    label: "RATE LIMITED",
  },
  timeout: {
    icon: ClockSVG,
    border: "border-orange-500/30",
    bg: "bg-orange-950/35",
    text: "text-orange-400",
    dot: "bg-orange-400",
    glow: "shadow-[0_0_12px_rgba(249,115,22,0.15)]",
    label: "TIMEOUT",
  },
  network: {
    icon: WifiOffSVG,
    border: "border-red-500/30",
    bg: "bg-red-950/35",
    text: "text-red-400",
    dot: "bg-red-400",
    glow: "shadow-[0_0_12px_rgba(239,68,68,0.15)]",
    label: "NETWORK ERROR",
  },
  server: {
    icon: ServerCrashSVG,
    border: "border-red-500/25",
    bg: "bg-red-950/30",
    text: "text-red-300",
    dot: "bg-red-300",
    glow: "shadow-[0_0_10px_rgba(252,165,165,0.12)]",
    label: "SERVER ERROR",
  },
  parse: {
    icon: CodeWarningSVG,
    border: "border-violet-500/30",
    bg: "bg-violet-950/35",
    text: "text-violet-400",
    dot: "bg-violet-400",
    glow: "shadow-[0_0_12px_rgba(139,92,246,0.15)]",
    label: "PARSE ERROR",
  },
  unknown: {
    icon: AlertTriangleSVG,
    border: "border-slate-500/30",
    bg: "bg-slate-900/50",
    text: "text-slate-400",
    dot: "bg-slate-500",
    glow: "shadow-none",
    label: "ERROR",
  },
} as const;

/* ==================================================================
   Component
   ================================================================== */

export function TechErrorBadge({
  meta,
  label,
  variant = "full",
  className = "",
}: TechErrorBadgeProps) {
  /* ── Nothing to show if live or no error ── */
  if (meta.mode === "live" || !meta.error) return null;

  const config = SEVERITY_CONFIG[meta.error.severity];
  const Icon = config.icon;

  /* ── Mock mode (no API key configured) — show a softer demo badge ── */
  if (meta.mode === "mock") {
    return (
      <div
        className={`
          inline-flex items-center gap-2 px-3 py-1.5 rounded-md
          border border-cyan-500/20 bg-cyan-950/30
          ${className}
        `}
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-50" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500" />
        </span>
        <span className="text-xs font-mono text-cyan-400/80 tracking-wider uppercase">
          Demo Mode
        </span>
        {label && (
          <span className="text-xs text-cyan-600/60 font-mono">
            — {label}
          </span>
        )}
      </div>
    );
  }

  /* ── Fallback mode (API key existed but call failed) ── */
  if (variant === "compact") {
    return (
      <div
        className={`
          inline-flex items-center gap-2 px-2.5 py-1 rounded
          border ${config.border} ${config.bg} ${config.glow}
          ${className}
        `}
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-40" />
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${config.dot}`} />
        </span>
        <span className={`text-[10px] font-mono ${config.text} tracking-widest uppercase`}>
          {config.label}
        </span>
        <span className="text-[10px] font-mono text-slate-600">
          mock fallback active
        </span>
      </div>
    );
  }

  /* ── Full variant ── */
  return (
    <div
      className={`
        relative overflow-hidden rounded-lg
        border ${config.border} ${config.bg} ${config.glow}
        ${className}
      `}
    >
      {/* Scan-line accent at top */}
      <div
        className={`
          absolute top-0 left-0 right-0 h-px
          bg-gradient-to-r from-transparent via-${config.dot.replace("bg-", "")} to-transparent opacity-30
        `}
        style={{
          background: `linear-gradient(90deg, transparent, ${
            meta.error.severity === "auth"
              ? "rgba(245,158,11,0.4)"
              : meta.error.severity === "network" || meta.error.severity === "server"
                ? "rgba(239,68,68,0.4)"
                : meta.error.severity === "timeout"
                  ? "rgba(249,115,22,0.4)"
                  : meta.error.severity === "parse"
                    ? "rgba(139,92,246,0.4)"
                    : "rgba(148,163,184,0.3)"
          }, transparent)`,
        }}
      />

      <div className="flex items-start gap-3 px-3.5 py-2.5">
        {/* Icon */}
        <div className={`mt-0.5 flex-shrink-0 ${config.text}`}>
          <Icon className="w-4 h-4" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full ${config.dot} opacity-40`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${config.dot}`}
              />
            </span>
            <span
              className={`text-[11px] font-mono font-semibold ${config.text} tracking-widest uppercase`}
            >
              {config.label}
            </span>
            {label && (
              <span className="text-[10px] text-slate-600 font-mono">
                / {label}
              </span>
            )}
          </div>

          {/* Error message */}
          <p className="text-xs font-mono text-slate-400 leading-relaxed break-words">
            {meta.error.message}
          </p>

          {/* Provider tag */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-slate-600 uppercase tracking-wider">
              Provider:
            </span>
            <span
              className={`
                inline-flex items-center px-1.5 py-0.5 rounded text-[10px]
                font-mono font-medium tracking-wide uppercase
                border ${config.border} ${config.text}
              `}
            >
              {meta.error.provider}
            </span>
            <span className="text-[10px] font-mono text-slate-700 ml-auto">
              Fallback data loaded successfully
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================================================================
   Inline SVG Icons (zero external deps)
   ================================================================== */

function ShieldExclamationSVG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function ClockSVG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function WifiOffSVG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
      <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
      <path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
      <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
      <line x1="12" y1="20" x2="12.01" y2="20" />
    </svg>
  );
}

function ServerCrashSVG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
      <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
      <line x1="6" y1="6" x2="6.01" y2="6" />
      <line x1="6" y1="18" x2="6.01" y2="18" />
      <path d="M15 13v-2" />
      <path d="M15 18h.01" />
    </svg>
  );
}

function CodeWarningSVG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
      <line x1="14" y1="4" x2="10" y2="20" />
    </svg>
  );
}

function AlertTriangleSVG({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}