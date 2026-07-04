"use client";

import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { Copy, Check, Terminal, ChevronDown, ChevronRight } from "lucide-react";
import type { AIContent } from "@/server/validations/generate-text.validation";

/* ==================================================================
   SYNTAX HIGHLIGHTER
   ────────────────────
   Lightweight regex-based tokenizer. Handles most common languages
   well enough for educational code snippets. No external deps.

   Color palette (neon cyan dark theme):
     - Keywords / reserved → cyan-400  (#22d3ee)
     - Strings              → emerald-400 (#34d399)
     - Numbers              → amber-400  (#fbbf24)
     - Comments             → slate-500  (#64748b)
     - Functions            → violet-400 (#a78bfa)
     - Operators / punct    → slate-300  (#cbd5e1)
   ================================================================== */

type TokenType = "keyword" | "string" | "number" | "comment" | "function" | "operator" | "plain";

interface Token {
  type: TokenType;
  value: string;
}

/* Language keyword sets (extend as needed) */
const KEYWORDS = new Set([
  // JS/TS
  "const", "let", "var", "function", "return", "if", "else", "for", "while",
  "do", "switch", "case", "break", "continue", "class", "import", "export",
  "default", "from", "new", "this", "super", "extends", "async", "await",
  "try", "catch", "finally", "throw", "typeof", "instanceof", "in", "of",
  "true", "false", "null", "undefined", "void", "delete", "yield",
  // Python
  "def", "print", "input", "range", "len", "int", "float", "str", "list",
  "dict", "set", "tuple", "for", "while", "if", "elif", "else", "import",
  "from", "class", "return", "True", "False", "None", "self", "with",
  "as", "try", "except", "finally", "raise", "pass", "break", "continue",
  "lambda", "and", "or", "not", "is", "in", "global", "nonlocal",
  // General
  "struct", "enum", "interface", "type", "public", "private", "protected",
  "static", "final", "abstract", "implements", "package", "require",
]);

/* ── Tokenizer ── */

function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    /* ── Line comments ── */
    if (code[i] === "/" && code[i + 1] === "/") {
      const end = code.indexOf("\n", i);
      const value = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push({ type: "comment", value });
      i = end === -1 ? len : end;
      continue;
    }

    /* ── Block comments ── */
    if (code[i] === "/" && code[i + 1] === "*") {
      const end = code.indexOf("*/", i + 2);
      const value = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      tokens.push({ type: "comment", value });
      i = end === -1 ? len : end + 2;
      continue;
    }

    /* ── Python comments ── */
    if (code[i] === "#") {
      const end = code.indexOf("\n", i);
      const value = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push({ type: "comment", value });
      i = end === -1 ? len : end;
      continue;
    }

    /* ── Strings (double-quote) ── */
    if (code[i] === '"' || code[i] === "'") {
      const quote = code[i];
      let j = i + 1;
      while (j < len && code[j] !== quote) {
        if (code[j] === "\\") j++; // skip escaped char
        j++;
      }
      j = Math.min(j + 1, len);
      tokens.push({ type: "string", value: code.slice(i, j) });
      i = j;
      continue;
    }

    /* ── Numbers ── */
    if (/\d/.test(code[i]) || (code[i] === "." && i + 1 < len && /\d/.test(code[i + 1]))) {
      let j = i;
      while (j < len && /[\d.xXa-fA-FeE_]/.test(code[j])) j++;
      tokens.push({ type: "number", value: code.slice(i, j) });
      i = j;
      continue;
    }

    /* ── Words (keywords or identifiers) ── */
    if (/[a-zA-Z_$]/.test(code[i])) {
      let j = i;
      while (j < len && /[a-zA-Z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);

      // Check if it's a function call (followed by `(`)
      let nextNonSpace = j;
      while (nextNonSpace < len && code[nextNonSpace] === " ") nextNonSpace++;

      if (code[nextNonSpace] === "(" && !KEYWORDS.has(word)) {
        tokens.push({ type: "function", value: word });
      } else if (KEYWORDS.has(word)) {
        tokens.push({ type: "keyword", value: word });
      } else {
        tokens.push({ type: "plain", value: word });
      }
      i = j;
      continue;
    }

    /* ── Operators / punctuation ── */
    if (/[+\-*/%=<>!&|^~?:]/.test(code[i])) {
      let j = i;
      while (j < len && /[+\-*/%=<>!&|^~?:]/.test(code[j])) j++;
      tokens.push({ type: "operator", value: code.slice(i, j) });
      i = j;
      continue;
    }

    /* ── Everything else (whitespace, braces, etc.) ── */
    tokens.push({ type: "plain", value: code[i] });
    i++;
  }

  return tokens;
}

/* ── Token → JSX ── */

const TOKEN_STYLES: Record<TokenType, string> = {
  keyword:  "text-cyan-400 font-semibold",
  string:   "text-emerald-400",
  number:   "text-amber-400",
  comment:  "text-slate-500 italic",
  function: "text-violet-400",
  operator: "text-slate-300",
  plain:    "text-slate-200",
};

