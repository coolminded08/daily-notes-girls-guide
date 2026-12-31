"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInStaffAction } from "@/actions/staff";

export default function StaffLoginPage() {
  const [state, action, pending] = useActionState(signInStaffAction, {
    error: null,
  });

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-teal-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold shadow-sm">
            DN
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">Daily Notes</p>
            <p className="text-xs text-teal-200/80">Responder &amp; Case Workspace</p>
          </div>
        </div>

        <div className="max-w-md space-y-5">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Confidential case handling for vetted responders.
          </h1>
          <p className="text-sm leading-relaxed text-teal-100/85">
            For approved counsellors, doctors, safeguarding leads, district police
            officers, and local coordinators. Access is strictly scoped to your role
            and district.
          </p>
          <ul className="space-y-3 text-sm text-teal-100/85">
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal-300" />
              AES-256-GCM encrypted case threads with AAD protection
            </li>
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal-300" />
              Approval-gated access enforced before session creation
            </li>
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal-300" />
              TOTP MFA (<code>aal2</code>) required inside PostgreSQL RLS
            </li>
          </ul>
        </div>

        <p className="text-xs text-teal-200/60">
          Daily Notes · Authorized responders only
        </p>
      </aside>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-7">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Staff Portal
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Sign in to Staff Workspace
            </h2>
            <p className="text-sm text-slate-600">
              Only admin-approved accounts can sign in and continue to MFA verification.
            </p>
          </div>

          <form
            action={action}
            autoComplete="off"
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
          >
            <input type="hidden" name="portal" value="staff" />
            <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
              <span>Work Email</span>
              <input
                type="email"
                name="email"
                required
                placeholder="name@department.org"
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
              <span>Password</span>
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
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
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white shadow-xs hover:bg-teal-900 disabled:opacity-60"
            >
              {pending ? "Verifying credentials…" : "Continue to MFA Verification"}
            </button>
          </form>

          <div className="space-y-3 text-center text-xs text-slate-500">
            <p>
              New counsellor, doctor, or district officer?{" "}
              <Link href="/staff/register" className="font-semibold text-teal-800 underline">
                Apply for staff access →
              </Link>
            </p>
            <div className="flex justify-between pt-2">
              <Link href="/admin/login" className="hover:text-slate-900 hover:underline">
                ← Admin Login
              </Link>
              <Link href="/users/login" className="hover:text-slate-900 hover:underline">
                Anonymous Case Access →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
