import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";

interface CaseSummary {
  id: string;
  case_type: string;
  priority: string | null;
  self_reported_urgent: boolean;
  status: string;
  created_at: string;
  escalated_at: string | null;
}

export default async function StaffCasesPage() {
  const session = await getStaffSession();

  if (!session) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-700">
        Please{" "}
        <Link href="/staff/login" className="font-semibold text-teal-800 underline">
          sign in
        </Link>{" "}
        to view the case queue.
      </div>
    );
  }

  if (session.role === "admin" || session.role === "editor") {
    return (
      <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        <p>
          <strong>Access denied by design (OQ-19).</strong> Role{" "}
          <code>{session.role}</code> cannot read case rows, messages, events, or
          referrals.
        </p>
        {session.role === "admin" && (
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
          >
            Go to Admin Dashboard →
          </Link>
        )}
      </div>
    );
  }

  if (session.aal !== "aal2") {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        MFA (<code>aal2</code>) is required before viewing cases.{" "}
        <Link href="/staff/mfa" className="font-semibold underline">
          Go to MFA verification
        </Link>
        .
      </div>
    );
  }

  let cases: CaseSummary[] = [];
  let loadError: string | null = null;
  try {
    cases = await staffPostgrestFetch<CaseSummary[]>(
      "cases?order=created_at.desc&select=id,case_type,priority,self_reported_urgent,status,created_at,escalated_at",
      session.accessToken,
    );
  } catch {
    loadError = "Unable to load cases for this role.";
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-stone-900">Case Queue</h1>
        {session.assignedDistrict && (
          <p className="text-sm text-stone-600">
            Scoped to district: <strong>{session.assignedDistrict}</strong> (plus any
            cases directly assigned to you).
          </p>
        )}
      </div>
      {loadError ? (
        <p className="text-sm text-rose-700">{loadError}</p>
      ) : cases.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          No assigned cases visible for your role right now.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-600">
              <tr>
                <th className="px-4 py-3 text-start">Type</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-start">Priority</th>
                <th className="px-4 py-3 text-start">Escalated</th>
                <th className="px-4 py-3 text-start">Created</th>
                <th className="px-4 py-3 text-start">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {cases.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">{c.case_type}</td>
                  <td className="px-4 py-3">{c.status}</td>
                  <td className="px-4 py-3">
                    {c.priority ?? (c.self_reported_urgent ? "self-urgent" : "untriaged")}
                  </td>
                  <td className="px-4 py-3">{c.escalated_at ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-xs text-stone-600">
                    {new Date(c.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/staff/cases/${c.id}`}
                      className="font-semibold text-teal-800 hover:underline"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
