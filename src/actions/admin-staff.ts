"use server";

import { z } from "zod";
import { getServerEnv } from "@/config/env";
import { getStaffSession } from "@/lib/auth/staff-auth";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

const CREATABLE_STAFF_ROLES = [
  "counsellor",
  "doctor",
  "safeguarding_lead",
  "district_police",
  "district_coordinator",
  "editor",
] as const;

const createStaffSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  role: z.enum(CREATABLE_STAFF_ROLES),
  assignedDistrict: z.string().trim().max(64).optional(),
  designation: z.string().trim().max(120).optional(),
  contactPhone: z.string().trim().max(32).optional(),
  bio: z.string().trim().max(400).optional(),
  active: z.boolean().default(true),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;

/**
 * Allows an authenticated aal2 Admin to directly create a new Staff account
 * (Supabase Auth user + staff_profiles row) and record it in audit_log.
 */
export async function createStaffByAdminAction(
  input: CreateStaffInput,
): Promise<
  | { ok: true; userId: string; email: string }
  | { ok: false; error: string }
> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  const parsed = createStaffSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check all fields.",
    };
  }

  try {
    const env = getServerEnv();
    const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
    const emailNormalized = parsed.data.email.toLowerCase();

    const createRes = await fetch(`${baseUrl}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: emailNormalized,
        password: parsed.data.password,
        email_confirm: true,
      }),
      cache: "no-store",
    });

    if (!createRes.ok) {
      const errText = await createRes.text().catch(() => "");
      return {
        ok: false,
        error: errText
          ? `Could not create Auth account: ${errText}`
          : "Could not create Auth account (email may already exist).",
      };
    }

    const created = (await createRes.json()) as { id?: string };
    if (!created.id) {
      return { ok: false, error: "Auth user creation returned no ID." };
    }

    await supabaseAdminFetch("staff_profiles", {
      method: "POST",
      body: {
        user_id: created.id,
        role: parsed.data.role,
        active: parsed.data.active,
        display_label: parsed.data.fullName,
        assigned_district: parsed.data.assignedDistrict?.trim() || null,
        designation: parsed.data.designation?.trim() || null,
        contact_phone: parsed.data.contactPhone?.trim() || null,
        bio: parsed.data.bio?.trim() || null,
      },
    });

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "admin.staff_create",
        target_table: "staff_profiles",
        target_id: created.id,
      },
    });

    return { ok: true, userId: created.id, email: emailNormalized };
  } catch {
    return {
      ok: false,
      error: "Could not create staff profile right now.",
    };
  }
}

const ALL_MODULES = ["cases", "sos", "feedback", "audit"] as const;

export async function updateStaffModulesAction(
  targetUserId: string,
  modules: string[],
  active: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  const sanitized = modules.filter((m): m is (typeof ALL_MODULES)[number] =>
    (ALL_MODULES as readonly string[]).includes(m),
  );

  try {
    await supabaseAdminFetch(
      `staff_profiles?user_id=eq.${encodeURIComponent(targetUserId)}`,
      {
        method: "PATCH",
        body: {
          allowed_modules: sanitized,
          active,
        },
      },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "admin.staff_permissions_update",
        target_table: "staff_profiles",
        target_id: targetUserId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save permissions." };
  }
}

export async function setStaffAccountStatusAction(
  targetUserId: string,
  status: "active" | "on_hold",
  reason?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }
  if (targetUserId === session.userId) {
    return { ok: false, error: "You cannot place your own admin account on hold." };
  }

  const trimmedReason = reason?.trim() ?? "";
  if (status === "on_hold" && trimmedReason.length < 3) {
    return { ok: false, error: "Please enter a reason before placing this account on hold." };
  }

  try {
    await supabaseAdminFetch(
      `staff_profiles?user_id=eq.${encodeURIComponent(targetUserId)}`,
      {
        method: "PATCH",
        body: {
          account_status: status,
          active: status === "active",
          status_reason: status === "on_hold" ? trimmedReason : null,
        },
      },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: status === "on_hold" ? "admin.staff_hold" : "admin.staff_activate",
        target_table: "staff_profiles",
        target_id: targetUserId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update account status." };
  }
}

export async function deleteStaffCompletelyAction(
  targetUserId: string,
  reason?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }
  if (targetUserId === session.userId) {
    return { ok: false, error: "You cannot delete your own admin account." };
  }

  const trimmedReason = reason?.trim() ?? "";
  if (trimmedReason.length < 3) {
    return { ok: false, error: "Please enter a reason before deleting this account." };
  }

  try {
    const env = getServerEnv();
    const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

    // Write immutable audit record BEFORE removing the account
    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "admin.staff_delete",
        target_table: "staff_profiles",
        target_id: targetUserId,
      },
    });

    // Delete from staff_profiles first (unlinks references)
    await supabaseAdminFetch(
      `staff_profiles?user_id=eq.${encodeURIComponent(targetUserId)}`,
      { method: "DELETE" },
    );

    // Permanently delete Auth user from Supabase Auth
    await fetch(`${baseUrl}/auth/v1/admin/users/${encodeURIComponent(targetUserId)}`, {
      method: "DELETE",
      headers: {
        apikey: env.SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
      },
      cache: "no-store",
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete staff member from database." };
  }
}
