"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/i18n/config";

interface LocaleSwitcherProps {
  currentLocale: Locale;
}

export function LocaleSwitcher({ currentLocale }: LocaleSwitcherProps) {
  const pathname = usePathname() || `/${currentLocale}`;
  const segments = pathname.split("/");
  const hasLocalePrefix = (LOCALES as readonly string[]).includes(segments[1] ?? "");
  const restPath = hasLocalePrefix ? `/${segments.slice(2).join("/")}` : pathname;
  const normalizedRest = restPath === "/" ? "" : restPath;

  return (
    <nav aria-label="Language" className="flex flex-wrap items-center gap-1">
      {LOCALES.map((loc) => {
        const isActive = loc === currentLocale;
        return (
          <Link
            key={loc}
            href={`/${loc}${normalizedRest}`}
            hrefLang={loc}
            aria-current={isActive ? "true" : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900 ${
              isActive
                ? "bg-stone-200 text-stone-950"
                : "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
            }`}
          >
            {LOCALE_LABELS[loc]}
          </Link>
        );
      })}
    </nav>
  );
}
