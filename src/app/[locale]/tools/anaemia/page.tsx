import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { ANAEMIA_CHECK_QUESTIONS } from "@/lib/checks/definitions";
import { CheckEngineClient } from "@/components/tools/CheckEngineClient";

export default async function AnaemiaToolPage({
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
          Anaemia Check
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          A quick set of placeholder questions to help you decide whether to speak with a
          doctor.
        </p>
      </div>
      <CheckEngineClient
        questions={ANAEMIA_CHECK_QUESTIONS}
        disclaimer="[PLACEHOLDER — NOT CLINICALLY APPROVED] These questions await doctor sign-off and are not a medical diagnosis."
      />
    </div>
  );
}
