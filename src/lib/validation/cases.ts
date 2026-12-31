import { z } from "zod";

export const CASE_TYPES = [
  "safety",
  "health",
  "violence",
  "online_abuse",
  "marriage",
  "rights",
  "other",
] as const;

export const AGE_BANDS = [
  "under_18",
  "18_to_24",
  "prefer_not_to_say",
] as const;

export const CONTACT_PREFERENCES = [
  "none",
  "case_code_only",
  "safe_phone_window",
] as const;

export const createCaseSchema = z.object({
  caseType: z.enum(CASE_TYPES),
  message: z
    .string()
    .trim()
    .min(10, { error: "Please write at least 10 characters." })
    .max(4000, { error: "Message must be 4,000 characters or fewer." }),
  selfReportedUrgent: z.boolean().default(false),
  /** Optional — never drives automated logic (OQ-18). */
  ageBand: z.enum(AGE_BANDS).optional(),
  district: z.string().trim().max(64).optional(),
  contactPreference: z.enum(CONTACT_PREFERENCES).default("case_code_only"),
});

export const caseLookupSchema = z.object({
  code: z.string().trim().min(6).max(32),
  secret: z.string().trim().min(8).max(48),
});

export const caseFollowUpSchema = caseLookupSchema.extend({
  message: z
    .string()
    .trim()
    .min(2, { error: "Please enter a short message." })
    .max(4000, { error: "Message must be 4,000 characters or fewer." }),
});

export type CreateCaseInput = z.infer<typeof createCaseSchema>;
export type CaseLookupInput = z.infer<typeof caseLookupSchema>;
export type CaseFollowUpInput = z.infer<typeof caseFollowUpSchema>;
