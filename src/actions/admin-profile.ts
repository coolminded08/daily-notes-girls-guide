"use server";

import { z } from "zod";
import { getServerEnv } from "@/config/env";
import { getStaffSession } from "@/lib/auth/staff-auth";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

const profileSchema = z.object({
  displayLabel: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80, "Display name must be 80 characters or fewer."),
  contactPhone: z
    .string()
    .trim()
    .max(32, "Phone must be 32 characters or fewer.")
    .optional(),
  designation: z
    .string()
    .trim()
    .max(120, "Designation must be 120 characters or fewer.")
    .optional(),
  bio: z
    .string()
    .trim()
    .max(400, "Bio must be 400 characters or fewer.")
    .optional(),
});

const passwordSchema = z
  .object({
    newPassword: z.string().min(8, "New password must be at least 8 characters.").max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export interface AdminProfileData {
  userId: string;
  email: string;
  role: string;
  displayLabel: string;
  contactPhone: string;
  designation: string;
  bio: string;
}

export async function updateAdminProfileAction(
  input: z.infer<typeof profileSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your profile details.",
    };
  }

  try {
    // Intentionally updates ONLY safe profile fields — never role, active, or user_id (OQ-19).
    await supabaseAdminFetch(
      `staff_profiles?user_id=eq.${encodeURIComponent(session.userId)}`,
      {
        method: "PATCH",
        body: {
          display_label: parsed.data.displayLabel,
          contact_phone: parsed.data.contactPhone?.trim() || null,
          designation: parsed.data.designation?.trim() || null,
          bio: parsed.data.bio?.trim() || null,
        },
      },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "admin.profile_update",
        target_table: "staff_profiles",
        target_id: session.userId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save profile changes right now." };
  }
}

export async function updateAdminPasswordAction(
  input: z.infer<typeof passwordSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your new password.",
    };
  }

  try {
    const env = getServerEnv();
    const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
    const res = await fetch(`${baseUrl}/auth/v1/user`, {
      method: "PUT",
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: parsed.data.newPassword }),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: "Password update failed. Please try again." };
    }

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "admin.password_update",
        target_table: "auth.users",
        target_id: session.userId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update password right now." };
  }
}
