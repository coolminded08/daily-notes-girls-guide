import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { FeedbackForm } from "@/components/feedback/FeedbackForm";

export default async function FeedbackPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Send Feedback
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Help us make Daily Notes safer, clearer, and easier to use. Feedback is
          anonymous and goes straight to the admin inbox.
        </p>
      </header>
      <FeedbackForm locale={locale} />
    </div>
  );
}
