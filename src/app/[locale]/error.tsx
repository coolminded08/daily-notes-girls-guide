"use client";

export default function ErrorState({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-xl border border-stone-200 bg-white p-6 text-center">
      <h1 className="text-xl font-bold text-stone-900">Something went wrong</h1>
      <p className="text-sm leading-relaxed text-stone-700">
        We could not load this page right now. If you need urgent help, call{" "}
        <a href="tel:112" className="font-semibold text-teal-800 underline">
          112
        </a>
        ,{" "}
        <a href="tel:181" className="font-semibold text-teal-800 underline">
          181
        </a>
        , or{" "}
        <a href="tel:1098" className="font-semibold text-teal-800 underline">
          1098
        </a>{" "}
        directly.
      </p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-900"
      >
        Try again
      </button>
    </div>
  );
}
