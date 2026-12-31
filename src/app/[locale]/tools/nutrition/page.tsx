import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { NUTRITION_CHECK_QUESTIONS } from "@/lib/checks/definitions";
import { CheckEngineClient } from "@/components/tools/CheckEngineClient";

export default async function NutritionToolPage({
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
          Hydration &amp; Nutrition Check
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          A quick everyday check on iron-rich foods, clean water, and regular meals —
          especially helpful during growing years and periods.
        </p>
      </div>
      <CheckEngineClient
        questions={NUTRITION_CHECK_QUESTIONS}
        disclaimer="[PLACEHOLDER — NOT CLINICALLY APPROVED] General wellness reminders only — not a medical diagnosis."
      />
    </div>
  );
}
