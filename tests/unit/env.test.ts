import { describe, expect, it } from "vitest";
import {
  isCaseSubmissionEnabled,
  parsePublicEnv,
  parseServerEnv,
} from "@/config/env";

const VALID_KEY_32 = Buffer.alloc(32, 7).toString("base64");
const VALID_PEPPER = "p".repeat(32);

function makeValidServerEnv(overrides: Record<string, string | undefined> = {}): NodeJS.ProcessEnv {
  return {
    NODE_ENV: "test",
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fake_test_key",
    SUPABASE_SECRET_KEY: "sb_secret_fake_test_key",
    CASE_ENCRYPTION_KEY: VALID_KEY_32,
    CASE_ENCRYPTION_KEY_VERSION: "1",
    HASH_PEPPER: VALID_PEPPER,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "fake-cloud",
    CLOUDINARY_API_KEY: "fake-key",
    CLOUDINARY_API_SECRET: "fake-secret",
    ...overrides,
  };
}

describe("env validation", () => {
  it("accepts valid public env", () => {
    const parsed = parsePublicEnv(makeValidServerEnv());
    expect(parsed.NEXT_PUBLIC_SUPABASE_URL).toBe("https://example.supabase.co");
  });

  it("rejects invalid public Supabase URL", () => {
    expect(() =>
      parsePublicEnv(makeValidServerEnv({ NEXT_PUBLIC_SUPABASE_URL: "not-a-url" })),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("accepts valid server env and defaults previous keys to empty map", () => {
    const parsed = parseServerEnv(makeValidServerEnv());
    expect(parsed.CASE_ENCRYPTION_KEY_VERSION).toBe(1);
    expect(parsed.CASE_ENCRYPTION_PREVIOUS_KEYS).toEqual({});
    expect(parsed.LEGAL_COPY_APPROVED).toBe(false);
  });

  it("rejects CASE_ENCRYPTION_KEY that is not 32 bytes base64", () => {
    expect(() =>
      parseServerEnv(
        makeValidServerEnv({ CASE_ENCRYPTION_KEY: Buffer.alloc(16, 1).toString("base64") }),
      ),
    ).toThrow(/CASE_ENCRYPTION_KEY/);
  });

  it("rejects short HASH_PEPPER without leaking its value", () => {
    const shortPepper = "super-secret-short-pepper-123";
    let message = "";
    try {
      parseServerEnv(makeValidServerEnv({ HASH_PEPPER: shortPepper }));
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).toMatch(/HASH_PEPPER/);
    expect(message).not.toContain(shortPepper);
  });

  it("validates previous encryption keys map", () => {
    const prevKey = Buffer.alloc(32, 9).toString("base64");
    const parsed = parseServerEnv(
      makeValidServerEnv({
        CASE_ENCRYPTION_KEY_VERSION: "2",
        CASE_ENCRYPTION_PREVIOUS_KEYS: JSON.stringify({ "1": prevKey }),
      }),
    );
    expect(parsed.CASE_ENCRYPTION_PREVIOUS_KEYS["1"]).toBe(prevKey);
  });
});

describe("isCaseSubmissionEnabled (OQ-12)", () => {
  it("disables case submission in production when LEGAL_COPY_APPROVED is unset", () => {
    expect(isCaseSubmissionEnabled({ NODE_ENV: "production" })).toBe(false);
  });

  it("disables case submission in production when LEGAL_COPY_APPROVED is false", () => {
    expect(
      isCaseSubmissionEnabled({ NODE_ENV: "production", LEGAL_COPY_APPROVED: "false" }),
    ).toBe(false);
  });

  it("enables case submission in production only when LEGAL_COPY_APPROVED is true", () => {
    expect(
      isCaseSubmissionEnabled({ NODE_ENV: "production", LEGAL_COPY_APPROVED: "true" }),
    ).toBe(true);
  });

  it("allows case submission in development with fake data", () => {
    expect(isCaseSubmissionEnabled({ NODE_ENV: "development" })).toBe(true);
  });
});
