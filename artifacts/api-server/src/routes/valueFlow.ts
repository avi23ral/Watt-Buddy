import { Router, type IRouter } from "express";
import { GetValueFlowResponse } from "@workspace/api-zod";
import { getCapabilities, getHouseholdByUser } from "../lib/db-helpers";
import { simulate } from "../lib/simulator";
import { flagsFromRow, tierFromCaps } from "../lib/tier";
import { buildValueFlow } from "../lib/valueFlow";

const router: IRouter = Router();

router.get("/value-flow", async (req, res) => {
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
  const sim = simulate({
    seed: household.simSeed,
    date: new Date(),
    province: household.province,
    monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
    solarKw: Number(household.solarKw),
    batteryKwh: Number(household.batteryKwh),
    caps: flags,
  });
  const vf = buildValueFlow({ tier: tierFromCaps(flags), totals: sim.totals, caps: flags });
  res.json(GetValueFlowResponse.parse(vf));
});

export default router;
