import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getServerEnv } from "@/config/env";

interface PublishedArticleVersion {
  id: string;
  article_id: string;
  locale: string;
  title: string;
  summary: string;
  articles: { slug: string; category: string } | null;
}

async function fetchPublishedArticles(locale: string): Promise<PublishedArticleVersion[]> {
  try {
    const env = getServerEnv();
    const base = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
    const res = await fetch(
      `${base}/rest/v1/article_versions?state=eq.published&locale=eq.${encodeURIComponent(locale)}&select=id,article_id,locale,title,summary,articles(slug,category)`,
      {
        headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
        cache: "no-store",
      },
    );
    if (!res.ok) return [];
    return (await res.json()) as PublishedArticleVersion[];
  } catch {
    return [];
  }
}

export default async function LearnIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  let articles = await fetchPublishedArticles(locale);
  if (articles.length === 0 && locale !== "en") {
    articles = await fetchPublishedArticles("en");
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Learn Library
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-stone-700">
          Plain-language health, safety, and rights guides. Only editor-reviewed
          published versions are shown here.
        </p>
      </header>

      {articles.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          No published guides yet. Add reviewed articles in Supabase Studio or the staff
          workflow.
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {articles.map((item) => {
            const slug = item.articles?.slug;
            return (
              <li key={item.id} className="rounded-xl border border-stone-200 bg-white p-5">
                {item.articles?.category && (
                  <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-900">
                    {item.articles.category}
                  </span>
                )}
                <h2 className="mt-2 text-lg font-semibold text-stone-900">{item.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-stone-700">{item.summary}</p>
                {slug && (
                  <Link
                    href={`/${locale}/learn/${slug}`}
                    className="mt-3 inline-block text-sm font-semibold text-teal-800 hover:underline"
                  >
                    Read guide →
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
