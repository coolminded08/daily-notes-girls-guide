"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  deleteFeedbackAction,
  updateFeedbackStatusAction,
  type AdminFeedbackRow,
} from "@/actions/admin-feedback";

type FilterTab = "all" | "unreplied" | "replied";

export function AdminFeedbackClient({
  initialRows,
}: {
  initialRows: AdminFeedbackRow[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const unreplied = initialRows.filter((r) => r.status === "unreplied").length;
    const replied = initialRows.filter((r) => r.status === "replied").length;
    return { all: initialRows.length, unreplied, replied };
  }, [initialRows]);

  const filtered = useMemo(() => {
    if (filter === "all") return initialRows;
    return initialRows.filter((r) => r.status === filter);
  }, [initialRows, filter]);

  async function handleStatus(id: string, status: "replied" | "unreplied") {
    setBusyId(id);
    setError(null);
    const res = await updateFeedbackStatusAction(id, status, notes[id]);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error);
    } else {
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Permanently delete this feedback from the database?")) {
      return;
    }
    setBusyId(id);
    setError(null);
    const res = await deleteFeedbackAction(id);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error);
    } else {
      router.refresh();
    }
  }

  return (
    <div className="space-y-5">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `All (${counts.all})` },
            { key: "unreplied", label: `Unreplied (${counts.unreplied})` },
            { key: "replied", label: `Replied (${counts.replied})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`inline-flex min-h-[40px] items-center rounded-xl px-4 text-xs font-semibold transition-colors ${
              filter === tab.key
                ? "bg-teal-800 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-800">
          {error}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No {filter === "all" ? "" : filter} feedback found.
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((row) => {
            const isBusy = busyId === row.id;
            return (
              <li
                key={row.id}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        row.status === "replied"
                          ? "bg-teal-100 text-teal-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {row.status}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">
                      {row.category.replaceAll("_", " ")}
                    </span>
                    {row.rating !== null && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {row.rating}/5
                      </span>
                    )}
                    <span className="text-xs text-slate-400">[{row.locale}]</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(row.created_at).toLocaleString()}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900">
                  {row.message}
                </p>

                {row.admin_note && (
                  <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                    <strong>Admin note:</strong> {row.admin_note}
                  </p>
                )}

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-end">
                  <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-slate-600">
                    <span>Admin reply / internal note (optional)</span>
                    <input
                      type="text"
                      value={notes[row.id] ?? row.admin_note ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [row.id]: e.target.value }))
                      }
                      placeholder="Add a follow-up note..."
                      className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {row.status === "unreplied" ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatus(row.id, "replied")}
                        className="inline-flex min-h-[40px] items-center rounded-lg bg-teal-800 px-3.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                      >
                        Mark Replied
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatus(row.id, "unreplied")}
                        className="inline-flex min-h-[40px] items-center rounded-lg border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                      >
                        Mark Unreplied
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(row.id)}
                      className="inline-flex min-h-[40px] items-center rounded-lg border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
