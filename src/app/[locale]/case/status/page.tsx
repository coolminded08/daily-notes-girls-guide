import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { CaseStatusLookup } from "@/components/cases/CaseStatusLookup";

export default async function CaseStatusPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Check Case Status
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Enter your one-time Case Code and Secret Phrase to read encrypted replies or
          send a follow-up message.
        </p>
      </header>
      <CaseStatusLookup />
    </div>
  );
}
