"use server";

import { z } from "zod";
import { getServerEnv } from "@/config/env";
import { getStaffSession } from "@/lib/auth/staff-auth";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

const profileSchema = z.object({
  displayLabel: z.string().trim().min(2, "Display name must be at least 2 characters.").max(80),
  contactPhone: z.string().trim().max(32).optional(),
  designation: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(400).optional(),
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

export interface StaffProfileData {
  userId: string;
  email: string;
  role: string;
  assignedDistrict: string | null;
  displayLabel: string;
  contactPhone: string;
  designation: string;
  bio: string;
}

export async function updateStaffProfileAction(
  input: z.infer<typeof profileSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2") {
    return { ok: false, error: "MFA (aal2) staff session required." };
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  try {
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
        action: "staff.profile_update",
        target_table: "staff_profiles",
        target_id: session.userId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save profile changes." };
  }
}

export async function updateStaffPasswordAction(
  input: z.infer<typeof passwordSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2") {
    return { ok: false, error: "MFA (aal2) staff session required." };
  }

  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid password." };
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
      return { ok: false, error: "Password update failed." };
    }

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "staff.password_update",
        target_table: "auth.users",
        target_id: session.userId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update password." };
  }
}
