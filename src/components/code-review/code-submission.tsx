/* ==================================================================
   Code Submission Component
   ───────────────────────────
   Cyberpunk-styled form where students (or instructor demo) can:
     1. Enter student name
     2. Select language/framework
     3. Paste code or upload a .tsx/.ts/.jsx/.js file
     4. Choose review focus areas
     5. Submit for AI review

   Visual style:
     - Dark terminal aesthetic (bg-slate-950)
     - Neon cyan borders and focus rings
     - Monospace code textarea with line numbers
     - File dropzone with drag-over state
   ================================================================== */

"use client";

import { useState, useRef, useCallback, type DragEvent } from "react";
import {
  Upload,
  Code2,
  Send,
  ShieldCheck,
  Zap,
  Eye,
  FileCode,
  X,
  CheckSquare,
  Square,
} from "lucide-react";
import type { SupportedLanguage } from "@/server/validations/code-review.validation";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CodeSubmissionProps {
  onSubmit: (data: {
    studentName: string;
    code: string;
    language: SupportedLanguage;
    assignmentTitle?: string;
    reviewFocus: string[];
  }) => void;
  isSubmitting: boolean;
  className?: string;
}

const LANGUAGES: { value: SupportedLanguage; label: string }[] = [
  { value: "react", label: "React (JSX)" },
  { value: "nextjs", label: "Next.js App Router" },
  { value: "typescript", label: "TypeScript" },
  { value: "tsx", label: "TypeScript (TSX)" },
  { value: "javascript", label: "JavaScript" },
  { value: "jsx", label: "JavaScript (JSX)" },
];

const FOCUS_AREAS = [
  { value: "clean-code", label: "Clean Code", icon: <Code2 size={14} /> },
  { value: "performance", label: "Performance", icon: <Zap size={14} /> },
  { value: "accessibility", label: "Accessibility", icon: <Eye size={14} /> },
  { value: "security", label: "Security", icon: <ShieldCheck size={14} /> },
  { value: "best-practices", label: "Best Practices", icon: <FileCode size={14} /> },
] as const;

