"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  decideStaffApplicationAction,
  deleteStaffApplicationAction,
  type StaffApplicationRow,
} from "@/actions/staff-applications";

const STATUS_BADGES: Record<StaffApplicationRow["status"], string> = {
  pending: "bg-amber-100 text-amber-950",
  approved: "bg-teal-100 text-teal-950",
  on_hold: "bg-sky-100 text-sky-950",
  rejected: "bg-rose-100 text-rose-950",
};

export function AdminApplicationsClient({
  initialRows,
}: {
  initialRows: StaffApplicationRow[];
}) {
  const router = useRouter();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});

  async function handleDecision(
    id: string,
    decision: "approved" | "on_hold" | "rejected",
  ) {
    setBusyId(id);
    const res = await decideStaffApplicationAction({
      applicationId: id,
      decision,
      ...(reasons[id]?.trim() ? { reason: reasons[id].trim() } : {}),
    });
    setBusyId(null);

    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [id]: { ok: false, text: res.error } }));
    } else {
      const msg =
        decision === "approved" && res.tempPassword
          ? `Approved! One-time password for login (shown once): ${res.tempPassword}`
          : `Updated status to "${decision.replaceAll("_", " ")}".`;
      setFeedback((prev) => ({ ...prev, [id]: { ok: true, text: msg } }));
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    const res = await deleteStaffApplicationAction(id);
    setBusyId(null);
    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [id]: { ok: false, text: res.error } }));
    } else {
      router.refresh();
    }
  }

  if (initialRows.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
        No staff applications yet. Share <code>/staff/register</code> to receive
        applications.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {initialRows.map((app) => {
        const msg = feedback[app.id];
        const isBusy = busyId === app.id;
        return (
          <li
            key={app.id}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 text-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-stone-900">{app.full_name}</h2>
                <p className="text-xs text-stone-600">
                  {app.email} · {app.phone} · Submitted{" "}
                  {new Date(app.created_at).toLocaleString()}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_BADGES[app.status]}`}
              >
                {app.status.replaceAll("_", " ")}
              </span>
            </div>

            <div className="grid gap-2 text-xs text-stone-700 sm:grid-cols-3">
              <p>
                <strong>Role:</strong>{" "}
                {app.requested_role_other
                  ? `Other — ${app.requested_role_other} (maps to ${app.requested_role})`
                  : app.requested_role}
              </p>
              <p>
                <strong>District:</strong> {app.district}
              </p>
              <p>
                <strong>Org:</strong> {app.organization}
              </p>
              <p>
                <strong>Designation:</strong> {app.designation}
              </p>
              {app.employee_or_badge_id && (
                <p>
                  <strong>Badge/ID:</strong> {app.employee_or_badge_id}
                </p>
              )}
              {app.qualification && (
                <p>
                  <strong>Qualification:</strong> {app.qualification}
                </p>
              )}
            </div>

            <p className="rounded-lg bg-stone-50 p-3 text-xs leading-relaxed text-stone-800">
              {app.motivation}
            </p>

            {app.decision_reason && (
              <p className="text-xs text-stone-600">
                <strong>Last reason:</strong> {app.decision_reason}
              </p>
            )}

            <div className="flex flex-col gap-3 border-t border-stone-100 pt-3 sm:flex-row sm:items-end">
              <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-stone-700">
                <span>Reason (required for Hold / Reject)</span>
                <input
                  type="text"
                  value={reasons[app.id] ?? ""}
                  onChange={(e) =>
                    setReasons((prev) => ({ ...prev, [app.id]: e.target.value }))
                  }
                  placeholder="Enter verification note or reason…"
                  className="min-h-[40px] rounded-lg border border-stone-300 px-3 text-sm"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDecision(app.id, "approved")}
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-teal-800 px-3.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDecision(app.id, "on_hold")}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-sky-300 bg-sky-50 px-3.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-60"
                >
                  Hold
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDecision(app.id, "rejected")}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-60"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDelete(app.id)}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-rose-300 bg-rose-50 px-3.5 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </div>

            {msg && (
              <p
                role="status"
                className={`rounded-lg p-2.5 text-xs font-medium ${
                  msg.ok
                    ? "bg-teal-50 text-teal-950"
                    : "bg-rose-50 text-rose-900"
                }`}
              >
                {msg.text}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
