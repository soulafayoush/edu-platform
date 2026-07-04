import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import {
  generateVideoSchema,
  type GenerateVideoInput,
} from "@/server/validations/media.validation";
import {
  submitVideoJob,
  pollRenderStatus,
  checkRenderStatus,
} from "@/server/services/video.service";
import type { ServiceResult } from "@/lib/service-result";

/* ==================================================================
   POST /api/generate-video
   ────────────────────────────
   Returns { success, renderId, status, videoUrl?, meta: { mode, error? } }

   Phase A (submitVideoJob) now returns ServiceResult thanks to the
   fallback shield. The route handler unwraps it and returns the
   meta alongside the data.
   ================================================================== */

/* ── Tier-aware polling budget ── */

interface PollBudget {
  maxAttempts: number;
  intervalMs: number;
}

function getPollBudget(): PollBudget {
  const isVercel = !!process.env.VERCEL;
  if (!isVercel) return { maxAttempts: 20, intervalMs: 3000 };

  const tier = process.env.VERCEL_TIER || "hobby";
  switch (tier) {
    case "hobby":
      return { maxAttempts: 0, intervalMs: 0 };
    case "pro":
      return { maxAttempts: 10, intervalMs: 4000 };
    case "enterprise":
      return { maxAttempts: 15, intervalMs: 5000 };
    default:
      return { maxAttempts: 6, intervalMs: 3000 };
  }
}

/* ==================================================================
   POST handler
   ================================================================== */

export async function POST(request: NextRequest) {
  /* ── 1. Parse ── */
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Malformed JSON." },
      { status: 400 }
    );
  }

  /* ── 2. Validate ── */
  let input: GenerateVideoInput;
  try {
    input = generateVideoSchema.parse(body);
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

  /* ── 3. Phase A: Submit (fallback-shielded) ── */
  let submitResult: ServiceResult<{ renderId: string; audioUrl: string }>;
  try {
    submitResult = await submitVideoJob({
      scriptText: input.scriptText,
      voiceId: input.voiceId,
      targetDurationSec: input.targetDurationSec,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Complete service failure.";
    console.error("[generate-video] Unrecoverable Phase A:", message);
    return NextResponse.json(
      {
        success: false,
        error: "Video generation is temporarily unavailable.",
        meta: { mode: "fallback", error: { severity: "unknown", message, provider: "shotstack" } },
      },
      { status: 502 }
    );
  }

  const { renderId } = submitResult.data;

  /* ── If mock/fallback — return mock video immediately ── */
  if (submitResult.mode !== "live") {
    return NextResponse.json({
      success: true,
      renderId,
      status: "done",
      videoUrl: submitResult.mode === "mock"
        ? "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
        : "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      meta: {
        mode: submitResult.mode,
        ...(submitResult.error && {
          error: {
            severity: submitResult.error.severity,
            message: submitResult.error.message,
            provider: submitResult.error.provider,
          },
        }),
      },
    });
  }

  /* ── 4. Phase B: Poll (live mode only, tier-aware) ── */
  const budget = getPollBudget();
  let videoResult;

  try {
    videoResult = await pollRenderStatus(renderId, budget);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Status poll failed.";
    console.error("[generate-video] Phase B failed:", message);

    return NextResponse.json(
      {
        success: true,
        renderId,
        status: "submitted",
        videoUrl: null,
        error: message,
        pollingEndpoint: `/api/generate-video?renderId=${renderId}`,
        meta: { mode: "live", error: { severity: "timeout", message, provider: "shotstack" } },
      },
      { status: 202 }
    );
  }

  /* ── 5. Persist to Prisma (non-blocking) ── */
  if (input.postId && videoResult.status === "done" && videoResult.videoUrl) {
    try {
      await prisma.post.update({
        where: { id: input.postId },
        data: { generatedVideoUrl: videoResult.videoUrl },
      });
    } catch {
      // Non-blocking
    }
  }

  /* ── 6. Return ── */
  const httpStatus = videoResult.status === "done" ? 200 : 202;

  return NextResponse.json(
    {
      success: true,
      renderId: videoResult.renderId,
      status: videoResult.status,
      videoUrl: videoResult.videoUrl || null,
      ...(videoResult.estimatedWaitSec && {
        estimatedWaitSec: videoResult.estimatedWaitSec,
        pollingEndpoint: `/api/generate-video?renderId=${videoResult.renderId}`,
      }),
      meta: { mode: "live" },
    },
    { status: httpStatus }
  );
}

/* ==================================================================
   GET /api/generate-video?renderId=xxx
   ================================================================== */

export async function GET(request: NextRequest) {
  const renderId = request.nextUrl.searchParams.get("renderId");

  if (!renderId) {
    return NextResponse.json(
      { success: false, error: "Query param 'renderId' is required." },
      { status: 400 }
    );
  }

  try {
    const result = await checkRenderStatus(renderId);

    if (result.status === "done" && result.videoUrl) {
      const postId = request.nextUrl.searchParams.get("postId");
      if (postId) {
        try {
          await prisma.post.update({
            where: { id: postId },
            data: { generatedVideoUrl: result.videoUrl },
          });
        } catch {
          // Non-blocking
        }
      }
    }

    return NextResponse.json({
      success: true,
      renderId: result.renderId,
      status: result.status,
      videoUrl: result.videoUrl || null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Status check failed.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 502 }
    );
  }
}