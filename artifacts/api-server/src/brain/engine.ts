import { simulate } from "../lib/simulator";
import { exportRate, touFromHour } from "../lib/tariff";
import type { CapabilityFlags } from "../lib/tier";
import { simulateTomorrow, dispatchValueRange, type HouseholdSimInput } from "./forecast";
import { buildInsight, type BrainMetrics, type Insight } from "./templates";

const r = (n: number) => Math.round(n);

/**
 * Derive every number the Brain narrates from the simulator output for this
 * household. This is the seam where a future LLM could be swapped in: it
 * receives the same structured metrics the templates consume today.
 */
export function deriveMetrics(
  h: HouseholdSimInput,
  caps: CapabilityFlags,
): BrainMetrics {
  const today = simulate({
    seed: h.simSeed,
    date: new Date(),
    province: h.province,
    monthlyConsumptionKwh: h.monthlyConsumptionKwh,
    solarKw: h.solarKw,
    batteryKwh: h.batteryKwh,
    caps,
  });

  let dailyExportValue = 0;
  let dailyPeakConsKwh = 0;
  let middaySocSum = 0;
  let middaySocCount = 0;
  for (const i of today.intervals) {
    const hour = new Date(i.timestamp).getUTCHours();
    dailyExportValue += i.gridExportKw * 0.25 * exportRate(hour);
    if (touFromHour(hour) === "peak") dailyPeakConsKwh += i.consumptionKw * 0.25;
    if (hour >= 11 && hour < 17) {
      middaySocSum += i.batterySoc;
      middaySocCount++;
    }
  }

  // 5 kWp registered-producer benchmark for the L1 comparison.
  const benchCaps: CapabilityFlags = {
    eskom_account: true,
    smart_meter: true,
    solar: true,
    sseg: true,
    battery: false,
    dispatchable_inverter: false,
    vpp: false,
  };
  const bench = simulate({
    seed: h.simSeed,
    date: new Date(),
    province: h.province,
    monthlyConsumptionKwh: h.monthlyConsumptionKwh,
    solarKw: 5,
    batteryKwh: 0,
    caps: benchCaps,
  });

  const tomorrow = simulateTomorrow(h, caps);

  return {
    suburb: h.suburb,
    province: h.province,
    monthlyConsumptionKwh: h.monthlyConsumptionKwh,
    monthlyBillZar: r(today.totals.dailyBillZar * 30),
    monthlySavingsZar: r(today.totals.dailySavingsZar * 30),
    monthlyExportValueZar: r(dailyExportValue * 30),
    dailyExcessSolarKwh: Math.max(0, today.totals.solarKwh - today.totals.selfConsumptionKwh),
    dailyPeakConsumptionKwh: dailyPeakConsKwh,
    middaySocPct: middaySocCount ? Math.round((middaySocSum / middaySocCount) * 100) : 0,
    usableBatteryKwh: h.batteryKwh * 0.9,
    fiveKwBenchmarkMonthly: r(bench.totals.dailySavingsZar * 30),
    tomorrowDispatchRand: dispatchValueRange(tomorrow),
    confidence: computeConfidence(h, caps),
  };
}

/** High if daily simulator output is stable across the last 7 days (CV < 10%). */
function computeConfidence(h: HouseholdSimInput, caps: CapabilityFlags): "high" | "medium" {
  const vals: number[] = [];
  for (let n = 0; n < 7; n++) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - n);
    const s = simulate({
      seed: h.simSeed,
      date: d,
      province: h.province,
      monthlyConsumptionKwh: h.monthlyConsumptionKwh,
      solarKw: h.solarKw,
      batteryKwh: h.batteryKwh,
      caps,
    });
    vals.push(Math.abs(s.totals.dailyBillZar));
  }
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  if (mean === 0) return "high";
  const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
  const cv = Math.sqrt(variance) / mean;
  return cv < 0.1 ? "high" : "medium";
}

export function generateInsight(
  h: HouseholdSimInput,
  caps: CapabilityFlags,
  tier: number,
): Insight {
  return buildInsight(tier, deriveMetrics(h, caps));
}