function HighlightedCode({ code }: { code: string }) {
  const tokens = useMemo(() => tokenize(code), [code]);

  return (
    <code className="text-[13px] leading-relaxed font-mono">
      {tokens.map((token, i) => (
        <span key={i} className={TOKEN_STYLES[token.type]}>
          {token.value}
        </span>
      ))}
    </code>
  );
}

/* ==================================================================
   CodeBlock Component
   ================================================================== */

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

function CodeBlock({ code, language, title }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement("textarea");
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [code]);

  /* ── Auto-collapse if > 10 lines ── */
  const lines = code.split("\n");
  const isLong = lines.length > 10;

  return (
    <div className="group relative my-5 overflow-hidden rounded-lg border border-slate-800/80 bg-slate-950/80">
      {/* ── Header bar ── */}
      <div className="flex items-center justify-between border-b border-slate-800/60 bg-slate-900/60 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <Terminal size={14} className="text-slate-500" />
          {title && (
            <span className="text-[12px] font-medium tracking-wide text-slate-400 uppercase">
              {title}
            </span>
          )}
          {language && (
            <span className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              {language}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Collapse toggle (long code only) */}
          {isLong && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-300"
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
              {collapsed ? `${lines.length} lines` : "Collapse"}
            </button>
          )}

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 transition-all hover:bg-slate-800 hover:text-slate-300"
          >
            {copied ? (
              <>
                <Check size={13} className="text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Code body ── */}
      <div
        className={`
          overflow-x-auto transition-all duration-300
          ${collapsed ? "max-h-48 overflow-y-hidden" : ""}
        `}
      >
        {/* Gradient fade-out when collapsed */}
        {collapsed && (
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-950 to-transparent" />
        )}

        <pre
          ref={preRef}
          className="p-4 pt-3.5 leading-relaxed text-slate-200"
          tabIndex={0}
        >
          <HighlightedCode code={code} />
        </pre>
      </div>
    </div>
  );
}

/* ==================================================================
   QuizBlock Component
   ================================================================== */

interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
}

interface QuizBlockProps {
  quiz: QuizQuestion[];
}

