import { APP_CONFIG } from "@/config/safety";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${APP_CONFIG.neutralName} · Admin`,
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStaffSession();

  if (!session || session.role !== "admin") {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  let activeSosCount = 0;
  let pendingAppsCount = 0;

  if (session.aal === "aal2") {
    try {
      const [sosRows, appRows] = await Promise.all([
        staffPostgrestFetch<Array<{ id: string }>>(
          "sos_alerts?status=eq.active&select=id",
          session.accessToken,
        ),
        staffPostgrestFetch<Array<{ id: string }>>(
          "staff_applications?status=eq.pending&select=id",
          session.accessToken,
        ),
      ]);
      activeSosCount = sosRows.length;
      pendingAppsCount = appRows.length;
    } catch {
      activeSosCount = 0;
      pendingAppsCount = 0;
    }
  }

  return (
    <AdminShell
      displayLabel={session.displayLabel}
      role={session.role}
      aal={session.aal}
      activeSosCount={activeSosCount}
      pendingAppsCount={pendingAppsCount}
    >
      {children}
    </AdminShell>
  );
}
