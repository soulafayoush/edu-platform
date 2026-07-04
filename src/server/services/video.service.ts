/* ==================================================================
   Shotstack Video Rendering Service  (FALLBACK-SHIELD version)
   ────────────────────────────────────────────────────────────────
   Returns ServiceResult<VideoRenderResult>. The submit phase
   (TTS + Shotstack) is wrapped in withMockFallback so that if
   either ElevenLabs or Shotstack fails, a mock video URL is
   returned immediately instead of crashing the dashboard.

   CRITICAL FIX vs. original:
     - Original THREW on missing SHOTSTACK_API_KEY or ELEVENLABS_API_KEY.
     - Original had no fallback when Phase A failed.
     - Now: TTS service itself returns ServiceResult; submit phase
       is wrapped in its own withMockFallback.
   ================================================================== */

import { getProviderStatus } from "@/config/providers";
import { MOCK_VIDEO_URL } from "@/lib/mock-data";
import {
  withMockFallback,
  type ServiceResult,
} from "@/lib/service-result";
import { generateSpeech, type TTSResult } from "./tts.service";

/* ------------------------------------------------------------------
   Types
------------------------------------------------------------------ */

export interface VideoRenderResult {
  videoUrl: string;
  renderId: string;
  status: "done" | "submitted" | "processing" | "failed";
  estimatedWaitSec?: number;
}

interface ShotstackSubmitResponse {
  data: { id: string; status: string };
  response?: { message?: string };
}

interface ShotstackStatusResponse {
  data: {
    id: string;
    status: "submitted" | "processing" | "done" | "failed";
    url?: string;
    error?: string;
  };
}

/* ==================================================================
   PHASE A — submitVideoJob (with fallback shield)
   ================================================================== */

export async function submitVideoJob(params: {
  scriptText: string;
  voiceId?: string;
  targetDurationSec: number;
}): Promise<ServiceResult<{ renderId: string; audioUrl: string }>> {
  const providers = getProviderStatus();

  return withMockFallback<{ renderId: string; audioUrl: string }>({
    isAvailable: providers.video.available,
    provider: "shotstack",
    liveFn: () => submitLiveVideoJob(params),
    mockFn: () => ({
      renderId: `mock_video_${Date.now()}`,
      audioUrl: MOCK_VIDEO_URL,
    }),
  });
}

/* ------------------------------------------------------------------
   Live: TTS + Shotstack submit
------------------------------------------------------------------ */

async function submitLiveVideoJob(params: {
  scriptText: string;
  voiceId?: string;
  targetDurationSec: number;
}): Promise<{ renderId: string; audioUrl: string }> {
  /* ── Step 1: TTS via ElevenLabs ── */
  const ttsResult = await generateSpeech({
    text: params.scriptText,
    voiceId: params.voiceId,
  });

  // If TTS fell back, use the mock audio URL
  const audioUrl = ttsResult.data.audioUrl;

  /* ── Step 2: Submit to Shotstack ── */
  const apiKey = process.env.SHOTSTACK_API_KEY;
  const baseUrl =
    process.env.SHOTSTACK_BASE_URL || "https://api.shotstack.io/stage";

  if (!apiKey) {
    throw new Error("Missing SHOTSTACK_API_KEY.");
  }

  const estimatedDuration = Math.ceil(params.scriptText.length / 2.5) + 3;
  const clipDuration = Math.max(
    estimatedDuration,
    params.targetDurationSec
  );

  const timeline = {
    soundtrack: { src: audioUrl, effect: "fadeInFadeOut" },
    background: "#0f172a",
    tracks: [
      {
        clips: [
          {
            asset: { type: "solid", color: "#1e293b" },
            start: 0,
            length: clipDuration,
            transition: { in: "fade", out: "fade" },
          },
        ],
      },
      {
        clips: [
          {
            asset: {
              type: "html",
              html: buildLessonHtml(params.scriptText),
              css: "body { margin: 0; padding: 0; }",
              width: 1920,
              height: 1080,
            },
            start: 0,
            length: clipDuration,
            transition: { in: "fade", out: "fade" },
          },
        ],
      },
    ],
  };

  const res = await fetch(`${baseUrl}/renders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      timeline,
      output: { format: "mp4", resolution: "1080p" },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Shotstack submit failed (${res.status}): ${body || "Unknown error"}`
    );
  }

  const json = (await res.json()) as ShotstackSubmitResponse;

  if (!json.data?.id) {
    throw new Error(
      `Shotstack returned no render ID. Response: ${JSON.stringify(
        json.response || json
      )}`
    );
  }

  return { renderId: json.data.id, audioUrl };
}

