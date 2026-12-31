import Link from "next/link";
import { getAuthIdentity, getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { AdminProfileClient } from "@/components/admin/AdminProfileClient";

interface ProfileRow {
  display_label: string;
  contact_phone: string | null;
  designation: string | null;
  bio: string | null;
}

export default async function AdminProfilePage() {
  const session = await getStaffSession();
  const identity = await getAuthIdentity();

  if (!session || session.aal !== "aal2" || session.role !== "admin") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in as an <strong>admin</strong> with MFA (<code>aal2</code>) at{" "}
        <Link href="/admin/login" className="font-semibold underline">
          /admin/login
        </Link>{" "}
        to edit your profile.
      </div>
    );
  }

  let profile: ProfileRow = {
    display_label: session.displayLabel,
    contact_phone: null,
    designation: null,
    bio: null,
  };

  try {
    const rows = await staffPostgrestFetch<ProfileRow[]>(
      `staff_profiles?user_id=eq.${encodeURIComponent(session.userId)}&select=display_label,contact_phone,designation,bio`,
      session.accessToken,
    );
    if (rows[0]) {
      profile = rows[0];
    }
  } catch {
    // Fallback to session displayLabel
  }

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Account Settings
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Admin Profile
        </h1>
        <p className="text-sm text-slate-600">
          Update your display name, designation, office contact, or password. Role and
          active status cannot be self-modified (OQ-19).
        </p>
      </header>
      <AdminProfileClient
        initial={{
          userId: session.userId,
          email: identity?.email ?? "",
          role: session.role,
          displayLabel: profile.display_label,
          contactPhone: profile.contact_phone ?? "",
          designation: profile.designation ?? "",
          bio: profile.bio ?? "",
        }}
      />
    </div>
  );
}
