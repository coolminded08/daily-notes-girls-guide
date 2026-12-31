import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { HYGIENE_CHECK_QUESTIONS } from "@/lib/checks/definitions";
import { CheckEngineClient } from "@/components/tools/CheckEngineClient";

export default async function HygieneCheckPage({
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
          Menstrual Hygiene &amp; Infection Check
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Clear, private questions to help notice signs that deserve a visit to a doctor
          or clinic. Answers stay in memory only.
        </p>
      </div>
      <CheckEngineClient
        questions={HYGIENE_CHECK_QUESTIONS}
        disclaimer="[PLACEHOLDER — NOT CLINICALLY APPROVED] General awareness only — not a medical diagnosis."
      />
    </div>
  );
}
