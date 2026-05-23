export type TouWindow = "peak" | "standard" | "off_peak";

// Demonstrative Homeflex weekday summer schedule. Not gazetted rates —
// representative of order-of-magnitude TOU spread.
export const HOMEFLEX = {
  import: { peak: 5.5, standard: 3.2, off_peak: 1.8 },
  export: { peak: 1.1, standard: 0.8, off_peak: 0.55 },
  fixedDailyZar: 20.0,
} as const;

export function touFromHour(hour: number): TouWindow {
  if ((hour >= 6 && hour < 9) || (hour >= 17 && hour < 20)) return "peak";
  if ((hour >= 9 && hour < 17) || (hour >= 20 && hour < 22)) return "standard";
  return "off_peak";
}

export function importRate(hour: number): number {
  return HOMEFLEX.import[touFromHour(hour)];
}

export function exportRate(hour: number): number {
  return HOMEFLEX.export[touFromHour(hour)];
}
