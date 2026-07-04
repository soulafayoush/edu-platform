import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { generateImageSchema } from "@/server/validations/media.validation";
import { generateLessonImage } from "@/server/services/image.service";
import type { ServiceResult } from "@/lib/service-result";
import type { ImageResult } from "@/server/services/image.service";

/* ==================================================================
   POST /api/generate-image
   ─────────────────────────
   Returns { success, imageUrl, meta: { mode, error? } }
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
  let input;
  try {
    input = generateImageSchema.parse(body);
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

  /* ── 3. Call image service (fallback-shielded) ── */
  let result: ServiceResult<ImageResult>;
  try {
    result = await generateLessonImage({
      textSummary: input.textSummary,
      folder: input.folder,
      width: input.width,
      height: input.height,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Complete service failure.";
    console.error("[generate-image] Unrecoverable:", message);
    return NextResponse.json(
      {
        success: false,
        error: "Image generation is temporarily unavailable.",
        meta: { mode: "fallback", error: { severity: "unknown", message, provider: "cloudinary" } },
      },
      { status: 502 }
    );
  }

  /* ── 4. Persist to Prisma (non-blocking) ── */
  if (input.postId) {
    try {
      await prisma.post.update({
        where: { id: input.postId },
        data: { generatedImageUrl: result.data.url },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "DB error.";
      console.error("[generate-image] Prisma update failed:", message);
    }
  }

  /* ── 5. Return — ALWAYS 200 ── */
  return NextResponse.json({
    success: true,
    imageUrl: result.data.url,
    publicId: result.data.publicId,
    dimensions: {
      width: result.data.width,
      height: result.data.height,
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