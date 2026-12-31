import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { PainDiaryClient } from "@/components/tools/PainDiaryClient";

export default async function PainToolPage({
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
          Pain Diary
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Track pain severity and patterns privately on this device. Optional PIN
          encryption and one-tap delete.
        </p>
      </div>
      <PainDiaryClient />
    </div>
  );
}
