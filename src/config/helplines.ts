export type HelplineId =
  | "emergency_112"
  | "women_181"
  | "childline_1098"
  | "cyber_1930"
  | "telemanas_14416";

export interface HelplineConfig {
  readonly id: HelplineId;
  readonly number: string;
  readonly telHref: string;
  readonly category: "emergency" | "safety" | "child" | "cyber" | "mental_health";
  readonly available: "24x7";
  readonly priorityOrder: number;
}

/**
 * Single typed source of truth for national/emergency helplines.
 * Never rate-limit pages displaying these numbers (OQ-15).
 */
export const HELPLINES: readonly HelplineConfig[] = [
  {
    id: "emergency_112",
    number: "112",
    telHref: "tel:112",
    category: "emergency",
    available: "24x7",
    priorityOrder: 1,
  },
  {
    id: "women_181",
    number: "181",
    telHref: "tel:181",
    category: "safety",
    available: "24x7",
    priorityOrder: 2,
  },
  {
    id: "childline_1098",
    number: "1098",
    telHref: "tel:1098",
    category: "child",
    available: "24x7",
    priorityOrder: 3,
  },
  {
    id: "cyber_1930",
    number: "1930",
    telHref: "tel:1930",
    category: "cyber",
    available: "24x7",
    priorityOrder: 4,
  },
  {
    id: "telemanas_14416",
    number: "14416",
    telHref: "tel:14416",
    category: "mental_health",
    available: "24x7",
    priorityOrder: 5,
  },
] as const;

export const HELPLINE_MAP: Readonly<Record<HelplineId, HelplineConfig>> =
  Object.fromEntries(HELPLINES.map((h) => [h.id, h])) as Record<
    HelplineId,
    HelplineConfig
  >;
