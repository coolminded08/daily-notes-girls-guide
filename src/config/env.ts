import "server-only";
import { z } from "zod";

const base64Key32Schema = z
  .string()
  .min(1, { error: "Required" })
  .refine(
    (value) => {
      try {
        return Buffer.from(value, "base64").byteLength === 32;
      } catch {
        return false;
      }
    },
    { error: "Must be a base64-encoded 32-byte key" },
  );

const previousKeysSchema = z
  .string()
  .optional()
  .transform((raw, ctx) => {
    if (!raw || raw.trim() === "") {
      return {} as Record<string, string>;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      const recordSchema = z.record(z.string().regex(/^\d+$/), base64Key32Schema);
      const result = recordSchema.safeParse(parsed);
      if (!result.success) {
        ctx.addIssue({
          code: "custom",
          message: "CASE_ENCRYPTION_PREVIOUS_KEYS must be a JSON object mapping numeric version strings to base64 32-byte keys",
        });
        return z.NEVER;
      }
      return result.data;
    } catch {
      ctx.addIssue({
        code: "custom",
        message: "CASE_ENCRYPTION_PREVIOUS_KEYS must be valid JSON",
      });
      return z.NEVER;
    }
  });

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url({ error: "Must be a valid URL" }),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1, { error: "Required" }),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1, { error: "Required" }),
});

export const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(1, { error: "Required" }),
  CASE_ENCRYPTION_KEY: base64Key32Schema,
  CASE_ENCRYPTION_KEY_VERSION: z.coerce.number().int().min(1).default(1),
  CASE_ENCRYPTION_PREVIOUS_KEYS: previousKeysSchema,
  HASH_PEPPER: z.string().min(32, { error: "Must be at least 32 characters" }),
  CLOUDINARY_API_KEY: z.string().min(1, { error: "Required" }),
  CLOUDINARY_API_SECRET: z.string().min(1, { error: "Required" }),
  LEGAL_COPY_APPROVED: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function formatIssues(issues: readonly z.core.$ZodIssue[]): string {
  return issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
}

export function parsePublicEnv(source: NodeJS.ProcessEnv): PublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid public environment configuration: ${formatIssues(result.error.issues)}`);
  }
  return result.data;
}

export function parseServerEnv(source: NodeJS.ProcessEnv): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid server environment configuration: ${formatIssues(result.error.issues)}`);
  }
  return result.data;
}

let cachedServerEnv: ServerEnv | null = null;

/**
 * Validated server-only environment variables.
 * Never prints secret values in error messages.
 */
export function getServerEnv(): ServerEnv {
  if (!cachedServerEnv) {
    cachedServerEnv = parseServerEnv(process.env);
  }
  return cachedServerEnv;
}

/**
 * OQ-12: In production, /ask and /case/new must stay disabled while legal
 * placeholders remain unapproved.
 */
export function isCaseSubmissionEnabled(
  source: NodeJS.ProcessEnv = process.env,
): boolean {
  if (source.NODE_ENV === "production") {
    return source.LEGAL_COPY_APPROVED === "true";
  }
  return true;
}
