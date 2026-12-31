/**
 * Versioned clinical thresholds for health self-check tools.
 *
 * WARNING: Placeholder values awaiting formal OB/GYN & clinical sign-off (OQ-10).
 * Never present these results as a medical diagnosis.
 */
export const CLINICAL_THRESHOLDS = {
  version: "0.1.0-placeholder",
  approvalStatus: "NOT_CLINICALLY_APPROVED" as const,
  period: {
    minCyclesForSummary: 3,
    recentWindowSize: 6,
    shortCycleDays: 21,
    longCycleDays: 45,
    /** OQ-10: 2 or more of the last 6 cycles outside [21, 45] days. */
    unusualCountThreshold: 2,
    heavyFlowConsecutiveDays: 7,
    minPeriodDurationDays: 1,
    maxPeriodDurationDays: 14,
  },
} as const;
