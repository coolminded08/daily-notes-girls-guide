import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { APP_CONFIG } from "@/config/safety";
import { StaffShell } from "@/components/staff/StaffShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${APP_CONFIG.neutralName} · Workspace`,
  robots: { index: false, follow: false },
};

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStaffSession();

  if (!session || session.role === "admin") {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  let activeSosCount = 0;
  if (session.aal === "aal2") {
    try {
      const sosRows = await staffPostgrestFetch<Array<{ id: string }>>(
        "sos_alerts?status=eq.active&select=id",
        session.accessToken,
      );
      activeSosCount = sosRows.length;
    } catch {
      activeSosCount = 0;
    }
  }

  return (
    <StaffShell
      displayLabel={session.displayLabel}
      role={session.role}
      assignedDistrict={session.assignedDistrict}
      allowedModules={session.allowedModules}
      aal={session.aal}
      activeSosCount={activeSosCount}
    >
      {children}
    </StaffShell>
  );
}
