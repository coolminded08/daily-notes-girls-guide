"use client";

import { useState } from "react";
import {
  addAnonymousFollowUp,
  lookupAnonymousCase,
  type DecryptedCaseMessage,
} from "@/actions/cases";

export function CaseStatusLookup() {
  const [code, setCode] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [caseState, setCaseState] = useState<{
    caseType: string;
    status: string;
    selfReportedUrgent: boolean;
    createdAt: string;
    messages: DecryptedCaseMessage[];
  } | null>(null);

  const [followUp, setFollowUp] = useState("");
  const [sendingFollowUp, setSendingFollowUp] = useState(false);
  const [followUpNotice, setFollowUpNotice] = useState<string | null>(null);

  async function refreshLookup() {
    setLoading(true);
    setError(null);
    try {
      const result = await lookupAnonymousCase({ code, secret });
      if (!result.ok) {
        setCaseState(null);
        setError(result.error);
      } else {
        setCaseState({
          caseType: result.caseType,
          status: result.status,
          selfReportedUrgent: result.selfReportedUrgent,
          createdAt: result.createdAt,
          messages: result.messages,
        });
      }
    } catch {
      setError("Could not check status right now.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    await refreshLookup();
  }

  async function handleFollowUp(e: React.FormEvent) {
    e.preventDefault();
    setSendingFollowUp(true);
    setFollowUpNotice(null);
    try {
      const res = await addAnonymousFollowUp({ code, secret, message: followUp });
      if (!res.ok) {
        setFollowUpNotice(res.error);
      } else {
        setFollowUp("");
        setFollowUpNotice("Encrypted message sent.");
        await refreshLookup();
      }
    } catch {
      setFollowUpNotice("Could not send your message right now.");
    } finally {
      setSendingFollowUp(false);
    }
  }

  function handleClear() {
    setCode("");
    setSecret("");
    setCaseState(null);
    setFollowUp("");
    setError(null);
    setFollowUpNotice(null);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleLookup}
        autoComplete="off"
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-6"
      >
        <p className="text-xs leading-relaxed text-stone-600">
          Your code and secret are sent strictly in an encrypted POST request and are
          never put in the URL or saved in your browser.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
            <span>Case Code</span>
            <input
              type="text"
              required
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="XXXXX-XXXXX"
              className="min-h-[44px] rounded-lg border border-stone-300 px-3 font-mono text-sm uppercase"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
            <span>Secret Phrase</span>
            <input
              type="password"
              required
              autoComplete="off"
              spellCheck={false}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="XXXX-XXXX-XXXX-XXXX"
              className="min-h-[44px] rounded-lg border border-stone-300 px-3 font-mono text-sm"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {loading ? "Checking…" : "Check Status"}
          </button>
          {caseState && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-medium text-stone-900 hover:bg-stone-100"
            >
              Lock &amp; Clear
            </button>
          )}
        </div>
      </form>

      {caseState && (
        <section className="space-y-5 rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h2 className="text-lg font-semibold text-stone-900">
                Status: <span className="capitalize">{caseState.status.replaceAll("_", " ")}</span>
              </h2>
              <p className="text-xs text-stone-600">
                Type: {caseState.caseType.replaceAll("_", " ")} · Created{" "}
                {new Date(caseState.createdAt).toLocaleDateString()}
              </p>
            </div>
            {caseState.selfReportedUrgent && (
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-900">
                Marked Urgent
              </span>
            )}
          </div>

          <ul className="space-y-3">
            {caseState.messages.map((m) => (
              <li
                key={m.id}
                className={`rounded-lg p-4 text-sm leading-relaxed ${
                  m.senderType === "girl"
                    ? "border border-teal-200 bg-teal-50 text-stone-900"
                    : "border border-stone-200 bg-stone-50 text-stone-900"
                }`}
              >
                <p className="mb-1 text-xs font-semibold text-stone-600">
                  {m.senderType === "girl" ? "You" : m.senderType === "staff" ? "Support Team" : "System"} ·{" "}
                  {new Date(m.createdAt).toLocaleString()}
                </p>
                <p className="whitespace-pre-wrap">{m.body}</p>
              </li>
            ))}
          </ul>

          <form onSubmit={handleFollowUp} className="space-y-3 border-t border-stone-100 pt-4">
            <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
              <span>Add a follow-up message</span>
              <textarea
                required
                minLength={2}
                maxLength={4000}
                rows={3}
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
                className="rounded-lg border border-stone-300 p-3 text-sm"
              />
            </label>
            {followUpNotice && (
              <p role="status" className="text-xs font-medium text-teal-800">
                {followUpNotice}
              </p>
            )}
            <button
              type="submit"
              disabled={sendingFollowUp}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
            >
              {sendingFollowUp ? "Sending…" : "Send Encrypted Reply"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
