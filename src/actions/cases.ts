"use server";

import { randomUUID } from "node:crypto";
import { getServerEnv, isCaseSubmissionEnabled } from "@/config/env";
import {
  bufferToPgBytea,
  decryptCaseMessage,
  encryptCaseMessage,
  pgByteaToBuffer,
  type CaseKeyRing,
} from "@/lib/crypto/case-cipher";
import { generateCaseCode, generateCaseSecret } from "@/lib/crypto/case-tokens";
import { hashCaseToken, verifyHexDigest } from "@/lib/crypto/hashing";
import { checkRateLimit } from "@/lib/rate-limit";
import { supabaseAdminFetch } from "@/lib/supabase/admin";
import {
  caseFollowUpSchema,
  caseLookupSchema,
  createCaseSchema,
  type CaseFollowUpInput,
  type CaseLookupInput,
  type CreateCaseInput,
} from "@/lib/validation/cases";

function getKeyRing(): CaseKeyRing {
  const env = getServerEnv();
  return {
    activeVersion: env.CASE_ENCRYPTION_KEY_VERSION,
    activeKeyBase64: env.CASE_ENCRYPTION_KEY,
    previousKeys: env.CASE_ENCRYPTION_PREVIOUS_KEYS,
  };
}

interface CaseRow {
  id: string;
  secret_hash: string;
  case_type: string;
  status: string;
  self_reported_urgent: boolean;
  created_at: string;
}

interface CaseMessageRow {
  id: string;
  case_id: string;
  sender_type: "girl" | "staff" | "system";
  ciphertext: string;
  iv: string;
  key_version: number;
  created_at: string;
}

export type SubmitCaseResult =
  | { ok: true; caseCode: string; caseSecret: string }
  | { ok: false; error: string };

export async function submitAnonymousCase(
  input: CreateCaseInput,
): Promise<SubmitCaseResult> {
  if (!isCaseSubmissionEnabled()) {
    return {
      ok: false,
      error:
        "Submissions are disabled in production until legal wording is approved.",
    };
  }

  const parsed = createCaseSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your form entries.",
    };
  }

  try {
    const rl = await checkRateLimit("case_submit", 20, 60);
    if (!rl.allowed) {
      return {
        ok: false,
        error:
          "Too many submissions from this network recently. In an emergency, call 112, 181, or 1098 directly.",
      };
    }

    const env = getServerEnv();
    const caseCode = generateCaseCode();
    const caseSecret = generateCaseSecret();
    const codeHash = hashCaseToken(caseCode, "code", env.HASH_PEPPER);
    const secretHash = hashCaseToken(caseSecret, "secret", env.HASH_PEPPER);
    const caseId = randomUUID();
    const messageId = randomUUID();

    const encrypted = encryptCaseMessage(
      parsed.data.message,
      { caseId, messageId },
      getKeyRing(),
    );

    await supabaseAdminFetch("cases", {
      method: "POST",
      body: {
        id: caseId,
        code_hash: codeHash,
        secret_hash: secretHash,
        case_type: parsed.data.caseType,
        priority: null, // Always NULL until a human triages (OQ-03)
        self_reported_urgent: parsed.data.selfReportedUrgent,
        age_band: parsed.data.ageBand ?? null,
        status: "new",
        district: parsed.data.district?.trim() || null,
        contact_preference: parsed.data.contactPreference,
      },
    });

    await supabaseAdminFetch("case_messages", {
      method: "POST",
      body: {
        id: messageId,
        case_id: caseId,
        sender_type: "girl",
        ciphertext: bufferToPgBytea(encrypted.ciphertext),
        iv: bufferToPgBytea(encrypted.iv),
        key_version: encrypted.keyVersion,
      },
    });

    await supabaseAdminFetch("case_events", {
      method: "POST",
      body: {
        case_id: caseId,
        event_type: "created",
        to_value: "new",
      },
    });

    return { ok: true, caseCode, caseSecret };
  } catch {
    return {
      ok: false,
      error:
        "Could not submit right now. If you need urgent help, call 112, 181, or 1098 directly.",
    };
  }
}

export interface DecryptedCaseMessage {
  id: string;
  senderType: "girl" | "staff" | "system";
  body: string;
  createdAt: string;
}

