import { simulate, type SimDay } from "../lib/simulator";
import { HOMEFLEX } from "../lib/tariff";
import type { CapabilityFlags } from "../lib/tier";

/** The household fields the Brain needs to run the simulator. */
export type HouseholdSimInput = {
  simSeed: number;
  province: string;
  suburb: string;
  monthlyConsumptionKwh: number;
  solarKw: number;
  batteryKwh: number;
};

/** Run the simulator one day forward with simSeed + 1 (per the brief). */
export function simulateTomorrow(h: HouseholdSimInput, caps: CapabilityFlags): SimDay {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  return simulate({
    seed: h.simSeed + 1,
    date: d,
    province: h.province,
    monthlyConsumptionKwh: h.monthlyConsumptionKwh,
    solarKw: h.solarKw,
    batteryKwh: h.batteryKwh,
    caps,
  });
}

/** Deterministic, stable-per-household cloud cover in the 8–20% range. */
export function cloudCoverPercent(simSeed: number): number {
  return 8 + (Math.abs(simSeed) % 13);
}

/** Value of energy leaving the meter during tomorrow's evening peak window. */
export function dispatchValueRange(tomorrow: SimDay): { low: number; high: number } {
  let peakExportKwh = 0;
  for (const i of tomorrow.intervals) {
    const hour = new Date(i.timestamp).getUTCHours();
    if (hour >= 17 && hour < 20) {
      peakExportKwh += i.gridExportKw * 0.25;
    }
  }
  const base = peakExportKwh * HOMEFLEX.import.peak;
  return { low: Math.round(base * 0.8), high: Math.round(base * 1.2) };
}

export function buildTomorrow(h: HouseholdSimInput, caps: CapabilityFlags) {
  const tomorrow = simulateTomorrow(h, caps);
  return {
    peakWindow: { start: "17:30", end: "19:30" },
    expectedDispatchRand: dispatchValueRange(tomorrow),
    cloudCoverPercent: cloudCoverPercent(h.simSeed),
    generatedAt: new Date().toISOString(),
  };
}
