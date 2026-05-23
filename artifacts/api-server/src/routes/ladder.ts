import { Router, type IRouter } from "express";
import { GetLadderResponse } from "@workspace/api-zod";
import { getHouseholdByUser, getCapabilities } from "../lib/db-helpers";
import { flagsFromRow, tierFromCaps, TIER_DEFS } from "../lib/tier";
import { simulate } from "../lib/simulator";
import { buildValueFlow } from "../lib/valueFlow";

const router: IRouter = Router();

router.get("/ladder", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Onboarding required" });
    return;
  }
  const caps = (await getCapabilities(household.id))!;
  const flags = flagsFromRow(caps);
  const currentTier = tierFromCaps(flags);

  // Estimate per-tier value by simulating with each tier's hypothetical flag set
  const flagOrder: Array<keyof typeof flags> = [
    "eskom_account",
    "smart_meter",
    "solar",
    "sseg",
    "battery",
    "dispatchable_inverter",
    "vpp",
  ];

  const tiers = TIER_DEFS.map((t) => {
    const hypoFlags = { ...flags };
    for (let i = 0; i < t.tier; i++) {
      hypoFlags[flagOrder[i]!] = true;
    }
    // Assume modest gear: 5kW solar + 10kWh battery for hypothetical estimates if missing
    const solarKw = Math.max(Number(household.solarKw), t.tier >= 3 ? 5 : 0);
    const batteryKwh = Math.max(Number(household.batteryKwh), t.tier >= 5 ? 10 : 0);
    const sim = simulate({
      seed: household.simSeed,
      date: new Date(),
      province: household.province,
      monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
      solarKw,
      batteryKwh,
      caps: hypoFlags,
    });
    const vf = buildValueFlow({ tier: t.tier, totals: sim.totals, caps: hypoFlags });
    return {
      tier: t.tier,
      key: t.key,
      label: t.label,
      description: t.description,
      gate: t.gate,
      achieved: flags[flagOrder[t.tier - 1]!],
      isCurrent: t.tier === currentTier,
      revenueMechanic: t.revenueMechanic,
      estMonthlyValueZar: vf.household.monthlyZar,
      partnerHint: t.partnerHint,
    };
  });

  res.json(GetLadderResponse.parse({ currentTier, tiers }));
});

export default router;
