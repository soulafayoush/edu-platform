/* ==================================================================
   AI Text Generation Service  (FALLBACK-SHIELD version)
   ────────────────────────────────────────────────────
   Returns ServiceResult<AIContent>. Never throws for recoverable
   errors — falls back to mock data and reports the error metadata
   so the dashboard can display a TechErrorBadge.

   Fallback triggers:
     - API key exists but is invalid (401/403)
     - Rate limited (429)
     - Timeout or network failure
     - Malformed JSON from LLM
     - Schema validation failure
   ================================================================== */

import { getProviderStatus } from "@/config/providers";
import { getMockContentForTopic } from "@/lib/mock-data";
import {
  withMockFallback,
  type ServiceResult,
} from "@/lib/service-result";
import type { AIContent } from "../validations/generate-text.validation";

/* ==================================================================
   Public entry point
   ================================================================== */

interface GenerateTextParams {
  topic: string;
  includeCode: boolean;
  quizCount: number;
}

export async function generateEducationalText(
  params: GenerateTextParams
): Promise<ServiceResult<AIContent>> {
  const providers = getProviderStatus();

  return withMockFallback<AIContent>({
    isAvailable: providers.ai.available,
    provider: providers.ai.provider,
    liveFn: () => generateLiveText(params),
    mockFn: () => {
      const content = getMockContentForTopic(params.topic);
      // Small delay for realistic UX
      return new Promise<AIContent>((resolve) =>
        setTimeout(() => resolve(content), 600)
      );
    },
  });
}

/* ==================================================================
   Live generation — OpenAI / DeepSeek
   ================================================================== */

async function generateLiveText(
  params: GenerateTextParams
): Promise<AIContent> {
  // Dynamic ESM import — SDK only loads when actually needed
  const { default: OpenAI } = await import("openai");
  const { aiContentSchema } = await import(
    "../validations/generate-text.validation"
  );

  const apiKey = process.env.DEEPSEEK_API_KEY ?? process.env.OPENAI_API_KEY!;
  const isDeepSeek = !!process.env.DEEPSEEK_API_KEY;
  const model = isDeepSeek ? "deepseek-chat" : "gpt-4o-mini";

  const client = new OpenAI({
    apiKey,
    baseURL: isDeepSeek ? "https://api.deepseek.com" : undefined,
  });

  const userPrompt = [
    `Topic: ${params.topic}`,
    params.includeCode
      ? "Include relevant code examples where helpful."
      : "",
    `Generate exactly ${params.quizCount} multiple-choice quiz questions.`,
  ]
    .filter(Boolean)
    .join("\n");

  /* ── Call the LLM ── */
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.6,
    max_tokens: 4_000,
    // Only pass response_format to OpenAI
    ...(isDeepSeek ? {} : { response_format: { type: "json_object" } }),
  });

  const raw = response.choices[0]?.message?.content?.trim() ?? "";

  if (!raw) {
    throw new Error("The AI model returned an empty response.");
  }

  /* ── Parse + validate ── */
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Strip markdown fences (DeepSeek sometimes wraps in ```json)
    const stripped = raw
      .replace(/^```(?:json)?\s*\n?/i, "")
      .replace(/\n?```\s*$/i, "")
      .trim();
    try {
      parsed = JSON.parse(stripped);
    } catch {
      throw new Error(
        "AI returned invalid JSON that could not be parsed as structured content."
      );
    }
  }

  const result = aiContentSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `AI response schema mismatch: ${JSON.stringify(
        result.error.flatten().fieldErrors
      )}`
    );
  }

  return result.data;
}

/* ==================================================================
   System Prompt
   ================================================================== */

const SYSTEM_PROMPT = `
You are an expert educational content creator. Your role is to generate
clear, accurate, and engaging lesson material on any given topic.

## OUTPUT FORMAT

You MUST respond with ONLY a valid JSON object — no markdown fences,
no commentary, no trailing text. The JSON must conform to this exact schema:

{
  "paragraphs": [
    "A well-written introductory paragraph explaining the core concept...",
    "A follow-up paragraph that dives deeper with examples...",
    "A concluding paragraph that summarises the key takeaways..."
  ],
  "code_blocks": [
    {
      "language": "python",
      "title": "Example: Calculating the area of a circle",
      "code": "import math\\nradius = 5\\narea = math.pi * radius ** 2\\nprint(area)"
    }
  ],
  "quiz": [
    {
      "question": "What is the formula for the area of a circle?",
      "options": [
        "2 * pi * r",
        "pi * r^2",
        "pi * d",
        "2 * pi * r^2"
      ],
      "correct_index": 1
    }
  ]
}

## RULES

1. **paragraphs** — Write 3 to 6 paragraphs.
2. **code_blocks** — Only if the topic is programming/math. Otherwise [].
3. **quiz** — Each must have exactly 4 options and one correct_index.
4. **ABSOLUTELY NO MARKDOWN** — Return raw JSON only.
`.trim();