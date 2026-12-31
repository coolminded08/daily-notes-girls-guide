"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAdminAction } from "@/actions/admin-auth";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(signInAdminAction, {
    error: null,
  });

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Brand / Security Posture Panel */}
      <aside className="hidden flex-col justify-between bg-slate-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold shadow-sm">
            DN
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">Daily Notes</p>
            <p className="text-xs text-slate-400">Operations &amp; Governance Portal</p>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Built for safety, privacy, and strict access control.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Manage emergency SOS alerts, verify district officers and staff
            applications, review anonymous feedback, and inspect the immutable security
            audit log.
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              Two-step TOTP MFA (<code>aal2</code>) enforced in PostgreSQL RLS
            </li>
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              Private case contents remain restricted to safeguarding staff (OQ-19)
            </li>
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              Every administrative action is recorded in an append-only audit log
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          Daily Notes · Authorized administrators only
        </p>
      </aside>

      {/* Right Login Card */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-7">
          <div className="space-y-2">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-xs font-bold text-white">
                DN
              </div>
              <span className="text-sm font-bold text-slate-900">Daily Notes · Admin</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Administrator Portal
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Sign in to Admin Console
            </h2>
            <p className="text-sm text-slate-600">
              Enter your administrator credentials to continue to MFA verification.
            </p>
          </div>

          <form
            action={action}
            autoComplete="off"
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
          >
            <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
              <span>Admin Email</span>
              <input
                type="email"
                name="email"
                required
                placeholder="admin@example.com"
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
              <span>Password</span>
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            {state.error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800"
              >
                {state.error}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900 disabled:opacity-60"
            >
              {pending ? "Verifying credentials…" : "Continue to MFA Verification"}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <Link href="/staff/login" className="hover:text-slate-900 hover:underline">
              ← Staff Portal
            </Link>
            <Link href="/users/login" className="hover:text-slate-900 hover:underline">
              Anonymous Case Access →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
