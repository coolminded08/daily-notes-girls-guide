import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";

export default async function ToolsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const tools = [
    {
      href: `/${locale}/tools/period`,
      title: "Period Tracker",
      badge: "Device-only · Optional PIN",
      desc: "Track start/end dates with pure calendar math. Stays on your phone only (no-save mode or PIN-encrypted).",
    },
    {
      href: `/${locale}/tools/pain`,
      title: "Pain Diary",
      badge: "Device-only · Optional PIN",
      desc: "Log severity (1–10), area, and short notes privately on your device with one-tap delete.",
    },
    {
      href: `/${locale}/tools/anaemia`,
      title: "Anaemia Check",
      badge: "Placeholder · Memory only",
      desc: "Simple yes/no questions to help decide when to speak with a doctor. Not clinically approved yet.",
    },
    {
      href: `/${locale}/tools/hygiene-check`,
      title: "Hygiene & Infection Check",
      badge: "Placeholder · Memory only",
      desc: "Check for unusual discharge, itching, fever, or pad-change challenges and when to visit a clinic.",
    },
    {
      href: `/${locale}/tools/mood`,
      title: "Stress & Mood Check",
      badge: "Never stored · Breathing tool",
      desc: "Includes a 1-minute 4–4–4–4 calm breathing timer, gentle check-in, and direct link to Tele-MANAS (14416).",
    },
    {
      href: `/${locale}/tools/nutrition`,
      title: "Hydration & Nutrition Check",
      badge: "Placeholder · Memory only",
      desc: "Everyday check on iron-rich foods, clean water, and regular meals for energy and period health.",
    },
    {
      href: `/${locale}/tools/abuse-check`,
      title: "Is This Abuse? Check",
      badge: "Never stored · Memory only",
      desc: "Gentle yes/no questions that route directly to free 24×7 help. Answers are never saved, even encrypted.",
    },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Private Health &amp; Safety Tools
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-stone-700">
          All {tools.length} tools run directly in your browser. Zero tracking and zero
          network requests carry your answers.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            <div>
              <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-900">
                {tool.badge}
              </span>
              <h2 className="mt-3 text-lg font-semibold text-stone-900 group-hover:text-teal-900">
                {tool.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                {tool.desc}
              </p>
            </div>
            <span className="mt-4 text-sm font-semibold text-teal-800">Open tool →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
