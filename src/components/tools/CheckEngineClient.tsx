"use client";

import { useMemo, useState } from "react";
import { evaluateCheck, type CheckQuestion } from "@/lib/checks/definitions";

interface CheckEngineClientProps {
  questions: readonly CheckQuestion[];
  disclaimer: string;
  neverStoredNotice?: boolean;
}

/**
 * Schema-driven self-check client.
 * STRICT PRIVACY (OQ-11): answers live purely in React memory and are NEVER
 * written to IndexedDB, localStorage, sessionStorage, cookies, or any API.
 */
export function CheckEngineClient({
  questions,
  disclaimer,
  neverStoredNotice = false,
}: CheckEngineClientProps) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(
    () => evaluateCheck(questions, answers),
    [questions, answers],
  );

  function setAnswer(id: string, value: boolean) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setSubmitted(false);
  }

  function handleReset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        {disclaimer}
        {neverStoredNotice && (
          <p className="mt-1.5 font-semibold">
            Privacy guarantee: Your answers are NEVER saved on this device or sent to any
            server — not even encrypted.
          </p>
        )}
      </div>

      <ol className="space-y-4">
        {questions.map((q, index) => {
          const current = answers[q.id];
          return (
            <li
              key={q.id}
              className="rounded-xl border border-stone-200 bg-white p-5 space-y-3"
            >
              <p className="text-sm font-medium leading-relaxed text-stone-900">
                <span className="me-2 text-stone-500">{index + 1}.</span>
                {q.prompt}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  aria-pressed={current === true}
                  onClick={() => setAnswer(q.id, true)}
                  className={`inline-flex min-h-[44px] min-w-[88px] items-center justify-center rounded-lg border px-4 text-sm font-semibold transition-colors ${
                    current === true
                      ? "border-teal-800 bg-teal-800 text-white"
                      : "border-stone-300 bg-stone-50 text-stone-900 hover:bg-stone-100"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  aria-pressed={current === false}
                  onClick={() => setAnswer(q.id, false)}
                  className={`inline-flex min-h-[44px] min-w-[88px] items-center justify-center rounded-lg border px-4 text-sm font-semibold transition-colors ${
                    current === false
                      ? "border-stone-800 bg-stone-800 text-white"
                      : "border-stone-300 bg-stone-50 text-stone-900 hover:bg-stone-100"
                  }`}
                >
                  No
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setSubmitted(true)}
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-6 text-sm font-semibold text-white hover:bg-teal-900"
        >
          See Guidance
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-medium text-stone-900 hover:bg-stone-100"
        >
          Clear Answers
        </button>
      </div>

      {submitted && (
        <section
          role="status"
          className={`space-y-3 rounded-xl border p-5 ${
            result.level === "seek_urgent_help"
              ? "border-rose-300 bg-rose-50 text-rose-950"
              : result.level === "consider_support"
                ? "border-amber-300 bg-amber-50 text-amber-950"
                : "border-teal-300 bg-teal-50 text-teal-950"
          }`}
        >
          <h2 className="text-lg font-semibold">
            {result.level === "seek_urgent_help"
              ? "Please reach out for free, confidential support right away"
              : result.level === "consider_support"
                ? "It may help to speak with a trusted person or helpline"
                : "No urgent flags selected — support is always here if anything changes"}
          </h2>
          <p className="text-sm leading-relaxed">
            This is a placeholder check, not a diagnosis or legal determination. You can
            call any of these free 24×7 helplines anytime:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="tel:112"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
            >
              Call 112
            </a>
            <a
              href="tel:181"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
            >
              Call 181
            </a>
            <a
              href="tel:1098"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
            >
              Call 1098
            </a>
            <a
              href="tel:1930"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100"
            >
              Call 1930
            </a>
            <a
              href="tel:14416"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100"
            >
              Call 14416
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
