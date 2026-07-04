/* ==================================================================
   POST /api/code-review
   ─────────────────────
   Accepts a student's code submission, validates input, runs the
   AI code review (or mock fallback), validates the output schema,
   and returns the structured report.

   Flow:
     1. Parse JSON body
     2. Validate with codeReviewInputSchema
     3. Call code-review.service
     4. Validate report with codeReviewReportSchema
     5. Return 201 with report

   Also handles:
     PATCH /api/code-review  — instructor approval/rejection
   ================================================================== */

import { NextRequest, NextResponse } from "next/server";
import { codeReviewInputSchema, codeReviewReportSchema, approvalPayloadSchema } from "@/server/validations/code-review.validation";
import { submitCodeReview } from "@/server/services/code-review.service";

/* ------------------------------------------------------------------ */
/*  POST — Submit code for review                                      */
/* ------------------------------------------------------------------ */

export async function POST(request: NextRequest) {
  try {
    // Step 1: Parse body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    // Step 2: Validate input
    const parsed = codeReviewInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 422 },
      );
    }

    const input = parsed.data;

    // Step 3: Run review (AI or mock)
    const { report: rawReport, isMock } = await submitCodeReview(input);

    // Step 4: Validate output
    const validated = codeReviewReportSchema.safeParse(rawReport);
    if (!validated.success) {
      console.error("[Code Review] AI output validation failed:", validated.error);
      return NextResponse.json(
        {
          success: false,
          error: "Review generation produced invalid output",
          isMock,
        },
        { status: 500 },
      );
    }

    // Step 5: Return
    return NextResponse.json(
      {
        success: true,
        data: validated.data,
        meta: {
          isMock,
          reviewedAt: validated.data.reviewedAt,
          language: input.language,
          studentName: input.studentName,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[Code Review API] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}

/* ------------------------------------------------------------------ */
/*  PATCH — Instructor approval action                                 */
/* ------------------------------------------------------------------ */

export async function PATCH(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const parsed = approvalPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 422 },
      );
    }

    const { submissionId, action, instructorComment } = parsed.data;

    // In a real app, this would update the database.
    // For demo, we return a success acknowledgment.
    return NextResponse.json({
      success: true,
      data: {
        submissionId,
        action,
        instructorComment: instructorComment ?? null,
        processedAt: new Date().toISOString(),
      },
      meta: {
        isDemoMode: true,
        note: "In production, this would update the submission status in the database and trigger a notification to the student.",
      },
    });
  } catch (error) {
    console.error("[Code Review API] Approval error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process approval" },
      { status: 500 },
    );
  }
}