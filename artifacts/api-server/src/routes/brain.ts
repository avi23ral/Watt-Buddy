import { Router, type IRouter } from "express";
import {
  GetBrainInsightResponse,
  GetBrainTomorrowResponse,
  GetBrainLedgerResponse,
} from "@workspace/api-zod";
import { getCapabilities, getHouseholdByUser } from "../lib/db-helpers";
import { flagsFromRow, tierFromCaps } from "../lib/tier";
import { generateInsight } from "../brain/engine";
import { buildTomorrow, type HouseholdSimInput } from "../brain/forecast";
import { ensureBrainLedger, fetchBrainLedger } from "../brain/ledger";
import type { Household } from "@workspace/db";

const router: IRouter = Router();

function simInput(h: Household): HouseholdSimInput {
  return {
    simSeed: h.simSeed,
    province: h.province,
    suburb: h.suburb,
    monthlyConsumptionKwh: Number(h.monthlyConsumptionKwh),
    solarKw: Number(h.solarKw),
    batteryKwh: Number(h.batteryKwh),
  };
}

router.get("/brain/insight", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Onboarding required" });
    return;
  }
  const flags = flagsFromRow((await getCapabilities(household.id))!);
  const insight = generateInsight(simInput(household), flags, tierFromCaps(flags));

  const validated = GetBrainInsightResponse.safeParse(insight);
  if (!validated.success) {
    req.log.error({ err: validated.error, insight }, "brain-insight-schema-mismatch");
    res.json(insight);
    return;
  }
  res.json(validated.data);
});

router.get("/brain/tomorrow", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Onboarding required" });
    return;
  }
  const flags = flagsFromRow((await getCapabilities(household.id))!);
  const forecast = buildTomorrow(simInput(household), flags);

  const validated = GetBrainTomorrowResponse.safeParse(forecast);
  if (!validated.success) {
    req.log.error({ err: validated.error, forecast }, "brain-tomorrow-schema-mismatch");
    res.json(forecast);
    return;
  }
  res.json(validated.data);
});

router.get("/brain/ledger", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Onboarding required" });
    return;
  }
  const flags = flagsFromRow((await getCapabilities(household.id))!);
  const tier = tierFromCaps(flags);
  await ensureBrainLedger(household.id, simInput(household), flags, tier);
  const entries = await fetchBrainLedger(household.id, 10);

  const payload = { entries };
  const validated = GetBrainLedgerResponse.safeParse(payload);
  if (!validated.success) {
    req.log.error({ err: validated.error, payload }, "brain-ledger-schema-mismatch");
    res.json(payload);
    return;
  }
  res.json(validated.data);
});

export default router;
