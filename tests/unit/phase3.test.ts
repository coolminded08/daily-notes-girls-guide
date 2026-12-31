import { describe, expect, it } from "vitest";
import { HELPLINES, HELPLINE_MAP } from "@/config/helplines";
import { APP_CONFIG } from "@/config/safety";
import { getDirection, isValidLocale, LOCALES } from "@/i18n/config";
import { getMessages } from "@/i18n/get-messages";

describe("Phase 3 safety config", () => {
  it("contains all required national helplines with tel: hrefs", () => {
    const numbers = HELPLINES.map((h) => h.number);
    expect(numbers).toEqual(["112", "181", "1098", "1930", "14416"]);
    for (const h of HELPLINES) {
      expect(h.telHref).toBe(`tel:${h.number}`);
      expect(HELPLINE_MAP[h.id]).toBe(h);
    }
  });

  it("uses neutral branding and default closed service hours (OQ-07, OQ-09)", () => {
    expect(APP_CONFIG.neutralName).toBe("Daily Notes");
    expect(APP_CONFIG.quickExitUrl).toBe("https://www.google.com");
    expect(APP_CONFIG.timezone).toBe("Asia/Kolkata");
    expect(APP_CONFIG.serviceHours.enabled).toBe(false);
  });
});

describe("Phase 3 i18n config", () => {
  it("supports en, ur, ks, hi with RTL for ur and ks", () => {
    expect(LOCALES).toEqual(["en", "ur", "ks", "hi"]);
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("ur")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);

    expect(getDirection("en")).toBe("ltr");
    expect(getDirection("hi")).toBe("ltr");
    expect(getDirection("ur")).toBe("rtl");
    expect(getDirection("ks")).toBe("rtl");
  });

  it("falls back safely to English and flags missing translations", () => {
    const enResult = getMessages("en");
    expect(enResult.hasMissingTranslations).toBe(false);
    expect(enResult.messages.app.quickExit).toBe("Quick Exit");

    const urResult = getMessages("ur");
    expect(urResult.hasMissingTranslations).toBe(true);
    expect(urResult.messages.helplines.items.emergency_112.title).toBe(
      "National Emergency",
    );
  });
});
