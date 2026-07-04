/* ==================================================================
   Publish Service  (FALLBACK-SHIELD version)
   ────────────────────────────────────────────────
   Returns ServiceResult<PublishResult>. If the live webhook fails
   (Make.com or Buffer), falls back to mock publish so the demo
   flow always completes.

   CRITICAL FIX vs. original:
     - Original threw on live API failure with no recovery.
     - Now: live call is wrapped in withMockFallback.
   ================================================================== */

import { getProviderStatus } from "@/config/providers";
import {
  withMockFallback,
  type ServiceResult,
} from "@/lib/service-result";

/* ------------------------------------------------------------------
   Types
------------------------------------------------------------------ */

export interface PublishPayload {
  postId: string;
  lessonTopic: string;
  contentText: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  authorName: string;
  publishedAt: string;
}

export interface PublishResult {
  success: boolean;
  provider: "make" | "buffer" | "mock";
  externalId?: string;
  message: string;
}

/* ------------------------------------------------------------------
   Public entry point
------------------------------------------------------------------ */

export async function publishContent(
  payload: PublishPayload
): Promise<ServiceResult<PublishResult>> {
  const providers = getProviderStatus();

  return withMockFallback<PublishResult>({
    isAvailable: providers.publish.available,
    provider: providers.publish.provider,
    liveFn: () => publishLiveContent(payload, providers),
    mockFn: () => mockPublish(payload),
  });
}

/* ------------------------------------------------------------------
   Live: dispatch to Make.com or Buffer
------------------------------------------------------------------ */

async function publishLiveContent(
  payload: PublishPayload,
  providers: ReturnType<typeof getProviderStatus>
): Promise<PublishResult> {
  if (providers.publish.provider === "make") {
    return publishViaMake(payload);
  }
  return publishViaBuffer(payload);
}

/* ==================================================================
   Make.com Webhook
   ================================================================== */

async function publishViaMake(
  payload: PublishPayload
): Promise<PublishResult> {
  const webhookUrl = process.env.MAKE_WEBHOOK_URL!;

  const webhookPayload = {
    event: "post.published",
    timestamp: new Date().toISOString(),
    data: {
      postId: payload.postId,
      topic: payload.lessonTopic,
      text: extractSocialText(payload),
      imageUrl: payload.imageUrl,
      videoUrl: payload.videoUrl,
      author: payload.authorName,
    },
  };

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(webhookPayload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Make.com webhook returned ${res.status}: ${body}`
    );
  }

  return {
    success: true,
    provider: "make",
    message: "Content dispatched to Make.com automation.",
  };
}

/* ==================================================================
   Buffer API
   ================================================================== */

async function publishViaBuffer(
  payload: PublishPayload
): Promise<PublishResult> {
  const token = process.env.BUFFER_ACCESS_TOKEN!;
  const profileIds = (
    process.env.BUFFER_PROFILE_IDS || ""
  )
    .split(",")
    .filter(Boolean);

  if (profileIds.length === 0) {
    throw new Error(
      "BUFFER_PROFILE_IDS is empty. Set comma-separated profile IDs."
    );
  }

  const text = extractSocialText(payload);
  const results: Array<{ profileId: string; success: boolean; id?: string }> = [];

  for (const profileId of profileIds) {
    const res = await fetch(
      "https://api.bufferapp.com/1/updates/create.json",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`,
        },
        body: new URLSearchParams({
          text,
          "profile_ids[]": profileId,
          "media[photo]": payload.imageUrl || "",
          shorten: "true",
        }),
      }
    );

    if (!res.ok) {
      results.push({ profileId, success: false });
      continue;
    }

    const json = (await res.json()) as {
      success: boolean;
      updates?: Array<{ id: string }>;
    };
    results.push({
      profileId,
      success: json.success,
      id: json.updates?.[0]?.id,
    });
  }

  const succeeded = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success);

  if (succeeded.length === 0) {
    throw new Error(
      `Buffer publish failed for all ${results.length} profiles.`
    );
  }

  return {
    success: true,
    provider: "buffer",
    externalId: succeeded[0].id,
    message: `Published to ${succeeded.length}/${results.length} profiles.${failed.length > 0 ? ` Failed: ${failed.map((f) => f.profileId).join(", ")}.` : ""}`,
  };
}

/* ==================================================================
   Mock publish
   ================================================================== */

async function mockPublish(
  payload: PublishPayload
): Promise<PublishResult> {
  await new Promise((r) => setTimeout(r, 400));

  return {
    success: true,
    provider: "mock",
    externalId: `mock_${Date.now()}`,
    message: `[Demo Mode] "${payload.lessonTopic}" marked as published.`,
  };
}

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------ */

function extractSocialText(payload: PublishPayload): string {
  if (!payload.contentText) {
    return `New lesson: ${payload.lessonTopic}\n\nGenerated with EduPlatform AI.`;
  }

  try {
    const parsed = JSON.parse(payload.contentText) as {
      paragraphs?: string[];
    };
    if (parsed.paragraphs?.[0]) {
      const first = parsed.paragraphs[0];
      return first.length > 280 ? first.slice(0, 277) + "..." : first;
    }
  } catch {
    // Not valid JSON — use raw text
  }

  const raw = payload.contentText;
  return raw.length > 280 ? raw.slice(0, 277) + "..." : raw;
}