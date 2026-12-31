import "server-only";
import { getServerEnv } from "@/config/env";

/**
 * Narrow server-only helper using SUPABASE_SECRET_KEY against PostgREST.
 * Never import this file from any Client Component.
 */
export async function supabaseAdminFetch<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    prefer?: string;
  } = {},
): Promise<T> {
  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
  const headers: Record<string, string> = {
    apikey: env.SUPABASE_SECRET_KEY,
    Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
    "Content-Type": "application/json",
  };

  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
    cache: "no-store",
  };
  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }

  const res = await fetch(`${baseUrl}/rest/v1/${path}`, init);

  if (!res.ok) {
    throw new Error(`Database request failed (${res.status}).`);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}
