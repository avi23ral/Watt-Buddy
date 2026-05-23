import { Router, type IRouter } from "express";
import { GetSimulationTodayResponse } from "@workspace/api-zod";
import { getCapabilities, getHouseholdByUser } from "../lib/db-helpers";
import { simulate } from "../lib/simulator";
import { flagsFromRow } from "../lib/tier";

const router: IRouter = Router();

router.get("/simulation/today", async (req, res) => {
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
  const sim = simulate({
    seed: household.simSeed,
    date: new Date(),
    province: household.province,
    monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
    solarKw: Number(household.solarKw),
    batteryKwh: Number(household.batteryKwh),
    caps: flagsFromRow(caps),
  });
  res.json(GetSimulationTodayResponse.parse(sim));
});

export default router;
