"use server";

import { getStaffSession } from "@/lib/auth/staff-auth";
import { supabaseAdminFetch } from "@/lib/supabase/admin";

export interface AdminFeedbackRow {
  id: string;
  category: string;
  rating: number | null;
  message: string;
  locale: string;
  status: "unreplied" | "replied";
  admin_note: string | null;
  replied_at: string | null;
  created_at: string;
}

export async function updateFeedbackStatusAction(
  feedbackId: string,
  status: "replied" | "unreplied",
  adminNote?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  try {
    await supabaseAdminFetch(
      `feedback?id=eq.${encodeURIComponent(feedbackId)}`,
      {
        method: "PATCH",
        body: {
          status,
          admin_note: adminNote?.trim() || null,
          replied_at: status === "replied" ? new Date().toISOString() : null,
        },
      },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: status === "replied" ? "feedback.mark_replied" : "feedback.mark_unreplied",
        target_table: "feedback",
        target_id: feedbackId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update feedback status." };
  }
}

export async function deleteFeedbackAction(
  feedbackId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return { ok: false, error: "Admin MFA (aal2) session required." };
  }

  try {
    await supabaseAdminFetch(
      `feedback?id=eq.${encodeURIComponent(feedbackId)}`,
      { method: "DELETE" },
    );

    await supabaseAdminFetch("audit_log", {
      method: "POST",
      body: {
        actor_id: session.userId,
        actor_role: session.role,
        action: "feedback.delete",
        target_table: "feedback",
        target_id: feedbackId,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete feedback." };
  }
}
