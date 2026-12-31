import Link from "next/link";
import { getAuthIdentity } from "@/lib/auth/staff-auth";
import { StaffMfaClient } from "@/components/staff/StaffMfaClient";

export default async function StaffMfaPage() {
  const identity = await getAuthIdentity();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">
            Step 2 of 2 · MFA Security Gate
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Verify your identity
          </h1>
          <p className="text-sm text-slate-600">
            Complete your 6-digit authenticator check to unlock your{" "}
            <code>aal2</code> responder workspace.
          </p>
        </div>

        {!identity ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            No active staff session found.{" "}
            <Link href="/staff/login" className="font-semibold text-teal-800 underline">
              Sign in first
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
              <span className="font-medium text-slate-700">
                Signed in as{" "}
                <strong className="text-slate-900">
                  {identity.email || identity.userId}
                </strong>
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200">
                {identity.aal.toUpperCase()}
              </span>
            </div>

            {identity.aal === "aal2" ? (
              <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
                <p className="font-medium">
                  Your session is verified at <code>aal2</code>.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/staff/cases"
                    className="inline-flex min-h-[42px] items-center rounded-lg bg-teal-800 px-5 text-xs font-semibold text-white hover:bg-teal-900"
                  >
                    Open Case Queue →
                  </Link>
                  <Link
                    href="/staff/sos"
                    className="inline-flex min-h-[42px] items-center rounded-lg border border-rose-300 bg-white px-5 text-xs font-semibold text-rose-800 hover:bg-rose-50"
                  >
                    SOS Alerts →
                  </Link>
                </div>
              </div>
            ) : (
              <StaffMfaClient redirectTo="/staff/cases" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
