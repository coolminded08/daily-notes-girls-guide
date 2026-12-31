import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { isCaseSubmissionEnabled } from "@/config/env";
import { CaseForm } from "@/components/cases/CaseForm";
import { ServiceHoursNotice } from "@/components/safety/ServiceHoursNotice";
import { getMessages } from "@/i18n/get-messages";

export default async function AskPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const { messages } = getMessages(locale);

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Ask a Doctor Privately
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          No account needed. Your question is encrypted before storage and you will
          receive a one-time code to check for a reply.{" "}
          <Link href={`/${locale}/case/status`} className="font-semibold text-teal-800 underline">
            Already have a code?
          </Link>
        </p>
      </header>
      <ServiceHoursNotice messages={messages} />
      <CaseForm
        locale={locale}
        mode="ask"
        submissionEnabled={isCaseSubmissionEnabled()}
      />
    </div>
  );
}
