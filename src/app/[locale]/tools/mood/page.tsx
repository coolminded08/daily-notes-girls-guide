import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { MOOD_CHECK_QUESTIONS } from "@/lib/checks/definitions";
import { CheckEngineClient } from "@/components/tools/CheckEngineClient";
import { BreathingExercise } from "@/components/tools/BreathingExercise";

export default async function MoodToolPage({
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
          Stress &amp; Mood Check
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Take a gentle check-in and try a 1-minute calm breathing exercise. Free 24×7
          confidential mental health support is available at{" "}
          <a href="tel:14416" className="font-semibold text-teal-800 underline">
            14416 (Tele-MANAS)
          </a>
          .
        </p>
      </div>

      <BreathingExercise />

      <CheckEngineClient
        questions={MOOD_CHECK_QUESTIONS}
        disclaimer="[PLACEHOLDER — NOT CLINICALLY APPROVED] These questions are not a clinical screening or diagnosis."
        neverStoredNotice
      />
    </div>
  );
}
