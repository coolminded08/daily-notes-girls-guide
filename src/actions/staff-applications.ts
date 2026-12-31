"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getServerEnv } from "@/config/env";
import { getStaffSession } from "@/lib/auth/staff-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

const APPLICABLE_ROLES = [
  "counsellor",
  "doctor",
  "safeguarding_lead",
  "district_police",
  "district_coordinator",
  "editor",
  "other",
] as const;

const applicationSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required.").max(120),
    email: z.string().trim().email("Enter a valid email address.").max(160),
    phone: z.string().trim().min(7, "Enter a valid phone number.").max(32),
    requestedRole: z.enum(APPLICABLE_ROLES),
    requestedRoleOther: z.string().trim().max(120).optional(),
    district: z.string().trim().min(2, "District/city is required.").max(64),
    organization: z.string().trim().min(2, "Organization/department is required.").max(160),
    designation: z.string().trim().min(2, "Designation is required.").max(120),
    qualification: z.string().trim().max(240).optional(),
    employeeOrBadgeId: z.string().trim().max(64).optional(),
    motivation: z.string().trim().min(10, "Please explain briefly why you are applying.").max(1500),
  })
  .refine(
    (data) =>
      data.requestedRole !== "other" ||
      (data.requestedRoleOther !== undefined &&
        data.requestedRoleOther.trim().length >= 2),
    {
      message: "Please specify your role when selecting Other.",
      path: ["requestedRoleOther"],
    },
  );

export type StaffApplicationInput = z.infer<typeof applicationSchema>;

export interface StaffApplicationRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  requested_role: string;
  requested_role_other: string | null;
  district: string;
  organization: string;
  designation: string;
  qualification: string | null;
  employee_or_badge_id: string | null;
  motivation: string;
  status: "pending" | "approved" | "on_hold" | "rejected";
  decision_reason: string | null;
  auth_user_id: string | null;
  created_at: string;
}

