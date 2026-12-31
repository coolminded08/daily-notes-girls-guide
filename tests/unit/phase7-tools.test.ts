import { describe, expect, it } from "vitest";
import { analyzePeriods, diffIsoDays, parseIsoDay } from "@/lib/period/engine";
import {
  ABUSE_CHECK_QUESTIONS,
  ANAEMIA_CHECK_QUESTIONS,
  HYGIENE_CHECK_QUESTIONS,
  MOOD_CHECK_QUESTIONS,
  NUTRITION_CHECK_QUESTIONS,
  evaluateCheck,
} from "@/lib/checks/definitions";
import { isValidPin } from "@/lib/crypto/device-vault";

describe("period engine", () => {
  it("handles leap years and rejects invalid calendar dates", () => {
    expect(parseIsoDay("2024-02-29")).not.toBeNull();
    expect(parseIsoDay("2025-02-29")).toBeNull();
    expect(diffIsoDays("2024-02-28", "2024-03-01")).toBe(2);
    expect(diffIsoDays("2025-02-28", "2025-03-01")).toBe(1);
  });

  it("ignores future dates and detects overlapping periods", () => {
    const result = analyzePeriods(
      [
        { startDate: "2026-10-01", endDate: "2026-10-06" },
        { startDate: "2026-10-05", endDate: "2026-10-08" },
        { startDate: "2027-01-10" },
      ],
      "2026-12-31",
    );
    expect(result.warnings).toContain("OVERLAP_DETECTED");
    expect(result.warnings).toContain("FUTURE_DATE_IGNORED");
    expect(result.validEntries).toHaveLength(2);
  });

  it("requires 3 completed cycles before summary and computes average/range", () => {
    const result = analyzePeriods(
      [
        { startDate: "2026-08-01" },
        { startDate: "2026-08-29" }, // 28
        { startDate: "2026-09-28" }, // 30
        { startDate: "2026-10-26" }, // 28
      ],
      "2026-12-31",
    );
    expect(result.hasEnoughData).toBe(true);
    expect(result.averageDays).toBe(29);
    expect(result.minDays).toBe(28);
    expect(result.maxDays).toBe(30);
    expect(result.predictedNextStartDate).toBe("2026-11-24");
    expect(result.oftenIrregular).toBe(false);
    expect(result.clinicallyApproved).toBe(false);
  });

  it("flags oftenIrregular when 2+ of last 6 cycles are <21 or >45 days (OQ-10)", () => {
    const result = analyzePeriods(
      [
        { startDate: "2026-01-01" },
        { startDate: "2026-01-18" }, // 17 (unusual)
        { startDate: "2026-02-15" }, // 28
        { startDate: "2026-04-10" }, // 54 (unusual)
      ],
      "2026-12-31",
    );
    expect(result.unusualInRecentCount).toBe(2);
    expect(result.oftenIrregular).toBe(true);
    expect(result.warnings).toContain("OFTEN_IRREGULAR");
  });
});

describe("check engine & vault PIN validation", () => {
  it("routes urgent answers to seek_urgent_help", () => {
    expect(
      evaluateCheck(ABUSE_CHECK_QUESTIONS, { abuse_fear: true }).level,
    ).toBe("seek_urgent_help");
    expect(
      evaluateCheck(HYGIENE_CHECK_QUESTIONS, { hyg_fever: true }).level,
    ).toBe("seek_urgent_help");
    expect(
      evaluateCheck(MOOD_CHECK_QUESTIONS, { mood_unsafe: true }).level,
    ).toBe("seek_urgent_help");
    expect(
      evaluateCheck(NUTRITION_CHECK_QUESTIONS, {
        nut_skip_meals: true,
        nut_iron: true,
      }).level,
    ).toBe("consider_support");
    expect(
      evaluateCheck(ANAEMIA_CHECK_QUESTIONS, {
        anaemia_fatigue: true,
        anaemia_dizzy: true,
      }).level,
    ).toBe("consider_support");
    expect(evaluateCheck(ANAEMIA_CHECK_QUESTIONS, {}).level).toBe("none");
  });

  it("requires 6+ numeric digits for local vault PIN", () => {
    expect(isValidPin("12345")).toBe(false);
    expect(isValidPin("123456")).toBe(true);
    expect(isValidPin("12a456")).toBe(false);
  });
});
