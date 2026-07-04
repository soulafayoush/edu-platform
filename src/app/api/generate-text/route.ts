import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { generateTextSchema } from "@/server/validations/generate-text.validation";
import { generateEducationalText } from "@/server/services/ai.service";
import type { ServiceResult } from "@/lib/service-result";
import type { AIContent } from "@/server/validations/generate-text.validation";

/* ==================================================================
   POST /api/generate-text
   ─────────────────────────
   Returns { success, post, meta: { mode, error? } }

   The meta object carries fallback-shield information so the
   frontend can render a TechErrorBadge when mode !== "live".
   ================================================================== */

export async function POST(request: NextRequest) {
  /* ── 1. Parse ── */
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Malformed JSON. Please send a valid JSON body." },
      { status: 400 }
    );
  }

  /* ── 2. Validate ── */
  let input;
  try {
    input = generateTextSchema.parse(body);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed.", details: err.flatten().fieldErrors },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Unexpected validation error." },
      { status: 400 }
    );
  }

  /* ── 3. Verify author ── */
  try {
    const author = await prisma.user.findUnique({
      where: { id: input.authorId },
      select: { id: true, role: true, isActive: true },
    });
    if (!author) {
      return NextResponse.json(
        { success: false, error: "Author not found. Invalid authorId." },
        { status: 404 }
      );
    }
    if (!author.isActive) {
      return NextResponse.json(
        { success: false, error: "This author account has been deactivated." },
        { status: 403 }
      );
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown database error.";
    console.error("[generate-text] Author lookup failed:", message);
    return NextResponse.json(
      { success: false, error: "Database error while verifying author." },
      { status: 500 }
    );
  }

  /* ── 4. Call AI service (fallback-shielded — never throws for recoverable errors) ── */
  let result: ServiceResult<AIContent>;
  try {
    result = await generateEducationalText({
      topic: input.topic,
      includeCode: input.includeCode,
      quizCount: input.quizCount,
    });
  } catch (err: unknown) {
    // This only fires if BOTH live and mock failed (unrecoverable)
    const message = err instanceof Error ? err.message : "Complete service failure.";
    console.error("[generate-text] Unrecoverable:", message);
    return NextResponse.json(
      {
        success: false,
        error: "Content generation is temporarily unavailable.",
        meta: { mode: "fallback", error: { severity: "unknown", message, provider: "ai" } },
      },
      { status: 502 }
    );
  }

  /* ── 5. Persist to Prisma ── */
  try {
    await prisma.post.create({
      data: {
        lessonTopic: input.topic,
        generatedText: JSON.stringify(result.data),
        status: "PENDING",
        authorId: input.authorId,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown database error.";
    console.error("[generate-text] Prisma create failed:", message);
    // Non-fatal: content was generated, just not saved
  }

  /* ── 6. Return — ALWAYS 200 because the shield guarantees data ── */
  return NextResponse.json({
    success: true,
    post: {
      lessonTopic: input.topic,
      status: "PENDING",
      content: result.data,
    },
    meta: {
      mode: result.mode,
      ...(result.error && {
        error: {
          severity: result.error.severity,
          message: result.error.message,
          provider: result.error.provider,
        },
      }),
    },
  });
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed. Use POST." },
    { status: 405 }
  );
}