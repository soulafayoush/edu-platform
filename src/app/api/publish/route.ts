import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { publishContent } from "@/server/services/publish.service";
import { getProviderStatus } from "@/config/providers";
import { MOCK_POSTS, getMockImageUrl, MOCK_VIDEO_URL } from "@/lib/mock-data";
import type { ServiceResult } from "@/lib/service-result";

/* ==================================================================
   POST /api/publish
   ────────────────────
   Returns { success, post, publish, meta: { mode, error? } }
   ================================================================== */

const publishSchema = z.object({
  postId: z.string().min(1, "postId is required."),
});

type PublishInput = z.infer<typeof publishSchema>;

export async function POST(request: NextRequest) {
  /* ── 1. Parse & validate ── */
  let input: PublishInput;
  try {
    const body = await request.json();
    input = publishSchema.parse(body);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed.", details: err.flatten().fieldErrors },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Malformed request." },
      { status: 400 }
    );
  }

  /* ── 2. Fetch post (DB or mock) ── */
  let post;
  let isMock = false;

  try {
    post = await prisma.post.findUnique({
      where: { id: input.postId },
      include: { author: { select: { name: true, email: true } } },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "DB error";
    console.warn("[publish] Prisma lookup failed, falling back to mock:", msg);
    post = null;
  }

  if (!post) {
    const mockPost = MOCK_POSTS.find((p) => p.id === input.postId);
    if (!mockPost) {
      return NextResponse.json(
        { success: false, error: `Post "${input.postId}" not found.` },
        { status: 404 }
      );
    }
    post = {
      id: mockPost.id,
      lessonTopic: mockPost.lessonTopic,
      generatedText: mockPost.generatedText,
      generatedImageUrl: mockPost.generatedImageUrl,
      generatedVideoUrl: mockPost.generatedVideoUrl,
      status: mockPost.status,
      createdAt: new Date(mockPost.createdAt),
      author: { name: mockPost.author.name, email: mockPost.author.email },
    } as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    isMock = true;
  }

  /* ── 3. Validate status ── */
  if (post.status !== "APPROVED") {
    return NextResponse.json(
      { success: false, error: `Cannot publish post with status "${post.status}". Only APPROVED posts can be published.`, currentStatus: post.status },
      { status: 409 }
    );
  }

  /* ── 4. Build payload ── */
  const imageUrl = post.generatedImageUrl || getMockImageUrl(post.lessonTopic);
  const videoUrl = post.generatedVideoUrl || null;

  const payload = {
    postId: post.id,
    lessonTopic: post.lessonTopic,
    contentText: post.generatedText,
    imageUrl,
    videoUrl,
    authorName: (post.author as { name: string })?.name || "Unknown",
    publishedAt: new Date().toISOString(),
  };

  /* ── 5. Dispatch (fallback-shielded) ── */
  let result: ServiceResult<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    result = await publishContent(payload);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Complete service failure.";
    console.error("[publish] Unrecoverable:", message);
    return NextResponse.json(
      {
        success: false,
        error: "Publishing is temporarily unavailable.",
        meta: { mode: "fallback", error: { severity: "unknown", message, provider: "publish" } },
      },
      { status: 502 }
    );
  }

  /* ── 6. Update DB status (non-blocking for mock) ── */
  if (!isMock && result.data.success) {
    try {
      await prisma.post.update({
        where: { id: post.id },
        data: { status: "PUBLISHED" },
      });
    } catch {
      // Non-fatal
    }
  }

  /* ── 7. Return — ALWAYS 200 ── */
  return NextResponse.json({
    success: true,
    mode: result.mode,
    post: {
      id: post.id,
      lessonTopic: post.lessonTopic,
      status: "PUBLISHED",
    },
    publish: {
      provider: result.data.provider,
      externalId: result.data.externalId || null,
      message: result.data.message,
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