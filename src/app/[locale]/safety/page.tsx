import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/get-messages";

export default async function SafetyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const { messages } = getMessages(locale);

  return (
    <div className="max-w-3xl space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          {messages.safetyPage.title}
        </h1>
        <p className="text-base leading-relaxed text-stone-700">
          {messages.safetyPage.lead}
        </p>
      </header>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-stone-900">
          {messages.safetyPage.quickExitHeading}
        </h2>
        <p className="text-sm leading-relaxed text-stone-700">
          {messages.safetyPage.quickExitBody}
        </p>
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">
          {messages.safetyPage.quickExitLimit}
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-stone-900">
          {messages.safetyPage.historyHeading}
        </h2>
        <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
          <li>{messages.safetyPage.history1}</li>
          <li>{messages.safetyPage.history2}</li>
          <li>{messages.safetyPage.history3}</li>
        </ul>
      </section>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-stone-900">
          {messages.safetyPage.callsHeading}
        </h2>
        <p className="text-sm leading-relaxed text-stone-700">
          {messages.safetyPage.callsBody}
        </p>
      </section>
    </div>
  );
}
