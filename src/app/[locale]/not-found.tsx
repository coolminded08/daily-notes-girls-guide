import Link from "next/link";
import { DEFAULT_LOCALE } from "@/i18n/config";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-xl border border-stone-200 bg-white p-6 text-center">
      <h1 className="text-xl font-bold text-stone-900">Page not found</h1>
      <p className="text-sm leading-relaxed text-stone-700">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        href={`/${DEFAULT_LOCALE}`}
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-900"
      >
        Go to Home
      </Link>
    </div>
  );
}