export async function submitStaffApplicationAction(
  input: StaffApplicationInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check all required fields.",
    };
  }

  try {
    const rl = await checkRateLimit("staff_apply", 10, 60);
    if (!rl.allowed) {
      return { ok: false, error: "Too many applications submitted recently. Try again later." };
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const existing = await supabaseAdminFetch<Array<{ id: string; status: string }>>(
      `staff_applications?email=eq.${encodeURIComponent(emailNormalized)}&select=id,status`,
    );
    if (existing.length > 0) {
      return {
        ok: false,
        error: `An application for this email already exists (status: ${existing[0]?.status}).`,
      };
    }

    const isOtherRole = parsed.data.requestedRole === "other";
    const dbRole = isOtherRole
      ? "district_coordinator"
      : parsed.data.requestedRole;

    await supabaseAdminFetch("staff_applications", {
      method: "POST",
      body: {
        full_name: parsed.data.fullName,
        email: emailNormalized,
        phone: parsed.data.phone,
        requested_role: dbRole,
        requested_role_other: isOtherRole
          ? (parsed.data.requestedRoleOther?.trim() || null)
          : null,
        district: parsed.data.district,
        organization: parsed.data.organization,
        designation: parsed.data.designation,
        qualification: parsed.data.qualification || null,
        employee_or_badge_id: parsed.data.employeeOrBadgeId || null,
        motivation: parsed.data.motivation,
        status: "pending",
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not submit your application right now." };
  }
}

export async function decideStaffApplicationAction(input: {
  applicationId: string;
  decision: "approved" | "on_hold" | "rejected";
  reason?: string;
}): Promise<
  | { ok: true; tempPassword?: string }
  | { ok: false; error: string }
> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  const trimmedReason = input.reason?.trim() ?? "";
  if (
    (input.decision === "on_hold" || input.decision === "rejected") &&
    trimmedReason.length < 3
  ) {
    return {
      ok: false,
      error: "Please provide a clear reason when placing an application on hold or rejecting it.",
    };
  }

  try {
    const rows = await supabaseAdminFetch<StaffApplicationRow[]>(
      `staff_applications?id=eq.${encodeURIComponent(input.applicationId)}&select=*`,
    );
    const app = rows[0];
    if (!app) {
      return { ok: false, error: "Application not found." };
    }

    const env = getServerEnv();
    const baseUrl = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

    if (input.decision === "approved") {
      let authUserId = app.auth_user_id;
      let tempPassword: string | undefined;

      if (!authUserId) {
        tempPassword = `DN-${randomBytes(9).toString("base64url")}`;
        const createRes = await fetch(`${baseUrl}/auth/v1/admin/users`, {
          method: "POST",
          headers: {
            apikey: env.SUPABASE_SECRET_KEY,
            Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: app.email,
            password: tempPassword,
            email_confirm: true,
          }),
          cache: "no-store",
        });

        if (!createRes.ok) {
          const text = await createRes.text().catch(() => "");
          return { ok: false, error: `Could not create Auth account: ${text}` };
        }
        const created = (await createRes.json()) as { id?: string };
        if (!created.id) {
          return { ok: false, error: "Auth user creation returned no ID." };
        }
        authUserId = created.id;
      }

      // Activate staff_profiles row (enables login!)
      const existingProfiles = await supabaseAdminFetch<Array<{ user_id: string }>>(
        `staff_profiles?user_id=eq.${encodeURIComponent(authUserId)}&select=user_id`,
      );
      if (existingProfiles.length === 0) {
        await supabaseAdminFetch("staff_profiles", {
          method: "POST",
          body: {
            user_id: authUserId,
            role: app.requested_role,
            active: true,
            display_label: app.full_name.slice(0, 80),
            assigned_district: app.district.slice(0, 64),
          },
        });
      } else {
        await supabaseAdminFetch(
          `staff_profiles?user_id=eq.${encodeURIComponent(authUserId)}`,
          {
            method: "PATCH",
            body: {
              active: true,
              assigned_district: app.district.slice(0, 64),
            },
          },
        );
      }

      await supabaseAdminFetch(
        `staff_applications?id=eq.${encodeURIComponent(app.id)}`,
        {
          method: "PATCH",
          body: {
            status: "approved",
            decision_reason: trimmedReason || "Approved by admin",
            reviewed_by: session.userId,
            reviewed_at: new Date().toISOString(),
            auth_user_id: authUserId,
          },
        },
      );

      await supabaseAdminFetch("audit_log", {
        method: "POST",
        body: {
          actor_id: session.userId,
          actor_role: session.role,
          action: "staff_application.approve",
          target_table: "staff_applications",
          target_id: app.id,
        },
      });

      return tempPassword ? { ok: true, tempPassword } : { ok: true };
    }

    // on_hold or rejected: immediately deactivate staff_profiles if already created
    if (app.auth_user_id) {
      await supabaseAdminFetch(
        `staff_profiles?user_id=eq.${encodeURIComponent(app.auth_user_id)}`,
        {
          method: "PATCH",
          body: { active: false },
        },
      );
    }

    await supabaseAdminFetch(
      `staff_applications?id=eq.${encodeURIComponent(app.id)}`,
      {
        method: "PATCH",
        body: {
          status: input.decision,
          decision_reason: trimmedReason,
          reviewed_by: session.userId,
          reviewed_at: new Date().toISOString(),
        },
      },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action:
          input.decision === "on_hold"
            ? "staff_application.hold"
            : "staff_application.reject",
        target_table: "staff_applications",
        target_id: app.id,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update application status." };
  }
}

export async function deleteStaffApplicationAction(
  applicationId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  try {
    const rows = await supabaseAdminFetch<StaffApplicationRow[]>(
      `staff_applications?id=eq.${encodeURIComponent(applicationId)}&select=id,auth_user_id`,
    );
    const app = rows[0];
    if (!app) {
      return { ok: false, error: "Application not found." };
    }

    if (app.auth_user_id) {
      await supabaseAdminFetch(
        `staff_profiles?user_id=eq.${encodeURIComponent(app.auth_user_id)}`,
        {
          method: "PATCH",
          body: { active: false },
        },
      );
    }

    await supabaseAdminFetch(
      `staff_applications?id=eq.${encodeURIComponent(applicationId)}`,
      { method: "DELETE" },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "staff_application.delete",
        target_table: "staff_applications",
        target_id: applicationId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete application." };
  }
}
