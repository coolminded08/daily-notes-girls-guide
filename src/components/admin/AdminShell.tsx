"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOutAdminAction } from "@/actions/admin-auth";
import { AdminLiveClock } from "./AdminLiveClock";

interface AdminShellProps {
  displayLabel: string;
  role: string;
  aal: string;
  activeSosCount: number;
  pendingAppsCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: "grid" },
  { href: "/admin/sos", label: "SOS Alerts", icon: "alert", badgeKey: "sos" as const },
  { href: "/admin/staff/new", label: "Add Staff", icon: "user-add" },
  { href: "/admin/directory", label: "Directory", icon: "users-plus" },
  { href: "/admin/applications", label: "Applications", icon: "users-plus", badgeKey: "apps" as const },
  { href: "/admin/feedback", label: "Feedback Inbox", icon: "message" },
  { href: "/admin/users", label: "Users & Roles", icon: "shield" },
  { href: "/admin/audit", label: "Audit Log", icon: "list" },
];

function NavIcon({ name, active }: { name: string; active: boolean }) {
  const cls = `h-4 w-4 shrink-0 ${active ? "text-teal-700" : "text-slate-400"}`;
  switch (name) {
    case "grid":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "alert":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
          <path d="m10.29 3.86-8.18 14.17A2 2 0 0 0 3.82 21h16.36a2 2 0 0 0 1.71-2.97L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      );
    case "users-plus":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M19 8v6" />
          <path d="M22 11h-6" />
        </svg>
      );
    case "message":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "shield":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    default:
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 6h13" />
          <path d="M8 12h13" />
          <path d="M8 18h13" />
          <path d="M3 6h.01" />
          <path d="M3 12h.01" />
          <path d="M3 18h.01" />
        </svg>
      );
  }
}

export function AdminShell({
  displayLabel,
  aal,
  activeSosCount,
  pendingAppsCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname() || "/admin";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Keep /admin/login and /admin/mfa clean & distraction-free (no sidebar)
  if (pathname === "/admin/login" || pathname === "/admin/mfa") {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  function renderNavLinks(isCompact: boolean, onNavigate?: () => void) {
    return NAV_ITEMS.map((item) => {
      const isActive =
        item.href === "/admin/dashboard"
          ? pathname === "/admin/dashboard" || pathname === "/admin"
          : pathname.startsWith(item.href);
      const badge =
        item.badgeKey === "sos"
          ? activeSosCount
          : item.badgeKey === "apps"
            ? pendingAppsCount
            : 0;

      return (
        <Link
          key={item.href}
          href={item.href}
          {...(isCompact ? { title: item.label } : {})}
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className={`relative flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isCompact ? "justify-center" : "justify-between"
          } ${
            isActive
              ? "bg-teal-50 text-teal-900"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <NavIcon name={item.icon} active={isActive} />
            {!isCompact && <span className="truncate">{item.label}</span>}
          </span>
          {badge > 0 && !isCompact && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                item.badgeKey === "sos"
                  ? "bg-rose-100 text-rose-800"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {badge}
            </span>
          )}
          {badge > 0 && isCompact && (
            <span
              className={`absolute end-1.5 top-1.5 h-2 w-2 rounded-full ${
                item.badgeKey === "sos" ? "bg-rose-600" : "bg-amber-500"
              }`}
            />
          )}
        </Link>
      );
    });
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-e border-slate-200 bg-white transition-[width] duration-200 ease-out lg:sticky lg:top-0 lg:flex lg:h-screen ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-slate-100 ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link href="/admin/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-800 text-xs font-bold text-white shadow-xs">
              DN
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                  Daily Notes
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500">
                  Admin Console
                </p>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {!collapsed && (
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Operations
            </p>
          )}
          {renderNavLinks(collapsed)}
        </nav>

        <div className="space-y-3 border-t border-slate-100 p-3 pb-5">
          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex h-9 w-full items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}

          <Link
            href="/admin/profile"
            title={collapsed ? `${displayLabel} (Edit profile)` : undefined}
            className={`flex items-center rounded-lg bg-slate-50 p-2 transition-colors hover:bg-teal-50 ${
              collapsed ? "justify-center" : "gap-2.5"
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-900">
              {displayLabel.slice(0, 1).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {displayLabel}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  Edit profile · <span className="font-medium text-teal-700">{aal}</span>
                </p>
              </div>
            )}
          </Link>

          <form action={signOutAdminAction}>
            <button
              type="submit"
              title={collapsed ? "Sign Out" : undefined}
              className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800"
            >
              <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              {!collapsed && <span>Sign Out</span>}
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-xs font-bold text-white">
                  DN
                </div>
                <span className="text-sm font-bold text-slate-900">Daily Notes · Admin</span>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {renderNavLinks(false, () => setMobileOpen(false))}
            </nav>

            <div className="space-y-3 border-t border-slate-100 p-4">
              <Link
                href="/admin/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg bg-slate-50 p-2.5 hover:bg-teal-50"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-900">
                  {displayLabel.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{displayLabel}</p>
                  <p className="truncate text-[11px] text-slate-500">Edit profile · {aal}</p>
                </div>
              </Link>
              <form action={signOutAdminAction}>
                <button
                  type="submit"
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800"
                >
                  Sign Out
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <span className="hidden text-sm font-bold text-slate-900 sm:inline lg:hidden">Admin Console</span>

            <div className="hidden items-center gap-2 lg:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-900">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                PostgreSQL RLS Enforced
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                MFA: {aal.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <AdminLiveClock />
            <Link
              href="/en"
              className="hidden text-xs font-medium text-slate-500 hover:text-slate-900 md:inline"
            >
              Public Site ↗
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