const ACCEPTED_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs"];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CodeSubmission({
  onSubmit,
  isSubmitting,
  className = "",
}: CodeSubmissionProps) {
  const [studentName, setStudentName] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<SupportedLanguage>("react");
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [selectedFocus, setSelectedFocus] = useState<string[]>([
    "clean-code", "performance", "accessibility", "best-practices",
  ]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = code.split("\n").length;

  const toggleFocus = (value: string) => {
    setSelectedFocus((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  /* ── File handling ── */

  const readFile = useCallback((file: File) => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      alert(`Unsupported file type: ${ext}. Accepted: ${ACCEPTED_EXTENSIONS.join(", ")}`);
      return;
    }
    if (file.size > 50_000) {
      alert("File too large. Maximum size is 50KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setCode(text);
      setFileName(file.name);

      // Auto-detect language from extension
      if (ext === ".tsx") setLanguage("tsx");
      else if (ext === ".ts" || ext === ".mts" || ext === ".cts") setLanguage("typescript");
      else if (ext === ".jsx") setLanguage("jsx");
      else if (ext === ".js" || ext === ".mjs" || ext === ".cjs") setLanguage("javascript");
    };
    reader.readAsText(file);
  }, []);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readFile(file);
  };

  /* ── Submit ── */

  const handleSubmit = () => {
    if (!studentName.trim() || !code.trim()) return;
    if (selectedFocus.length === 0) return;
    onSubmit({
      studentName: studentName.trim(),
      code,
      language,
      assignmentTitle: assignmentTitle.trim() || undefined,
      reviewFocus: selectedFocus,
    });
  };

  const isValid = studentName.trim().length > 0 && code.trim().length >= 20 && selectedFocus.length > 0;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm ${className}`}
    >
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      <div className="p-5">
        {/* Header */}
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-500/10">
            <Code2 size={20} className="text-cyan-400" />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-white">Submit Code for Review</h3>
            <p className="text-[12px] text-slate-500">
              Paste code or upload a file — AI Agent will analyze it
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Row: Student name + Language */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Student Name */}
            <div>
              <label className="mb-1.5 block text-[12px] font-medium uppercase tracking-wider text-slate-400">
                Student Name *
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Ahmad Al-Rashid"
                className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-[13px] text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50 focus:shadow-[0_0_0_2px_rgba(34,211,238,0.1)]"
              />
            </div>

            {/* Language */}
            <div>
              <label className="mb-1.5 block text-[12px] font-medium uppercase tracking-wider text-slate-400">
                Language / Framework *
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-[13px] text-white outline-none transition-all focus:border-cyan-500/50 focus:shadow-[0_0_0_2px_rgba(34,211,238,0.1)]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assignment title (optional) */}
          <div>
            <label className="mb-1.5 block text-[12px] font-medium uppercase tracking-wider text-slate-400">
              Assignment Title{" "}
              <span className="normal-case tracking-normal text-slate-600">(optional)</span>
            </label>
            <input
              type="text"
              value={assignmentTitle}
              onChange={(e) => setAssignmentTitle(e.target.value)}
              placeholder="e.g. User Profile Card Component"
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-[13px] text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50 focus:shadow-[0_0_0_2px_rgba(34,211,238,0.1)]"
            />
          </div>

          {/* Review Focus Areas */}
          <div>
            <label className="mb-2 block text-[12px] font-medium uppercase tracking-wider text-slate-400">
              Review Focus Areas *
            </label>
            <div className="flex flex-wrap gap-2">
              {FOCUS_AREAS.map((area) => {
                const isSelected = selectedFocus.includes(area.value);
                return (
                  <button
                    key={area.value}
                    type="button"
                    onClick={() => toggleFocus(area.value)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-all ${
                      isSelected
                        ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.08)]"
                        : "border-slate-700 bg-slate-800/40 text-slate-500 hover:border-slate-600 hover:text-slate-400"
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare size={13} className="text-cyan-400" />
                    ) : (
                      <Square size={13} />
                    )}
                    {area.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code Area — textarea with line numbers + file dropzone */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-[12px] font-medium uppercase tracking-wider text-slate-400">
                Code *
              </label>
              <div className="flex items-center gap-2">
                {fileName && (
                  <span className="flex items-center gap-1 text-[11px] text-cyan-400">
                    <FileCode size={12} />
                    {fileName}
                    <button
                      onClick={() => {
                        setFileName(null);
                        setCode("");
                      }}
                      className="ml-1 text-slate-500 hover:text-red-400"
                    >
                      <X size={10} />
                    </button>
                  </span>
                )}
                <span className="font-mono text-[11px] text-slate-600">
                  {lineCount} lines · {code.length} chars
                </span>
              </div>
            </div>

            {/* Dropzone wrapper */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative rounded-lg border-2 transition-all duration-200 ${
                isDragging
                  ? "border-cyan-400 bg-cyan-500/5 shadow-[0_0_20px_rgba(34,211,238,0.1)]"
                  : "border-slate-700/50 border-dashed hover:border-slate-600"
              }`}
            >
              {/* Drag overlay */}
              {isDragging && (
                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-slate-950/80 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-2">
                    <Upload size={28} className="animate-bounce text-cyan-400" />
                    <span className="text-[13px] font-medium text-cyan-400">Drop file here</span>
                  </div>
                </div>
              )}

              {/* Code editor area */}
              <div className="flex">
                {/* Line numbers */}
                <div className="flex-none border-r border-slate-700/30 bg-slate-900 px-2 py-3">
                  {Array.from({ length: Math.max(lineCount, 1) }, (_, i) => (
                    <div
                      key={i}
                      className="font-mono text-[12px] leading-[20px] text-slate-700"
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>

                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste your React/Next.js code here, or drag & drop a file above..."
                  rows={14}
                  spellCheck={false}
                  className="flex-1 resize-none bg-transparent px-3 py-3 font-mono text-[12.5px] leading-[20px] text-slate-200 placeholder-slate-700 outline-none"
                />
              </div>

              {/* Empty state with upload prompt */}
              {code.length === 0 && !isDragging && (
                <div className="flex items-center justify-center gap-2 border-t border-slate-800 px-4 py-2.5">
                  <Upload size={13} className="text-slate-600" />
                  <span className="text-[12px] text-slate-600">
                    Drag a .tsx / .ts / .jsx / .js file or paste code directly
                  </span>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="ml-auto rounded border border-slate-700 px-2.5 py-0.5 text-[11.5px] font-medium text-slate-400 transition-colors hover:border-cyan-500/30 hover:text-cyan-400"
                  >
                    Browse
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_EXTENSIONS.join(",")}
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className={`flex w-full items-center justify-center gap-2.5 rounded-lg px-4 py-3 text-[13.5px] font-semibold transition-all ${
              isValid && !isSubmitting
                ? "bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:bg-cyan-400 hover:shadow-[0_0_28px_rgba(34,211,238,0.35)]"
                : "bg-slate-800 text-slate-600 cursor-not-allowed"
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" />
                AI Agent is reviewing code...
              </>
            ) : (
              <>
                <Send size={16} />
                Submit for AI Review
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}