export type LookupCaseResult =
  | {
      ok: true;
      caseType: string;
      status: string;
      selfReportedUrgent: boolean;
      createdAt: string;
      messages: DecryptedCaseMessage[];
    }
  | { ok: false; error: string };

const GENERIC_LOOKUP_ERROR =
  "We could not match that code and secret phrase. Please check both carefully.";

export async function lookupAnonymousCase(
  input: CaseLookupInput,
): Promise<LookupCaseResult> {
  const parsed = caseLookupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: GENERIC_LOOKUP_ERROR };
  }

  try {
    const rl = await checkRateLimit("case_lookup", 40, 15);
    if (!rl.allowed) {
      return {
        ok: false,
        error: "Too many checks right now. Please wait a few minutes and try again.",
      };
    }

    const env = getServerEnv();
    const codeHash = hashCaseToken(parsed.data.code, "code", env.HASH_PEPPER);
    const providedSecretHash = hashCaseToken(
      parsed.data.secret,
      "secret",
      env.HASH_PEPPER,
    );

    const rows = await supabaseAdminFetch<CaseRow[]>(
      `cases?code_hash=eq.${encodeURIComponent(codeHash)}&select=id,secret_hash,case_type,status,self_reported_urgent,created_at`,
    );
    const caseRow = rows[0];
    if (!caseRow || !verifyHexDigest(providedSecretHash, caseRow.secret_hash)) {
      return { ok: false, error: GENERIC_LOOKUP_ERROR };
    }

    const msgRows = await supabaseAdminFetch<CaseMessageRow[]>(
      `case_messages?case_id=eq.${encodeURIComponent(caseRow.id)}&order=created_at.asc&select=id,case_id,sender_type,ciphertext,iv,key_version,created_at`,
    );
    const keyRing = getKeyRing();

    const messages: DecryptedCaseMessage[] = msgRows.map((m) => ({
      id: m.id,
      senderType: m.sender_type,
      body: decryptCaseMessage(
        {
          ciphertext: pgByteaToBuffer(m.ciphertext),
          iv: pgByteaToBuffer(m.iv),
          keyVersion: m.key_version,
        },
        { caseId: m.case_id, messageId: m.id },
        keyRing,
      ),
      createdAt: m.created_at,
    }));

    return {
      ok: true,
      caseType: caseRow.case_type,
      status: caseRow.status,
      selfReportedUrgent: caseRow.self_reported_urgent,
      createdAt: caseRow.created_at,
      messages,
    };
  } catch {
    return { ok: false, error: GENERIC_LOOKUP_ERROR };
  }
}

export async function addAnonymousFollowUp(
  input: CaseFollowUpInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isCaseSubmissionEnabled()) {
    return {
      ok: false,
      error: "Follow-ups are disabled until legal wording is approved.",
    };
  }

  const parsed = caseFollowUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your message.",
    };
  }

  try {
    const rl = await checkRateLimit("case_followup", 30, 60);
    if (!rl.allowed) {
      return {
        ok: false,
        error: "Too many messages recently. Please try again later.",
      };
    }

    const env = getServerEnv();
    const codeHash = hashCaseToken(parsed.data.code, "code", env.HASH_PEPPER);
    const providedSecretHash = hashCaseToken(
      parsed.data.secret,
      "secret",
      env.HASH_PEPPER,
    );

    const rows = await supabaseAdminFetch<CaseRow[]>(
      `cases?code_hash=eq.${encodeURIComponent(codeHash)}&select=id,secret_hash,status`,
    );
    const caseRow = rows[0];
    if (!caseRow || !verifyHexDigest(providedSecretHash, caseRow.secret_hash)) {
      return { ok: false, error: GENERIC_LOOKUP_ERROR };
    }

    const messageId = randomUUID();
    const encrypted = encryptCaseMessage(
      parsed.data.message,
      { caseId: caseRow.id, messageId },
      getKeyRing(),
    );

    await supabaseAdminFetch("case_messages", {
      method: "POST",
      body: {
        id: messageId,
        case_id: caseRow.id,
        sender_type: "girl",
        ciphertext: bufferToPgBytea(encrypted.ciphertext),
        iv: bufferToPgBytea(encrypted.iv),
        key_version: encrypted.keyVersion,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not send your follow-up right now." };
  }
}
