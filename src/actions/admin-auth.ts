"use server";

import { redirect } from "next/navigation";
import { getServerEnv } from "@/config/env";
import {
  clearStaffAuthCookies,
  setStaffAuthCookies,
  type StaffRole,
} from "@/lib/auth/staff-auth";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

/**
 * Dedicated Admin sign-in action.
 * Enforces active = true AND role === "admin" before setting session cookies.
 */
export async function signInAdminAction(
  _prev: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const env = getServerEnv();
  const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

  const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  if (!res.ok) {
    return { error: "Invalid administrator email or password." };
  }

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    user?: { id?: string };
  };
  if (!data.access_token || !data.refresh_token || !data.user?.id) {
    return { error: "Sign-in failed." };
  }

  try {
    const profiles = await supabaseAdminFetch<Array<{ role: StaffRole; active: boolean }>>(
      `staff_profiles?user_id=eq.${encodeURIComponent(data.user.id)}&select=role,active`,
    );
    const profile = profiles[0];
    if (!profile || !profile.active || profile.role !== "admin") {
      return {
        error: "This portal is for active Administrators only. Staff should use /staff/login.",
      };
    }
  } catch {
    return { error: "Could not verify administrator role." };
  }

  await setStaffAuthCookies(data.access_token, data.refresh_token);

  // Best-effort audit log entry for admin login
  try {
    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: data.user.id,
        actor_role: "admin",
        action: "admin.login",
        target_table: "auth.sessions",
        target_id: data.user.id,
      },
    });
  } catch {
    // Do not block sign-in if audit insert fails
  }

  redirect("/admin/mfa");
}

export async function signOutAdminAction() {
  try {
    const { getStaffSession } = await import("@/lib/auth/staff-auth");
    const session = await getStaffSession();
    if (session) {
      await supabaseAdminFetch("audit_log", {
        method: "POST",
        body: {
          actor_id: session.userId,
          actor_role: session.role,
          action: "admin.logout",
          target_table: "auth.sessions",
          target_id: session.userId,
        },
      });
    }
  } catch {
    // Continue sign-out
  }
  await clearStaffAuthCookies();
  redirect("/admin/login");
}
