import Link from "next/link";
import { getStaffSession } from "@/lib/auth/staff-auth";
import { AdminAddStaffForm } from "@/components/admin/AdminAddStaffForm";

export default async function AdminAddStaffPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to add staff accounts.
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Onboarding
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Add Staff Member
        </h1>
        <p className="text-sm text-slate-600">
          Directly create a confirmed staff or district officer account with all details.
          Every creation is logged in the security audit log.
        </p>
      </header>
      <AdminAddStaffForm />
    </div>
  );
}
