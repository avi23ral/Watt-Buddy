import { HOMEFLEX } from "../lib/tariff";

export type Insight = {
  observation: string;
  recommendation: string;
  value_rand: number;
  cta_label: string;
  cta_action: string;
  reasoning: { inputs: string[]; math: string; confidence: "high" | "medium" };
};

/**
 * Numbers the Brain narrates. Every field is interpolated from the simulator
 * at request time (see engine.ts) — nothing here is hardcoded per household.
 */
export type BrainMetrics = {
  suburb: string;
  province: string;
  monthlyConsumptionKwh: number;
  monthlyBillZar: number;
  monthlySavingsZar: number;
  monthlyExportValueZar: number;
  dailyExcessSolarKwh: number;
  dailyPeakConsumptionKwh: number;
  middaySocPct: number;
  usableBatteryKwh: number;
  fiveKwBenchmarkMonthly: number;
  tomorrowDispatchRand: { low: number; high: number };
  confidence: "high" | "medium";
};

const r = (n: number) => Math.round(n);
const grp = (n: number) => r(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
const zar = (n: number) => `R\u00A0${grp(n)}`;
const zarKwh = (n: number) => `R\u00A0${n.toFixed(2)}/kWh`;
const kwh = (n: number) => `${n.toFixed(1)}\u00A0kWh`;

const PEAK = HOMEFLEX.import.peak;
const OFFPEAK = HOMEFLEX.import.off_peak;
const EXPORT_STD = HOMEFLEX.export.standard;

type TemplateFn = (m: BrainMetrics) => Insight;

const LADDER = "/ladder";

const TEMPLATES: Record<number, TemplateFn> = {
  // L1 — not Eskom-verified
  1: (m) => {
    const low = r(m.fiveKwBenchmarkMonthly * 0.8);
    const high = r(m.fiveKwBenchmarkMonthly * 1.2);
    const dropTo = Math.max(0, r(m.monthlyBillZar - m.fiveKwBenchmarkMonthly));
    return {
      observation: `Houses like yours in ${m.suburb} earn ${zar(low)}–${zar(high)}/month with a 5 kWp system.`,
      recommendation: `Your ${zar(m.monthlyBillZar)}/month bill would drop to about ${zar(dropTo)} once solar is producing.`,
      value_rand: m.fiveKwBenchmarkMonthly,
      cta_label: "See your install path",
      cta_action: LADDER,
      reasoning: {
        inputs: [
          `Your declared usage of ${grp(m.monthlyConsumptionKwh)} kWh/month`,
          `Typical 5 kWp generation for ${m.province}`,
          "Eskom Homeflex tariff schedule",
        ],
        math: `${grp(m.monthlyConsumptionKwh)} kWh/month at Homeflex rates, less a 5 kWp system's self-consumption = ${zar(m.fiveKwBenchmarkMonthly)}/month saved`,
        confidence: m.confidence,
      },
    };
  },

  // L2 — no smart meter
  2: (m) => {
    const shiftable = m.dailyPeakConsumptionKwh * 0.3;
    const value = r(shiftable * (PEAK - OFFPEAK) * 30);
    return {
      observation: `Your usage pattern looks like a typical ${m.suburb} household, with about ${kwh(shiftable)} a day falling in peak windows.`,
      recommendation: `With a smart meter we could time-shift ${zar(value)}/month out of peak.`,
      value_rand: value,
      cta_label: "Request smart meter",
      cta_action: LADDER,
      reasoning: {
        inputs: [
          "Your last 14 days of consumption shape",
          "Eskom's peak schedule (06:00–09:00, 17:00–20:00)",
          "Peak vs off-peak Homeflex rate spread",
        ],
        math: `${kwh(shiftable)}/day shiftable × ${(PEAK - OFFPEAK).toFixed(2)} R/kWh spread × 30 days = ${zar(value)}/month`,
        confidence: m.confidence,
      },
    };
  },

  // L3 — solar producing but not SSEG-registered
  3: (m) => {
    const recover = r(m.dailyExcessSolarKwh * EXPORT_STD * 30);
    return {
      observation: `Your inverter sent ${kwh(m.dailyExcessSolarKwh)} of surplus solar to the grid yesterday, uncredited, because you're not SSEG-registered.`,
      recommendation: `Register this week to recover ${zar(recover)}/month going forward.`,
      value_rand: recover,
      cta_label: "Start SSEG registration",
      cta_action: LADDER,
      reasoning: {
        inputs: [
          "Your last 14 days of solar generation",
          "Your self-consumption vs surplus split",
          "Homeflex export credit rate",
        ],
        math: `${kwh(m.dailyExcessSolarKwh)}/day surplus × ${EXPORT_STD.toFixed(2)} R/kWh export credit × 30 days = ${zar(recover)}/month`,
        confidence: m.confidence,
      },
    };
  },

  // L4 — registered, earning export, no battery yet
  4: (m) => {
    const batteryShift = r(m.dailyPeakConsumptionKwh * 0.5 * (PEAK - OFFPEAK) * 30);
    return {
      observation: `You're earning ${zar(m.monthlyExportValueZar)}/month from export credits.`,
      recommendation: `Adding a 10 kWh battery would let you shift another ${zar(batteryShift)}/month out of peak windows.`,
      value_rand: batteryShift,
      cta_label: "Explore battery options",
      cta_action: LADDER,
      reasoning: {
        inputs: [
          "Your current export credit earnings",
          "Your peak-window consumption",
          "Peak vs off-peak Homeflex rate spread",
        ],
        math: `${kwh(m.dailyPeakConsumptionKwh * 0.5)}/day battery-shiftable × ${(PEAK - OFFPEAK).toFixed(2)} R/kWh × 30 days = ${zar(batteryShift)}/month`,
        confidence: m.confidence,
      },
    };
  },

  // L5 — battery installed, inverter not dispatchable
  5: (m) => {
    const dispatchKwh = m.usableBatteryKwh * 0.2;
    const perEvening = r(dispatchKwh * PEAK);
    const monthly = r(dispatchKwh * PEAK * 30);
    return {
      observation: `Your battery sat at ${m.middaySocPct}% from 11am to 5pm yesterday.`,
      recommendation: `Dispatching the top 20% into evening peak would have earned ${zar(perEvening)} — about ${zar(monthly)}/month. Tomorrow's peak: 17:30–19:30 at ${zarKwh(PEAK)}.`,
      value_rand: monthly,
      cta_label: "Connect your inverter",
      cta_action: LADDER,
      reasoning: {
        inputs: [
          "Your battery state of charge through the day",
          "Your battery headroom (usable capacity)",
          "Tomorrow's evening peak rate",
        ],
        math: `${kwh(dispatchKwh)} dispatchable × ${PEAK.toFixed(2)} R/kWh peak rate × 30 days = ${zar(monthly)}/month`,
        confidence: m.confidence,
      },
    };
  },

  // L6 — dispatchable, not VPP-enrolled
  6: (m) => {
    const mid = (m.tomorrowDispatchRand.low + m.tomorrowDispatchRand.high) / 2;
    const value = r(mid * 30);
    return {
      observation: `${zar(value)}/month in VPP capacity payments is on the table for a dispatch-ready home like yours.`,
      recommendation: `Enrol in the VPP to claim it, plus your share of dispatch revenue.`,
      value_rand: value,
      cta_label: "Enrol in VPP",
      cta_action: LADDER,
      reasoning: {
        inputs: [
          "Your dispatch capacity",
          "Tomorrow's forecast dispatch window",
          "VPP capacity payment schedule",
        ],
        math: `${zar(mid)}/day expected dispatch × 30 days = ${zar(value)}/month in capacity + dispatch value`,
        confidence: m.confidence,
      },
    };
  },

  // L7 — Grid Hero, fully enrolled
  7: (m) => {
    const mid = (m.tomorrowDispatchRand.low + m.tomorrowDispatchRand.high) / 2;
    const monthly = r(mid * 30);
    return {
      observation: `Tomorrow's peak runs 17:30–19:30, with expected dispatch of ${zar(m.tomorrowDispatchRand.low)}–${zar(m.tomorrowDispatchRand.high)}.`,
      recommendation: `Pre-authorise now to lock in tomorrow's ${zar(m.tomorrowDispatchRand.low)}–${zar(m.tomorrowDispatchRand.high)} dispatch at the 3× event rate.`,
      value_rand: monthly,
      cta_label: "Pre-authorise",
      cta_action: "/value-flow",
      reasoning: {
        inputs: [
          "Tomorrow's weather forecast",
          "Your battery headroom",
          "Eskom's published peak event schedule",
        ],
        math: `${zar(mid)}/evening expected dispatch × 30 days = ${zar(monthly)}/month at standard rate`,
        confidence: m.confidence,
      },
    };
  },
};

export function buildInsight(tier: number, m: BrainMetrics): Insight {
  const fn = TEMPLATES[tier] ?? TEMPLATES[1]!;
  return fn(m);
}
