import { db, pointsLedgerTable } from "@workspace/db";
import { eq, sum } from "drizzle-orm";
import type { AuthUser } from "@workspace/api-zod";
import { getHouseholdByUser, getCapabilities } from "./db-helpers";
import { flagsFromRow, nextGate, tierFromCaps, tierLabel } from "./tier";
import { simulate } from "./simulator";
import { buildValueFlow } from "./valueFlow";

export async function buildMeSnapshot(user: AuthUser) {
  const household = await getHouseholdByUser(user.id);
  if (!household) {
    return {
      user,
      household: null,
      tier: 1,
      tierLabel: tierLabel(1),
      capabilities: {
        eskom_account: false,
        smart_meter: false,
        solar: false,
        sseg: false,
        battery: false,
        dispatchable_inverter: false,
        vpp: false,
      },
      nextGate: "eskom_account" as const,
      headline: {
        monthlySavingsZar: 0,
        monthlyGridxRevenueZar: 0,
        monthlyEskomAvoidedCostZar: 0,
        lifetimeKwhExported: 0,
        lifetimePoints: 0,
      },
    };
  }
  const caps = (await getCapabilities(household.id))!;
  const flags = flagsFromRow(caps);
  const tier = tierFromCaps(flags);

  const sim = simulate({
    seed: household.simSeed,
    date: new Date(),
    province: household.province,
    monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
    solarKw: Number(household.solarKw),
    batteryKwh: Number(household.batteryKwh),
    caps: flags,
  });
  const vf = buildValueFlow({ tier, totals: sim.totals, caps: flags });

  const [{ totalKwh, totalPoints }] = await db
    .select({
      totalKwh: sum(pointsLedgerTable.kwh).mapWith(Number),
      totalPoints: sum(pointsLedgerTable.points).mapWith(Number),
    })
    .from(pointsLedgerTable)
    .where(eq(pointsLedgerTable.householdId, household.id));

  return {
    user,
    household: {
      id: household.id,
      suburb: household.suburb,
      province: household.province as unknown as string,
      monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
      solarKw: Number(household.solarKw),
      batteryKwh: Number(household.batteryKwh),
      tariff: household.tariff as "homeflex",
    },
    tier,
    tierLabel: tierLabel(tier),
    capabilities: flags,
    nextGate: nextGate(flags),
    headline: {
      monthlySavingsZar: vf.household.monthlyZar,
      monthlyGridxRevenueZar: vf.gridx.monthlyZar,
      monthlyEskomAvoidedCostZar: vf.eskom.monthlyZar,
      lifetimeKwhExported: Number(totalKwh ?? 0),
      lifetimePoints: Number(totalPoints ?? 0),
    },
  };
}
