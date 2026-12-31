"use client";

import { useEffect, useMemo, useState } from "react";
import { analyzePeriods, todayIsoUtc } from "@/lib/period/engine";
import type { PeriodEntry } from "@/lib/period/types";
import {
  deleteVaultData,
  hasVaultData,
  isValidPin,
  loadVaultData,
  saveVaultData,
} from "@/lib/crypto/device-vault";

const WARNING_LABELS: Record<string, string> = {
  OVERLAP_DETECTED: "Two recorded periods overlap. Please double-check your dates.",
  FUTURE_DATE_IGNORED: "Future start dates are ignored in cycle calculations.",
  INVALID_DATE_RANGE: "An end date was before its start date and was ignored.",
  PROLONGED_BLEEDING:
    "A recorded period lasted more than 7 days. Consider speaking with a doctor.",
  OFTEN_IRREGULAR:
    "2 or more of your last 6 cycles were shorter than 21 days or longer than 45 days. (Not clinically approved — consider speaking with a doctor.)",
};

export function PeriodTrackerClient() {
  const [entries, setEntries] = useState<PeriodEntry[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [flow, setFlow] = useState<"light" | "medium" | "heavy">("medium");

  const [noSaveMode, setNoSaveMode] = useState(true);
  const [pin, setPin] = useState("");
  const [vaultExists, setVaultExists] = useState(false);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    hasVaultData("period_entries")
      .then((exists) => setVaultExists(exists))
      .catch(() => setVaultExists(false));
  }, []);

  const analysis = useMemo(() => analyzePeriods(entries, todayIsoUtc()), [entries]);

  async function persistIfEnabled(nextEntries: PeriodEntry[]) {
    if (noSaveMode) return;
    if (!isValidPin(pin)) {
      setErrorMessage("Enter a 6+ digit PIN to save on this device.");
      return;
    }
    try {
      await saveVaultData("period_entries", pin, nextEntries);
      setVaultExists(true);
      setVaultUnlocked(true);
      setStatusMessage("Saved encrypted on this device only.");
      setErrorMessage(null);
    } catch {
      setErrorMessage("Could not save to local encrypted storage.");
    }
  }

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!startDate) return;
    const entry: PeriodEntry = {
      startDate,
      flow,
      ...(endDate ? { endDate } : {}),
    };
    const next = [...entries, entry];
    setEntries(next);
    setStartDate("");
    setEndDate("");
    await persistIfEnabled(next);
  }

  async function handleRemoveEntry(dateToRemove: string) {
    const next = entries.filter((item) => item.startDate !== dateToRemove);
    setEntries(next);
    await persistIfEnabled(next);
  }

  async function handleUnlockVault() {
    if (!isValidPin(pin)) {
      setErrorMessage("PIN must be at least 6 digits.");
      return;
    }
    try {
      const loaded = await loadVaultData<PeriodEntry[]>("period_entries", pin);
      if (loaded) {
        setEntries(loaded);
        setNoSaveMode(false);
        setVaultUnlocked(true);
        setStatusMessage("Unlocked saved entries from this device.");
        setErrorMessage(null);
      } else {
        setStatusMessage("No saved entries found yet.");
      }
    } catch {
      setErrorMessage("Wrong PIN or corrupted local data.");
    }
  }

  async function handleDeleteAll() {
    setEntries([]);
    setVaultUnlocked(false);
    setPin("");
    try {
      await deleteVaultData("period_entries");
      setVaultExists(false);
      setStatusMessage("All saved period data on this device has been deleted.");
      setErrorMessage(null);
    } catch {
      setErrorMessage("Could not clear local vault.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <strong>[NOT CLINICALLY APPROVED]</strong> Threshold version{" "}
        <code>{analysis.thresholdsVersion}</code>. This tool is for personal tracking only
        and is not a medical diagnosis. Nothing is sent over the network.
      </div>

      {/* Privacy & local encrypted storage controls */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Storage Privacy Mode
            </h2>
            <p className="text-xs text-stone-600">
              {noSaveMode
                ? "No-save mode is ON. Data stays in memory only and clears when you close or leave this page."
                : "Encrypted save mode is ON. Data is encrypted on this device with your 6+ digit PIN."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNoSaveMode((v) => !v)}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 bg-stone-50 px-4 text-sm font-medium text-stone-900 hover:bg-stone-100"
          >
            {noSaveMode ? "Enable PIN-Encrypted Save" : "Switch to No-Save Mode"}
          </button>
        </div>

        {(!noSaveMode || vaultExists) && (
          <div className="flex flex-wrap items-end gap-3 border-t border-stone-100 pt-4">
            <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
              <span>6+ digit PIN</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="e.g. 482910"
                className="min-h-[44px] w-48 rounded-lg border border-stone-300 px-3 text-sm"
              />
            </label>
            {vaultExists && !vaultUnlocked && (
              <button
                type="button"
                onClick={handleUnlockVault}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
              >
                Unlock Saved Data
              </button>
            )}
            <button
              type="button"
              onClick={handleDeleteAll}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-rose-300 bg-rose-50 px-4 text-sm font-semibold text-rose-900 hover:bg-rose-100"
            >
              Delete All Local Data
            </button>
          </div>
        )}

        <p className="text-xs text-stone-600">
          Forgetting your PIN or clearing browser data permanently erases saved entries. A
          6-digit PIN protects against casual viewing, not a determined attacker with device
          access.
        </p>

        {statusMessage && (
          <p role="status" className="text-xs font-medium text-teal-800">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-rose-700">
            {errorMessage}
          </p>
        )}
      </section>

      {/* Add Period Form */}
      <form
        onSubmit={handleAddEntry}
        className="grid gap-4 rounded-xl border border-stone-200 bg-white p-5 sm:grid-cols-4 sm:items-end"
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Start date</span>
          <input
            type="date"
            required
            max={todayIsoUtc()}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>End date (optional)</span>
          <input
            type="date"
            max={todayIsoUtc()}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Flow</span>
          <select
            value={flow}
            onChange={(e) =>
              setFlow(e.target.value as "light" | "medium" | "heavy")
            }
            className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            <option value="light">Light</option>
            <option value="medium">Medium</option>
            <option value="heavy">Heavy</option>
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Add Entry
        </button>
      </form>

      {/* Warnings */}
      {analysis.warnings.length > 0 && (
        <ul className="space-y-2">
          {analysis.warnings.map((w) => (
            <li
              key={w}
              className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-950"
            >
              {WARNING_LABELS[w] ?? w}
            </li>
          ))}
        </ul>
      )}

      {/* Summary */}
      <section className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-stone-900">Cycle Summary</h2>
        {!analysis.hasEnoughData ? (
          <p className="mt-2 text-sm text-stone-700">
            Add at least <strong>4 period start dates</strong> (3 completed cycles) to see
            your average, range, and next estimate. Currently recorded:{" "}
            {analysis.cycleLengths.length} completed cycle(s).
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-stone-50 p-4">
              <p className="text-xs font-medium text-stone-600">Average (last 6)</p>
              <p className="mt-1 text-2xl font-bold text-stone-900">
                {analysis.averageDays} days
              </p>
            </div>
            <div className="rounded-lg bg-stone-50 p-4">
              <p className="text-xs font-medium text-stone-600">Range (last 6)</p>
              <p className="mt-1 text-2xl font-bold text-stone-900">
                {analysis.minDays}–{analysis.maxDays} days
              </p>
            </div>
            <div className="rounded-lg bg-teal-50 p-4">
              <p className="text-xs font-medium text-teal-900">Estimated next start</p>
              <p className="mt-1 text-2xl font-bold text-teal-950">
                {analysis.predictedNextStartDate}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Recorded entries */}
      {entries.length > 0 && (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-semibold text-stone-900">Recorded Dates</h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {entries.map((item) => (
              <li
                key={item.startDate}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span>
                  <strong className="text-stone-900">{item.startDate}</strong>
                  {item.endDate ? ` → ${item.endDate}` : ""}
                  {item.flow ? ` · ${item.flow}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveEntry(item.startDate)}
                  className="inline-flex min-h-[44px] items-center px-3 text-xs font-medium text-rose-700 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
