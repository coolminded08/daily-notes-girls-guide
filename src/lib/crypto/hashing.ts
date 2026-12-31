import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeToken } from "./case-tokens";

/**
 * Computes a keyed HMAC-SHA256 hex digest using HASH_PEPPER.
 * Used for case code/secret hashes and daily-rotating IP rate-limit buckets.
 */
export function hmacSha256Hex(value: string, pepper: string): string {
  if (!pepper || pepper.length < 32) {
    throw new Error("HASH_PEPPER must be at least 32 characters.");
  }
  return createHmac("sha256", pepper).update(value, "utf8").digest("hex");
}

export function hashCaseToken(token: string, domain: "code" | "secret", pepper: string): string {
  const normalized = normalizeToken(token);
  return hmacSha256Hex(`${domain}:${normalized}`, pepper);
}

/**
 * Constant-time comparison of two hex digests to prevent timing side-channels.
 */
export function verifyHexDigest(actualHex: string, expectedHex: string): boolean {
  const a = Buffer.from(actualHex, "hex");
  const b = Buffer.from(expectedHex, "hex");
  if (a.length === 0 || a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
