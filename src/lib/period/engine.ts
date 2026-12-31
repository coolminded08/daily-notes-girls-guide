import { CLINICAL_THRESHOLDS } from "@/config/clinical-thresholds";
import type { CycleLength, PeriodAnalysis, PeriodEntry } from "./types";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/**
 * Converts a strict YYYY-MM-DD calendar date to an integer UTC day number.
 * Returns null for invalid dates (e.g. 2025-02-29, 2025-13-01).
 * Avoids all local timezone / DST shift bugs.
 */
export function parseIsoDay(value: string): number | null {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return Math.floor(utcMs / MS_PER_DAY);
}

/** Converts an integer UTC day number back to strict YYYY-MM-DD. */
export function formatIsoDay(dayNumber: number): string {
  const date = new Date(dayNumber * MS_PER_DAY);
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function diffIsoDays(fromDate: string, toDate: string): number | null {
  const from = parseIsoDay(fromDate);
  const to = parseIsoDay(toDate);
  if (from === null || to === null) return null;
  return to - from;
}

export function todayIsoUtc(): string {
  return formatIsoDay(Math.floor(Date.now() / MS_PER_DAY));
}

export function analyzePeriods(
  entries: readonly PeriodEntry[],
  referenceToday: string = todayIsoUtc(),
): PeriodAnalysis {
  const cfg = CLINICAL_THRESHOLDS.period;
  const todayDay = parseIsoDay(referenceToday) ?? Math.floor(Date.now() / MS_PER_DAY);
  const warningSet = new Set<PeriodAnalysis["warnings"][number]>();

  const validWithDay: Array<{ entry: PeriodEntry; startDay: number; endDay: number | null }> = [];

  for (const entry of entries) {
    const startDay = parseIsoDay(entry.startDate);
    if (startDay === null) continue;
    if (startDay > todayDay) {
      warningSet.add("FUTURE_DATE_IGNORED");
      continue;
    }

    let endDay: number | null = null;
    if (entry.endDate) {
      const parsedEnd = parseIsoDay(entry.endDate);
      if (parsedEnd === null || parsedEnd < startDay) {
        warningSet.add("INVALID_DATE_RANGE");
      } else {
        endDay = parsedEnd;
        const duration = parsedEnd - startDay + 1;
        if (duration > cfg.heavyFlowConsecutiveDays) {
          warningSet.add("PROLONGED_BLEEDING");
        }
      }
    }

    validWithDay.push({ entry, startDay, endDay });
  }

  validWithDay.sort((a, b) => a.startDay - b.startDay);

  // Detect overlapping period entries
  for (let i = 1; i < validWithDay.length; i++) {
    const prev = validWithDay[i - 1];
    const curr = validWithDay[i];
    if (!prev || !curr) continue;
    if (prev.endDay !== null && curr.startDay <= prev.endDay) {
      warningSet.add("OVERLAP_DETECTED");
    } else if (curr.startDay === prev.startDay) {
      warningSet.add("OVERLAP_DETECTED");
    }
  }

  // Deduplicate identical start dates keeping the latest record
  const deduped: Array<{ entry: PeriodEntry; startDay: number }> = [];
  for (const item of validWithDay) {
    const last = deduped[deduped.length - 1];
    if (last && last.startDay === item.startDay) {
      deduped[deduped.length - 1] = { entry: item.entry, startDay: item.startDay };
    } else {
      deduped.push({ entry: item.entry, startDay: item.startDay });
    }
  }

  const cycleLengths: CycleLength[] = [];
  for (let i = 1; i < deduped.length; i++) {
    const prev = deduped[i - 1];
    const curr = deduped[i];
    if (!prev || !curr) continue;
    const days = curr.startDay - prev.startDay;
    if (days <= 0) continue;
    const isUnusual = days < cfg.shortCycleDays || days > cfg.longCycleDays;
    cycleLengths.push({
      fromStartDate: prev.entry.startDate,
      toStartDate: curr.entry.startDate,
      days,
      isUnusual,
    });
  }

  const recentCycles = cycleLengths.slice(-cfg.recentWindowSize);
  const unusualInRecentCount = recentCycles.filter((c) => c.isUnusual).length;
  const hasEnoughData = cycleLengths.length >= cfg.minCyclesForSummary;
  const oftenIrregular =
    recentCycles.length >= 2 && unusualInRecentCount >= cfg.unusualCountThreshold;

  if (oftenIrregular) {
    warningSet.add("OFTEN_IRREGULAR");
  }

  let averageDays: number | null = null;
  let minDays: number | null = null;
  let maxDays: number | null = null;
  let predictedNextStartDate: string | null = null;

  const lastEntry = deduped[deduped.length - 1];
  if (hasEnoughData && recentCycles.length > 0 && lastEntry) {
    const values = recentCycles.map((c) => c.days);
    const sum = values.reduce((acc, v) => acc + v, 0);
    averageDays = Math.round(sum / values.length);
    minDays = Math.min(...values);
    maxDays = Math.max(...values);
    predictedNextStartDate = formatIsoDay(lastEntry.startDay + averageDays);
  }

  return {
    validEntries: deduped.map((d) => d.entry),
    cycleLengths,
    recentCycles,
    hasEnoughData,
    averageDays,
    minDays,
    maxDays,
    unusualInRecentCount,
    oftenIrregular,
    predictedNextStartDate,
    warnings: Array.from(warningSet),
    thresholdsVersion: CLINICAL_THRESHOLDS.version,
    clinicallyApproved: false,
  };
}
