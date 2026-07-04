import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Request Body Schema                                                */
/* ------------------------------------------------------------------ */

export const generateTextSchema = z.object({
  topic: z
    .string()
    .min(3, "Topic must be at least 3 characters.")
    .max(200, "Topic must not exceed 200 characters.")
    .trim(),

  authorId: z.string().min(1, "authorId is required."),

  /** Optional: request code examples in the output */
  includeCode: z.boolean().optional().default(false),

  /** Optional: number of quiz questions (0–10) */
  quizCount: z.number().int().min(0).max(10).optional().default(3),
});

export type GenerateTextInput = z.infer<typeof generateTextSchema>;

/* ------------------------------------------------------------------ */
/*  AI Response Schema (what we expect OpenAI to return)               */
/* ------------------------------------------------------------------ */

export const aiContentSchema = z.object({
  paragraphs: z
    .array(z.string().min(1))
    .min(1, "At least one paragraph is required."),

  code_blocks: z.array(
    z.object({
      language: z.string(),
      title: z.string().optional(),
      code: z.string(),
    })
  ).optional().default([]),

  quiz: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).min(4).max(4),
      correct_index: z.number().int().min(0).max(3),
    })
  ).optional().default([]),
});

export type AIContent = z.infer<typeof aiContentSchema>;