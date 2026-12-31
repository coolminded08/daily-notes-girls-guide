export interface PeriodEntry {
  /** ISO calendar date strictly in YYYY-MM-DD format (no timezone). */
  startDate: string;
  /** Optional end date in YYYY-MM-DD format. */
  endDate?: string;
  /** Optional flow intensity marker. */
  flow?: "light" | "medium" | "heavy";
}

export interface CycleLength {
  fromStartDate: string;
  toStartDate: string;
  days: number;
  isUnusual: boolean;
}

export interface PeriodAnalysis {
  validEntries: PeriodEntry[];
  cycleLengths: CycleLength[];
  recentCycles: CycleLength[];
  hasEnoughData: boolean;
  averageDays: number | null;
  minDays: number | null;
  maxDays: number | null;
  unusualInRecentCount: number;
  oftenIrregular: boolean;
  predictedNextStartDate: string | null;
  warnings: Array<
    | "OVERLAP_DETECTED"
    | "FUTURE_DATE_IGNORED"
    | "INVALID_DATE_RANGE"
    | "PROLONGED_BLEEDING"
    | "OFTEN_IRREGULAR"
  >;
  thresholdsVersion: string;
  clinicallyApproved: boolean;
}
