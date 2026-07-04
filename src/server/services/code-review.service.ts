/* ==================================================================
   Code Review Service
   ────────────────────
   Reviews student code against React/Next.js best practices.
   Routes to OpenAI when API key is present, otherwise generates
   a heuristic mock report (consistent with platform mock-fallback
   pattern).

   Categories:
     1. Clean Code         — naming, structure, DRY, SOLID
     2. Performance        — re-renders, bundle, memoization
     3. Accessibility      — a11y attrs, semantic HTML, keyboard
     4. Security           — XSS, input sanitization
     5. Best Practices     — React/Next.js patterns, TypeScript
   ================================================================== */

import type {
  CodeReviewInput,
  CodeReviewReport,
} from "@/server/validations/code-review.validation";
import { generateMockReport } from "@/lib/mock-code-review";

/* ------------------------------------------------------------------ */
/*  Provider check                                                     */
/* ------------------------------------------------------------------ */

function isLiveMode(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

/* ------------------------------------------------------------------ */
/*  System prompt for the AI reviewer                                  */
/* ------------------------------------------------------------------ */

const SYSTEM_PROMPT = `You are an expert senior React/Next.js code reviewer for an educational platform.
You review student-submitted code and provide detailed, constructive feedback.

You MUST respond with a valid JSON object matching this exact schema:

{
  "submissionId": "auto_generated_unique_id",
  "overallScore": 0-100,
  "grade": "A+|A|A-|B+|B|B-|C+|C|C-|D|F",
  "categoryScores": [
    { "category": "clean-code", "score": 0-100, "label": "Clean Code", "findingsCount": N },
    { "category": "performance", "score": 0-100, "label": "Performance", "findingsCount": N },
    { "category": "accessibility", "score": 0-100, "label": "Accessibility", "findingsCount": N },
    { "category": "security", "score": 0-100, "label": "Security", "findingsCount": N },
    { "category": "best-practices", "score": 0-100, "label": "Best Practices", "findingsCount": N }
  ],
  "findings": [
    {
      "title": "short issue title",
      "description": "detailed explanation (2-3 sentences)",
      "category": "clean-code|performance|accessibility|security|best-practices",
      "severity": "critical|warning|info|success",
      "lineNumber": null_or_number,
      "suggestion": "how to fix it",
      "codeBefore": "optional problematic code",
      "codeAfter": "optional fixed code"
    }
  ],
  "summary": "2-3 sentence executive summary of the review",
  "strengths": ["strength 1", "strength 2", ...],
  "improvements": ["improvement 1", "improvement 2", ...],
  "instructorNote": "brief note for the instructor only (not shared with student)",
  "reviewedAt": "ISO datetime string"
}

REVIEW CRITERIA:

1. CLEAN CODE (25%):
   - Meaningful variable/function names
   - Proper code organization and structure
   - DRY principle (Don't Repeat Yourself)
   - SOLID principles where applicable
   - Proper file/function length
   - Consistent formatting

2. PERFORMANCE (25%):
   - Appropriate use of React.memo, useMemo, useCallback
   - Proper dependency arrays in useEffect
   - No unnecessary re-renders
   - Efficient list rendering with keys
   - Lazy loading where appropriate
   - No memory leaks (cleanup in useEffect)

3. ACCESSIBILITY (20%):
   - Semantic HTML elements (button, nav, main, article, etc.)
   - ARIA attributes where needed
   - Alt text on images
   - Keyboard navigation support
   - Color contrast considerations
   - Focus management

4. SECURITY (15%):
   - No dangerouslySetInnerHTML without sanitization
   - No eval() usage
   - No direct innerHTML manipulation
   - Proper input validation
   - No hardcoded secrets/keys

5. BEST PRACTICES (15%):
   - TypeScript types/interfaces (if TS/TSX)
   - Proper component composition
   - Error boundaries
   - Proper prop types
   - No deprecated patterns
   - Next.js App Router patterns (if applicable)

Be constructive but thorough. Focus on educational value — explain WHY something is an issue, not just WHAT.
For each finding, provide the severity: "critical" (must fix), "warning" (should fix), "info" (nice to have), "success" (well done).

Generate a submissionId using format: "rev_" + timestamp + "_" + 6 random chars.
Set reviewedAt to current ISO datetime.`;

/* ------------------------------------------------------------------ */
/*  Live review (OpenAI)                                               */
/* ------------------------------------------------------------------ */

async function reviewWithAI(input: CodeReviewInput): Promise<CodeReviewReport> {
  // Dynamic import — only bundled when API key is present
  const OpenAI = (await import("openai")).default;

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const userMessage = `Please review the following ${input.language.toUpperCase()} code submitted by student "${input.studentName}".

${input.assignmentTitle ? `Assignment: ${input.assignmentTitle}` : ""}

Focus areas: ${input.reviewFocus.join(", ")}

\`\`\`${input.language}
${input.code}
\`\`\``;

  const completion = await client.chat.completions.create({
    model: process.env.AI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
    temperature: 0.3,    // Low for consistent, structured output
    max_tokens: 4000,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("AI returned empty response");

  const parsed = JSON.parse(raw) as CodeReviewReport;
  return parsed;
}

/* ------------------------------------------------------------------ */
/*  Public API                                                         */
/* ------------------------------------------------------------------ */

export async function submitCodeReview(input: CodeReviewInput): Promise<{
  report: CodeReviewReport;
  isMock: boolean;
}> {
  if (isLiveMode()) {
    const report = await reviewWithAI(input);
    return { report, isMock: false };
  }

  // Mock mode — simulate processing delay
  await new Promise((r) => setTimeout(r, 1800));
  const report = generateMockReport(input.code, input.language, input.studentName);
  return { report, isMock: true };
}