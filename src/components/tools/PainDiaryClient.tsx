"use client";

import { useEffect, useState } from "react";
import { todayIsoUtc } from "@/lib/period/engine";
import {
  deleteVaultData,
  hasVaultData,
  isValidPin,
  loadVaultData,
  saveVaultData,
} from "@/lib/crypto/device-vault";

interface PainEntry {
  id: string;
  date: string;
  severity: number; // 1-10
  location: string;
  notes: string;
}

export function PainDiaryClient() {
  const [entries, setEntries] = useState<PainEntry[]>([]);
  const [date, setDate] = useState(todayIsoUtc());
  const [severity, setSeverity] = useState(4);
  const [location, setLocation] = useState("Lower abdomen / cramps");
  const [notes, setNotes] = useState("");

  const [noSaveMode, setNoSaveMode] = useState(true);
  const [pin, setPin] = useState("");
  const [vaultExists, setVaultExists] = useState(false);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    hasVaultData("pain_diary")
      .then((exists) => setVaultExists(exists))
      .catch(() => setVaultExists(false));
  }, []);

  async function persistIfEnabled(next: PainEntry[]) {
    if (noSaveMode) return;
    if (!isValidPin(pin)) {
      setErrorMessage("Enter a 6+ digit PIN to save on this device.");
      return;
    }
    try {
      await saveVaultData("pain_diary", pin, next);
      setVaultExists(true);
      setVaultUnlocked(true);
      setStatusMessage("Saved encrypted on this device only.");
      setErrorMessage(null);
    } catch {
      setErrorMessage("Could not save to local encrypted storage.");
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const item: PainEntry = {
      id: `${Date.now()}`,
      date,
      severity,
      location,
      notes: notes.trim(),
    };
    const next = [item, ...entries];
    setEntries(next);
    setNotes("");
    await persistIfEnabled(next);
  }

  async function handleUnlock() {
    if (!isValidPin(pin)) {
      setErrorMessage("PIN must be at least 6 digits.");
      return;
    }
    try {
      const loaded = await loadVaultData<PainEntry[]>("pain_diary", pin);
      if (loaded) {
        setEntries(loaded);
        setNoSaveMode(false);
        setVaultUnlocked(true);
        setStatusMessage("Unlocked pain diary from this device.");
        setErrorMessage(null);
      }
    } catch {
      setErrorMessage("Wrong PIN or corrupted local data.");
    }
  }

  async function handleDeleteAll() {
    setEntries([]);
    setVaultUnlocked(false);
    setPin("");
    await deleteVaultData("pain_diary");
    setVaultExists(false);
    setStatusMessage("All local pain diary data deleted.");
    setErrorMessage(null);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <strong>[PLACEHOLDER — NOT CLINICALLY APPROVED]</strong> Nothing is sent over the
        network. If you have sudden severe pain, fever, fainting, or heavy bleeding, call{" "}
        <a href="tel:112" className="font-semibold underline">
          112
        </a>{" "}
        or visit a doctor.
      </div>

      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-stone-600">
            {noSaveMode
              ? "No-save mode is ON (memory only)."
              : "PIN-encrypted device storage is ON."}
          </p>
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
                className="min-h-[44px] w-48 rounded-lg border border-stone-300 px-3 text-sm"
              />
            </label>
            {vaultExists && !vaultUnlocked && (
              <button
                type="button"
                onClick={handleUnlock}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
              >
                Unlock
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
        {statusMessage && <p className="text-xs text-teal-800">{statusMessage}</p>}
        {errorMessage && <p className="text-xs text-rose-700">{errorMessage}</p>}
      </section>

      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
            <span>Date</span>
            <input
              type="date"
              required
              max={todayIsoUtc()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
            <span>Severity (1 = mild, 10 = severe): {severity}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
              className="min-h-[44px]"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
            <span>Area</span>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
            >
              <option>Lower abdomen / cramps</option>
              <option>Lower back</option>
              <option>Headache</option>
              <option>Chest / breast</option>
              <option>Other</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Short note (optional)</span>
          <textarea
            rows={2}
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What helped or made it worse?"
            className="rounded-lg border border-stone-300 p-3 text-sm"
          />
        </label>

        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Add Pain Entry
        </button>
      </form>

      {entries.length > 0 && (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-xl border border-stone-200 bg-white p-4 text-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-stone-900">
                  {entry.date} · {entry.location}
                </strong>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                  {entry.severity}/10
                </span>
              </div>
              {entry.notes && <p className="mt-1.5 text-stone-700">{entry.notes}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
