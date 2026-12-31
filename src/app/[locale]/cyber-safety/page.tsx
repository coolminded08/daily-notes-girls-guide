import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";

export default async function CyberSafetyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-semibold text-teal-800">Online Safety Guide</p>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Cyber Safety &amp; Awareness
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-stone-700">
          Clear, calm steps to protect your accounts, spot online scams, and get free
          help immediately if someone is harassing, blackmailing, or impersonating you.
        </p>
      </header>

      {/* Immediate Cyber Helpline Callout */}
      <section className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-950">
        <h2 className="text-lg font-bold">
          Being blackmailed, threatened, or harassed online right now?
        </h2>
        <p className="text-sm leading-relaxed">
          It is <strong>not your fault</strong>. Do not pay money and do not send more
          photos. Call a free 24×7 helpline right away:
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="tel:1930"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-700 px-5 text-sm font-semibold text-white hover:bg-rose-800"
          >
            Call 1930 (Cyber Crime)
          </a>
          <a
            href="tel:112"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
          >
            Call 112 (Emergency)
          </a>
          <a
            href="tel:1098"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100"
          >
            Call 1098 (Under 18)
          </a>
          <Link
            href={`/${locale}/case/new`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100"
          >
            Start Anonymous Case
          </Link>
        </div>
      </section>

      {/* Topics Grid */}
      <div className="grid gap-5 sm:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">
            1. Photo/Video Blackmail &amp; Sextortion
          </h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
            <li>
              <strong>Stop replying and never pay.</strong> Paying almost never stops
              threats — scammers usually ask for more.
            </li>
            <li>
              Save screenshots of the threat messages, username, phone number, and
              profile link if it is safe to do so.
            </li>
            <li>
              Never share intimate images with strangers or upload them to unverified
              apps. If someone threatens to share yours, report to{" "}
              <strong>1930</strong> or a trusted adult immediately.
            </li>
            <li>
              Block the account <em>after</em> saving evidence (if safe to keep) or ask a
              trusted adult or helpline to guide you.
            </li>
          </ul>
        </section>

        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">
            2. Fake Accounts &amp; Impersonation
          </h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
            <li>
              Take a screenshot of the fake profile URL and username before reporting.
            </li>
            <li>
              Use the app&apos;s built-in <strong>Report → Pretending to be me</strong>{" "}
              option.
            </li>
            <li>
              Let close friends or family know briefly not to accept requests or send
              money to that fake account.
            </li>
            <li>
              If the fake account spreads harmful rumours or edited images, call{" "}
              <strong>1930</strong> or <strong>181</strong>.
            </li>
          </ul>
        </section>

        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">
            3. Lock Down Your Accounts
          </h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
            <li>
              Turn on <strong>2-Step Verification (2FA)</strong> on WhatsApp, Instagram,
              and Gmail/email.
            </li>
            <li>
              Use a strong, different password for every account — never your name,
              birthday, or phone number.
            </li>
            <li>
              Check <strong>Linked Devices / Active Sessions</strong> regularly and log
              out any device you do not recognise.
            </li>
            <li>
              Never share your password or screen lock with friends or partners.
            </li>
          </ul>
        </section>

        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">
            4. OTP Scams, Phishing &amp; Fake Links
          </h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
            <li>
              <strong>Never share an OTP</strong> (One-Time Password) over phone, SMS, or
              WhatsApp — not even if someone claims to be bank staff, police, or tech
              support.
            </li>
            <li>
              Do not tap suspicious links promising free gifts, scholarships, prizes, or
              urgent account warnings.
            </li>
            <li>
              Watch out for fake job offers asking for a &ldquo;registration fee&rdquo;
              or personal ID photos.
            </li>
          </ul>
        </section>
      </div>

      {/* Privacy habits */}
      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          5. Everyday Privacy Habits on Social Media
        </h2>
        <ul className="grid gap-3 text-sm leading-relaxed text-stone-700 sm:grid-cols-2">
          <li className="rounded-lg bg-stone-50 p-3">
            Keep accounts <strong>Private</strong> and remove followers you do not know
            in real life.
          </li>
          <li className="rounded-lg bg-stone-50 p-3">
            Avoid posting school uniforms, ID cards, live location tags, or house
            exterior details.
          </li>
          <li className="rounded-lg bg-stone-50 p-3">
            Turn off <strong>Location</strong> permission for camera and social apps.
          </li>
          <li className="rounded-lg bg-stone-50 p-3">
            Limit who can see your profile photo, Last Seen, and About status on
            WhatsApp.
          </li>
        </ul>
      </section>

      {/* Related links */}
      <section className="flex flex-wrap gap-3">
        <Link
          href={`/${locale}/safety`}
          className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-900 hover:bg-stone-100"
        >
          Shared Phone Safety →
        </Link>
        <Link
          href={`/${locale}/tools/abuse-check`}
          className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-900 hover:bg-stone-100"
        >
          Is This Abuse? Check →
        </Link>
      </section>

      <aside className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        Note: This page provides general cyber-safety awareness and is never rate-limited.
        It does not collect or store any information about your visit.
      </aside>
    </div>
  );
}
