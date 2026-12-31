"use client";

import { useMemo, useState } from "react";

export interface AuditLogEntry {
  id: number;
  actor_id: string | null;
  actor_role: string | null;
  action: string;
  target_table: string;
  target_id: string | null;
  created_at: string;
}

const ADMIN_FILTERS = [
  { key: "all", label: "All Events" },
  { key: "auth", label: "Logins / Logouts" },
  { key: "sos", label: "SOS" },
  { key: "staff", label: "Staff & Permissions" },
  { key: "feedback", label: "Feedback" },
  { key: "case", label: "Cases" },
] as const;

const SELF_FILTERS = [
  { key: "all", label: "All Events" },
  { key: "auth", label: "Logins / Logouts" },
  { key: "profile", label: "Profile / Password" },
  { key: "case", label: "Cases" },
] as const;

type FilterKey =
  | (typeof ADMIN_FILTERS)[number]["key"]
  | (typeof SELF_FILTERS)[number]["key"];

export function AuditLogTableClient({
  rows,
  staffLabels = {},
  mode = "admin",
}: {
  rows: AuditLogEntry[];
  staffLabels?: Record<string, string>;
  mode?: "admin" | "self";
}) {
  const filters = mode === "self" ? SELF_FILTERS : ADMIN_FILTERS;
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (filter === "auth" && !/login|logout/i.test(r.action)) return false;
      if (filter === "profile" && !/profile_update|password_update/i.test(r.action)) {
        return false;
      }
      if (filter === "sos" && !r.action.startsWith("sos.")) return false;
      if (
        filter === "staff" &&
        !/staff_application|staff_create|staff_permissions|profile_update|password_update/i.test(
          r.action,
        )
      ) {
        return false;
      }
      if (filter === "feedback" && !r.action.startsWith("feedback.")) return false;
      if (filter === "case" && !r.action.startsWith("case.")) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const actorName = r.actor_id ? (staffLabels[r.actor_id] ?? "") : "";
        return (
          r.action.toLowerCase().includes(q) ||
          (r.actor_role ?? "").toLowerCase().includes(q) ||
          r.target_table.toLowerCase().includes(q) ||
          actorName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, filter, search, staffLabels]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`inline-flex min-h-[36px] items-center rounded-lg px-3 text-xs font-semibold transition-colors ${
                filter === f.key
                  ? "bg-teal-800 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search action, role, or name..."
          className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No matching audit events found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start">Time</th>
                <th className="px-4 py-3 text-start">Who</th>
                <th className="px-4 py-3 text-start">Action</th>
                <th className="px-4 py-3 text-start">Table</th>
                <th className="px-4 py-3 text-start">Target ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => {
                const actorName = r.actor_id
                  ? staffLabels[r.actor_id] ?? r.actor_id.slice(0, 8)
                  : "System / Anonymous";
                return (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-slate-500">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      <span className="font-semibold text-slate-900">{actorName}</span>
                      <span className="ms-1.5 text-slate-400">
                        ({r.actor_role ?? "system"})
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                        {r.action}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">
                      {r.target_table}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-400">
                      {r.target_id ? r.target_id.slice(0, 12) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
