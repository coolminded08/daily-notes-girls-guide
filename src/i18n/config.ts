export const LOCALES = ["en", "ur", "ks", "hi"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const RTL_LOCALES: ReadonlySet<Locale> = new Set<Locale>(["ur", "ks"]);

export const LOCALE_LABELS: Readonly<Record<Locale, string>> = {
  en: "English",
  ur: "اردو",
  ks: "کٲشُر",
  hi: "हिन्दी",
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return RTL_LOCALES.has(locale) ? "rtl" : "ltr";
}
