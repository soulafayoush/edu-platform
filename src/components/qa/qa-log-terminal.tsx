"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import {
  Terminal,
  Bot,
  User,
  SendHorizontal,
  Paperclip,
  ShieldCheck,
  AlertCircle,
  Clock,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ==================================================================
   Types
   ================================================================== */

export interface QALogEntry {
  id: string;
  type: "student" | "ai_response" | "system";
  content: string;
  timestamp: string;          // ISO string
  /** The student's original question (only on ai_response) */
  question?: string;
  studentName?: string;
  /** Confidence score 0-100 (only on ai_response) */
  confidence?: number;
  /** Sources cited */
  sources?: string[];
}

/* ==================================================================
   QALogTerminal — Server Log Terminal Interface
   ────────────────────────────────────────────
   A terminal-style chat/log viewer where:
     - Student questions appear in crisp white with monospace font
     - AI responses are in emerald-bordered containers
     - System messages are dimmed
   ================================================================== */

interface QALogTerminalProps {
  entries: QALogEntry[];
  className?: string;
  /** Show input bar at the bottom */
  showInput?: boolean;
  /** Callback when user submits a question */
  onSend?: (message: string) => void;
  onAttach?: () => void;
  sending?: boolean;
}

/* ── ANSI-style timestamp ── */
function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  const s = d.getSeconds().toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/* ================================================================== */

