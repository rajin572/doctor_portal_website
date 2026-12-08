export const CONDITIONS = ["stable", "recovering", "under_observation", "critical"] as const;
export type TCondition = (typeof CONDITIONS)[number];

/** Single source for condition label, acuity level (1-4 bars) and chart colour. */
export const CONDITION_META: Record<TCondition, { label: string; level: 1 | 2 | 3 | 4; color: string }> = {
  stable: { label: "Stable", level: 1, color: "#276b43" },
  recovering: { label: "Recovering", level: 2, color: "#2f5e8c" },
  under_observation: { label: "Under observation", level: 3, color: "#8a5a0b" },
  critical: { label: "Critical", level: 4, color: "#c0262d" },
};

/** Most severe first: used for the profile mix bar and delete preview ordering. */
export const CONDITIONS_BY_SEVERITY: TCondition[] = ["critical", "under_observation", "recovering", "stable"];

export const GENDERS = ["female", "male", "other"] as const;
export type TGender = (typeof GENDERS)[number];

export const GENDER_META: Record<TGender, { label: string; short: string }> = {
  female: { label: "Female", short: "F" },
  male: { label: "Male", short: "M" },
  other: { label: "Other", short: "O" },
};

export const DASHBOARD_RANGES = [
  { value: "7d", label: "7 days", days: 7, granularity: "day" },
  { value: "30d", label: "30 days", days: 30, granularity: "day" },
  { value: "90d", label: "90 days", days: 90, granularity: "week" },
  { value: "12m", label: "12 months", days: 365, granularity: "month" },
] as const;
export type TDashboardRange = (typeof DASHBOARD_RANGES)[number]["value"];
