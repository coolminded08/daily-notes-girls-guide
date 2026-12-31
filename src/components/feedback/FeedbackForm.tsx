"use client";

import Link from "next/link";
import { useState } from "react";
import { submitFeedbackAction } from "@/actions/feedback";
import type { Locale } from "@/i18n/config";

interface FeedbackFormProps {
  locale: Locale;
}

const CATEGORIES = [
  { value: "suggestion", label: "Suggestion / Improvement" },
  { value: "content", label: "Health or Safety Guide Feedback" },
  { value: "safety_idea", label: "Safety Feature Idea" },
  { value: "bug", label: "Something is Broken (Bug)" },
  { value: "other", label: "Other" },
] as const;

export function FeedbackForm({ locale }: FeedbackFormProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]["value"]>("suggestion");
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <section
        role="status"
        className="space-y-4 rounded-xl border border-teal-300 bg-teal-50 p-6 text-teal-950"
      >
        <h2 className="text-lg font-bold">Thank you for your feedback!</h2>
        <p className="text-sm leading-relaxed">
          Your note was saved anonymously so the site administrators can review and
          improve Daily Notes.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage("");
          }}
          className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Send another note
        </button>
      </section>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await submitFeedbackAction({
        category,
        rating,
        message,
        locale,
      });
      if (!res.ok) {
        setError(res.error);
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Could not send feedback right now.");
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
        <strong>For website feedback only.</strong> Do not write your name, phone
        number, or emergency situations here. If you need help,{" "}
        <Link href={`/${locale}/case/new`} className="font-semibold underline">
          start an anonymous case
        </Link>{" "}
        or call <strong>112</strong>, <strong>181</strong>, or <strong>1098</strong>.
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
        <span>Topic</span>
        <select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as (typeof CATEGORIES)[number]["value"])
          }
          className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-stone-800">
          How helpful is this site so far? (Optional)
        </p>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-pressed={rating === star}
              onClick={() => setRating(star)}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
                rating === star
                  ? "border-teal-800 bg-teal-800 text-white"
                  : "border-stone-300 bg-stone-50 text-stone-900 hover:bg-stone-100"
              }`}
            >
              {star}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
        <span>Your feedback</span>
        <textarea
          required
          minLength={5}
          maxLength={1000}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what worked well or what we should improve…"
          className="rounded-lg border border-stone-300 p-3 text-sm leading-relaxed"
        />
        <span className="text-xs font-normal text-stone-500">
          {message.length}/1000 characters · Stored anonymously (no IP/name/email)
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
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-6 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Submit Feedback"}
      </button>
    </form>
  );
}
