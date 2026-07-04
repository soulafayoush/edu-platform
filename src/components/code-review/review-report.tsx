/* ==================================================================
   Review Report Component
   ────────────────────────
   The high-tech instructor preview panel showing the full AI code
   review report. Features:
     - Animated score ring + grade badge
     - 5 category radar-style horizontal bars
     - Findings list with severity badges, expand/collapse
     - Before/After code diff blocks
     - Strengths & Improvements sections
     - Instructor-only note (hidden from student view)
     - Approve / Reject / Request Revision action bar
   ================================================================== */

"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Info,
  ShieldCheck,
  Eye,
  Zap,
  Code2,
  FileCode,
  Lightbulb,
  MessageSquare,
  Clock,
  Sparkles,
} from "lucide-react";
import type { CodeReviewReport, Finding, Severity, CategoryScore } from "@/server/validations/code-review.validation";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReviewReportProps {
  report: CodeReviewReport;
  studentName: string;
  language: string;
  isMock: boolean;
  onAction: (action: "approve" | "reject" | "revision", comment?: string) => void;
  onBack: () => void;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function severityConfig(sev: Severity) {
  switch (sev) {
    case "critical":
      return {
        label: "Critical",
        icon: <XCircle size={14} />,
        color: "text-red-400",
        bg: "bg-red-500/10",
        border: "border-red-500/20",
        dot: "bg-red-400",
        glow: "shadow-[0_0_8px_rgba(248,113,113,0.2)]",
      };
    case "warning":
      return {
        label: "Warning",
        icon: <AlertTriangle size={14} />,
        color: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        dot: "bg-amber-400",
        glow: "",
      };
    case "info":
      return {
        label: "Info",
        icon: <Info size={14} />,
        color: "text-slate-400",
        bg: "bg-slate-500/10",
        border: "border-slate-500/20",
        dot: "bg-slate-400",
        glow: "",
      };
    case "success":
      return {
        label: "Good",
        icon: <CheckCircle2 size={14} />,
        color: "text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        dot: "bg-emerald-400",
        glow: "",
      };
  }
}

function categoryIcon(cat: string) {
  switch (cat) {
    case "clean-code": return <Code2 size={14} />;
    case "performance": return <Zap size={14} />;
    case "accessibility": return <Eye size={14} />;
    case "security": return <ShieldCheck size={14} />;
    case "best-practices": return <FileCode size={14} />;
    default: return <Code2 size={14} />;
  }
}

function scoreBarColor(score: number) {
  if (score >= 80) return "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.35)]";
  if (score >= 60) return "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.25)]";
  if (score >= 40) return "bg-amber-400";
  return "bg-red-400";
}

function gradeColor(grade: string) {
  if (grade.startsWith("A")) return "text-cyan-400 border-cyan-500/30 bg-cyan-500/10";
  if (grade.startsWith("B")) return "text-violet-400 border-violet-500/30 bg-violet-500/10";
  if (grade.startsWith("C")) return "text-amber-400 border-amber-500/30 bg-amber-500/10";
  return "text-red-400 border-red-500/30 bg-red-500/10";
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function CategoryBar({ cs }: { cs: CategoryScore }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex w-28 items-center gap-2 text-[12px] font-medium text-slate-400">
        {categoryIcon(cs.category)}
        {cs.label}
      </div>
      <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800/80">
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out ${scoreBarColor(cs.score)}`}
          style={{ width: `${cs.score}%` }}
        >
          <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-r from-transparent via-white/15 to-transparent" style={{ animationDuration: "3s" }} />
        </div>
      </div>
      <span className="w-12 text-right font-mono text-[13px] font-bold text-white">
        {cs.score}
      </span>
      <span className="w-6 text-right text-[11px] text-slate-600">
        {cs.findingsCount > 0 ? cs.findingsCount : "—"}
      </span>
    </div>
  );
}

function FindingCard({ finding }: { finding: Finding }) {
  const [expanded, setExpanded] = useState(finding.severity === "critical");
  const sev = severityConfig(finding.severity);

  return (
    <div
      className={`rounded-lg border ${sev.border} ${sev.bg} transition-all ${sev.glow}`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-start gap-3 px-4 py-3 text-left"
      >
        <div className={`mt-0.5 ${sev.color}`}>{sev.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`inline-block h-1.5 w-1.5 rounded-full ${sev.dot}`} />
            <span className="text-[13px] font-semibold text-white">{finding.title}</span>
            {finding.lineNumber && (
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-500">
                L{finding.lineNumber}
              </span>
            )}
            <span className={`ml-auto rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${sev.color} ${sev.bg}`}>
              {sev.label}
            </span>
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-slate-400">
            {expanded ? finding.description : finding.description.slice(0, 120) + "..."}
          </p>
        </div>
        <div className="mt-0.5 text-slate-600">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-800/60 px-4 py-3 space-y-3">
          {/* Suggestion */}
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              <Lightbulb size={11} /> Suggestion
            </div>
            <p className="text-[12.5px] leading-relaxed text-slate-300">{finding.suggestion}</p>
          </div>

          {/* Code diff */}
          {finding.codeBefore && finding.codeAfter && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-wider text-red-400">
                  Before
                </span>
                <pre className="overflow-x-auto rounded-lg border border-red-500/10 bg-red-500/5 p-3 font-mono text-[11.5px] leading-[18px] text-red-300/80">
                  <code>{finding.codeBefore}</code>
                </pre>
              </div>
              <div>
                <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-wider text-emerald-400">
                  After
                </span>
                <pre className="overflow-x-auto rounded-lg border border-emerald-500/10 bg-emerald-500/5 p-3 font-mono text-[11.5px] leading-[18px] text-emerald-300/80">
                  <code>{finding.codeAfter}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function ReviewReport({
  report,
  studentName,
  language,
  isMock,
  onAction,
  onBack,
  className = "",
}: ReviewReportProps) {
  const [instructorComment, setInstructorComment] = useState("");
  const [showInstructorNote, setShowInstructorNote] = useState(false);

  const sortedFindings = [...report.findings].sort((a, b) => {
    const order = { critical: 0, warning: 1, info: 2, success: 3 };
    return order[a.severity] - order[b.severity];
  });

  const criticalCount = sortedFindings.filter((f) => f.severity === "critical").length;
  const warningCount = sortedFindings.filter((f) => f.severity === "warning").length;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* ── Header card: Score + Grade + Meta ── */}
      <div className="relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
        <div className="absolute -translate-x-full animate-[scanBeam_4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-cyan-400/3 to-transparent" style={{ inset: 0 }} />

        <div className="relative z-10 p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            {/* Left: Student info + meta */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-cyan-400" />
                <h3 className="text-[15px] font-semibold text-white">AI Code Review Report</h3>
                {isMock && (
                  <span className="rounded bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                    MOCK
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[12px]">
                <div>
                  <span className="text-slate-600">Student:</span>{" "}
                  <span className="font-medium text-white">{studentName}</span>
                </div>
                <div>
                  <span className="text-slate-600">Language:</span>{" "}
                  <span className="font-medium text-slate-300">{language.toUpperCase()}</span>
                </div>
                <div>
                  <span className="text-slate-600">Submission:</span>{" "}
                  <span className="font-mono text-[11px] text-slate-400">{report.submissionId.slice(0, 20)}...</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={11} className="text-slate-600" />
                  <span className="text-slate-400">{new Date(report.reviewedAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Summary */}
              <p className="text-[12.5px] leading-relaxed text-slate-400">{report.summary}</p>
            </div>

            {/* Right: Score + Grade */}
            <div className="flex flex-col items-center gap-2 sm:items-end">
              <div className="relative">
                <svg width={100} height={100} className="-rotate-90">
                  <defs>
                    <linearGradient id="repGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={report.overallScore >= 75 ? "rgba(34,211,238,0.9)" : report.overallScore >= 55 ? "rgba(167,139,250,0.9)" : "rgba(251,191,36,0.9)"} />
                      <stop offset="100%" stopColor="rgba(34,211,238,0.4)" />
                    </linearGradient>
                    <filter id="repGlow">
                      <feGaussianBlur stdDeviation="2.5" result="blur" />
                      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                  </defs>
                  <circle cx={50} cy={50} r={42} fill="none" stroke="rgba(51,65,85,0.3)" strokeWidth={7} />
                  <circle
                    cx={50} cy={50} r={42} fill="none" stroke="url(#repGrad)"
                    strokeWidth={7} strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 42}
                    strokeDashoffset={2 * Math.PI * 42 * (1 - report.overallScore / 100)}
                    filter="url(#repGlow)"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-xl font-bold text-white">{report.overallScore}</span>
                  <span className="text-[9px] text-slate-500">/ 100</span>
                </div>
              </div>
              <span className={`rounded-lg border px-3 py-1 text-[15px] font-bold ${gradeColor(report.grade)}`}>
                {report.grade}
              </span>
            </div>
          </div>

          {/* Severity summary bar */}
          <div className="mt-4 flex items-center gap-4 border-t border-slate-800 pt-3">
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              <span className="text-slate-400">{criticalCount} Critical</span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-slate-400">{warningCount} Warnings</span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              <span className="text-slate-400">{sortedFindings.filter(f => f.severity === "info").length} Info</span>
            </div>
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-slate-400">{sortedFindings.filter(f => f.severity === "success").length} Good</span>
            </div>
            <span className="ml-auto text-[11px] text-slate-600">{sortedFindings.length} total findings</span>
          </div>
        </div>
      </div>

      {/* ── Category Scores ── */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-5 backdrop-blur-sm">
        <h4 className="mb-4 text-[13px] font-semibold text-white">Category Breakdown</h4>
        <div className="space-y-3">
          {report.categoryScores.map((cs) => (
            <CategoryBar key={cs.category} cs={cs} />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-600">
          <span>Category</span>
          <span className="ml-12">Score</span>
          <span className="ml-auto">Findings</span>
        </div>
      </div>

      {/* ── Strengths & Improvements ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Strengths */}
        <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-5">
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-400" />
            <h4 className="text-[13px] font-semibold text-emerald-400">Strengths</h4>
          </div>
          <ul className="space-y-2">
            {report.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-300">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="rounded-xl border border-amber-500/15 bg-amber-500/5 p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle size={15} className="text-amber-400" />
            <h4 className="text-[13px] font-semibold text-amber-400">Areas to Improve</h4>
          </div>
          <ul className="space-y-2">
            {report.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-300">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Detailed Findings ── */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-5 backdrop-blur-sm">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-[13px] font-semibold text-white">Detailed Findings</h4>
          <span className="text-[11px] text-slate-600">Sorted by severity</span>
        </div>
        <div className="space-y-2.5">
          {sortedFindings.map((finding, i) => (
            <FindingCard key={`${finding.title}-${i}`} finding={finding} />
          ))}
        </div>
      </div>

      {/* ── Instructor-only note ── */}
      {report.instructorNote && (
        <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
          <button
            onClick={() => setShowInstructorNote(!showInstructorNote)}
            className="flex w-full items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <MessageSquare size={15} className="text-violet-400" />
              <h4 className="text-[13px] font-semibold text-violet-400">Instructor-Only Note</h4>
              <span className="rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-bold text-violet-500">
                HIDDEN FROM STUDENT
              </span>
            </div>
            {showInstructorNote ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
          </button>
          {showInstructorNote && (
            <p className="mt-3 text-[12.5px] leading-relaxed text-slate-300">
              {report.instructorNote}
            </p>
          )}
        </div>
      )}

      {/* ── Instructor Action Bar ── */}
      <div className="sticky bottom-4 z-20 rounded-xl border border-slate-700/50 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {/* Comment textarea */}
          <div className="flex-1">
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Instructor Comment (optional — sent to student)
            </label>
            <textarea
              value={instructorComment}
              onChange={(e) => setInstructorComment(e.target.value)}
              placeholder="Add your personal feedback before sending..."
              rows={2}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-[12.5px] text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/40 focus:shadow-[0_0_0_2px_rgba(34,211,238,0.08)]"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={onBack}
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-[12.5px] font-medium text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-300"
            >
              Back
            </button>
            <button
              onClick={() => onAction("revision", instructorComment)}
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[12.5px] font-semibold text-amber-400 transition-all hover:bg-amber-500/20"
            >
              <RotateCcw size={14} /> Request Revision
            </button>
            <button
              onClick={() => onAction("reject", instructorComment)}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[12.5px] font-semibold text-red-400 transition-all hover:bg-red-500/20"
            >
              <XCircle size={14} /> Reject
            </button>
            <button
              onClick={() => onAction("approve", instructorComment)}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-[12.5px] font-semibold text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.2)] transition-all hover:bg-emerald-400 hover:shadow-[0_0_24px_rgba(52,211,153,0.3)]"
            >
              <CheckCircle2 size={14} /> Approve & Send
            </button>
          </div>
        </div>
      </div>

      {/* Global keyframe */}
      <style jsx global>{`
        @keyframes scanBeam {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
}