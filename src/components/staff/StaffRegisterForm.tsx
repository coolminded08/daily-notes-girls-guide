"use client";

import Link from "next/link";
import { useState } from "react";
import { submitStaffApplicationAction } from "@/actions/staff-applications";

const ROLE_OPTIONS = [
  { value: "counsellor", label: "Counsellor" },
  { value: "doctor", label: "Doctor / Medical Officer" },
  { value: "safeguarding_lead", label: "Safeguarding Lead" },
  { value: "district_police", label: "District Police Officer" },
  { value: "district_coordinator", label: "District / City Local Coordinator" },
  { value: "editor", label: "Content Editor" },
  { value: "other", label: "Other (specify)" },
] as const;

export function StaffRegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [requestedRole, setRequestedRole] =
    useState<(typeof ROLE_OPTIONS)[number]["value"]>("counsellor");
  const [requestedRoleOther, setRequestedRoleOther] = useState("");
  const [district, setDistrict] = useState("");
  const [organization, setOrganization] = useState("");
  const [designation, setDesignation] = useState("");
  const [qualification, setQualification] = useState("");
  const [employeeOrBadgeId, setEmployeeOrBadgeId] = useState("");
  const [motivation, setMotivation] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <section className="space-y-4 rounded-xl border border-teal-300 bg-teal-50 p-6 text-teal-950">
        <h2 className="text-xl font-bold">Application Submitted!</h2>
        <p className="text-sm leading-relaxed">
          Your staff registration is now <strong>Pending Admin Approval</strong>. You
          will not be able to log in until an administrator reviews and approves your
          application.
        </p>
        <Link
          href="/staff/login"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Back to Staff Login
        </Link>
      </section>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await submitStaffApplicationAction({
      fullName,
      email,
      phone,
      requestedRole,
      ...(requestedRole === "other" && requestedRoleOther.trim()
        ? { requestedRoleOther: requestedRoleOther.trim() }
        : {}),
      district,
      organization,
      designation,
      ...(qualification.trim() ? { qualification: qualification.trim() } : {}),
      ...(employeeOrBadgeId.trim()
        ? { employeeOrBadgeId: employeeOrBadgeId.trim() }
        : {}),
      motivation,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
    } else {
      setSubmitted(true);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Full Name *</span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Official / Work Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Phone Number *</span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Requested Role *</span>
          <select
            value={requestedRole}
            onChange={(e) =>
              setRequestedRole(
                e.target.value as (typeof ROLE_OPTIONS)[number]["value"],
              )
            }
            className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {requestedRole === "other" && (
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Specify Your Role *</span>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={requestedRoleOther}
            onChange={(e) => setRequestedRoleOther(e.target.value)}
            placeholder="e.g. Legal Aid Lawyer, School Counsellor, ASHA Worker"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>District / City *</span>
          <input
            type="text"
            required
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="e.g. Srinagar"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Organization / Department *</span>
          <input
            type="text"
            required
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="e.g. District Police / One Stop Centre / Hospital"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Designation / Title *</span>
          <input
            type="text"
            required
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="e.g. Inspector / Medical Officer / Counsellor"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Employee / Badge / Reg. ID (optional)</span>
          <input
            type="text"
            value={employeeOrBadgeId}
            onChange={(e) => setEmployeeOrBadgeId(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
        <span>Qualification / Experience (optional)</span>
        <input
          type="text"
          value={qualification}
          onChange={(e) => setQualification(e.target.value)}
          placeholder="e.g. MBBS, MSW, 5 years safeguarding experience"
          className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
        <span>Why are you applying? *</span>
        <textarea
          required
          minLength={10}
          maxLength={1500}
          rows={4}
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Briefly describe your role and how you will support girls in your district."
          className="rounded-lg border border-stone-300 p-3 text-sm leading-relaxed"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-6 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit Staff Application"}
        </button>
        <Link href="/staff/login" className="text-sm text-stone-600 hover:underline">
          Already approved? Sign in →
        </Link>
      </div>
    </form>
  );
}
