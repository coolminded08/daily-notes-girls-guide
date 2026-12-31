import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { supabaseAdminFetch } from "@/lib/supabase/admin";
import {
  AdminDirectoryClient,
  type AnonymousUserSummary,
  type DirectoryStaffRow,
} from "@/components/admin/AdminDirectoryClient";

export default async function AdminDirectoryPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to view the directory.
      </div>
    );
  }

  let staff: DirectoryStaffRow[] = [];
  const userSummary: AnonymousUserSummary = {
    totalCases: 0,
    activeCases: 0,
    urgentFlagged: 0,
    byType: [],
    byDistrict: [],
  };

  try {
    staff = await staffPostgrestFetch<DirectoryStaffRow[]>(
      "staff_profiles?order=created_at.desc&select=user_id,display_label,role,assigned_district,designation,contact_phone,active,account_status,status_reason,allowed_modules,created_at",
      session.accessToken,
    );
  } catch {
    staff = [];
  }

  try {
    // STRICT PRIVACY (OQ-19): aggregate metadata counts only — NEVER reads message text.
    const metaRows = await supabaseAdminFetch<
      Array<{
        case_type: string;
        status: string;
        district: string | null;
        self_reported_urgent: boolean;
      }>
    >("cases?select=case_type,status,district,self_reported_urgent");

    userSummary.totalCases = metaRows.length;
    userSummary.activeCases = metaRows.filter((r) => r.status !== "closed").length;
    userSummary.urgentFlagged = metaRows.filter((r) => r.self_reported_urgent).length;

    const typeMap = new Map<string, number>();
    const districtMap = new Map<string, number>();
    for (const r of metaRows) {
      typeMap.set(r.case_type, (typeMap.get(r.case_type) ?? 0) + 1);
      const d = r.district?.trim() || "Unspecified";
      districtMap.set(d, (districtMap.get(d) ?? 0) + 1);
    }

    userSummary.byType = Array.from(typeMap.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count);
    userSummary.byDistrict = Array.from(districtMap.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count);
  } catch {
    // Graceful fallback
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Directory
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Onboarded Staff &amp; Users Overview
          </h1>
          <p className="text-sm text-slate-600">
            View every onboarded staff member alongside aggregated anonymous user
            statistics (no private case messages exposed).
          </p>
        </div>
        <Link
          href="/admin/staff/new"
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-teal-800 px-5 text-xs font-semibold text-white hover:bg-teal-900"
        >
          + Add Staff
        </Link>
      </header>

      <AdminDirectoryClient
        staff={staff}
        currentAdminId={session.userId}
        userSummary={userSummary}
      />
    </div>
  );
}