export default function QALogTerminal({
  entries,
  className,
  showInput = true,
  onSend,
  onAttach,
  sending = false,
}: QALogTerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");

  /* Auto-scroll to bottom on new entries */
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  /* ── Send handler ── */
  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    onSend?.(trimmed);
    setInput("");
    inputRef.current?.focus();
  }, [input, sending, onSend]);

  /* ── Enter key ── */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  /* ── Stats from entries ── */
  const stats = useMemo(() => {
    const total = entries.filter((e) => e.type === "student").length;
    const answered = entries.filter((e) => e.type === "ai_response").length;
    const avgConfidence =
      entries.filter((e) => e.confidence != null).length > 0
        ? Math.round(
            entries
              .filter((e) => e.confidence != null)
              .reduce((sum, e) => sum + (e.confidence ?? 0), 0) /
              entries.filter((e) => e.confidence != null).length
          )
        : 0;
    return { total, answered, avgConfidence };
  }, [entries]);

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950",
        "shadow-2xl shadow-black/50",
        className
      )}
    >
      {/* ── Terminal title bar ── */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {/* Traffic lights */}
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
          </span>

          <span className="text-[12px] font-mono font-medium text-slate-500">
            qa-log-terminal
          </span>

          {/* Blinking cursor */}
          <span className="inline-block h-3 w-0.5 animate-pulse bg-emerald-400/70" />
        </div>

        {/* Live stats */}
        <div className="flex items-center gap-3">
          <span className="text-[10.5px] font-mono text-slate-600">
            QUERIES: <span className="text-slate-400">{stats.total}</span>
          </span>
          <span className="text-[10.5px] font-mono text-slate-600">
            RESOLVED: <span className="text-emerald-500/80">{stats.answered}</span>
          </span>
          {stats.avgConfidence > 0 && (
            <span className="text-[10.5px] font-mono text-slate-600">
              AVG CONF: <span className="text-cyan-400/80">{stats.avgConfidence}%</span>
            </span>
          )}
        </div>
      </div>

      {/* ── Log area (scrollable) ── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-5 space-y-1
          font-mono text-[13px] leading-relaxed
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-slate-800
          [&::-webkit-scrollbar-thumb]:rounded-full
        "
      >
        {/* ── Welcome line ── */}
        <div className="py-2 text-slate-600 text-[12px]">
          <span className="text-emerald-500/50">$</span> edu-qa-agent{" "}
          <span className="text-slate-700">--session initialized--</span>
        </div>

        {entries.map((entry) => (
          <LogEntry key={entry.id} entry={entry} />
        ))}

        {/* ── Blinking prompt at bottom ── */}
        {showInput && (
          <div className="flex items-center gap-1.5 pt-2 text-slate-600 text-[12px]">
            <span className="text-emerald-500/50">$</span>
            <span className="inline-block h-3.5 w-1.5 animate-pulse bg-emerald-400/50" />
          </div>
        )}
      </div>

      {/* ── Input bar ── */}
      {showInput && (
        <div className="border-t border-slate-800/80 bg-slate-900/30 p-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800/60 bg-slate-900/50 px-3 py-2 transition-colors focus-within:border-cyan-500/30 focus-within:shadow-[0_0_15px_rgba(34,211,238,0.05)]">
            {/* Prompt symbol */}
            <span className="text-emerald-500/60 text-[13px] font-mono select-none">$</span>

            {/* Input */}
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a student query..."
              disabled={sending}
              className="flex-1 bg-transparent text-[13px] font-mono text-slate-200 placeholder-slate-600 outline-none disabled:opacity-50"
            />

            {/* Attach */}
            {onAttach && (
              <button
                onClick={onAttach}
                className="rounded-md p-1.5 text-slate-600 transition-colors hover:bg-slate-800 hover:text-slate-300"
                title="Attach file"
              >
                <Paperclip size={15} />
              </button>
            )}

            {/* Send */}
            <button
              onClick={handleSend}
              disabled={!input.trim() || sending}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md transition-all duration-200",
                input.trim() && !sending
                  ? "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 hover:shadow-[0_0_12px_rgba(34,211,238,0.15)] active:scale-95"
                  : "text-slate-700"
              )}
            >
              <SendHorizontal size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================================================================
   LogEntry — Single log line renderer
   ================================================================== */

function LogEntry({ entry }: { entry: QALogEntry }) {
  const ts = formatTimestamp(entry.timestamp);

  /* ── System message ── */
  if (entry.type === "system") {
    return (
      <div className="flex items-start gap-2 py-1.5">
        <span className="shrink-0 text-[11px] text-slate-700 font-mono w-14 select-none">
          {ts}
        </span>
        <span className="text-[12px] text-slate-600 italic">{entry.content}</span>
      </div>
    );
  }

  /* ── Student question (terminal log style) ── */
  if (entry.type === "student") {
    return (
      <div className="group flex items-start gap-2 py-1.5 rounded-md px-1 -mx-1 transition-colors hover:bg-slate-900/40">
        <span className="shrink-0 text-[11px] text-slate-700 font-mono w-14 select-none">
          {ts}
        </span>
        <User size={13} className="shrink-0 mt-0.5 text-slate-500" />
        <div className="min-w-0 flex-1">
          {entry.studentName && (
            <span className="text-[11px] text-cyan-500/60 mr-1.5">
              [{entry.studentName}]
            </span>
          )}
          <span className="text-white font-mono">{entry.content}</span>
        </div>
      </div>
    );
  }

  /* ── AI response (emerald-bordered container) ── */
  if (entry.type === "ai_response") {
    return (
      <div className="my-3 ml-14 mr-1">
        {/* Response container */}
        <div
          className="relative rounded-lg border border-emerald-500/20 bg-emerald-950/10 p-4
            transition-colors hover:border-emerald-500/30"
          style={{
            boxShadow: "inset 0 0 30px rgba(16,185,129,0.02), 0 0 1px rgba(16,185,129,0.1)",
          }}
        >
          {/* ── Header: bot icon + timestamp + confidence ── */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                className="flex h-6 w-6 items-center justify-center rounded-md"
                style={{
                  background: "rgba(16,185,129,0.1)",
                  boxShadow: "0 0 10px rgba(16,185,129,0.08)",
                }}
              >
                <Bot size={13} className="text-emerald-400" />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-500/70">
                AI Agent
              </span>
              <ShieldCheck size={12} className="text-emerald-500/40" />
            </div>

            <div className="flex items-center gap-3">
              {entry.confidence != null && (
                <span className="flex items-center gap-1 text-[10.5px] font-mono">
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-medium",
                      entry.confidence >= 80
                        ? "bg-emerald-500/10 text-emerald-400"
                        : entry.confidence >= 50
                        ? "bg-amber-500/10 text-amber-400"
                        : "bg-red-500/10 text-red-400"
                    )}
                  >
                    {entry.confidence}% conf
                  </span>
                </span>
              )}
              <span className="flex items-center gap-1 text-[10.5px] font-mono text-slate-600">
                <Clock size={10} />
                {ts}
              </span>
            </div>
          </div>

          {/* ── Referenced question ── */}
          {entry.question && (
            <div className="mb-3 flex items-start gap-2 rounded-md bg-slate-900/40 px-3 py-2">
              <ChevronRight size={13} className="shrink-0 mt-0.5 text-slate-600" />
              <p className="text-[12.5px] text-slate-400 leading-relaxed">
                {entry.question}
              </p>
            </div>
          )}

          {/* ── Response body ── */}
          <p className="text-[13px] text-slate-300 leading-[1.75] whitespace-pre-wrap">
            {entry.content}
          </p>

          {/* ── Sources ── */}
          {entry.sources && entry.sources.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {entry.sources.map((src, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/15 bg-emerald-500/5 px-2 py-0.5 text-[10.5px] font-mono text-emerald-500/60"
                >
                  <span className="h-1 w-1 rounded-full bg-emerald-400/50" />
                  {src}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}