/* ==================================================================
   PHASE B — pollRenderStatus (unchanged, no fallback needed here)
   ================================================================== */

export async function pollRenderStatus(
  renderId: string,
  options?: { maxAttempts?: number; intervalMs?: number }
): Promise<VideoRenderResult> {
  const apiKey = process.env.SHOTSTACK_API_KEY;
  const baseUrl =
    process.env.SHOTSTACK_BASE_URL || "https://api.shotstack.io/stage";

  if (!apiKey) {
    // If no API key, treat mock render IDs as instantly done
    if (renderId.startsWith("mock_video_")) {
      return { videoUrl: MOCK_VIDEO_URL, renderId, status: "done" };
    }
    throw new Error("Missing SHOTSTACK_API_KEY.");
  }

  const MAX_ATTEMPTS = options?.maxAttempts ?? 20;
  const INTERVAL_MS = options?.intervalMs ?? 3000;

  if (MAX_ATTEMPTS === 0) {
    return {
      videoUrl: "",
      renderId,
      status: "submitted",
      estimatedWaitSec: 60,
    };
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(`${baseUrl}/renders/${renderId}`, {
        headers: { "x-api-key": apiKey },
      });

      if (!res.ok) {
        if (attempt < MAX_ATTEMPTS) {
          await sleep(INTERVAL_MS);
          continue;
        }
        break;
      }

      const json = (await res.json()) as ShotstackStatusResponse;
      const render = json.data;

      switch (render.status) {
        case "done":
          if (!render.url) {
            throw new Error("Shotstack reported 'done' but provided no video URL.");
          }
          return { videoUrl: render.url, renderId, status: "done" };

        case "failed":
          throw new Error(
            `Shotstack render failed: ${render.error || "No error details."}`
          );

        case "submitted":
        case "processing":
          if (attempt < MAX_ATTEMPTS) await sleep(INTERVAL_MS);
          break;
      }
    } catch (err: unknown) {
      if (
        err instanceof Error &&
        err.message.startsWith("Shotstack render failed")
      ) {
        throw err;
      }
      if (attempt < MAX_ATTEMPTS) await sleep(INTERVAL_MS);
    }
  }

  return {
    videoUrl: "",
    renderId,
    status: "submitted",
    estimatedWaitSec: Math.ceil((MAX_ATTEMPTS * INTERVAL_MS) / 1000),
  };
}

/* ==================================================================
   Public: checkRenderStatus (single-shot, for client polling)
   ================================================================== */

export async function checkRenderStatus(
  renderId: string
): Promise<VideoRenderResult> {
  return pollRenderStatus(renderId, { maxAttempts: 1, intervalMs: 0 });
}

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------ */

function buildLessonHtml(scriptText: string): string {
  const paragraphs = scriptText
    .split("\n")
    .filter((p) => p.trim())
    .map(
      (p) =>
        `<p style="margin-bottom: 24px;">${escapeHtml(p.trim())}</p>`
    )
    .join("");

  return `
    <div style="
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; width: 100%; height: 100%;
      padding: 80px 60px;
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      box-sizing: border-box;
    ">
      <div style="
        max-width: 900px; color: #f8fafc; font-size: 28px;
        line-height: 1.7; letter-spacing: 0.01em; text-align: left;
      ">${paragraphs}</div>
    </div>`.trim();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}