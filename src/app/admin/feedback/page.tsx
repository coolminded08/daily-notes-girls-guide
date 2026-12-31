import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { AdminFeedbackClient } from "@/components/admin/AdminFeedbackClient";
import type { AdminFeedbackRow } from "@/actions/admin-feedback";

export default async function AdminFeedbackPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to manage feedback.
      </div>
    );
  }

  let rows: AdminFeedbackRow[] = [];
  try {
    rows = await staffPostgrestFetch<AdminFeedbackRow[]>(
      "feedback?order=created_at.desc&limit=200&select=id,category,rating,message,locale,status,admin_note,replied_at,created_at",
      session.accessToken,
    );
  } catch {
    rows = [];
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Insights
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Feedback Inbox
        </h1>
        <p className="text-sm text-slate-600">
          Filter by replied or unreplied, save internal notes, or permanently delete
          feedback entries from PostgreSQL.
        </p>
      </header>
      <AdminFeedbackClient initialRows={rows} />
    </div>
  );
}
