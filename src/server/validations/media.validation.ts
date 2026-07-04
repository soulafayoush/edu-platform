import { z } from "zod";

/* ==================================================================
   /api/generate-image  —  Request Validation
   ================================================================== */

export const generateImageSchema = z.object({
  /** The text that will be overlaid on the generated image */
  textSummary: z
    .string()
    .min(5, "Text summary must be at least 5 characters.")
    .max(500, "Text summary must not exceed 500 characters.")
    .trim(),

  /** Optional: Prisma Post ID to attach the result to */
  postId: z.string().optional(),

  /** Optional: Cloudinary public_id prefix (default: "edu-post") */
  folder: z
    .string()
    .regex(/^[a-zA-Z0-9_\-/]+$/, "Folder must be a valid Cloudinary path.")
    .optional()
    .default("edu-post"),

  /** Optional: image dimensions */
  width: z.number().int().min(400).max(3840).optional().default(1200),
  height: z.number().int().min(400).max(2160).optional().default(630),
});

export type GenerateImageInput = z.infer<typeof generateImageSchema>;

/* ==================================================================
   /api/generate-video  —  Request Validation
   ================================================================== */

export const generateVideoSchema = z.object({
  /** The script or hook text that will be spoken in the video */
  scriptText: z
    .string()
    .min(10, "Script text must be at least 10 characters.")
    .max(3000, "Script text must not exceed 3000 characters.")
    .trim(),

  /** Optional: Prisma Post ID to attach the result to */
  postId: z.string().optional(),

  /** Optional: ElevenLabs voice ID (default from env or "Rachel") */
  voiceId: z.string().optional(),

  /** Optional: target video duration in seconds (rough guide) */
  targetDurationSec: z.number().int().min(5).max(300).optional().default(60),
});

export type GenerateVideoInput = z.infer<typeof generateVideoSchema>;