function QuizBlock({ quiz }: QuizBlockProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number | null>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const handleSelect = (questionIndex: number, optionIndex: number) => {
    if (revealed[questionIndex]) return; // Already revealed
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleReveal = (questionIndex: number) => {
    setRevealed((prev) => ({ ...prev, [questionIndex]: true }));
  };

  return (
    <div className="space-y-6">
      {quiz.map((q, qi) => {
        const selected = selectedAnswers[qi];
        const isRevealed = revealed[qi];
        const isCorrect = selected === q.correct_index;

        return (
          <div
            key={qi}
            className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-5"
          >
            {/* ── Question ── */}
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-cyan-500/10 text-[12px] font-bold text-cyan-400">
                {qi + 1}
              </span>
              <p className="text-[14px] leading-relaxed text-slate-200 font-medium">
                {q.question}
              </p>
            </div>

            {/* ── Options ── */}
            <div className="space-y-2 pl-9">
              {q.options.map((option, oi) => {
                const isSelected = selected === oi;
                const isCorrectOption = isRevealed && oi === q.correct_index;
                const isWrongSelection = isRevealed && isSelected && oi !== q.correct_index;

                let optionStyle =
                  "border-slate-800/60 bg-slate-900/40 text-slate-300 " +
                  "hover:border-cyan-500/40 hover:bg-cyan-950/20 hover:text-cyan-100 " +
                  "hover:shadow-[inset_0_0_0_1px_rgba(34,211,238,0.15),0_0_12px_rgba(34,211,238,0.06)]";

                if (isCorrectOption) {
                  optionStyle =
                    "border-emerald-500/40 bg-emerald-950/20 text-emerald-200 " +
                    "shadow-[inset_0_0_0_1px_rgba(52,211,153,0.2),0_0_16px_rgba(52,211,153,0.08)]";
                } else if (isWrongSelection) {
                  optionStyle =
                    "border-red-500/40 bg-red-950/20 text-red-200 " +
                    "shadow-[inset_0_0_0_1px_rgba(248,113,113,0.2),0_0_16px_rgba(248,113,113,0.08)]";
                } else if (isSelected && !isRevealed) {
                  optionStyle =
                    "border-cyan-500/50 bg-cyan-950/20 text-cyan-100 " +
                    "shadow-[inset_0_0_20px_rgba(34,211,238,0.05),0_0_20px_rgba(34,211,238,0.08)]";
                }

                return (
                  <button
                    key={oi}
                    onClick={() => handleSelect(qi, oi)}
                    disabled={isRevealed}
                    className={`
                      group relative w-full cursor-pointer rounded-lg border px-4 py-3
                      text-left text-[13.5px] transition-all duration-200
                      disabled:cursor-default
                      ${optionStyle}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      {/* ── Selection indicator ── */}
                      <span
                        className={`
                          flex h-5 w-5 shrink-0 items-center justify-center rounded-md
                          border text-[11px] font-bold transition-all duration-200
                          ${
                            isSelected
                              ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-400 " +
                                "shadow-[inset_0_0_8px_rgba(34,211,238,0.15)]"
                              : "border-slate-700 text-transparent " +
                                "group-hover:border-slate-600"
                          }
                          ${isCorrectOption && " !border-emerald-500/60 !bg-emerald-500/15 !text-emerald-400 " +
                            "!shadow-[inset_0_0_8px_rgba(52,211,153,0.15)]"
                          }
                          ${isWrongSelection && " !border-red-500/60 !bg-red-500/15 !text-red-400 " +
                            "!shadow-[inset_0_0_8px_rgba(248,113,113,0.15)]"
                          }
                        `}
                      >
                        {isSelected || isCorrectOption
                          ? isCorrectOption
                            ? String.fromCharCode(10003) // checkmark
                            : String.fromCharCode(10007) // x-mark
                          : String.fromCharCode(65 + oi)}
                      </span>

                      {/* ── Option text ── */}
                      <span className="leading-snug">{option}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── Reveal button ── */}
            {!isRevealed && selected !== undefined && selected !== null && (
              <div className="mt-4 pl-9">
                <button
                  onClick={() => handleReveal(qi)}
                  className="
                    rounded-lg border border-cyan-500/30 bg-cyan-500/10
                    px-4 py-2 text-[12.5px] font-medium text-cyan-400
                    transition-all duration-200
                    hover:bg-cyan-500/20 hover:border-cyan-500/50
                    hover:shadow-[0_0_20px_rgba(34,211,238,0.1)]
                    active:scale-[0.98]
                  "
                >
                  Check Answer
                </button>
              </div>
            )}

            {/* ── Result feedback ── */}
            {isRevealed && (
              <div
                className={`
                  mt-4 ml-9 rounded-lg border px-4 py-3 text-[13px] leading-relaxed
                  ${isCorrect
                    ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-300"
                    : "border-red-500/30 bg-red-500/5 text-red-300"
                  }
                `}
              >
                {isCorrect
                  ? "Correct! Well done."
                  : `Not quite. The correct answer is: ${q.options[q.correct_index]}`}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ==================================================================
   LessonContent — Main Container
   ================================================================== */

interface LessonContentProps {
  content: AIContent;
  topic?: string;
}

export default function LessonContent({ content, topic }: LessonContentProps) {
  const [activeTab, setActiveTab] = useState<"lesson" | "quiz">("lesson");

  /* ── Scroll to top when tab changes ── */
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl shadow-black/40">
      {/* ── Header ── */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/40 px-6 py-4">
        <div className="flex items-center gap-3">
          {/* Subtle glow dot */}
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
          </span>
          {topic && (
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-100">
              {topic}
            </h2>
          )}
        </div>

        {/* ── Tab switcher ── */}
        <div className="flex rounded-lg bg-slate-800/60 p-0.5">
          <button
            onClick={() => setActiveTab("lesson")}
            className={`
              relative rounded-md px-3.5 py-1.5 text-[12.5px] font-medium
              transition-all duration-200
              ${activeTab === "lesson"
                ? "bg-slate-700/80 text-slate-100 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
              }
            `}
          >
            Lesson
            {content.code_blocks && content.code_blocks.length > 0 && (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500/20 text-[10px] text-cyan-400">
                {content.code_blocks.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("quiz")}
            className={`
              relative rounded-md px-3.5 py-1.5 text-[12.5px] font-medium
              transition-all duration-200
              ${activeTab === "quiz"
                ? "bg-slate-700/80 text-slate-100 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
              }
            `}
          >
            Quiz
            <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-violet-500/20 text-[10px] text-violet-400">
              {content.quiz.length}
            </span>
          </button>
        </div>
      </div>

      {/* ── Body (scrollable) ── */}
      <div
        ref={containerRef}
        className="max-h-[700px] overflow-y-auto p-6 md:p-8
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-slate-800
          [&::-webkit-scrollbar-thumb]:rounded-full
        "
      >
        {/* ── Lesson tab ── */}
        {activeTab === "lesson" && (
          <div className="mx-auto max-w-3xl space-y-0">
            {content.paragraphs.map((paragraph, i) => (
              <p
                key={i}
                className={`
                  text-[14.5px] leading-[1.85] text-slate-300
                  ${i > 0 ? "mt-5" : ""}
                `}
              >
                {paragraph}
              </p>
            ))}

            {/* ── Code blocks ── */}
            {content.code_blocks && content.code_blocks.length > 0 && (
              <div className="mt-8">
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-cyan-500/20 to-transparent" />
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    Code
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-l from-cyan-500/20 to-transparent" />
                </div>

                {content.code_blocks.map((block, i) => (
                  <CodeBlock
                    key={i}
                    code={block.code}
                    language={block.language}
                    title={block.title}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Quiz tab ── */}
        {activeTab === "quiz" && (
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 flex items-center gap-2">
              <div className="h-px flex-1 bg-gradient-to-r from-violet-500/20 to-transparent" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Test Yourself
              </span>
              <div className="h-px flex-1 bg-gradient-to-l from-violet-500/20 to-transparent" />
            </div>
            <QuizBlock quiz={content.quiz} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================================================================
   Exports
   ================================================================== */

export { CodeBlock, QuizBlock };
