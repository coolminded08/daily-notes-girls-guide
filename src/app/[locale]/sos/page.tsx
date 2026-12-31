import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { SosButtonClient } from "@/components/safety/SosButtonClient";

export default async function SosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
          Emergency Dispatch (Web &amp; APK)
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          SOS Alert
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          One tap sends your message and optional current GPS location to the{" "}
          <strong>Admin</strong>, <strong>Safeguarding Lead</strong>, and up to{" "}
          <strong>3 active district police officers</strong>.
        </p>
      </header>
      <SosButtonClient />
    </div>
  );
}
