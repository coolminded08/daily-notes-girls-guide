import en from "../../messages/en.json";
import ur from "../../messages/ur.json";
import ks from "../../messages/ks.json";
import hi from "../../messages/hi.json";
import type { Locale } from "./config";

export type Messages = typeof en;

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Record<string, unknown>
    ? DeepPartial<T[K]>
    : T[K];
};

const OVERRIDES: Readonly<Record<Locale, DeepPartial<Messages>>> = {
  en,
  ur: ur as DeepPartial<Messages>,
  ks: ks as DeepPartial<Messages>,
  hi: hi as DeepPartial<Messages>,
};

function mergeMessages<T extends Record<string, unknown>>(
  base: T,
  override: DeepPartial<T>,
): T {
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override) as Array<keyof T>) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (overrideVal === undefined) continue;
    if (
      typeof baseVal === "object" &&
      baseVal !== null &&
      typeof overrideVal === "object" &&
      overrideVal !== null &&
      !Array.isArray(baseVal)
    ) {
      result[key as string] = mergeMessages(
        baseVal as Record<string, unknown>,
        overrideVal as DeepPartial<Record<string, unknown>>,
      );
    } else {
      result[key as string] = overrideVal;
    }
  }
  return result as T;
}

export function getMessages(locale: Locale): {
  messages: Messages;
  hasMissingTranslations: boolean;
} {
  if (locale === "en") {
    return { messages: en, hasMissingTranslations: false };
  }
  const override = OVERRIDES[locale];
  const hasAnyOverride = Object.keys(override).length > 0;
  return {
    messages: mergeMessages(en, override),
    hasMissingTranslations: !hasAnyOverride,
  };
}
