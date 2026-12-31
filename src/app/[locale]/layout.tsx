import { notFound } from "next/navigation";
import { getDirection, isValidLocale, LOCALES } from "@/i18n/config";
import { getMessages } from "@/i18n/get-messages";
import { PersistentHelpBar } from "@/components/safety/PersistentHelpBar";
import { Header } from "@/components/layout/Header";
import { ServiceWorkerRegistrar } from "@/components/safety/ServiceWorkerRegistrar";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const direction = getDirection(locale);
  const { messages, hasMissingTranslations } = getMessages(locale);

  return (
    <div lang={locale} dir={direction} className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-900 focus:px-4 focus:py-2 focus:text-white"
      >
        {messages.app.skipToContent}
      </a>

      <PersistentHelpBar locale={locale} messages={messages} />
      <Header locale={locale} messages={messages} />

      {hasMissingTranslations && (
        <div
          role="note"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-950"
        >
          {messages.app.unverifiedLocaleNotice}
        </div>
      )}

      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-stone-200 bg-stone-100">
        <div className="mx-auto max-w-5xl px-4 py-6 text-xs leading-relaxed text-stone-600">
          <p>{messages.app.quickExitDisclaimer}</p>
          <p className="mt-2 font-medium text-stone-700">{messages.footer.neutralNote}</p>
        </div>
      </footer>
      <ServiceWorkerRegistrar />
    </div>
  );
}
