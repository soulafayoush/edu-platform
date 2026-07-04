/* ==================================================================
   Pending Reviews Queue
   ───────────────────────
   A cyberpunk-styled table showing all student submissions waiting
   for instructor review. Features:
     - Status badges (reviewing / pending_approval / approved / etc.)
     - Score preview ring mini
     - Grade color coding
     - Click to expand full report
     - Filter by status
     - Live "reviewing" animation for in-progress items
   ================================================================== */

"use client";

import { useState } from "react";
import {
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  User,
  FileCode,
  Filter,
} from "lucide-react";
import type { MockSubmission } from "@/lib/mock-code-review";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PendingReviewsProps {
  submissions: MockSubmission[];
  onSelect: (submission: MockSubmission) => void;
  className?: string;
}

type StatusFilter = "all" | MockSubmission["status"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function statusConfig(status: MockSubmission["status"]) {
  switch (status) {
    case "reviewing":
      return {
        label: "Reviewing",
        icon: <Eye size={12} />,
        color: "text-cyan-400",
        bg: "bg-cyan-500/10",
        border: "border-cyan-500/20",
      };
    case "pending_approval":
      return {
        label: "Pending",
        icon: <Clock size={12} />,
        color: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
      };
    case "approved":
      return {
        label: "Approved",
        icon: <CheckCircle2 size={12} />,
        color: "text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
      };
    case "rejected":
      return {
        label: "Rejected",
        icon: <XCircle size={12} />,
        color: "text-red-400",
        bg: "bg-red-500/10",
        border: "border-red-500/20",
      };
    case "revision_requested":
      return {
        label: "Revision",
        icon: <RotateCcw size={12} />,
        color: "text-violet-400",
        bg: "bg-violet-500/10",
        border: "border-violet-500/20",
      };
  }
}

function gradeColor(grade: string) {
  if (grade.startsWith("A")) return "text-cyan-400";
  if (grade.startsWith("B")) return "text-violet-400";
  if (grade.startsWith("C")) return "text-amber-400";
  return "text-red-400";
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600_000);
  if (hours < 1) return `${Math.floor(diff / 60_000)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function PendingReviews({
  submissions,
  onSelect,
  className = "",
}: PendingReviewsProps) {
  const [filter, setFilter] = useState<StatusFilter>("all");

  const filtered = filter === "all"
    ? submissions
    : submissions.filter((s) => s.status === filter);

  const pendingCount = submissions.filter((s) => s.status === "pending_approval").length;
  const reviewingCount = submissions.filter((s) => s.status === "reviewing").length;

  const filterButtons: { value: StatusFilter; label: string; count?: number }[] = [
    { value: "all", label: "All", count: submissions.length },
    { value: "pending_approval", label: "Pending", count: pendingCount },
    { value: "reviewing", label: "In Progress", count: reviewingCount },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "revision_requested", label: "Revision" },
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm ${className}`}
    >
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Header */}
      <div className="border-b border-slate-800 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Filter size={16} className="text-cyan-400" />
            <h3 className="text-[14px] font-semibold text-white">Student Submissions</h3>
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-400">
                {pendingCount} pending
              </span>
            )}
            {reviewingCount > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-[11px] font-bold text-cyan-400">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-500" />
                </span>
                {reviewingCount} reviewing
              </span>
            )}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {filterButtons.map((fb) => (
            <button
              key={fb.value}
              onClick={() => setFilter(fb.value)}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-all ${
                filter === fb.value
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-500 hover:text-slate-400 border border-transparent"
              }`}
            >
              {fb.label}
              {fb.count !== undefined && (
                <span className="ml-1 text-[10.5px] text-slate-600">{fb.count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Submission list */}
      <div className="divide-y divide-slate-800/60">
        {filtered.length === 0 && (
          <div className="px-5 py-10 text-center">
            <p className="text-[13px] text-slate-600">No submissions match this filter.</p>
          </div>
        )}

        {filtered.map((sub) => {
          const sc = statusConfig(sub.status);
          const hasReport = sub.report !== null;

          return (
            <button
              key={sub.id}
              onClick={() => hasReport && onSelect(sub)}
              disabled={!hasReport}
              className={`flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors ${
                hasReport
                  ? "hover:bg-slate-800/40 cursor-pointer"
                  : "opacity-60 cursor-not-allowed"
              }`}
            >
              {/* Avatar */}
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-[12px] font-semibold text-slate-400">
                {sub.studentName.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-white truncate">
                    {sub.studentName}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${sc.bg} ${sc.color} ${sc.border}`}>
                    {sc.icon}
                    {sc.label}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[11.5px] text-slate-500">
                  <span className="truncate">{sub.assignmentTitle}</span>
                  <span className="text-slate-700">·</span>
                  <span className="font-mono text-slate-600">{sub.language}</span>
                </div>
              </div>

              {/* Code snippet */}
              <div className="hidden max-w-[200px] truncate font-mono text-[11px] text-slate-600 lg:block">
                {sub.codeSnippet}
              </div>

              {/* Score */}
              <div className="shrink-0 text-right">
                {sub.report ? (
                  <div>
                    <span className={`font-mono text-[14px] font-bold ${gradeColor(sub.report.grade)}`}>
                      {sub.report.overallScore}
                    </span>
                    <span className={`ml-1 text-[12px] font-bold ${gradeColor(sub.report.grade)}`}>
                      {sub.report.grade}
                    </span>
                    <p className="text-[10.5px] text-slate-600">{timeAgo(sub.submittedAt)}</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[12px] text-slate-500">
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400" />
                    <span>Processing...</span>
                  </div>
                )}
              </div>

              {/* Arrow */}
              {hasReport && (
                <Eye size={15} className="shrink-0 text-slate-600" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}