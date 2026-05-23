import { hashString, mulberry32 } from "./rng";
import { exportRate, importRate, touFromHour, type TouWindow } from "./tariff";
import type { CapabilityFlags } from "./tier";

export type SimInterval = {
  timestamp: string;
  solarKw: number;
  consumptionKw: number;
  batterySoc: number;
  gridImportKw: number;
  gridExportKw: number;
  tariffRateZarPerKwh: number;
  touWindow: TouWindow;
  dispatchActive: boolean;
};

export type SimTotals = {
  solarKwh: number;
  consumptionKwh: number;
  gridImportKwh: number;
  gridExportKwh: number;
  selfConsumptionKwh: number;
  dispatchedKwh: number;
  dailyBillZar: number;
  dailySavingsZar: number;
};

export type SimDay = { date: string; intervals: SimInterval[]; totals: SimTotals };

const PROVINCE_IRRADIANCE: Record<string, number> = {
  "Western Cape": 5.6,
  Gauteng: 5.9,
  "KwaZulu-Natal": 5.2,
  "Eastern Cape": 5.4,
  "Free State": 6.0,
  Mpumalanga: 5.7,
  Limpopo: 6.1,
  "North West": 6.2,
  "Northern Cape": 6.5,
};

function solarShape(quarterIdx: number): number {
  // 96 quarters across day; sun roughly 06:00–18:30 with peak ~12:30
  const hour = quarterIdx / 4;
  if (hour < 6 || hour > 18.5) return 0;
  const t = (hour - 6) / 12.5; // 0..1
  return Math.sin(Math.PI * t) ** 1.7;
}

function consumptionShape(quarterIdx: number): number {
  const hour = quarterIdx / 4;
  // Base load
  let v = 0.35;
  // Morning peak 06-09
  if (hour >= 6 && hour < 9) v += 0.9 * Math.sin(((hour - 6) / 3) * Math.PI);
  // Evening peak 17-21
  if (hour >= 17 && hour < 22) v += 1.4 * Math.sin(((hour - 17) / 5) * Math.PI);
  // Daytime mild
  if (hour >= 9 && hour < 17) v += 0.25;
  return v;
}

