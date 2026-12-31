import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";

interface RoleRequestRow {
  id: string;
  target_user_id: string;
  requested_role: string;
  status: string;
  created_at: string;
}

export default async function StaffUsersPage() {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2") {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in with MFA (<code>aal2</code>) to view staff role-change requests.
      </div>
    );
  }

  let requests: RoleRequestRow[] = [];
  try {
    requests = await staffPostgrestFetch<RoleRequestRow[]>(
      "role_change_requests?order=created_at.desc&select=id,target_user_id,requested_role,status,created_at",
      session.accessToken,
    );
  } catch {
    requests = [];
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-stone-900">Staff Users &amp; Two-Person Approval</h1>
        <p className="text-sm text-stone-700">
          Per <strong>OQ-19</strong>, no staff member can change their own role. Granting{" "}
          <code>safeguarding_lead</code>, <code>counsellor</code>, or <code>doctor</code>{" "}
          requires approval from an existing <code>safeguarding_lead</code>.
        </p>
      </div>
      {requests.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          No pending role-change requests visible for your role.
        </div>
      ) : (
        <ul className="space-y-2">
          {requests.map((r) => (
            <li key={r.id} className="rounded-xl border border-stone-200 bg-white p-4 text-sm">
              Target <code>{r.target_user_id}</code> → <strong>{r.requested_role}</strong> ({r.status})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
