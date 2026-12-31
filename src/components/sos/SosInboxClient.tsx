"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateSosStatusAction, type SosAlertRow } from "@/actions/sos";

const STATUS_STYLE: Record<SosAlertRow["status"], string> = {
  active: "bg-rose-100 text-rose-950",
  acknowledged: "bg-amber-100 text-amber-950",
  resolved: "bg-teal-100 text-teal-950",
};

export function SosInboxClient({ initialRows }: { initialRows: SosAlertRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatus(id: string, status: "acknowledged" | "resolved") {
    setBusyId(id);
    setError(null);
    const res = await updateSosStatusAction(id, status);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error);
    } else {
      router.refresh();
    }
  }

  if (initialRows.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
        No SOS alerts received.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-sm font-medium text-rose-700">
          {error}
        </p>
      )}
      <ul className="space-y-4">
        {initialRows.map((alert) => {
          const hasGps = alert.latitude !== null && alert.longitude !== null;
          const mapHref = hasGps
            ? `https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`
            : null;
          return (
            <li
              key={alert.id}
              className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${STATUS_STYLE[alert.status]}`}
                  >
                    {alert.status}
                  </span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                    {alert.source.toUpperCase()}
                  </span>
                  {alert.district && (
                    <span className="text-xs font-semibold text-teal-800">
                      {alert.district}
                    </span>
                  )}
                  <span className="text-xs text-stone-500">
                    Dispatched to {alert.dispatched_officer_ids.length} officer(s)
                  </span>
                </div>
                <span className="text-xs text-stone-500">
                  {new Date(alert.created_at).toLocaleString()}
                </span>
              </div>

              <p className="whitespace-pre-wrap text-base font-medium text-stone-900">
                {alert.message}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {mapHref ? (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-teal-700 bg-teal-50 px-4 text-xs font-semibold text-teal-950 hover:bg-teal-100"
                  >
                    Open GPS Pin ({alert.latitude?.toFixed(5)},{" "}
                    {alert.longitude?.toFixed(5)}
                    {alert.accuracy_meters ? ` ±${Math.round(alert.accuracy_meters)}m` : ""}) →
                  </a>
                ) : (
                  <span className="text-xs text-stone-500">
                    No GPS location attached
                  </span>
                )}

                {alert.status === "active" && (
                  <button
                    type="button"
                    disabled={busyId === alert.id}
                    onClick={() => handleStatus(alert.id, "acknowledged")}
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-amber-600 px-4 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                  >
                    Acknowledge
                  </button>
                )}
                {alert.status !== "resolved" && (
                  <button
                    type="button"
                    disabled={busyId === alert.id}
                    onClick={() => handleStatus(alert.id, "resolved")}
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-teal-800 px-4 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
