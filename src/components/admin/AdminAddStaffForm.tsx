"use client";

import Link from "next/link";
import { useState } from "react";
import { createStaffByAdminAction } from "@/actions/admin-staff";

const ROLE_OPTIONS = [
  { value: "counsellor", label: "Counsellor" },
  { value: "doctor", label: "Doctor / Medical Officer" },
  { value: "safeguarding_lead", label: "Safeguarding Lead" },
  { value: "district_police", label: "District Police Officer" },
  { value: "district_coordinator", label: "District / City Coordinator" },
  { value: "editor", label: "Content Editor" },
] as const;

function generateStrongPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  let out = "DN-";
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  for (const n of arr) {
    out += chars[n % chars.length];
  }
  return out;
}

export function AdminAddStaffForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] =
    useState<(typeof ROLE_OPTIONS)[number]["value"]>("counsellor");
  const [assignedDistrict, setAssignedDistrict] = useState("");
  const [designation, setDesignation] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [bio, setBio] = useState("");
  const [active, setActive] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{
    email: string;
    password: string;
    userId: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await createStaffByAdminAction({
      fullName,
      email,
      password,
      role,
      ...(assignedDistrict.trim()
        ? { assignedDistrict: assignedDistrict.trim() }
        : {}),
      ...(designation.trim() ? { designation: designation.trim() } : {}),
      ...(contactPhone.trim() ? { contactPhone: contactPhone.trim() } : {}),
      ...(bio.trim() ? { bio: bio.trim() } : {}),
      active,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
    } else {
      setCreated({
        email: res.email,
        password,
        userId: res.userId,
      });
    }
  }

  if (created) {
    return (
      <section className="space-y-4 rounded-2xl border border-teal-300 bg-teal-50 p-6 text-teal-950 shadow-xs">
        <h2 className="text-xl font-bold">Staff Account Created!</h2>
        <p className="text-sm leading-relaxed">
          Share these credentials securely with the staff member. They can log in
          immediately at <strong>/staff/login</strong> and complete MFA setup.
        </p>
        <div className="grid gap-3 rounded-xl border border-teal-200 bg-white p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="select-all font-mono font-semibold text-slate-900">
              {created.email}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Password</p>
            <p className="select-all font-mono font-semibold text-slate-900">
              {created.password}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setFullName("");
              setEmail("");
              setPassword("");
              setAssignedDistrict("");
              setDesignation("");
              setContactPhone("");
              setBio("");
            }}
            className="inline-flex min-h-[42px] items-center rounded-xl bg-teal-800 px-5 text-xs font-semibold text-white hover:bg-teal-900"
          >
            Add Another Staff Member
          </button>
          <Link
            href="/admin/dashboard"
            className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-300 bg-white px-5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Back to Overview
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="off"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Full Name *</span>
          <input
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Dr. Ayesha Khan"
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Work Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="staff@department.org"
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Initial Password *</span>
          <div className="flex gap-2">
            <input
              type="text"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters"
              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 font-mono text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <button
              type="button"
              onClick={() => setPassword(generateStrongPassword())}
              className="shrink-0 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Generate
            </button>
          </div>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Assigned Role *</span>
          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as (typeof ROLE_OPTIONS)[number]["value"])
            }
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>District / City</span>
          <input
            type="text"
            maxLength={64}
            value={assignedDistrict}
            onChange={(e) => setAssignedDistrict(e.target.value)}
            placeholder="e.g. Srinagar"
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Designation / Title</span>
          <input
            type="text"
            maxLength={120}
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="e.g. Inspector / MO"
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
          <span>Contact Phone</span>
          <input
            type="tel"
            maxLength={32}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 ..."
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-800">
        <span>Internal Note / Bio (optional)</span>
        <textarea
          rows={3}
          maxLength={400}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Department, shift timing, or verification note..."
          className="rounded-xl border border-slate-300 p-3.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </label>

      <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="h-4 w-4"
        />
        <span>
          <strong>Activate account immediately</strong> (allows login at{" "}
          <code>/staff/login</code> right away)
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[46px] items-center rounded-xl bg-teal-800 px-6 text-sm font-semibold text-white shadow-xs hover:bg-teal-900 disabled:opacity-60"
      >
        {submitting ? "Creating Staff Account…" : "Create Staff Account"}
      </button>
    </form>
  );
}