export function simulate(opts: {
  seed: number;
  date: Date;
  province: string;
  monthlyConsumptionKwh: number;
  solarKw: number;
  batteryKwh: number;
  caps: CapabilityFlags;
}): SimDay {
  const { seed, date, province, monthlyConsumptionKwh, solarKw, batteryKwh, caps } = opts;

  const dayKey = `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
  const rng = mulberry32((seed ^ hashString(dayKey)) >>> 0);

  const irradianceKwhPerKwp = PROVINCE_IRRADIANCE[province] ?? 5.5;
  const effectiveSolarKw = caps.solar ? solarKw : 0;
  const effectiveBatteryKwh = caps.battery ? batteryKwh : 0;
  const usableBattery = effectiveBatteryKwh * 0.9;

  // Calibrate consumption: target = monthlyConsumptionKwh / 30 = dailyKwh
  const targetDailyKwh = monthlyConsumptionKwh / 30;
  // Sum the raw consumption shape across 96 quarters in kWh (each interval is 0.25h)
  let rawConsSum = 0;
  for (let q = 0; q < 96; q++) rawConsSum += consumptionShape(q) * 0.25;
  const consScale = targetDailyKwh / rawConsSum;

  // Calibrate solar: target daily = effectiveSolarKw * irradianceKwhPerKwp
  let rawSolarSum = 0;
  for (let q = 0; q < 96; q++) rawSolarSum += solarShape(q) * 0.25;
  const targetDailySolar = effectiveSolarKw * irradianceKwhPerKwp;
  const solarScale = rawSolarSum > 0 ? targetDailySolar / rawSolarSum : 0;

  let battery = usableBattery * 0.4; // starting SOC
  const intervals: SimInterval[] = [];

  const totals: SimTotals = {
    solarKwh: 0,
    consumptionKwh: 0,
    gridImportKwh: 0,
    gridExportKwh: 0,
    selfConsumptionKwh: 0,
    dispatchedKwh: 0,
    dailyBillZar: 0,
    dailySavingsZar: 0,
  };

  const baseline_NoSolar_Bill = (() => {
    // Cost if no solar/battery: pay full consumption at TOU rates
    let cost = 0;
    for (let q = 0; q < 96; q++) {
      const hour = q / 4;
      const cons = consumptionShape(q) * consScale; // kW
      cost += cons * 0.25 * importRate(Math.floor(hour));
    }
    return cost;
  })();

  for (let q = 0; q < 96; q++) {
    const hour = Math.floor(q / 4);
    const tou = touFromHour(hour);
    const noise = 0.85 + rng() * 0.3; // ±15%
    const solarKw = Math.max(0, solarShape(q) * solarScale * noise);
    const consKw = Math.max(0.1, consumptionShape(q) * consScale * noise);

    // Energy flows (kWh per 15-min interval)
    const solarE = solarKw * 0.25;
    const consE = consKw * 0.25;

    // Self-consumption first
    const directSelf = Math.min(solarE, consE);
    let remainingSolar = solarE - directSelf;
    let remainingNeed = consE - directSelf;

    let charge = 0;
    let discharge = 0;
    let dispatchKwh = 0;
    let dispatchActive = false;

    // Use battery to cover remaining need
    if (remainingNeed > 0 && battery > 0) {
      const fromBatt = Math.min(remainingNeed, battery);
      battery -= fromBatt;
      discharge += fromBatt;
      remainingNeed -= fromBatt;
    }

    // Charge battery with excess solar
    if (remainingSolar > 0 && battery < usableBattery && caps.battery) {
      const room = usableBattery - battery;
      const toBatt = Math.min(remainingSolar, room);
      battery += toBatt;
      charge += toBatt;
      remainingSolar -= toBatt;
    }

    // Dispatch: if dispatchable inverter and peak window, push extra battery to grid
    if (caps.dispatchable_inverter && tou === "peak" && battery > usableBattery * 0.25) {
      const dispatchable = Math.min(battery - usableBattery * 0.25, 1.5 * 0.25); // up to 1.5 kW
      battery -= dispatchable;
      dispatchKwh += dispatchable;
      dispatchActive = true;
    }
    // VPP: more aggressive
    if (caps.vpp && tou === "peak" && battery > usableBattery * 0.15) {
      const dispatchable = Math.min(battery - usableBattery * 0.15, 2.5 * 0.25);
      battery -= dispatchable;
      dispatchKwh += dispatchable;
      dispatchActive = true;
    }

    const gridImport = remainingNeed;
    const gridExport = (caps.sseg ? remainingSolar : 0) + dispatchKwh;

    totals.solarKwh += solarE;
    totals.consumptionKwh += consE;
    totals.gridImportKwh += gridImport;
    totals.gridExportKwh += gridExport;
    totals.selfConsumptionKwh += directSelf + discharge;
    totals.dispatchedKwh += dispatchKwh;

    const rate = caps.smart_meter ? importRate(hour) : importRate(hour);
    totals.dailyBillZar += gridImport * rate - gridExport * exportRate(hour);

    const ts = new Date(date);
    ts.setUTCHours(0, 0, 0, 0);
    ts.setUTCMinutes(q * 15);

    intervals.push({
      timestamp: ts.toISOString(),
      solarKw: round(solarKw, 3),
      consumptionKw: round(consKw, 3),
      batterySoc: usableBattery > 0 ? round(battery / usableBattery, 3) : 0,
      gridImportKw: round(gridImport / 0.25, 3),
      gridExportKw: round(gridExport / 0.25, 3),
      tariffRateZarPerKwh: round(rate, 3),
      touWindow: tou,
      dispatchActive,
    });
  }

  totals.dailyBillZar = round(totals.dailyBillZar, 2);
  totals.dailySavingsZar = round(baseline_NoSolar_Bill - totals.dailyBillZar, 2);
  totals.solarKwh = round(totals.solarKwh, 2);
  totals.consumptionKwh = round(totals.consumptionKwh, 2);
  totals.gridImportKwh = round(totals.gridImportKwh, 2);
  totals.gridExportKwh = round(totals.gridExportKwh, 2);
  totals.selfConsumptionKwh = round(totals.selfConsumptionKwh, 2);
  totals.dispatchedKwh = round(totals.dispatchedKwh, 3);

  const dateStr = date.toISOString().slice(0, 10);
  return { date: dateStr, intervals, totals };
}

function round(n: number, p: number): number {
  const f = 10 ** p;
  return Math.round(n * f) / f;
}
