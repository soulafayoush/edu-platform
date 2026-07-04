"use client";

import { useState } from "react";
import CodeSubmission from "@/components/code-review/code-submission";
import ReviewReport from "@/components/code-review/review-report";
import PendingReviews from "@/components/code-review/pending-reviews";
import type {
  CodeReviewReport,
  SupportedLanguage,
} from "@/server/validations/code-review.validation";
import type { MockSubmission } from "@/lib/mock-code-review";
import { MOCK_SUBMISSIONS } from "@/lib/mock-code-review";
import {
  ShieldCheck,
  Code2,
  ListOrdered,
  FileBarChart,
} from "lucide-react";

type ViewType = "submit" | "queue" | "report";

const TAB_CONFIG: {
  id: ViewType;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "submit", label: "Submit Code", icon: <Code2 className="w-4 h-4" /> },
  {
    id: "queue",
    label: "Review Queue",
    icon: <ListOrdered className="w-4 h-4" />,
  },
  {
    id: "report",
    label: "Report",
    icon: <FileBarChart className="w-4 h-4" />,
  },
];

export default function CodeReviewPage() {
  const [view, setView] = useState<ViewType>("submit");
  const [report, setReport] = useState<CodeReviewReport | null>(null);
  const [studentName, setStudentName] = useState<string>("");
  const [language, setLanguage] = useState<SupportedLanguage | string>("");
  const [submitting, setSubmitting] = useState(false);
  const [isMock, setIsMock] = useState(false);

  const handleSubmit = async (data: {
    code: string;
    language: SupportedLanguage;
    studentName?: string;
  }) => {
    setSubmitting(true);
    setStudentName(data.studentName || "Anonymous");
    setLanguage(data.language);

    try {
      const response = await fetch("/api/code-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Code review failed");
      }

      setReport(result.data);
      setIsMock(false);
      setView("report");
    } catch {
      // On error, still switch to report with a fallback
      setReport(null);
      setIsMock(true);
      setView("report");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectSubmission = async (submission: {
    codeSnippet: string;
    language: string;
    studentName: string;
    report: CodeReviewReport | null;
  }) => {
    setSubmitting(true);
    setStudentName(submission.studentName);
    setLanguage(submission.language);

    // If the mock submission already has a report, use it directly
    if (submission.report) {
      setReport(submission.report);
      setIsMock(true);
      setView("report");
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/code-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: submission.codeSnippet,
          language: submission.language,
          studentName: submission.studentName,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Code review failed");
      }

      setReport(result.data);
      setIsMock(false);
      setView("report");
    } catch {
      setReport(null);
      setIsMock(true);
      setView("report");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = (action: string) => {
    alert(`Action: ${action}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <ShieldCheck className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Code Review</h1>
          <p className="text-slate-400 text-sm">
            AI-powered student code analysis and feedback
          </p>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 p-1 rounded-xl bg-slate-900/50 border border-slate-800">
        {TAB_CONFIG.map((tab) => {
          const isActive = view === tab.id;
          const isDisabled = tab.id === "report" && !report;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => !isDisabled && setView(tab.id)}
              disabled={isDisabled}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                    : "text-slate-400 border border-transparent hover:text-slate-200 hover:bg-slate-800/50"
                }
                ${isDisabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
              `}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Submit View */}
      {view === "submit" && (
        <CodeSubmission
          onSubmit={handleSubmit}
          isSubmitting={submitting}
        />
      )}

      {/* Queue View */}
      {view === "queue" && (
        <PendingReviews
          submissions={MOCK_SUBMISSIONS}
          onSelect={handleSelectSubmission}
        />
      )}

      {/* Report View */}
      {view === "report" && report && (
        <ReviewReport
          report={report}
          studentName={studentName}
          language={language as SupportedLanguage}
          isMock={isMock}
          onAction={handleAction}
          onBack={() => setView("queue")}
        />
      )}

      {/* Report placeholder when no report available */}
      {view === "report" && !report && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <FileBarChart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500">
            No review report available. Submit code or select from the queue.
          </p>
        </div>
      )}
    </div>
  );
}