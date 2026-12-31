import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import {
  AdminStaffPermissionsClient,
  type ManagedStaffRow,
} from "@/components/admin/AdminStaffPermissionsClient";

export default async function AdminUsersPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to manage staff permissions.
      </div>
    );
  }

  let staffRows: ManagedStaffRow[] = [];
  try {
    staffRows = await staffPostgrestFetch<ManagedStaffRow[]>(
      "staff_profiles?order=created_at.desc&select=user_id,display_label,role,assigned_district,active,allowed_modules",
      session.accessToken,
    );
  } catch {
    staffRows = [];
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Governance
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Users &amp; Module Permissions
          </h1>
          <p className="text-sm text-slate-600">
            Control which workspace modules each staff member can see (Case Queue, SOS
            Alerts, Feedback, Audit Log) and toggle active status.
          </p>
        </div>
        <Link
          href="/admin/staff/new"
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-teal-800 px-5 text-xs font-semibold text-white hover:bg-teal-900"
        >
          + Add Staff
        </Link>
      </header>

      <AdminStaffPermissionsClient
        initialStaff={staffRows}
        currentAdminId={session.userId}
      />
    </div>
  );
}
