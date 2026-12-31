"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateStaffModulesAction } from "@/actions/admin-staff";

export interface ManagedStaffRow {
  user_id: string;
  display_label: string;
  role: string;
  assigned_district: string | null;
  active: boolean;
  allowed_modules: string[] | null;
}

const MODULE_OPTIONS = [
  { key: "cases", label: "Case Queue" },
  { key: "sos", label: "SOS Alerts" },
  { key: "feedback", label: "Feedback" },
  { key: "audit", label: "Audit Log" },
] as const;

export function AdminStaffPermissionsClient({
  initialStaff,
  currentAdminId,
}: {
  initialStaff: ManagedStaffRow[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [stateMap, setStateMap] = useState<
    Record<string, { modules: string[]; active: boolean }>
  >(() =>
    Object.fromEntries(
      initialStaff.map((s) => [
        s.user_id,
        {
          modules: s.allowed_modules ?? ["cases"],
          active: s.active,
        },
      ]),
    ),
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});

  function toggleModule(userId: string, key: string) {
    setStateMap((prev) => {
      const curr = prev[userId] ?? { modules: ["cases"], active: true };
      const exists = curr.modules.includes(key);
      const nextModules = exists
        ? curr.modules.filter((m) => m !== key)
        : [...curr.modules, key];
      return { ...prev, [userId]: { ...curr, modules: nextModules } };
    });
  }

  function toggleActive(userId: string) {
    setStateMap((prev) => {
      const curr = prev[userId] ?? { modules: ["cases"], active: true };
      return { ...prev, [userId]: { ...curr, active: !curr.active } };
    });
  }

  async function handleSave(userId: string) {
    const curr = stateMap[userId];
    if (!curr) return;
    setBusyId(userId);
    const res = await updateStaffModulesAction(userId, curr.modules, curr.active);
    setBusyId(null);
    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [userId]: { ok: false, text: res.error } }));
    } else {
      setFeedback((prev) => ({ ...prev, [userId]: { ok: true, text: "Saved!" } }));
      router.refresh();
    }
  }

  if (initialStaff.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        No staff accounts found.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {initialStaff.map((member) => {
        const curr = stateMap[member.user_id] ?? {
          modules: member.allowed_modules ?? ["cases"],
          active: member.active,
        };
        const isSelf = member.user_id === currentAdminId;
        const msg = feedback[member.user_id];

        return (
          <li
            key={member.user_id}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {member.display_label}
                  {isSelf && (
                    <span className="ms-2 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                      You
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500">
                  Role: <strong>{member.role}</strong>
                  {member.assigned_district ? ` · District: ${member.assigned_district}` : ""}
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  disabled={isSelf}
                  checked={curr.active}
                  onChange={() => toggleActive(member.user_id)}
                  className="h-3.5 w-3.5"
                />
                {curr.active ? "Active" : "Disabled"}
              </label>
            </div>

            {member.role !== "admin" && (
              <div className="flex flex-wrap gap-2">
                {MODULE_OPTIONS.map((mod) => {
                  const checked = curr.modules.includes(mod.key);
                  return (
                    <label
                      key={mod.key}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        checked
                          ? "border-teal-700 bg-teal-50 text-teal-900"
                          : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModule(member.user_id, mod.key)}
                        className="h-3.5 w-3.5"
                      />
                      {mod.label}
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
              {member.role !== "admin" && (
                <button
                  type="button"
                  disabled={busyId === member.user_id}
                  onClick={() => handleSave(member.user_id)}
                  className="inline-flex min-h-[38px] items-center rounded-lg bg-teal-800 px-4 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                >
                  {busyId === member.user_id ? "Saving…" : "Save Permissions"}
                </button>
              )}
              {msg && (
                <span
                  className={`text-xs font-medium ${
                    msg.ok ? "text-teal-700" : "text-rose-700"
                  }`}
                >
                  {msg.text}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
