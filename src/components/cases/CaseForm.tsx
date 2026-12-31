"use client";

import Link from "next/link";
import { useState } from "react";
import { submitAnonymousCase } from "@/actions/cases";
import {
  AGE_BANDS,
  CASE_TYPES,
  CONTACT_PREFERENCES,
} from "@/lib/validation/cases";
import type { Locale } from "@/i18n/config";

interface CaseFormProps {
  locale: Locale;
  mode: "ask" | "case";
  submissionEnabled: boolean;
}

const CASE_TYPE_LABELS: Record<(typeof CASE_TYPES)[number], string> = {
  safety: "Safety / feeling unsafe",
  health: "Health / doctor question",
  violence: "Violence or threat",
  online_abuse: "Online harassment or blackmail",
  marriage: "Forced or early marriage",
  rights: "Rights / legal question",
  other: "Something else",
};

const AGE_BAND_LABELS: Record<(typeof AGE_BANDS)[number], string> = {
  under_18: "Under 18",
  "18_to_24": "18 to 24",
  prefer_not_to_say: "Prefer not to say",
};

const CONTACT_LABELS: Record<(typeof CONTACT_PREFERENCES)[number], string> = {
  case_code_only: "Reply here only (use my case code)",
  none: "Do not contact me",
  safe_phone_window: "Safe phone window (I will write timing in message)",
};

export function CaseForm({ locale, mode, submissionEnabled }: CaseFormProps) {
  const [caseType, setCaseType] = useState<(typeof CASE_TYPES)[number]>(
    mode === "ask" ? "health" : "safety",
  );
  const [message, setMessage] = useState("");
  const [selfReportedUrgent, setSelfReportedUrgent] = useState(false);
  const [ageBand, setAgeBand] = useState<(typeof AGE_BANDS)[number] | "">("");
  const [district, setDistrict] = useState("");
  const [contactPreference, setContactPreference] =
    useState<(typeof CONTACT_PREFERENCES)[number]>("case_code_only");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{
    caseCode: string;
    caseSecret: string;
  } | null>(null);

  if (!submissionEnabled) {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm leading-relaxed text-amber-950">
        <p className="font-semibold">
          Submissions are currently disabled in production.
        </p>
        <p className="mt-2">
          Legal wording (POCSO / mandatory reporting &amp; DPDP privacy notice) must be
          approved before anonymous cases can be submitted. If you need help right now,
          call{" "}
          <a href="tel:112" className="font-semibold underline">
            112
          </a>
          ,{" "}
          <a href="tel:181" className="font-semibold underline">
            181
          </a>
          , or{" "}
          <a href="tel:1098" className="font-semibold underline">
            1098
          </a>
          .
        </p>
      </div>
    );
  }

  if (created) {
    return (
      <section
        role="status"
        className="space-y-5 rounded-2xl border-2 border-teal-700 bg-white p-6 shadow-sm"
      >
        <h2 className="text-xl font-bold text-stone-900">
          Submitted privately — save these two codes now
        </h2>
        <p className="text-sm leading-relaxed text-stone-700">
          We only store encrypted hashes of these codes.{" "}
          <strong>They are shown once and cannot be recovered if lost.</strong> Do not
          save them anywhere someone else can read.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <p className="text-xs font-medium text-stone-600">Case Code</p>
            <p className="mt-1 select-all font-mono text-xl font-bold tracking-wider text-stone-900">
              {created.caseCode}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <p className="text-xs font-medium text-stone-600">Secret Phrase</p>
            <p className="mt-1 select-all font-mono text-xl font-bold tracking-wider text-stone-900">
              {created.caseSecret}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/${locale}/case/status`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
          >
            Check Status / Replies
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setMessage("");
              setSelfReportedUrgent(false);
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-medium text-stone-900 hover:bg-stone-100"
          >
            Clear Screen
          </button>
        </div>
      </section>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const result = await submitAnonymousCase({
        caseType: mode === "ask" ? "health" : caseType,
        message,
        selfReportedUrgent,
        ...(ageBand ? { ageBand } : {}),
        ...(district.trim() ? { district: district.trim() } : {}),
        contactPreference,
      });

      if (!result.ok) {
        setError(result.error);
      } else {
        setCreated({
          caseCode: result.caseCode,
          caseSecret: result.caseSecret,
        });
      }
    } catch {
      setError("Could not submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-stone-200 bg-white p-6"
    >
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
        <strong>[PLACEHOLDER — LEGAL APPROVAL REQUIRED]</strong> Do not share your full
        name, home address, or intimate images. Final POCSO mandatory reporting &amp; DPDP
        consent wording is awaiting legal review. Messages are encrypted at rest with
        AES-256-GCM.
      </div>

      {mode === "case" && (
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>What is this about?</span>
          <select
            value={caseType}
            onChange={(e) =>
              setCaseType(e.target.value as (typeof CASE_TYPES)[number])
            }
            className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            {CASE_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {CASE_TYPE_LABELS[ct]}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
        <span>
          {mode === "ask" ? "Your question for a doctor" : "Your message"}
        </span>
        <textarea
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write in your own words. Please avoid sharing your real name or phone number unless needed."
          className="rounded-lg border border-stone-300 p-3 text-sm leading-relaxed"
        />
        <span className="text-xs font-normal text-stone-500">
          {message.length}/4000 characters · Text only (no uploads in R1)
        </span>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Age group (optional)</span>
          <select
            value={ageBand}
            onChange={(e) =>
              setAgeBand(e.target.value as (typeof AGE_BANDS)[number] | "")
            }
            className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            <option value="">Skip / Prefer not to answer</option>
            {AGE_BANDS.map((band) => (
              <option key={band} value={band}>
                {AGE_BAND_LABELS[band]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>District (optional)</span>
          <input
            type="text"
            maxLength={64}
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="e.g. Srinagar"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
        <span>How should we reply?</span>
        <select
          value={contactPreference}
          onChange={(e) =>
            setContactPreference(
              e.target.value as (typeof CONTACT_PREFERENCES)[number],
            )
          }
          className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
        >
          {CONTACT_PREFERENCES.map((cp) => (
            <option key={cp} value={cp}>
              {CONTACT_LABELS[cp]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-950">
        <input
          type="checkbox"
          checked={selfReportedUrgent}
          onChange={(e) => setSelfReportedUrgent(e.target.checked)}
          className="mt-1 h-4 w-4"
        />
        <span>
          <strong>I feel in immediate danger or need urgent help.</strong>
          <span className="mt-0.5 block text-xs text-rose-900">
            In immediate danger, please call <strong>112</strong>, <strong>181</strong>,
            or <strong>1098</strong> right now — do not wait for an online reply.
          </span>
        </span>
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-teal-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-900 disabled:opacity-60 sm:w-auto"
      >
        {submitting ? "Encrypting & sending…" : "Submit Privately"}
      </button>
    </form>
  );
}
