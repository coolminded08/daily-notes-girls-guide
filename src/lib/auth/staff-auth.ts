import "server-only";
import { cookies } from "next/headers";
import { getServerEnv } from "@/config/env";

const ACCESS_COOKIE = "dn_staff_at";
const REFRESH_COOKIE = "dn_staff_rt";

export type StaffRole =
  | "counsellor"
  | "doctor"
  | "safeguarding_lead"
  | "district_police"
  | "district_coordinator"
  | "editor"
  | "admin";

export interface StaffSession {
  accessToken: string;
  userId: string;
  aal: "aal1" | "aal2";
  role: StaffRole;
  displayLabel: string;
  assignedDistrict: string | null;
  allowedModules: string[];
  active: boolean;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const json = Buffer.from(part, "base64url").toString("utf8");
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function setStaffAuthCookies(accessToken: string, refreshToken: string) {
  const store = await cookies();
  const isProd = process.env.NODE_ENV === "production";
  store.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 3600,
  });
  store.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function clearStaffAuthCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function getStaffAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value ?? null;
}

/**
 * Calls Supabase PostgREST using the STAFF USER's JWT so PostgreSQL RLS
 * enforces active = true, aal = 'aal2', and role scoping (OQ-19).
 */
export async function staffPostgrestFetch<T>(
  path: string,
  accessToken: string,
  options: { method?: "GET" | "POST" | "PATCH"; body?: unknown } = {},
): Promise<T> {
  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
  const init: RequestInit = {
    method: options.method ?? "GET",
    headers: {
      apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  };
  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }
  const res = await fetch(`${baseUrl}/rest/v1/${path}`, init);
  if (!res.ok) {
    throw new Error(`Staff query denied or failed (${res.status}).`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export interface AuthIdentity {
  accessToken: string;
  userId: string;
  email: string;
  aal: "aal1" | "aal2";
}

/**
 * Verifies the user's Supabase Auth JWT without querying staff_profiles.
 * Needed for MFA enrollment/verification pages where the JWT is still aal1
 * and RLS intentionally blocks reading staff_profiles until aal2.
 */
export async function getAuthIdentity(): Promise<AuthIdentity | null> {
  const token = await getStaffAccessToken();
  if (!token) return null;

  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
  const userRes = await fetch(`${baseUrl}/auth/v1/user`, {
    headers: {
      apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!userRes.ok) return null;
  const user = (await userRes.json()) as { id?: string; email?: string };
  if (!user.id) return null;

  const payload = decodeJwtPayload(token);
  const aal = payload?.aal === "aal2" ? "aal2" : "aal1";

  return {
    accessToken: token,
    userId: user.id,
    email: user.email ?? "",
    aal,
  };
}

export async function getStaffSession(): Promise<StaffSession | null> {
  const identity = await getAuthIdentity();
  if (!identity) return null;

  try {
    const profiles = await staffPostgrestFetch<
      Array<{
        user_id: string;
        role: StaffRole;
        active: boolean;
        display_label: string;
        assigned_district: string | null;
        allowed_modules: string[] | null;
      }>
    >(
      `staff_profiles?user_id=eq.${encodeURIComponent(identity.userId)}&select=user_id,role,active,display_label,assigned_district,allowed_modules`,
      identity.accessToken,
    );
    const profile = profiles[0];
    if (!profile || !profile.active) {
      return null;
    }
    return {
      accessToken: identity.accessToken,
      userId: identity.userId,
      aal: identity.aal,
      role: profile.role,
      displayLabel: profile.display_label,
      assignedDistrict: profile.assigned_district,
      allowedModules: profile.allowed_modules ?? ["cases"],
      active: profile.active,
    };
  } catch {
    return null;
  }
}
