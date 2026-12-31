import Link from "next/link";
import { getAuthIdentity, getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { StaffProfileClient } from "@/components/staff/StaffProfileClient";
import {
  AuditLogTableClient,
  type AuditLogEntry,
} from "@/components/audit/AuditLogTableClient";

interface ProfileRow {
  display_label: string;
  contact_phone: string | null;
  designation: string | null;
  bio: string | null;
}

export default async function StaffProfilePage() {
  const session = await getStaffSession();
  const identity = await getAuthIdentity();

  if (!session || session.aal !== "aal2") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in with MFA (<code>aal2</code>) at{" "}
        <Link href="/staff/login" className="font-semibold underline">
          /staff/login
        </Link>{" "}
        to view your profile and activity log.
      </div>
    );
  }

  let profile: ProfileRow = {
    display_label: session.displayLabel,
    contact_phone: null,
    designation: null,
    bio: null,
  };
  let myLogs: AuditLogEntry[] = [];

  try {
    const [profileRows, logRows] = await Promise.all([
      staffPostgrestFetch<ProfileRow[]>(
        `staff_profiles?user_id=eq.${encodeURIComponent(session.userId)}&select=display_label,contact_phone,designation,bio`,
        session.accessToken,
      ),
      staffPostgrestFetch<AuditLogEntry[]>(
        `audit_log?actor_id=eq.${encodeURIComponent(session.userId)}&order=created_at.desc&limit=50&select=id,actor_id,actor_role,action,target_table,target_id,created_at`,
        session.accessToken,
      ),
    ]);
    if (profileRows[0]) profile = profileRows[0];
    myLogs = logRows;
  } catch {
    // Graceful fallback
  }

  const loginEvents = myLogs.filter((l) => l.action === "staff.login");
  // Index 0 is usually the current login; index 1 is the previous login
  const lastLogin = loginEvents[0]?.created_at ?? null;
  const previousLogin = loginEvents[1]?.created_at ?? null;

  return (
    <div className="max-w-4xl space-y-8">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          My Account
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Staff Profile &amp; My Activity
        </h1>
        <p className="text-sm text-slate-600">
          Update your profile details, review your last login time, and inspect your
          own account activity.
        </p>
      </header>

      {/* Last Login Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Latest Login</p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {lastLogin ? new Date(lastLogin).toLocaleString() : "Current session"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Previous Login</p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {previousLogin ? new Date(previousLogin).toLocaleString() : "First recorded login"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Recent Actions</p>
          <p className="mt-1 text-sm font-bold text-teal-800">{myLogs.length} events</p>
        </div>
      </section>

      <StaffProfileClient
        initial={{
          userId: session.userId,
          email: identity?.email ?? "",
          role: session.role,
          assignedDistrict: session.assignedDistrict,
          displayLabel: profile.display_label,
          contactPhone: profile.contact_phone ?? "",
          designation: profile.designation ?? "",
          bio: profile.bio ?? "",
        }}
      />

      <section className="space-y-3">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          My Recent Activity Log
        </h2>
        <AuditLogTableClient
          rows={myLogs}
          staffLabels={{ [session.userId]: session.displayLabel }}
          mode="self"
        />
      </section>
    </div>
  );
}
