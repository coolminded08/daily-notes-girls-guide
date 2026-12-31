"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deleteStaffCompletelyAction,
  setStaffAccountStatusAction,
  updateStaffModulesAction,
} from "@/actions/admin-staff";

export interface DirectoryStaffRow {
  user_id: string;
  display_label: string;
  role: string;
  assigned_district: string | null;
  designation: string | null;
  contact_phone: string | null;
  active: boolean;
  account_status: "active" | "on_hold";
  status_reason: string | null;
  allowed_modules: string[] | null;
  created_at: string;
}

export interface AnonymousUserSummary {
  totalCases: number;
  activeCases: number;
  urgentFlagged: number;
  byType: Array<{ key: string; count: number }>;
  byDistrict: Array<{ key: string; count: number }>;
}

const MODULE_OPTIONS = [
  { key: "cases", label: "Case Queue" },
  { key: "sos", label: "SOS Alerts" },
  { key: "feedback", label: "Feedback" },
  { key: "audit", label: "Audit Log" },
] as const;

export function AdminDirectoryClient({
  staff,
  currentAdminId,
  userSummary,
}: {
  staff: DirectoryStaffRow[];
  currentAdminId: string;
  userSummary: AnonymousUserSummary;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"staff" | "users">("staff");
  const [query, setQuery] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [moduleDrafts, setModuleDrafts] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(staff.map((s) => [s.user_id, s.allowed_modules ?? ["cases"]])),
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});

  const filteredStaff = staff.filter((s) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      s.display_label.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      (s.assigned_district ?? "").toLowerCase().includes(q) ||
      (s.designation ?? "").toLowerCase().includes(q)
    );
  });

  function toggleModuleDraft(userId: string, key: string) {
    setModuleDrafts((prev) => {
      const curr = prev[userId] ?? ["cases"];
      const next = curr.includes(key)
        ? curr.filter((m) => m !== key)
        : [...curr, key];
      return { ...prev, [userId]: next };
    });
  }

  async function handleStatus(userId: string, status: "active" | "on_hold") {
    setBusyId(userId);
    const res = await setStaffAccountStatusAction(userId, status, reasons[userId]);
    setBusyId(null);
    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [userId]: { ok: false, text: res.error } }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [userId]: {
          ok: true,
          text:
            status === "on_hold"
              ? "Account placed on hold. Login blocked."
              : "Account reactivated.",
        },
      }));
      router.refresh();
    }
  }

  async function handleSaveModules(userId: string, active: boolean) {
    setBusyId(userId);
    const res = await updateStaffModulesAction(
      userId,
      moduleDrafts[userId] ?? ["cases"],
      active,
    );
    setBusyId(null);
    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [userId]: { ok: false, text: res.error } }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [userId]: { ok: true, text: "Module access updated!" },
      }));
      router.refresh();
    }
  }

  async function handleDelete(userId: string, label: string) {
    const reason = reasons[userId]?.trim() ?? "";
    if (reason.length < 3) {
      setFeedback((prev) => ({
        ...prev,
        [userId]: {
          ok: false,
          text: "Please enter a reason before deleting this account.",
        },
      }));
      return;
    }
    if (
      !window.confirm(
        `Permanently delete "${label}" from both the platform and Supabase Auth?`,
      )
    ) {
      return;
    }
    setBusyId(userId);
    const res = await deleteStaffCompletelyAction(userId, reason);
    setBusyId(null);
    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [userId]: { ok: false, text: res.error } }));
    } else {
      router.refresh();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("staff")}
            className={`inline-flex min-h-[40px] items-center rounded-xl px-4 text-xs font-semibold transition-colors ${
              tab === "staff"
                ? "bg-teal-800 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Onboarded Staff ({staff.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex min-h-[40px] items-center rounded-xl px-4 text-xs font-semibold transition-colors ${
              tab === "users"
                ? "bg-teal-800 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Users Summary ({userSummary.totalCases})
          </button>
        </div>

        {tab === "staff" && (
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, role, district..."
            className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-xs sm:w-64"
          />
        )}
      </div>

      {tab === "staff" ? (
        filteredStaff.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No staff members match your search.
          </div>
        ) : (
          <ul className="space-y-4">
            {filteredStaff.map((s) => {
              const isSelf = s.user_id === currentAdminId;
              const isBusy = busyId === s.user_id;
              const isHold = s.account_status === "on_hold" || !s.active;
              const isExpanded = expandedId === s.user_id;
              const msg = feedback[s.user_id];
              const mods = moduleDrafts[s.user_id] ?? s.allowed_modules ?? ["cases"];

              return (
                <li
                  key={s.user_id}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {s.display_label}
                        </h3>
                        {isSelf && (
                          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                            You
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isHold
                              ? "bg-amber-100 text-amber-900"
                              : "bg-teal-100 text-teal-900"
                          }`}
                        >
                          {isHold ? "On Hold" : "Active"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {s.role.replaceAll("_", " ")} ·{" "}
                        {s.assigned_district ?? "All / Central"}
                        {s.designation ? ` · ${s.designation}` : ""}
                        {s.contact_phone ? ` · ${s.contact_phone}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {(s.allowed_modules ?? []).map((m) => (
                        <span
                          key={m}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  {s.status_reason && isHold && (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950">
                      <strong>Hold reason:</strong> {s.status_reason}
                    </p>
                  )}

                  {!isSelf && (
                    <div className="space-y-3 border-t border-slate-100 pt-3">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                        <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-slate-600">
                          <span>Reason (required for Hold or Delete)</span>
                          <input
                            type="text"
                            value={reasons[s.user_id] ?? ""}
                            onChange={(e) =>
                              setReasons((prev) => ({
                                ...prev,
                                [s.user_id]: e.target.value,
                              }))
                            }
                            placeholder="Enter reason for hold or removal..."
                            className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : s.user_id)
                            }
                            className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {isExpanded ? "Hide Access" : "Grant / Revoke Access"}
                          </button>

                          {isHold ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatus(s.user_id, "active")}
                              className="inline-flex min-h-[38px] items-center rounded-lg bg-teal-800 px-3.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                            >
                              Reactivate
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatus(s.user_id, "on_hold")}
                              className="inline-flex min-h-[38px] items-center rounded-lg border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                            >
                              Hold
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(s.user_id, s.display_label)}
                            className="inline-flex min-h-[38px] items-center rounded-lg border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                          <p className="text-xs font-semibold text-slate-700">
                            Toggle workspace features for {s.display_label}:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {MODULE_OPTIONS.map((opt) => {
                              const checked = mods.includes(opt.key);
                              return (
                                <label
                                  key={opt.key}
                                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                                    checked
                                      ? "border-teal-700 bg-white text-teal-900"
                                      : "border-slate-200 bg-white text-slate-500"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      toggleModuleDraft(s.user_id, opt.key)
                                    }
                                    className="h-3.5 w-3.5"
                                  />
                                  {opt.label}
                                </label>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleSaveModules(s.user_id, s.active)}
                            className="inline-flex min-h-[36px] items-center rounded-lg bg-teal-800 px-4 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                          >
                            Save Feature Access
                          </button>
                        </div>
                      )}

                      {msg && (
                        <p
                          role="status"
                          className={`rounded-lg px-3 py-2 text-xs font-medium ${
                            msg.ok
                              ? "bg-teal-50 text-teal-900"
                              : "bg-rose-50 text-rose-800"
                          }`}
                        >
                          {msg.text}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-xs">
            <strong className="text-slate-900">Privacy note (OQ-19):</strong> Girls do
            not have personal email/phone accounts. Below are{" "}
            <strong>aggregated anonymous counts only</strong> — private messages and
            identities are strictly hidden from administrators.
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Total Anonymous Cases</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {userSummary.totalCases}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Open / Active</p>
              <p className="mt-2 text-3xl font-bold text-teal-800">
                {userSummary.activeCases}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Self-Marked Urgent</p>
              <p className="mt-2 text-3xl font-bold text-rose-700">
                {userSummary.urgentFlagged}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900">By Case Type</h3>
              {userSummary.byType.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No anonymous cases yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {userSummary.byType.map((item) => (
                    <li key={item.key} className="flex items-center justify-between">
                      <span className="capitalize text-slate-700">
                        {item.key.replaceAll("_", " ")}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-900">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900">By District</h3>
              {userSummary.byDistrict.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No district breakdown yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {userSummary.byDistrict.map((item) => (
                    <li key={item.key} className="flex items-center justify-between">
                      <span className="text-slate-700">{item.key}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-900">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              href="/admin/users"
              className="text-xs font-semibold text-teal-800 hover:underline"
            >
              Open Full Permissions Manager →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
