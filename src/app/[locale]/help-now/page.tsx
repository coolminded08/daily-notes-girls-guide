import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/get-messages";
import { HelplineList } from "@/components/safety/HelplineList";
import { ServiceHoursNotice } from "@/components/safety/ServiceHoursNotice";

export default async function HelpNowPage({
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
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          {messages.helpNowPage.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-stone-700">
          {messages.helpNowPage.lead}
        </p>
      </header>

      <ServiceHoursNotice messages={messages} />

      <section aria-labelledby="all-helplines-heading" className="space-y-4">
        <h2
          id="all-helplines-heading"
          className="text-xl font-bold tracking-tight text-stone-900"
        >
          {messages.helplines.heading}
        </h2>
        <HelplineList messages={messages} />
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          {messages.helpNowPage.stepsHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
          <li>{messages.helpNowPage.step1}</li>
          <li>{messages.helpNowPage.step2}</li>
          <li>{messages.helpNowPage.step3}</li>
        </ul>
      </section>

      <aside className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        {messages.helpNowPage.legalPlaceholder}
      </aside>
    </div>
  );
}
