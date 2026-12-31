import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/get-messages";

export default async function PrivacyPage({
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
          {messages.privacyPage.title}
        </h1>
        <p className="text-base leading-relaxed text-stone-700">
          {messages.privacyPage.lead}
        </p>
      </header>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-stone-900">
          {messages.privacyPage.neverHeading}
        </h2>
        <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
          <li>{messages.privacyPage.never1}</li>
          <li>{messages.privacyPage.never2}</li>
          <li>{messages.privacyPage.never3}</li>
          <li>{messages.privacyPage.never4}</li>
        </ul>
      </section>

      <section className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-6">
        <h2 className="text-lg font-semibold text-amber-950">
          {messages.privacyPage.limitsHeading}
        </h2>
        <p className="text-sm leading-relaxed text-amber-950">
          {messages.privacyPage.legalPlaceholder}
        </p>
      </section>
    </div>
  );
}
