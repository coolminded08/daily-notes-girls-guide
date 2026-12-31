import "server-only";
import { randomInt } from "node:crypto";

/**
 * Crockford Base32 alphabet (excludes I, L, O, U to avoid ambiguity on small phones).
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function randomChars(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return out;
}

/**
 * Generates a high-entropy anonymous case code (OQ-05):
 * XXXXX-XXXXX = 10 chars × 5 bits = 50 bits of CSPRNG entropy.
 */
export function generateCaseCode(): string {
  const raw = randomChars(10);
  return `${raw.slice(0, 5)}-${raw.slice(5, 10)}`;
}

/**
 * Generates a high-entropy secret phrase (OQ-05):
 * XXXX-XXXX-XXXX-XXXX = 16 chars × 5 bits = 80 bits of CSPRNG entropy.
 */
export function generateCaseSecret(): string {
  const raw = randomChars(16);
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
}

/**
 * Normalizes user-entered code/secret (strips spaces/hyphens, uppercases).
 */
export function normalizeToken(value: string): string {
  return value.replaceAll(/[\s-]+/g, "").toUpperCase();
}
