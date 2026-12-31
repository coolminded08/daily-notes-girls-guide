import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/get-messages";
import { LocaleSwitcher } from "./LocaleSwitcher";

interface HeaderProps {
  locale: Locale;
  messages: Messages;
}

export function Header({ locale, messages }: HeaderProps) {
  const links = [
    { href: `/${locale}`, label: messages.nav.home },
    { href: `/${locale}/help-now`, label: messages.nav.helpNow },
    { href: `/${locale}/cyber-safety`, label: "Cyber Safety" },
    { href: `/${locale}/services`, label: messages.nav.services },
    { href: `/${locale}/learn`, label: messages.nav.learn },
    { href: `/${locale}/ask`, label: "Ask" },
    { href: `/${locale}/case/status`, label: "Case Status" },
    { href: `/${locale}/tools`, label: messages.nav.tools },
    { href: `/${locale}/safety`, label: messages.nav.safety },
    { href: `/${locale}/privacy`, label: messages.nav.privacy },
    { href: `/${locale}/feedback`, label: "Feedback" },
  ];

  return (
    <header className="border-b border-stone-200 bg-stone-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-[44px] items-center text-lg font-bold tracking-tight text-stone-900"
          >
            {messages.app.neutralName}
          </Link>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-200/70 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <LocaleSwitcher currentLocale={locale} />
      </div>
    </header>
  );
}
