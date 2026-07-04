/* ==================================================================
   Code Review Validation Schemas
   ───────────────────────────────
   Zod schemas for the Hero Code Reviewer feature.
   Validates both the student submission input and the AI-generated
   review report output at the API boundary.

   Categories scored:
     1. Clean Code         — naming, structure, DRY, SOLID
     2. Performance        — re-renders, bundle size, memoization
     3. Accessibility      — a11y attributes, semantic HTML, keyboard nav
     4. Security           — XSS prevention, input sanitization
     5. Best Practices     — React/Next.js patterns, TypeScript usage
   ================================================================== */

import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Input: Student Code Submission                                     */
/* ------------------------------------------------------------------ */

export const SUPPORTED_LANGUAGES = [
  "react",
  "nextjs",
  "typescript",
  "javascript",
  "tsx",
  "jsx",
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const codeReviewInputSchema = z.object({
  /** Student's name or ID */
  studentName: z
    .string()
    .min(1, "Student name is required")
    .max(100, "Name too long"),

  /** The code to review */
  code: z
    .string()
    .min(20, "Code must be at least 20 characters to review")
    .max(50_000, "Code exceeds the 50KB review limit"),

  /** Language / framework context */
  language: z.enum(SUPPORTED_LANGUAGES, {
    errorMap: () => ({ message: "Unsupported language. Use: react, nextjs, typescript, javascript, tsx, or jsx" }),
  }),

  /** Optional assignment title for context */
  assignmentTitle: z.string().max(200).optional(),

  /** Optional additional instructions from instructor */
  reviewFocus: z
    .array(z.enum(["clean-code", "performance", "accessibility", "security", "best-practices"]))
    .optional()
    .default(["clean-code", "performance", "accessibility", "best-practices"]),
});

export type CodeReviewInput = z.infer<typeof codeReviewInputSchema>;

/* ------------------------------------------------------------------ */
/*  Output: AI Review Report                                           */
/* ------------------------------------------------------------------ */

export const severityEnum = z.enum(["critical", "warning", "info", "success"]);

export type Severity = z.infer<typeof severityEnum>;

export const findingSchema = z.object({
  /** Short title of the finding */
  title: z.string().min(1).max(120),

  /** Detailed explanation */
  description: z.string().min(10).max(2000),

  /** Which category this belongs to */
  category: z.enum(["clean-code", "performance", "accessibility", "security", "best-practices"]),

  /** Severity level */
  severity: severityEnum,

  /** Line number(s) affected (null if general) */
  lineNumber: z.number().nullable(),

  /** Suggested fix (code snippet or description) */
  suggestion: z.string().max(1000),

  /** Code before (the problematic line/block) */
  codeBefore: z.string().max(500).optional(),

  /** Code after (the suggested fix) */
  codeAfter: z.string().max(500).optional(),
});

export const categoryScoreSchema = z.object({
  category: z.enum(["clean-code", "performance", "accessibility", "security", "best-practices"]),
  score: z.number().min(0).max(100),
  label: z.string(),
  findingsCount: z.number().min(0),
});

export const codeReviewReportSchema = z.object({
  /** Unique submission ID */
  submissionId: z.string().min(1),

  /** Overall score (average of all category scores) */
  overallScore: z.number().min(0).max(100),

  /** Grade letter */
  grade: z.enum(["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"]),

  /** Per-category breakdown */
  categoryScores: z.array(categoryScoreSchema).min(3).max(5),

  /** Individual findings / issues */
  findings: z.array(findingSchema).min(1).max(30),

  /** Executive summary paragraph */
  summary: z.string().min(20).max(1500),

  /** Key strengths */
  strengths: z.array(z.string().max(200)).min(1).max(5),

  /** Areas to improve */
  improvements: z.array(z.string().max(200)).min(1).max(5),

  /** Instructor-only note (not sent to student) */
  instructorNote: z.string().max(500).optional(),

  /** Timestamp of review generation */
  reviewedAt: z.string().datetime(),
});

export type Finding = z.infer<typeof findingSchema>;
export type CategoryScore = z.infer<typeof categoryScoreSchema>;
export type CodeReviewReport = z.infer<typeof codeReviewReportSchema>;

/* ------------------------------------------------------------------ */
/*  Approval payload (instructor action)                               */
/* ------------------------------------------------------------------ */

export const approvalPayloadSchema = z.object({
  submissionId: z.string().min(1),
  action: z.enum(["approve", "reject", "request-revision"]),
  /** Optional instructor feedback to attach */
  instructorComment: z.string().max(1000).optional(),
});

export type ApprovalPayload = z.infer<typeof approvalPayloadSchema>;