import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export interface CaseKeyRing {
  activeVersion: number;
  activeKeyBase64: string;
  previousKeys: Readonly<Record<string, string>>;
}

export interface MessageAadContext {
  caseId: string;
  messageId: string;
  keyVersion: number;
}

export interface EncryptedMessagePayload {
  ciphertext: Buffer; // encrypted bytes + 16-byte GCM auth tag appended
  iv: Buffer; // 12-byte random IV
  keyVersion: number;
}

const GCM_IV_LENGTH = 12;
const GCM_TAG_LENGTH = 16;

function decodeKey32(base64Key: string): Buffer {
  const key = Buffer.from(base64Key, "base64");
  if (key.byteLength !== 32) {
    throw new Error("Encryption key must decode to exactly 32 bytes.");
  }
  return key;
}

/**
 * Binds case_id, message_id, and key_version as AES-256-GCM AAD (OQ-14)
 * so ciphertext cannot be swapped across cases, messages, or key versions.
 */
export function buildMessageAad(ctx: MessageAadContext): Buffer {
  return Buffer.from(
    `dn-msg-v1|case:${ctx.caseId}|msg:${ctx.messageId}|kv:${ctx.keyVersion}`,
    "utf8",
  );
}

export function encryptCaseMessage(
  plaintext: string,
  ctx: Omit<MessageAadContext, "keyVersion">,
  keyRing: CaseKeyRing,
): EncryptedMessagePayload {
  const key = decodeKey32(keyRing.activeKeyBase64);
  const iv = randomBytes(GCM_IV_LENGTH);
  const keyVersion = keyRing.activeVersion;
  const aad = buildMessageAad({ ...ctx, keyVersion });

  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(aad);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertext: Buffer.concat([encrypted, authTag]),
    iv,
    keyVersion,
  };
}

export function decryptCaseMessage(
  payload: EncryptedMessagePayload,
  ctx: Omit<MessageAadContext, "keyVersion">,
  keyRing: CaseKeyRing,
): string {
  const base64Key =
    payload.keyVersion === keyRing.activeVersion
      ? keyRing.activeKeyBase64
      : keyRing.previousKeys[String(payload.keyVersion)];

  if (!base64Key) {
    throw new Error(`Missing decryption key for version ${payload.keyVersion}.`);
  }

  if (payload.iv.byteLength !== GCM_IV_LENGTH) {
    throw new Error("Invalid IV length.");
  }
  if (payload.ciphertext.byteLength < GCM_TAG_LENGTH) {
    throw new Error("Invalid ciphertext length.");
  }

  const key = decodeKey32(base64Key);
  const authTag = payload.ciphertext.subarray(
    payload.ciphertext.byteLength - GCM_TAG_LENGTH,
  );
  const encrypted = payload.ciphertext.subarray(
    0,
    payload.ciphertext.byteLength - GCM_TAG_LENGTH,
  );
  const aad = buildMessageAad({ ...ctx, keyVersion: payload.keyVersion });

  const decipher = createDecipheriv("aes-256-gcm", key, payload.iv);
  decipher.setAAD(aad);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/** Converts Buffer to PostgreSQL hex bytea literal (`\\x...`). */
export function bufferToPgBytea(buf: Buffer): string {
  return `\\x${buf.toString("hex")}`;
}

/** Parses PostgreSQL hex bytea literal (`\\x...`) back to Buffer. */
export function pgByteaToBuffer(value: string): Buffer {
  const cleaned = value.startsWith("\\x") ? value.slice(2) : value;
  return Buffer.from(cleaned, "hex");
}
