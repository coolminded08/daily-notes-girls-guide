"use server";

import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { supabaseAdminFetch } from "@/lib/supabase/admin";
import { LOCALES } from "@/i18n/config";

const FEEDBACK_CATEGORIES = [
  "bug",
  "suggestion",
  "content",
  "safety_idea",
  "other",
] as const;

const feedbackSchema = z.object({
  category: z.enum(FEEDBACK_CATEGORIES),
  rating: z.number().int().min(1).max(5).optional(),
  message: z
    .string()
    .trim()
    .min(5, { error: "Please write at least 5 characters." })
    .max(1000, { error: "Feedback must be 1,000 characters or fewer." }),
  locale: z.enum(LOCALES).default("en"),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

export async function submitFeedbackAction(
  input: FeedbackInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your feedback.",
    };
  }

  try {
    const rl = await checkRateLimit("feedback_submit", 15, 60);
    if (!rl.allowed) {
      return {
        ok: false,
        error: "Too many feedback submissions recently. Please try again later.",
      };
    }

    await supabaseAdminFetch("feedback", {
      method: "POST",
      body: {
        category: parsed.data.category,
        rating: parsed.data.rating ?? null,
        message: parsed.data.message,
        locale: parsed.data.locale,
      },
    });

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not save feedback right now. Please try again later.",
    };
  }
}
