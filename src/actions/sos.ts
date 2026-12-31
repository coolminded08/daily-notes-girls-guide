"use server";

import { z } from "zod";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

const sosSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Please include a short message (or keep the default SOS message).")
    .max(1000),
  district: z.string().trim().max(64).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  accuracyMeters: z.number().min(0).optional(),
  source: z.enum(["web", "apk"]).default("web"),
});

export type SosInput = z.infer<typeof sosSchema>;

export interface SosAlertRow {
  id: string;
  message: string;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  accuracy_meters: number | null;
  source: "web" | "apk";
  dispatched_officer_ids: string[];
  status: "active" | "acknowledged" | "resolved";
  acknowledged_at: string | null;
  created_at: string;
}

/**
 * Dispatches an explicit user-initiated SOS alert to up to 3 active
 * district_police officers (prioritizing matching district) + admin + safeguarding_lead.
 */
export async function sendSosAlertAction(
  input: SosInput,
): Promise<
  | { ok: true; alertId: string; officerCount: number }
  | { ok: false; error: string }
> {
  const parsed = sosSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Could not send SOS alert.",
    };
  }

  try {
    const rl = await checkRateLimit("sos_alert", 10, 15);
    if (!rl.allowed) {
      return {
        ok: false,
        error: "Too many alerts sent recently. Call 112 immediately in an emergency.",
      };
    }

    // Pick up to 3 active district_police officers (matching district first, then fallback)
    const allOfficers = await supabaseAdminFetch<
      Array<{ user_id: string; assigned_district: string | null }>
    >(
      "staff_profiles?role=eq.district_police&active=eq.true&select=user_id,assigned_district",
    );

    const requestedDistrict = parsed.data.district?.trim().toLowerCase() ?? "";
    const matching = requestedDistrict
      ? allOfficers.filter(
          (o) => (o.assigned_district ?? "").toLowerCase() === requestedDistrict,
        )
      : [];
    const others = allOfficers.filter(
      (o) => !matching.some((m) => m.user_id === o.user_id),
    );
    const dispatchedIds = [...matching, ...others]
      .slice(0, 3)
      .map((o) => o.user_id);

    const createdRows = await supabaseAdminFetch<Array<{ id: string }>>(
      "sos_alerts",
      {
        method: "POST",
        prefer: "return=representation",
        body: {
          message: parsed.data.message,
          district: parsed.data.district?.trim() || null,
          latitude: parsed.data.latitude ?? null,
          longitude: parsed.data.longitude ?? null,
          accuracy_meters: parsed.data.accuracyMeters ?? null,
          source: parsed.data.source,
          dispatched_officer_ids: dispatchedIds,
          status: "active",
        },
      },
    );

    const alertId = createdRows[0]?.id ?? "";

    if (alertId) {
      await supabaseAdminFetch("audit_log", {
        method: "POST",
        body: {
          actor_id: null,
          actor_role: null,
          action: "sos.created",
          target_table: "sos_alerts",
          target_id: alertId,
        },
      });
    }

    return { ok: true, alertId, officerCount: dispatchedIds.length };
  } catch {
    return {
      ok: false,
      error: "Could not send alert right now. Call 112 immediately.",
    };
  }
}

export async function updateSosStatusAction(
  alertId: string,
  status: "acknowledged" | "resolved",
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2") {
    return { ok: false, error: "MFA (aal2) session required." };
  }

  try {
    await staffPostgrestFetch(
      `sos_alerts?id=eq.${encodeURIComponent(alertId)}`,
      session.accessToken,
      {
        method: "PATCH",
        body: {
          status,
          acknowledged_by: session.userId,
          acknowledged_at: new Date().toISOString(),
        },
      },
    );
    return { ok: true };
  } catch {
    return { ok: false, error: "Permission denied or update failed." };
  }
}
