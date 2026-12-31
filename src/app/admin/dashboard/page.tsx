import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";

export default async function AdminDashboardPage() {
  const session = await getStaffSession();

  if (!session) {
    return (
      <div className="mx-auto mt-16 max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">Admin Console</h1>
        <p className="text-sm text-slate-600">
          Please sign in through the administrator portal to continue.
        </p>
        <Link
          href="/admin/login"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-800 px-6 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Go to Admin Login
        </Link>
      </div>
    );
  }

  if (session.role !== "admin") {
    return (
      <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Your role (<code>{session.role}</code>) is not an administrator. Please use{" "}
        <Link href="/staff/cases" className="font-semibold underline">
          /staff/cases
        </Link>
        .
      </div>
    );
  }

  if (session.aal !== "aal2") {
    return (
      <div className="mx-auto mt-12 max-w-lg space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        <p>
          <strong>MFA (`aal2`) verification required.</strong> Complete your 6-digit
          authenticator check to unlock administrator controls.
        </p>
        <Link
          href="/admin/mfa"
          className="inline-flex min-h-[42px] items-center rounded-lg bg-teal-800 px-5 text-xs font-semibold text-white hover:bg-teal-900"
        >
          Verify MFA now →
        </Link>
      </div>
    );
  }

  let activeSos = 0;
  let pendingApps = 0;
  let feedbackCount = 0;
  let auditCount = 0;

  try {
    const [sosRows, appRows, fbRows, auditRows] = await Promise.all([
      staffPostgrestFetch<Array<{ id: string }>>(
        "sos_alerts?status=eq.active&select=id",
        session.accessToken,
      ),
      staffPostgrestFetch<Array<{ id: string }>>(
        "staff_applications?status=eq.pending&select=id",
        session.accessToken,
      ),
      staffPostgrestFetch<Array<{ id: string }>>(
        "feedback?select=id",
        session.accessToken,
      ),
      staffPostgrestFetch<Array<{ id: number }>>(
        "audit_log?limit=500&select=id",
        session.accessToken,
      ),
    ]);
    activeSos = sosRows.length;
    pendingApps = appRows.length;
    feedbackCount = fbRows.length;
    auditCount = auditRows.length;
  } catch {
    // Graceful fallback
  }

  const kpis = [
    {
      label: "Active SOS Alerts",
      value: activeSos,
      href: "/admin/sos",
      accent: activeSos > 0 ? "text-rose-700" : "text-slate-900",
      sub: activeSos > 0 ? "Needs immediate attention" : "All clear right now",
      border: activeSos > 0 ? "border-rose-200 bg-rose-50/40" : "border-slate-200 bg-white",
    },
    {
      label: "Pending Applications",
      value: pendingApps,
      href: "/admin/applications",
      accent: pendingApps > 0 ? "text-amber-700" : "text-slate-900",
      sub: pendingApps > 0 ? "Awaiting approval review" : "Queue up to date",
      border: "border-slate-200 bg-white",
    },
    {
      label: "Feedback Submissions",
      value: feedbackCount,
      href: "/admin/feedback",
      accent: "text-slate-900",
      sub: "Anonymous user notes",
      border: "border-slate-200 bg-white",
    },
    {
      label: "Audit Log Events",
      value: auditCount,
      href: "/admin/audit",
      accent: "text-teal-800",
      sub: "Append-only record",
      border: "border-slate-200 bg-white",
    },
  ];

  const modules = [
    {
      href: "/admin/sos",
      title: "SOS Alerts Dispatch",
      desc: "Inspect live emergency alerts, Google Maps GPS pins, source (Web/APK), and police acknowledgment status.",
      tag: "Emergency",
      tagStyle: "bg-rose-50 text-rose-800 ring-rose-200",
    },
    {
      href: "/admin/applications",
      title: "Staff & Officer Applications",
      desc: "Review detailed registrations for counsellors, doctors, and district police officers. Approve, hold, reject with reason, or delete.",
      tag: "Onboarding",
      tagStyle: "bg-amber-50 text-amber-800 ring-amber-200",
    },
    {
      href: "/admin/feedback",
      title: "Feedback Inbox",
      desc: "Read anonymous site ratings, suggestions, and bug reports submitted from /en/feedback.",
      tag: "Insights",
      tagStyle: "bg-teal-50 text-teal-800 ring-teal-200",
    },
    {
      href: "/admin/users",
      title: "Users & Module Permissions",
      desc: "Control which workspace modules each staff member can see and manage active status.",
      tag: "Governance",
      tagStyle: "bg-slate-100 text-slate-700 ring-slate-200",
    },
    {
      href: "/admin/audit",
      title: "Security Audit Log",
      desc: "Review tamper-evident login, logout, approval, permission, and SOS dispatch events.",
      tag: "Compliance",
      tagStyle: "bg-slate-100 text-slate-700 ring-slate-200",
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Dashboard
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {session.displayLabel}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live operations summary for Daily Notes. All queries are enforced by
            PostgreSQL Row-Level Security.
          </p>
        </div>
        <Link
          href="/admin/staff/new"
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-900"
        >
          + Add Staff
        </Link>
      </header>

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className={`group rounded-2xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm ${kpi.border}`}
          >
            <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
            <p className={`mt-2 text-3xl font-bold tracking-tight ${kpi.accent}`}>
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 group-hover:text-slate-700">
              {kpi.sub} →
            </p>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold tracking-tight text-slate-900">
          Administrative Modules
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-teal-600 hover:shadow-sm"
            >
              <div>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${mod.tagStyle}`}
                >
                  {mod.tag}
                </span>
                <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-teal-900">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {mod.desc}
                </p>
              </div>
              <span className="mt-4 text-xs font-semibold text-teal-800">
                Open module →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700 shadow-xs">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-slate-900">
            Zero-snooping boundary active (OQ-19)
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            By architectural design, administrator accounts cannot read private case
            rows, encrypted messages, or referrals. Only assigned safeguarding leads,
            counsellors, doctors, and district officers can access case threads.
          </p>
        </div>
      </section>
    </div>
  );
}
