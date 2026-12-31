import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/get-messages";
import { HelplineList } from "@/components/safety/HelplineList";
import { ServiceHoursNotice } from "@/components/safety/ServiceHoursNotice";

export default async function HomePage({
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
    <div className="space-y-10">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
        <p className="text-sm font-semibold text-teal-800">{messages.home.eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          {messages.home.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700">
          {messages.home.subtitle}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/${locale}/help-now`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            {messages.home.primaryCta}
          </Link>
          <Link
            href={`/${locale}/safety`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-stone-50 px-5 py-2.5 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            {messages.home.secondaryCta}
          </Link>
        </div>

        <div className="mt-6">
          <ServiceHoursNotice messages={messages} />
        </div>
      </section>

      <section aria-labelledby="quick-links-heading" className="space-y-4">
        <h2
          id="quick-links-heading"
          className="text-xl font-bold tracking-tight text-stone-900"
        >
          {messages.home.quickLinksHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href={`/${locale}/help-now`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <h3 className="text-base font-semibold text-stone-900 group-hover:text-teal-900">
              {messages.home.cardHelpTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              {messages.home.cardHelpDesc}
            </p>
          </Link>

          <Link
            href={`/${locale}/cyber-safety`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <h3 className="text-base font-semibold text-stone-900 group-hover:text-teal-900">
              Cyber Safety &amp; Awareness
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              Practical steps for online blackmail, fake accounts, OTP scams, and locking
              down WhatsApp, Instagram, and email.
            </p>
          </Link>

          <Link
            href={`/${locale}/safety`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <h3 className="text-base font-semibold text-stone-900 group-hover:text-teal-900">
              {messages.home.cardSafetyTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              {messages.home.cardSafetyDesc}
            </p>
          </Link>

          <Link
            href={`/${locale}/privacy`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <h3 className="text-base font-semibold text-stone-900 group-hover:text-teal-900">
              {messages.home.cardPrivacyTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              {messages.home.cardPrivacyDesc}
            </p>
          </Link>

          <Link
            href={`/${locale}/ask`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <h3 className="text-base font-semibold text-stone-900 group-hover:text-teal-900">
              {messages.home.cardAskTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              {messages.home.cardAskDesc}
            </p>
          </Link>

          <Link
            href={`/${locale}/tools`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <h3 className="text-base font-semibold text-stone-900 group-hover:text-teal-900">
              {messages.home.cardToolsTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              {messages.home.cardToolsDesc}
            </p>
          </Link>
        </div>
      </section>

      <section aria-labelledby="helplines-heading" className="space-y-4">
        <div>
          <h2
            id="helplines-heading"
            className="text-xl font-bold tracking-tight text-stone-900"
          >
            {messages.helplines.heading}
          </h2>
          <p className="mt-1 text-sm text-stone-700">
            {messages.helplines.subheading}
          </p>
        </div>
        <HelplineList messages={messages} compact />
      </section>
    </div>
  );
}
