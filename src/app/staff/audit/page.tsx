import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import {
  AuditLogTableClient,
  type AuditLogEntry,
} from "@/components/audit/AuditLogTableClient";

export default async function StaffAuditPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in with MFA (<code>aal2</code>) at{" "}
        <Link href="/staff/login" className="font-semibold underline">
          /staff/login
        </Link>{" "}
        to view your activity log.
      </div>
    );
  }

  const isLead = session.role === "safeguarding_lead";
  let rows: AuditLogEntry[] = [];
  try {
    const query = isLead
      ? "audit_log?order=created_at.desc&limit=200&select=id,actor_id,actor_role,action,target_table,target_id,created_at"
      : `audit_log?actor_id=eq.${encodeURIComponent(session.userId)}&order=created_at.desc&limit=100&select=id,actor_id,actor_role,action,target_table,target_id,created_at`;
    rows = await staffPostgrestFetch<AuditLogEntry[]>(query, session.accessToken);
  } catch {
    rows = [];
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Activity History
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {isLead ? "Audit Log" : "My Activity Log"}
        </h1>
        <p className="text-sm text-slate-600">
          {isLead
            ? "Append-only security and case activity across the platform."
            : "Your personal login, logout, and action history (enforced by PostgreSQL RLS)."}
        </p>
      </header>
      <AuditLogTableClient
        rows={rows}
        staffLabels={{ [session.userId]: session.displayLabel }}
      />
    </div>
  );
}
