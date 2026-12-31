import { randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  bufferToPgBytea,
  decryptCaseMessage,
  encryptCaseMessage,
  pgByteaToBuffer,
} from "@/lib/crypto/case-cipher";
import {
  generateCaseCode,
  generateCaseSecret,
  normalizeToken,
} from "@/lib/crypto/case-tokens";
import { hashCaseToken, verifyHexDigest } from "@/lib/crypto/hashing";
import { isCaseSubmissionEnabled } from "@/config/env";

const KEY_V1 = randomBytes(32).toString("base64");
const KEY_V2 = randomBytes(32).toString("base64");
const PEPPER = "test-pepper-at-least-32-characters-long-1234";

describe("Phase 4 case crypto", () => {
  it("generates Crockford Base32 tokens with exact lengths (OQ-05)", () => {
    const code = generateCaseCode();
    const secret = generateCaseSecret();
    expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
    expect(secret).toMatch(
      /^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/,
    );
    expect(normalizeToken(code).length).toBe(10);
    expect(normalizeToken(secret).length).toBe(16);
  });

  it("hashes and verifies tokens in constant time", () => {
    const h1 = hashCaseToken("abcde-fghjk", "code", PEPPER);
    const h2 = hashCaseToken("ABCDEFGHJK", "code", PEPPER);
    const hSecret = hashCaseToken("abcde-fghjk", "secret", PEPPER);

    expect(verifyHexDigest(h1, h2)).toBe(true);
    expect(verifyHexDigest(h1, hSecret)).toBe(false);
  });

  it("round-trips AES-256-GCM encryption and pg bytea encoding", () => {
    const ring = { activeVersion: 1, activeKeyBase64: KEY_V1, previousKeys: {} };
    const ctx = { caseId: "case-111", messageId: "msg-222" };
    const plaintext = "Confidential test message — fake dev data.";

    const encrypted = encryptCaseMessage(plaintext, ctx, ring);
    expect(encrypted.iv.byteLength).toBe(12);
    expect(encrypted.keyVersion).toBe(1);

    const encodedCipher = bufferToPgBytea(encrypted.ciphertext);
    const encodedIv = bufferToPgBytea(encrypted.iv);

    const decrypted = decryptCaseMessage(
      {
        ciphertext: pgByteaToBuffer(encodedCipher),
        iv: pgByteaToBuffer(encodedIv),
        keyVersion: encrypted.keyVersion,
      },
      ctx,
      ring,
    );
    expect(decrypted).toBe(plaintext);
  });

  it("rejects tampered AAD (case_id or message_id swap) (OQ-14)", () => {
    const ring = { activeVersion: 1, activeKeyBase64: KEY_V1, previousKeys: {} };
    const encrypted = encryptCaseMessage(
      "secret body",
      { caseId: "case-A", messageId: "msg-1" },
      ring,
    );

    expect(() =>
      decryptCaseMessage(
        encrypted,
        { caseId: "case-B", messageId: "msg-1" },
        ring,
      ),
    ).toThrow();

    expect(() =>
      decryptCaseMessage(
        encrypted,
        { caseId: "case-A", messageId: "msg-2" },
        ring,
      ),
    ).toThrow();
  });

  it("supports zero-downtime key rotation via previousKeys", () => {
    const oldRing = { activeVersion: 1, activeKeyBase64: KEY_V1, previousKeys: {} };
    const newRing = {
      activeVersion: 2,
      activeKeyBase64: KEY_V2,
      previousKeys: { "1": KEY_V1 },
    };
    const ctx = { caseId: "case-rot", messageId: "msg-rot" };

    const encryptedWithV1 = encryptCaseMessage("old message", ctx, oldRing);
    expect(decryptCaseMessage(encryptedWithV1, ctx, newRing)).toBe("old message");
  });

  it("disables case submission in production while legal copy is unapproved (OQ-12)", () => {
    expect(
      isCaseSubmissionEnabled({ NODE_ENV: "production", LEGAL_COPY_APPROVED: "false" }),
    ).toBe(false);
    expect(
      isCaseSubmissionEnabled({ NODE_ENV: "production" }),
    ).toBe(false);
    expect(
      isCaseSubmissionEnabled({ NODE_ENV: "production", LEGAL_COPY_APPROVED: "true" }),
    ).toBe(true);
    expect(
      isCaseSubmissionEnabled({ NODE_ENV: "development" }),
    ).toBe(true);
  });
});
