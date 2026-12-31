import Link from "next/link";
import { CaseStatusLookup } from "@/components/cases/CaseStatusLookup";
import { QuickExitButton } from "@/components/safety/QuickExitButton";
import { APP_CONFIG } from "@/config/safety";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${APP_CONFIG.neutralName} · Private Access`,
  robots: { index: false, follow: false },
};

export default function UsersLoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/en" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-xs font-bold text-white">
              DN
            </div>
            <span className="text-sm font-bold text-slate-900">
              {APP_CONFIG.neutralName}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/en/sos"
              className="inline-flex min-h-[40px] items-center rounded-lg bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-800"
            >
              SOS
            </Link>
            <a
              href="tel:112"
              className="hidden min-h-[40px] items-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 sm:inline-flex"
            >
              Call 112
            </a>
            <QuickExitButton
              label="Quick Exit"
              ariaLabel="Leave this page immediately"
              className="min-h-[40px] px-3 text-xs"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-4 py-10 lg:grid-cols-5 lg:items-start">
        <div className="space-y-4 lg:col-span-2">
          <span className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">
            100% Anonymous · No Account
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Access your private case
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            To protect your privacy on shared phones, we never ask for your email,
            phone number, or password. Enter your one-time <strong>Case Code</strong>{" "}
            and <strong>Secret Phrase</strong> to read replies or send a follow-up.
          </p>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-xs space-y-2">
            <p className="font-semibold text-slate-900">Don&apos;t have a code yet?</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/en/case/new"
                className="inline-flex min-h-[38px] items-center rounded-lg bg-teal-800 px-3.5 text-xs font-semibold text-white hover:bg-teal-900"
              >
                Start New Case
              </Link>
              <Link
                href="/en/ask"
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Ask a Doctor
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <CaseStatusLookup />
        </div>
      </main>
    </div>
  );
}
