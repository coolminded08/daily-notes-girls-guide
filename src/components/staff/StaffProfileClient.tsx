"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  updateStaffPasswordAction,
  updateStaffProfileAction,
  type StaffProfileData,
} from "@/actions/staff-profile";

export function StaffProfileClient({ initial }: { initial: StaffProfileData }) {
  const router = useRouter();
  const [displayLabel, setDisplayLabel] = useState(initial.displayLabel);
  const [contactPhone, setContactPhone] = useState(initial.contactPhone);
  const [designation, setDesignation] = useState(initial.designation);
  const [bio, setBio] = useState(initial.bio);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    const res = await updateStaffProfileAction({
      displayLabel,
      ...(contactPhone.trim() ? { contactPhone: contactPhone.trim() } : {}),
      ...(designation.trim() ? { designation: designation.trim() } : {}),
      ...(bio.trim() ? { bio: bio.trim() } : {}),
    });
    setSavingProfile(false);
    setProfileMsg(
      res.ok
        ? { ok: true, text: "Profile updated." }
        : { ok: false, text: res.error },
    );
    if (res.ok) router.refresh();
  }

  async function handleSavePw(e: React.FormEvent) {
    e.preventDefault();
    setSavingPw(true);
    setPwMsg(null);
    const res = await updateStaffPasswordAction({ newPassword, confirmPassword });
    setSavingPw(false);
    if (res.ok) {
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg({ ok: true, text: "Password updated." });
    } else {
      setPwMsg({ ok: false, text: res.error });
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveProfile}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-lg font-bold text-teal-900">
            {(displayLabel.trim() || "S").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {displayLabel.trim() || "Staff Member"}
            </h2>
            <p className="text-xs text-slate-500">
              {initial.email} · {initial.role.replaceAll("_", " ")}
              {initial.assignedDistrict ? ` · ${initial.assignedDistrict}` : ""}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-800">
            <span>Display Name *</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={displayLabel}
              onChange={(e) => setDisplayLabel(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-800">
            <span>Title / Designation</span>
            <input
              type="text"
              maxLength={120}
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-800">
          <span>Contact Phone</span>
          <input
            type="tel"
            maxLength={32}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-800">
          <span>Bio / Note</span>
          <textarea
            rows={2}
            maxLength={400}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="rounded-xl border border-slate-300 p-3 text-sm"
          />
        </label>

        {profileMsg && (
          <p
            role="status"
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              profileMsg.ok ? "bg-teal-50 text-teal-900" : "bg-rose-50 text-rose-800"
            }`}
          >
            {profileMsg.text}
          </p>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex min-h-[42px] items-center rounded-xl bg-teal-800 px-5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {savingProfile ? "Saving…" : "Save Profile"}
        </button>
      </form>

      <form
        onSubmit={handleSavePw}
        autoComplete="off"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 className="text-base font-bold text-slate-900">Change Password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-800">
            <span>New Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-800">
            <span>Confirm Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </label>
        </div>
        {pwMsg && (
          <p
            role="status"
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              pwMsg.ok ? "bg-teal-50 text-teal-900" : "bg-rose-50 text-rose-800"
            }`}
          >
            {pwMsg.text}
          </p>
        )}
        <button
          type="submit"
          disabled={savingPw}
          className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-300 bg-white px-5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
        >
          {savingPw ? "Updating…" : "Update Password"}
        </button>
      </form>
    </div>
  );
}
