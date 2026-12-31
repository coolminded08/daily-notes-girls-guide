/**
 * Neutral branding & safety constants (OQ-09, OQ-07).
 * Never expose safety, health, or women-focused words in page titles or manifest.
 */
export const APP_CONFIG = {
  neutralName: "Daily Notes",
  neutralDescription: "Personal notes and reference guide.",
  quickExitUrl: "https://www.google.com",
  timezone: "Asia/Kolkata",
  serviceHours: {
    enabled: false,
    labelKey: "serviceHours.unconfigured",
  },
} as const;
