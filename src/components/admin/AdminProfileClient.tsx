"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  updateAdminPasswordAction,
  updateAdminProfileAction,
  type AdminProfileData,
} from "@/actions/admin-profile";

export function AdminProfileClient({
  initial,
}: {
  initial: AdminProfileData;
}) {
  const router = useRouter();
  const [displayLabel, setDisplayLabel] = useState(initial.displayLabel);
  const [contactPhone, setContactPhone] = useState(initial.contactPhone);
  const [designation, setDesignation] = useState(initial.designation);
  const [bio, setBio] = useState(initial.bio);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileStatus(null);
    const res = await updateAdminProfileAction({
      displayLabel,
      ...(contactPhone.trim() ? { contactPhone: contactPhone.trim() } : {}),
      ...(designation.trim() ? { designation: designation.trim() } : {}),
      ...(bio.trim() ? { bio: bio.trim() } : {}),
    });
    setSavingProfile(false);
    if (!res.ok) {
      setProfileStatus({ ok: false, text: res.error });
    } else {
      setProfileStatus({ ok: true, text: "Profile updated successfully." });
      router.refresh();
    }
  }

  async function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordStatus(null);
    const res = await updateAdminPasswordAction({
      newPassword,
      confirmPassword,
    });
    setSavingPassword(false);
    if (!res.ok) {
      setPasswordStatus({ ok: false, text: res.error });
    } else {
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus({ ok: true, text: "Password updated successfully." });
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile Details Card */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-100 text-xl font-bold text-teal-900">
            {(displayLabel.trim() || "A").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {displayLabel.trim() || "Admin"}
            </h2>
            <p className="text-xs text-slate-500">
              {initial.email} · Role: <span className="font-semibold text-teal-800">{initial.role}</span> (read-only per OQ-19)
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
            <span>Display Name *</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={displayLabel}
              onChange={(e) => setDisplayLabel(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
            <span>Title / Designation</span>
            <input
              type="text"
              maxLength={120}
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Platform Administrator"
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Office / Contact Phone (optional)</span>
          <input
            type="tel"
            maxLength={32}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 ..."
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Bio / Internal Note (optional)</span>
          <textarea
            rows={3}
            maxLength={400}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short internal description for your team..."
            className="rounded-xl border border-slate-300 p-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
          <span className="text-xs font-normal text-slate-400">
            {bio.length}/400 characters
          </span>
        </label>

        {profileStatus && (
          <p
            role="status"
            className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              profileStatus.ok
                ? "bg-teal-50 text-teal-900"
                : "bg-rose-50 text-rose-800"
            }`}
          >
            {profileStatus.text}
          </p>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-teal-800 px-6 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {savingProfile ? "Saving…" : "Save Profile Changes"}
        </button>
      </form>

      {/* Change Password Card */}
      <form
        onSubmit={handleSavePassword}
        autoComplete="off"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900">Change Password</h2>
          <p className="text-xs text-slate-500">
            Minimum 8 characters. Action is recorded in the security audit log.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
            <span>New Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
            <span>Confirm New Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </label>
        </div>

        {passwordStatus && (
          <p
            role="status"
            className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              passwordStatus.ok
                ? "bg-teal-50 text-teal-900"
                : "bg-rose-50 text-rose-800"
            }`}
          >
            {passwordStatus.text}
          </p>
        )}

        <button
          type="submit"
          disabled={savingPassword}
          className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
        >
          {savingPassword ? "Updating…" : "Update Password"}
        </button>
      </form>
    </div>
  );
}
