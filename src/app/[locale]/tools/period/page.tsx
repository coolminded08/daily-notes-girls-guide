import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { PeriodTrackerClient } from "@/components/tools/PeriodTrackerClient";

export default async function PeriodToolPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <Link href={`/${locale}/tools`} className="text-sm font-medium text-teal-800 hover:underline">
          ← All Tools
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Period Tracker
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Record your period dates privately on this device. Uses pure calendar math
          (YYYY-MM-DD) with zero timezone shifts.
        </p>
      </div>
      <PeriodTrackerClient />
    </div>
  );
}
