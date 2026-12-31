"use server";

import { createHmac } from "node:crypto";
import { getServerEnv } from "@/config/env";
import {
  getStaffAccessToken,
  setStaffAuthCookies,
} from "@/lib/auth/staff-auth";

export interface MfaFactorSummary {
  id: string;
  friendlyName: string;
  status: string;
}

export async function listTotpFactorsAction(): Promise<{
  ok: true;
  factors: MfaFactorSummary[];
} | { ok: false; error: string }> {
  const token = await getStaffAccessToken();
  if (!token) return { ok: false, error: "Not signed in." };

  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

  const res = await fetch(`${baseUrl}/auth/v1/user`, {
    headers: {
      apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  if (!res.ok) return { ok: false, error: "Could not fetch factors." };

  const data = (await res.json()) as {
    factors?: Array<{
      id: string;
      factor_type: string;
      friendly_name?: string;
      status: string;
    }>;
  };
  const factors = (data.factors ?? [])
    .filter((f) => f.factor_type === "totp")
    .map((f) => ({
      id: f.id,
      friendlyName: f.friendly_name ?? "Authenticator app",
      status: f.status,
    }));
  return { ok: true, factors };
}

export async function enrollTotpAction(): Promise<
  | {
      ok: true;
      factorId: string;
      qrCode: string;
      secret: string;
    }
  | { ok: false; error: string }
> {
  const token = await getStaffAccessToken();
  if (!token) return { ok: false, error: "Not signed in." };

  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

  const res = await fetch(`${baseUrl}/auth/v1/factors`, {
    method: "POST",
    headers: {
      apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      factor_type: "totp",
      friendly_name: `Daily Notes ${Date.now()}`,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return {
      ok: false,
      error: errText ? `MFA setup failed: ${errText}` : "Could not start MFA setup.",
    };
  }

  const data = (await res.json()) as {
    id: string;
    totp?: { qr_code?: string; secret?: string };
  };
  if (!data.id || !data.totp?.qr_code || !data.totp?.secret) {
    return { ok: false, error: "Invalid MFA enrollment response." };
  }

  return {
    ok: true,
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
  };
}

export async function verifyTotpCodeAction(
  factorId: string,
  code: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const token = await getStaffAccessToken();
  if (!token) return { ok: false, error: "Not signed in." };

  const cleanCode = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: "Enter the 6-digit code from your authenticator app." };
  }

  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

  const challengeRes = await fetch(
    `${baseUrl}/auth/v1/factors/${encodeURIComponent(factorId)}/challenge`,
    {
      method: "POST",
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
      cache: "no-store",
    },
  );
  if (!challengeRes.ok) {
    return { ok: false, error: "Could not create MFA challenge." };
  }

  const challenge = (await challengeRes.json()) as { id?: string };
  if (!challenge.id) {
    return { ok: false, error: "Invalid MFA challenge." };
  }

  const verifyRes = await fetch(
    `${baseUrl}/auth/v1/factors/${encodeURIComponent(factorId)}/verify`,
    {
      method: "POST",
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        challenge_id: challenge.id,
        code: cleanCode,
      }),
      cache: "no-store",
    },
  );

  if (!verifyRes.ok) {
    return { ok: false, error: "Wrong 6-digit code. Please try again." };
  }

  const verified = (await verifyRes.json()) as {
    access_token?: string;
    refresh_token?: string;
  };
  if (!verified.access_token || !verified.refresh_token) {
    return { ok: false, error: "Verification did not return an upgraded session." };
  }

  await setStaffAuthCookies(verified.access_token, verified.refresh_token);
  return { ok: true };
}

function decodeBase32(input: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = input.replace(/=+$/, "").replace(/\s+/g, "").toUpperCase();
  let bits = "";
  for (const ch of cleaned) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    bits += idx.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(Number.parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

/**
 * LOCAL DEVELOPMENT ONLY: computes the real RFC 6238 6-digit TOTP code
 * from the enrollment secret so developers can complete real aal2 MFA
 * without scanning a QR code on a physical phone.
 */
export async function computeDevTotpAction(
  secret: string,
): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  if (process.env.NODE_ENV === "production") {
    return { ok: false, error: "Disabled in production." };
  }
  try {
    const key = decodeBase32(secret);
    const counter = Math.floor(Date.now() / 1000 / 30);
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter), 0);

    const hmac = createHmac("sha1", key).update(buf).digest();
    const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
    const binary =
      (((hmac[offset] ?? 0) & 0x7f) << 24) |
      (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
      (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
      ((hmac[offset + 3] ?? 0) & 0xff);
    const otp = String(binary % 1_000_000).padStart(6, "0");
    return { ok: true, code: otp };
  } catch {
    return { ok: false, error: "Could not compute dev code." };
  }
}

/**
 * LOCAL DEVELOPMENT ONLY: removes an existing verified factor using the admin API
 * so developers testing without a phone can re-enroll and auto-fill a real TOTP code.
 */
export async function resetDevTotpFactorAction(
  factorId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (process.env.NODE_ENV === "production") {
    return { ok: false, error: "Disabled in production." };
  }

  const token = await getStaffAccessToken();
  if (!token) return { ok: false, error: "Not signed in." };

  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

  const userRes = await fetch(`${baseUrl}/auth/v1/user`, {
    headers: {
      apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  if (!userRes.ok) return { ok: false, error: "Could not resolve user." };
  const user = (await userRes.json()) as { id?: string };
  if (!user.id) return { ok: false, error: "Missing user ID." };

  const delRes = await fetch(
    `${baseUrl}/auth/v1/admin/users/${encodeURIComponent(user.id)}/factors/${encodeURIComponent(factorId)}`,
    {
      method: "DELETE",
      headers: {
        apikey: env.SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
      },
      cache: "no-store",
    },
  );
  if (!delRes.ok) {
    return { ok: false, error: "Could not reset local dev MFA factor." };
  }
  return { ok: true };
}
