"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  computeDevTotpAction,
  enrollTotpAction,
  listTotpFactorsAction,
  resetDevTotpFactorAction,
  verifyTotpCodeAction,
  type MfaFactorSummary,
} from "@/actions/staff-mfa";

export function StaffMfaClient({ redirectTo = "/staff/cases" }: { redirectTo?: string }) {
  const router = useRouter();
  const [factors, setFactors] = useState<MfaFactorSummary[]>([]);
  const [selectedFactorId, setSelectedFactorId] = useState<string>("");
  const [enrollment, setEnrollment] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listTotpFactorsAction().then((res) => {
      if (res.ok) {
        const verified = res.factors.filter((f) => f.status === "verified");
        setFactors(verified);
        if (verified[0]) {
          setSelectedFactorId(verified[0].id);
        }
      }
    });
  }, []);

  async function handleStartEnroll() {
    setBusy(true);
    setError(null);
    const res = await enrollTotpAction();
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
    } else {
      setEnrollment({
        factorId: res.factorId,
        qrCode: res.qrCode,
        secret: res.secret,
      });
      setSelectedFactorId(res.factorId);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFactorId) {
      setError("Set up an authenticator app first.");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await verifyTotpCodeAction(selectedFactorId, code);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
    } else {
      router.push(redirectTo);
      router.refresh();
    }
  }

  return (
    <div className="space-y-5">
      {factors.length === 0 && !enrollment && (
        <div className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p>
            No authenticator app is linked yet. Click below to generate a QR code for
            Google Authenticator, Authy, or Bitwarden.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleStartEnroll}
            className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {busy ? "Generating…" : "Set Up Authenticator (QR Code)"}
          </button>
        </div>
      )}

      {enrollment && (
        <div className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
          <p className="font-semibold text-stone-900">
            1. Scan this QR code in your authenticator app:
          </p>
          {/* Supabase returns an SVG data URI directly */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={enrollment.qrCode}
            alt="TOTP MFA QR Code"
            className="h-44 w-44 rounded-lg border border-stone-300 bg-white p-2"
          />
          <p className="text-xs text-stone-600">
            Or enter this secret key manually:{" "}
            <code className="select-all font-mono font-semibold text-stone-900">
              {enrollment.secret}
            </code>
          </p>
          {process.env.NODE_ENV !== "production" && (
            <button
              type="button"
              onClick={async () => {
                const res = await computeDevTotpAction(enrollment.secret);
                if (res.ok) {
                  setCode(res.code);
                  setError(null);
                } else {
                  setError(res.error);
                }
              }}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-teal-700 bg-white px-4 text-xs font-semibold text-teal-900 hover:bg-teal-50"
            >
              Dev Only: Auto-fill Real 6-Digit Code
            </button>
          )}
        </div>
      )}

      {(factors.length > 0 || enrollment) && (
        <form onSubmit={handleVerify} className="space-y-4">
          {factors.length > 1 && (
            <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
              <span>Authenticator</span>
              <select
                value={selectedFactorId}
                onChange={(e) => setSelectedFactorId(e.target.value)}
                className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
              >
                {factors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.friendlyName}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
            <span>
              {enrollment ? "2. Enter the 6-digit code:" : "Enter your 6-digit MFA code:"}
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="min-h-[44px] w-48 rounded-lg border border-stone-300 px-3 font-mono text-lg tracking-widest"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-6 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
            >
              {busy ? "Verifying…" : "Verify & Unlock Dashboard"}
            </button>
            {process.env.NODE_ENV !== "production" && !enrollment && selectedFactorId && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError(null);
                  const del = await resetDevTotpFactorAction(selectedFactorId);
                  if (!del.ok) {
                    setError(del.error);
                    setBusy(false);
                    return;
                  }
                  const enr = await enrollTotpAction();
                  if (!enr.ok) {
                    setError(enr.error);
                    setBusy(false);
                    return;
                  }
                  setFactors([]);
                  setEnrollment({
                    factorId: enr.factorId,
                    qrCode: enr.qrCode,
                    secret: enr.secret,
                  });
                  setSelectedFactorId(enr.factorId);
                  const otp = await computeDevTotpAction(enr.secret);
                  if (otp.ok) setCode(otp.code);
                  setBusy(false);
                }}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-teal-700 bg-white px-4 text-xs font-semibold text-teal-900 hover:bg-teal-50 disabled:opacity-60"
              >
                Dev Only: Generate Fresh Code
              </button>
            )}
          </div>
        </form>
      )}

      {error && factors.length === 0 && !enrollment && (
        <p role="alert" className="text-sm font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
