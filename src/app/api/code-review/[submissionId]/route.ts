/* ==================================================================
   GET /api/code-review/[submissionId]
   ────────────────────────────────────
   Retrieves a previously generated review report by submission ID.
   In demo mode, searches the MOCK_SUBMISSIONS array.

   Also handles:
     GET /api/code-review           — list all pending submissions
   ================================================================== */

import { NextRequest, NextResponse } from "next/server";
import { MOCK_SUBMISSIONS } from "@/lib/mock-code-review";

/* ------------------------------------------------------------------ */
/*  GET /api/code-review — list submissions                            */
/* ------------------------------------------------------------------ */

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ submissionId?: string }> },
) {
  try {
    const { submissionId } = await params;

    // ── List all submissions (no ID provided) ──
    if (!submissionId) {
      return NextResponse.json({
        success: true,
        data: MOCK_SUBMISSIONS,
        meta: {
          isDemoMode: true,
          total: MOCK_SUBMISSIONS.length,
          pendingApproval: MOCK_SUBMISSIONS.filter((s) => s.status === "pending_approval").length,
        },
      });
    }

    // ── Get specific submission ──
    const submission = MOCK_SUBMISSIONS.find((s) => s.id === submissionId);

    if (!submission) {
      return NextResponse.json(
        { success: false, error: `Submission "${submissionId}" not found` },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: submission,
      meta: { isDemoMode: true },
    });
  } catch (error) {
    console.error("[Code Review API] Fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch submission" },
      { status: 500 },
    );
  }
}