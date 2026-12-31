import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { AdminApplicationsClient } from "@/components/admin/AdminApplicationsClient";
import type { StaffApplicationRow } from "@/actions/staff-applications";

export default async function AdminApplicationsPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to manage staff applications.
      </div>
    );
  }

  let rows: StaffApplicationRow[] = [];
  try {
    rows = await staffPostgrestFetch<StaffApplicationRow[]>(
      "staff_applications?order=created_at.desc&select=*",
      session.accessToken,
    );
  } catch {
    rows = [];
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-stone-900">Staff Applications</h1>
        <p className="text-sm text-stone-600">
          Approve, hold, reject (with reason), or permanently delete staff registration
          requests. Only <strong>approved</strong> staff can log in at{" "}
          <code>/staff/login</code>.
        </p>
      </header>
      <AdminApplicationsClient initialRows={rows} />
    </div>
  );
}
