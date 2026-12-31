import "server-only";
import { headers } from "next/headers";
import { getServerEnv } from "@/config/env";
import { hmacSha256Hex } from "@/lib/crypto/hashing";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

interface RateLimitRow {
  id: string;
  request_count: number;
  expires_at: string;
}

/**
 * Reads client IP strictly from the Vercel-set header in production (OQ-15).
 * Never stores raw IP addresses — only a daily-rotating HMAC-SHA256 hash.
 */
export async function getClientIpHash(bucket: string): Promise<string> {
  const env = getServerEnv();
  const hdrs = await headers();
  const vercelIp = hdrs.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const ip =
    vercelIp ||
    (process.env.NODE_ENV !== "production" ? "local-dev" : "unknown");
  const utcDay = new Date().toISOString().slice(0, 10);
  return hmacSha256Hex(`${bucket}:${utcDay}:${ip}`, env.HASH_PEPPER);
}

/**
 * Generous DB-backed rate limiter for shared phones/networks (OQ-15).
 * Never call this on public help pages (/help-now, /safety, /privacy).
 */
export async function checkRateLimit(
  bucket: string,
  maxRequests: number,
  windowMinutes: number,
): Promise<{ allowed: boolean }> {
  const keyHash = await getClientIpHash(bucket);
  const now = new Date();
  const windowMs = windowMinutes * 60_000;
  const windowStart = new Date(
    Math.floor(now.getTime() / windowMs) * windowMs,
  );
  const expiresAt = new Date(windowStart.getTime() + windowMs + 3_600_000);

  const query = `rate_limits?key_hash=eq.${encodeURIComponent(keyHash)}&window_start=eq.${encodeURIComponent(windowStart.toISOString())}&select=id,request_count,expires_at`;
  const existing = await supabaseAdminFetch<RateLimitRow[]>(query);
  const row = existing[0];

  if (!row) {
    await supabaseAdminFetch("rate_limits", {
      method: "POST",
      body: {
        key_hash: keyHash,
        window_start: windowStart.toISOString(),
        request_count: 1,
        expires_at: expiresAt.toISOString(),
      },
    });
    return { allowed: true };
  }

  if (row.request_count >= maxRequests) {
    return { allowed: false };
  }

  await supabaseAdminFetch(`rate_limits?id=eq.${encodeURIComponent(row.id)}`, {
    method: "PATCH",
    body: { request_count: row.request_count + 1 },
  });
  return { allowed: true };
}
