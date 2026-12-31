import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import {
  AuditLogTableClient,
  type AuditLogEntry,
} from "@/components/audit/AuditLogTableClient";

export default async function AdminAuditPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to view the full audit log.
      </div>
    );
  }

  let rows: AuditLogEntry[] = [];
  const staffLabels: Record<string, string> = {};

  try {
    const [auditRows, profileRows] = await Promise.all([
      staffPostgrestFetch<AuditLogEntry[]>(
        "audit_log?order=created_at.desc&limit=250&select=id,actor_id,actor_role,action,target_table,target_id,created_at",
        session.accessToken,
      ),
      staffPostgrestFetch<Array<{ user_id: string; display_label: string }>>(
        "staff_profiles?select=user_id,display_label",
        session.accessToken,
      ),
    ]);
    rows = auditRows;
    for (const p of profileRows) {
      staffLabels[p.user_id] = p.display_label;
    }
  } catch {
    rows = [];
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Compliance
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Full Security Audit Log
        </h1>
        <p className="text-sm text-slate-600">
          Append-only record of all logins, logouts, SOS alerts, staff approvals,
          permission changes, and feedback actions.
        </p>
      </header>
      <AuditLogTableClient rows={rows} staffLabels={staffLabels} />
    </div>
  );
}
