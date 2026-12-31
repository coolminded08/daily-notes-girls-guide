import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getServerEnv } from "@/config/env";

interface ArticleDetailRow {
  title: string;
  summary: string;
  body_md: string;
  published_at: string | null;
}

export default async function LearnArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const env = getServerEnv();
  const base = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");

  const articleRes = await fetch(
    `${base}/rest/v1/articles?slug=eq.${encodeURIComponent(slug)}&select=id,published_version_id`,
    { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY }, cache: "no-store" },
  );
  if (!articleRes.ok) notFound();
  const articleRows = (await articleRes.json()) as Array<{
    id: string;
    published_version_id: string | null;
  }>;
  const article = articleRows[0];
  if (!article) notFound();

  const verRes = await fetch(
    `${base}/rest/v1/article_versions?article_id=eq.${encodeURIComponent(article.id)}&state=eq.published&select=title,summary,body_md,published_at&limit=1`,
    { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY }, cache: "no-store" },
  );
  if (!verRes.ok) notFound();
  const versions = (await verRes.json()) as ArticleDetailRow[];
  const version = versions[0];
  if (!version) notFound();

  return (
    <article className="max-w-3xl space-y-6">
      <Link href={`/${locale}/learn`} className="text-sm font-medium text-teal-800 hover:underline">
        ← Back to Learn Library
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          {version.title}
        </h1>
        <p className="text-base text-stone-700">{version.summary}</p>
        {version.published_at && (
          <p className="text-xs text-stone-500">
            Reviewed &amp; published {new Date(version.published_at).toLocaleDateString()}
          </p>
        )}
      </header>
      <div className="whitespace-pre-wrap rounded-xl border border-stone-200 bg-white p-6 text-sm leading-relaxed text-stone-800">
        {version.body_md}
      </div>
    </article>
  );
}
