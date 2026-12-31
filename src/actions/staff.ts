"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { getServerEnv } from "@/config/env";
import {
  clearStaffAuthCookies,
  getStaffSession,
  setStaffAuthCookies,
  staffPostgrestFetch,
  type StaffRole,
} from "@/lib/auth/staff-auth";
import {
  bufferToPgBytea,
  encryptCaseMessage,
  type CaseKeyRing,
} from "@/lib/crypto/case-cipher";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

function getKeyRing(): CaseKeyRing {
  const env = getServerEnv();
  return {
    activeVersion: env.CASE_ENCRYPTION_KEY_VERSION,
    activeKeyBase64: env.CASE_ENCRYPTION_KEY,
    previousKeys: env.CASE_ENCRYPTION_PREVIOUS_KEYS,
  };
}

export async function signInStaffAction(
  _prev: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const portal = String(formData.get("portal") ?? "staff");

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
    return { error: "Invalid credentials or inactive staff account." };
  }

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    user?: { id?: string };
  };
  if (!data.access_token || !data.refresh_token || !data.user?.id) {
    return { error: "Sign-in failed." };
  }

  // Enforce approval: only accounts with active = true in staff_profiles can log in.
  try {
    const profiles = await supabaseAdminFetch<
      Array<{
        role: StaffRole;
        active: boolean;
        account_status: string | null;
        status_reason: string | null;
      }>
    >(
      `staff_profiles?user_id=eq.${encodeURIComponent(data.user.id)}&select=role,active,account_status,status_reason`,
    );
    const profile = profiles[0];
    if (!profile || !profile.active) {
      if (profile?.account_status === "on_hold") {
        return {
          error: `Your account is currently on hold and cannot log in.${
            profile.status_reason ? ` Reason: ${profile.status_reason}` : ""
          }`,
        };
      }
      const apps = await supabaseAdminFetch<Array<{ status: string; decision_reason: string | null }>>(
        `staff_applications?email=eq.${encodeURIComponent(email.toLowerCase())}&select=status,decision_reason`,
      );
      const app = apps[0];
      if (app) {
        return {
          error: `Your staff account is currently "${app.status.replaceAll("_", " ")}" and cannot log in.${
            app.decision_reason ? ` Reason: ${app.decision_reason}` : ""
          }`,
        };
      }
      return {
        error: "Your account is not approved or has been deactivated by an admin.",
      };
    }

    // Strict portal RBAC: admins must use /admin/login, staff must use /staff/login.
    if (portal === "admin" && profile.role !== "admin") {
      return {
        error:
          "This portal is for Administrators only. Please sign in at /staff/login.",
      };
    }
    if (portal === "staff" && profile.role === "admin") {
      return {
        error:
          "Administrators cannot sign in through the Staff portal. Please use /admin/login.",
      };
    }
  } catch {
    return { error: "Could not verify staff approval status." };
  }

  await setStaffAuthCookies(data.access_token, data.refresh_token);

  try {
    const profiles = await supabaseAdminFetch<Array<{ role: StaffRole }>>(
      `staff_profiles?user_id=eq.${encodeURIComponent(data.user.id)}&select=role`,
    );
    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: data.user.id,
        actor_role: profiles[0]?.role ?? null,
        action: "staff.login",
        target_table: "auth.sessions",
        target_id: data.user.id,
      },
    });
  } catch {
    // Non-blocking audit write
  }

  redirect(portal === "admin" ? "/admin/mfa" : "/staff/mfa");
}

export async function signOutStaffAction() {
  try {
    const session = await getStaffSession();
    if (session) {
      await supabaseAdminFetch("audit_log", {
        method: "POST",
        body: {
          actor_id: session.userId,
          actor_role: session.role,
          action: "staff.logout",
          target_table: "auth.sessions",
          target_id: session.userId,
        },
      });
    }
  } catch {
    // Non-blocking audit write
  }
  await clearStaffAuthCookies();
  redirect("/staff/login");
}

export async function replyToCaseAction(
  caseId: string,
  replyText: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2") {
    return { ok: false, error: "MFA (aal2) staff session required." };
  }
  const trimmed = replyText.trim();
  if (trimmed.length < 2 || trimmed.length > 4000) {
    return { ok: false, error: "Reply must be between 2 and 4,000 characters." };
  }

  try {
    const messageId = randomUUID();
    const encrypted = encryptCaseMessage(
      trimmed,
      { caseId, messageId },
      getKeyRing(),
    );

    await staffPostgrestFetch("case_messages", session.accessToken, {
      method: "POST",
      body: {
        id: messageId,
        case_id: caseId,
        sender_type: "staff",
        sender_staff_id: session.userId,
        ciphertext: bufferToPgBytea(encrypted.ciphertext),
        iv: bufferToPgBytea(encrypted.iv),
        key_version: encrypted.keyVersion,
      },
    });

    await staffPostgrestFetch("case_events", session.accessToken, {
      method: "POST",
      body: {
        case_id: caseId,
        actor_staff_id: session.userId,
        event_type: "replied",
        to_value: "staff_reply",
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Permission denied or reply failed." };
  }
}

export async function requestRoleChangeAction(
  targetUserId: string,
  requestedRole: StaffRole,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }
  if (targetUserId === session.userId) {
    return { ok: false, error: "You cannot request a role change for yourself (OQ-19)." };
  }
  try {
    await staffPostgrestFetch("role_change_requests", session.accessToken, {
      method: "POST",
      body: {
        target_user_id: targetUserId,
        requested_role: requestedRole,
        requested_by: session.userId,
        status: "pending",
      },
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "Request denied by database policy." };
  }
}
