/* ==================================================================
   Cloudinary Image Generation Service  (FALLBACK-SHIELD version)
   ────────────────────────────────────────────────────────────────
   Returns ServiceResult<ImageResult>. If Cloudinary is configured
   but fails (invalid key, network error, etc.), falls back to a
   deterministic picsum.photos placeholder.

   CRITICAL FIX vs. original:
     - Original used requireEnv() which THREW if key was missing.
     - Original had NO fallback if Cloudinary returned an error.
     - Now: checks providers first, wraps live call in withMockFallback.
   ================================================================== */

import { getProviderStatus } from "@/config/providers";
import { getMockImageUrl } from "@/lib/mock-data";
import {
  withMockFallback,
  type ServiceResult,
} from "@/lib/service-result";

/* ------------------------------------------------------------------
   Types
------------------------------------------------------------------ */

interface GenerateImageParams {
  textSummary: string;
  folder: string;
  width: number;
  height: number;
}

export interface ImageResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/* ------------------------------------------------------------------
   Public entry point
------------------------------------------------------------------ */

export async function generateLessonImage(
  params: GenerateImageParams
): Promise<ServiceResult<ImageResult>> {
  const providers = getProviderStatus();

  return withMockFallback<ImageResult>({
    isAvailable: providers.image.available,
    provider: "cloudinary",
    liveFn: () => generateLiveImage(params),
    mockFn: () => getMockImage(params),
  });
}

/* ------------------------------------------------------------------
   Live: Cloudinary transformation URL
------------------------------------------------------------------ */

async function generateLiveImage(
  params: GenerateImageParams
): Promise<ImageResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    throw new Error(
      "Missing CLOUDINARY_CLOUD_NAME environment variable."
    );
  }

  /* ── Pick responsive font size based on text length ── */
  const textLen = params.textSummary.length;
  const fontSize =
    textLen > 300 ? 32 : textLen > 150 ? 40 : textLen > 80 ? 50 : 62;

  /* ── Wrap text for overlay readability ── */
  const maxCharsPerLine = Math.floor((params.width / fontSize) * 1.6);
  const wrappedText = wrapText(
    params.textSummary,
    Math.min(maxCharsPerLine, 60)
  );

  /* ── Build Cloudinary URL ── */
  const safeText = escapeCloudinaryText(wrappedText);

  const textLayer = encodeURIComponent(
    `text_${safeText}.co_rgb:FFFFFF.b_rgb:18181B.ltext:Roboto_${fontSize}:bold`
  );

  const timestamp = Date.now();
  const publicId = `${params.folder}/${timestamp}`;

  const transformUrl = [
    `https://res.cloudinary.com/${cloudName}/image/upload`,
    `w_${params.width},h_${params.height},c_fit`,
    `l_${textLayer},c_fit,w_0.85,h_0.7,g_center`,
    `fl_layer_apply.g_center`,
    `bo_12px_solid_rgb:ffffff`,
    `f_auto,q_auto`,
    `${publicId}.png`,
  ].join("/");

  /* ── Prefetch HEAD to warm CDN edge ── */
  const headRes = await fetch(transformUrl, { method: "HEAD" });

  if (!headRes.ok && headRes.status !== 404) {
    // Cloudinary returned a 4xx/5xx that isn't "not yet generated"
    throw new Error(
      `Cloudinary transformation failed with status ${headRes.status}. ` +
        `The cloud name or transformation may be invalid.`
    );
  }

  return {
    url: transformUrl,
    publicId,
    width: params.width,
    height: params.height,
  };
}

/* ------------------------------------------------------------------
   Mock: picsum.photos placeholder
------------------------------------------------------------------ */

function getMockImage(params: GenerateImageParams): ImageResult {
  const topic = params.textSummary.slice(0, 80);
  return {
    url: getMockImageUrl(topic, params.width, params.height),
    publicId: `mock/${Date.now()}`,
    width: params.width,
    height: params.height,
  };
}

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------ */

function escapeCloudinaryText(text: string): string {
  return text
    .replace(/%/g, "%25")
    .replace(/\n/g, "%0A")
    .replace(/:/g, "%3A");
}

function wrapText(text: string, maxCharsPerLine: number): string {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if (
      currentLine.length + word.length + 1 > maxCharsPerLine &&
      currentLine
    ) {
      lines.push(currentLine.trim());
      currentLine = "";
    }
    currentLine += ` ${word}`;
  }
  if (currentLine.trim()) lines.push(currentLine.trim());
  return lines.join("\n");
}