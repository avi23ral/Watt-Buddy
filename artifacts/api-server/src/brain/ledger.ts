import { db, brainActionsTable, type InsertBrainAction } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { simulate } from "../lib/simulator";
import { HOMEFLEX } from "../lib/tariff";
import type { CapabilityFlags } from "../lib/tier";
import type { HouseholdSimInput } from "./forecast";

type ActionType = "dispatch" | "shift" | "export" | "watch";

function actionForTier(tier: number): ActionType {
  if (tier >= 6) return "dispatch";
  if (tier >= 5) return "shift";
  if (tier >= 4) return "export";
  return "watch";
}

function describe(type: string, kwh: number | null): string {
  switch (type) {
    case "dispatch":
      return `Dispatched ${(kwh ?? 0).toFixed(1)} kWh into peak window`;
    case "shift":
      return `Shifted ${(kwh ?? 0).toFixed(1)} kWh out of peak`;
    case "export":
      return "Timed export for high-credit window";
    default:
      return "Watching your area for opportunities";
  }
}

/**
 * On first load per household, generate 8–10 plausible historical actions from
 * the simulator's output and persist them. Subsequent loads read what's stored.
 */
export async function ensureBrainLedger(
  householdId: string,
  h: HouseholdSimInput,
  caps: CapabilityFlags,
  tier: number,
): Promise<void> {
  const existing = await db
    .select({ id: brainActionsTable.id })
    .from(brainActionsTable)
    .where(eq(brainActionsTable.householdId, householdId))
    .limit(1);
  if (existing.length) return;

  const type = actionForTier(tier);
  const rows: InsertBrainAction[] = [];

  if (type === "watch") {
    rows.push({
      householdId,
      timestamp: new Date(),
      actionType: "watch",
      actionDetailKwh: null,
      resultRand: "0",
    });
  } else {
    const count = 8 + (Math.abs(h.simSeed) % 3); // 8–10
    for (let n = 1; n <= count; n++) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - n);
      const sim = simulate({
        seed: h.simSeed,
        date: d,
        province: h.province,
        monthlyConsumptionKwh: h.monthlyConsumptionKwh,
        solarKw: h.solarKw,
        batteryKwh: h.batteryKwh,
        caps,
      });

      let kwh = 0;
      let rand = 0;
      if (type === "dispatch") {
        kwh = sim.totals.dispatchedKwh;
        rand = kwh * HOMEFLEX.import.peak;
      } else if (type === "shift") {
        kwh = Math.max(0, sim.totals.selfConsumptionKwh * 0.25);
        rand = kwh * (HOMEFLEX.import.peak - HOMEFLEX.import.off_peak);
      } else {
        kwh = sim.totals.gridExportKwh;
        rand = kwh * HOMEFLEX.export.standard;
      }
      if (kwh <= 0 || rand <= 0) continue;

      const ts = new Date(d);
      ts.setUTCHours(18, 12, 0, 0);
      rows.push({
        householdId,
        timestamp: ts,
        actionType: type,
        actionDetailKwh: kwh.toFixed(3),
        resultRand: rand.toFixed(2),
      });
    }
  }

  if (rows.length) await db.insert(brainActionsTable).values(rows);
}

export async function fetchBrainLedger(householdId: string, limit: number) {
  const rows = await db
    .select()
    .from(brainActionsTable)
    .where(eq(brainActionsTable.householdId, householdId))
    .orderBy(desc(brainActionsTable.timestamp))
    .limit(limit);

  return rows.map((row) => {
    const detailKwh = row.actionDetailKwh != null ? Number(row.actionDetailKwh) : null;
    return {
      id: row.id,
      timestamp: row.timestamp.toISOString(),
      actionType: row.actionType as ActionType,
      description: describe(row.actionType, detailKwh),
      detailKwh,
      resultRand: Number(row.resultRand),
    };
  });
}
