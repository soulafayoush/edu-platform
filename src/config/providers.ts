/* ==================================================================
   Provider Configuration & Feature Flags
   ────────────────────────────────────────
   A single source of truth for checking which API keys are available.
   Every service reads from here to decide: real API call vs. mock
   fallback.

   Demo mode is ACTIVE when ALL external provider keys are missing.
   Individual providers can be missing while others work.
   ================================================================== */

export interface ProviderStatus {
  /** True when ALL external API keys are missing (full demo mode) */
  isDemoMode: boolean;

  ai: {
    available: boolean;
    provider: "openai" | "deepseek" | "none";
  };

  image: {
    available: boolean;
    provider: "cloudinary" | "none";
  };

  video: {
    available: boolean;
    tts: "elevenlabs" | "none";
    render: "shotstack" | "none";
  };

  publish: {
    available: boolean;
    provider: "make" | "buffer" | "none";
  };
}

/**
 * Read environment variables once at module load and compute which
 * providers are available. This is called per-request in serverless
 * (env can differ between requests in theory), but it's cheap.
 */
export function getProviderStatus(): ProviderStatus {
  const hasOpenAI = !!process.env.OPENAI_API_KEY;
  const hasDeepSeek = !!process.env.DEEPSEEK_API_KEY;
  const hasCloudinary = !!process.env.CLOUDINARY_CLOUD_NAME;
  const hasElevenLabs = !!process.env.ELEVENLABS_API_KEY;
  const hasShotstack = !!process.env.SHOTSTACK_API_KEY;
  const hasMakeWebhook = !!process.env.MAKE_WEBHOOK_URL;
  const hasBuffer = !!process.env.BUFFER_ACCESS_TOKEN;

  const anyAi = hasOpenAI || hasDeepSeek;
  const anyVideo = hasElevenLabs && hasShotstack;
  const anyPublish = hasMakeWebhook || hasBuffer;

  return {
    isDemoMode: !anyAi && !hasCloudinary && !anyVideo && !anyPublish,

    ai: {
      available: anyAi,
      provider: hasDeepSeek ? "deepseek" : hasOpenAI ? "openai" : "none",
    },

    image: {
      available: hasCloudinary,
      provider: hasCloudinary ? "cloudinary" : "none",
    },

    video: {
      available: anyVideo,
      tts: hasElevenLabs ? "elevenlabs" : "none",
      render: hasShotstack ? "shotstack" : "none",
    },

    publish: {
      available: anyPublish,
      provider: hasMakeWebhook ? "make" : hasBuffer ? "buffer" : "none",
    },
  };
}

/**
 * Returns a human-readable summary of what's active.
 * Useful for a /api/health endpoint or demo banner.
 */
export function getProviderSummary(): string {
  const p = getProviderStatus();
  if (p.isDemoMode) return "DEMO MODE — all API keys missing, using mock data";
  const parts: string[] = [];
  if (p.ai.available) parts.push(`AI: ${p.ai.provider}`);
  if (p.image.available) parts.push(`Image: ${p.image.provider}`);
  if (p.video.available) parts.push(`Video: ${p.video.tts}+${p.video.render}`);
  if (p.publish.available) parts.push(`Publish: ${p.publish.provider}`);
  return `Live mode — ${parts.join(", ")}`;
}