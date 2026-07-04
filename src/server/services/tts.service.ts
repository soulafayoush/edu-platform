/* ==================================================================
   ElevenLabs TTS Service  (FALLBACK-SHIELD version)
   ────────────────────────────────────────────────────
   Returns ServiceResult<TTSResult>. If ElevenLabs is configured
   but fails, falls back to a mock audio URL.

   CRITICAL FIX vs. original:
     - Original THREW on missing key or any API error.
     - Now: checks providers, wraps live call in withMockFallback.
   ================================================================== */

import { getProviderStatus } from "@/config/providers";
import { MOCK_VIDEO_URL } from "@/lib/mock-data";
import {
  withMockFallback,
  type ServiceResult,
} from "@/lib/service-result";

/* ------------------------------------------------------------------
   Types
------------------------------------------------------------------ */

export interface TTSResult {
  audioUrl: string;
  historyId: string;
  characterCount: number;
}

/* ------------------------------------------------------------------
   Public entry point
------------------------------------------------------------------ */

export async function generateSpeech(params: {
  text: string;
  voiceId?: string;
  modelId?: string;
}): Promise<ServiceResult<TTSResult>> {
  const providers = getProviderStatus();

  return withMockFallback<TTSResult>({
    isAvailable: providers.video.tts === "elevenlabs",
    provider: "elevenlabs",
    liveFn: () => generateLiveSpeech(params),
    mockFn: () => getMockSpeech(params),
  });
}

/* ------------------------------------------------------------------
   Live: ElevenLabs TTS
------------------------------------------------------------------ */

async function generateLiveSpeech(params: {
  text: string;
  voiceId?: string;
  modelId?: string;
}): Promise<TTSResult> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ELEVENLABS_API_KEY.");
  }

  const voiceId = params.voiceId || "21m00Tcm4TlvDq8ikWAM";
  const modelId = params.modelId || "eleven_multilingual_v2";

  /* ── Call ElevenLabs TTS API ── */
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: params.text,
        model_id: modelId,
        voice_settings: {
          stability: 0.65,
          similarity_boost: 0.75,
        },
      }),
    }
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `ElevenLabs API error (${response.status}): ${body || "Unknown error"}`
    );
  }

  // Drain the audio bytes
  await response.body?.cancel();

  /* ── Poll for CDN URL ── */
  const historyItem = await pollForHistoryItem(apiKey, params.text);

  return {
    audioUrl: historyItem.audioUrl,
    historyId: historyItem.historyId,
    characterCount: params.text.length,
  };
}

/* ------------------------------------------------------------------
   Mock: public domain sample audio
------------------------------------------------------------------ */

function getMockSpeech(params: {
  text: string;
}): TTSResult {
  return {
    audioUrl: MOCK_VIDEO_URL, // Reuse the sample MP4 as a stand-in
    historyId: `mock_tts_${Date.now()}`,
    characterCount: params.text.length,
  };
}

/* ------------------------------------------------------------------
   History polling (internal)
------------------------------------------------------------------ */

async function pollForHistoryItem(
  apiKey: string,
  sourceText: string
): Promise<{ audioUrl: string; historyId: string }> {
  const MAX_ATTEMPTS = 6;
  const POLL_INTERVAL_MS = 2500;
  const textFingerprint = sourceText.slice(0, 60);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const res = await fetch("https://api.elevenlabs.io/v1/history", {
      headers: { "xi-api-key": apiKey },
    });

    if (!res.ok) continue;

    const data = (await res.json()) as {
      history?: Array<{
        history_item_id: string;
        text: string;
        status: string;
        meta: { audio_url: string };
      }>;
    };

    const items = data?.history ?? [];
    const match = items.find(
      (item) =>
        item.status === "complete" &&
        item.text.startsWith(textFingerprint) &&
        item.meta?.audio_url
    );

    if (match) {
      return {
        audioUrl: match.meta.audio_url,
        historyId: match.history_item_id,
      };
    }

    if (attempt < MAX_ATTEMPTS) {
      await sleep(POLL_INTERVAL_MS);
    }
  }

  throw new Error(
    "ElevenLabs audio not available in history endpoint " +
      `within ${MAX_ATTEMPTS * (POLL_INTERVAL_MS / 1000)}s.`
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}