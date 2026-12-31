import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { SosInboxClient } from "@/components/sos/SosInboxClient";
import type { SosAlertRow } from "@/actions/sos";

export default async function StaffSosPage() {
  const session = await getStaffSession();
  if (!session || session.aal !== "aal2") {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in with MFA (<code>aal2</code>) at{" "}
        <Link href="/staff/login" className="font-semibold underline">
          /staff/login
        </Link>{" "}
        to view SOS alerts.
      </div>
    );
  }

  let rows: SosAlertRow[] = [];
  try {
    rows = await staffPostgrestFetch<SosAlertRow[]>(
      "sos_alerts?order=created_at.desc&limit=100&select=*",
      session.accessToken,
    );
  } catch {
    rows = [];
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-stone-900">SOS Alerts</h1>
        <p className="text-sm text-stone-600">
          Dispatched emergency alerts visible to assigned district police officers and
          safeguarding leads.
        </p>
      </header>
      <SosInboxClient initialRows={rows} />
    </div>
  );
}
