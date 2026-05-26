import { Router, type IRouter } from "express";
import OpenAI from "openai";
import { db, recommendationsTable } from "@workspace/db";
import { and, desc, eq } from "drizzle-orm";
import { GetRecommendationsResponse } from "@workspace/api-zod";
import { getCapabilities, getHouseholdByUser } from "../lib/db-helpers";
import { flagsFromRow, nextGate, tierFromCaps, TIER_DEFS } from "../lib/tier";
import { simulate } from "../lib/simulator";
import { buildValueFlow } from "../lib/valueFlow";
import { logger } from "../lib/logger";

const router: IRouter = Router();

let _client: OpenAI | null = null;
function client(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return _client;
}

router.get("/recommendations", async (req, res) => {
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
  const tier = tierFromCaps(flags);
  const target = nextGate(flags);

  if (!target) {
    res.json(
      GetRecommendationsResponse.parse({
        id: "max",
        targetGate: "vpp",
        headline: "You're a Grid Hero.",
        body: "You've unlocked every tier. Keep dispatch streaks alive to maximise capacity payments.",
        estMonthlyUpliftZar: 0,
        estPaybackMonths: null,
        generatedAt: new Date().toISOString(),
        cached: false,
      }),
    );
    return;
  }

  // Check 24h cache
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const cached = await db
    .select()
    .from(recommendationsTable)
    .where(
      and(
        eq(recommendationsTable.householdId, household.id),
        eq(recommendationsTable.targetGate, target),
        eq(recommendationsTable.tierAtGeneration, tier),
      ),
    )
    .orderBy(desc(recommendationsTable.generatedAt))
    .limit(1);

  if (cached[0] && cached[0].generatedAt > cutoff) {
    const r = cached[0];
    res.json(
      GetRecommendationsResponse.parse({
        id: r.id,
        targetGate: r.targetGate,
        headline: r.headline,
        body: r.body,
        estMonthlyUpliftZar: Number(r.estMonthlyUpliftZar),
        estPaybackMonths: r.estPaybackMonths != null ? Number(r.estPaybackMonths) : null,
        generatedAt: r.generatedAt.toISOString(),
        cached: true,
      }),
    );
    return;
  }

  // Compute uplift estimate from sim deltas
  const flagOrder = [
    "eskom_account",
    "smart_meter",
    "solar",
    "sseg",
    "battery",
    "dispatchable_inverter",
    "vpp",
  ] as const;
  const upgraded = { ...flags };
  upgraded[target] = true;
  const upgradedSolar = target === "solar" ? Math.max(Number(household.solarKw), 5) : Number(household.solarKw);
  const upgradedBat = target === "battery" ? Math.max(Number(household.batteryKwh), 10) : Number(household.batteryKwh);

  const today = new Date();
  const baseSim = simulate({
    seed: household.simSeed,
    date: today,
    province: household.province,
    monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
    solarKw: Number(household.solarKw),
    batteryKwh: Number(household.batteryKwh),
    caps: flags,
  });
  const upSim = simulate({
    seed: household.simSeed,
    date: today,
    province: household.province,
    monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
    solarKw: upgradedSolar,
    batteryKwh: upgradedBat,
    caps: upgraded,
  });
  const baseVf = buildValueFlow({ tier, totals: baseSim.totals, caps: flags });
  const upVf = buildValueFlow({ tier: tier + 1, totals: upSim.totals, caps: upgraded });
  const upliftZar = Math.round((upVf.household.monthlyZar - baseVf.household.monthlyZar) * 100) / 100;

  const ROUGH_COST: Record<string, number | null> = {
    eskom_account: 0,
    smart_meter: 3500,
    solar: 120000,
    sseg: 2500,
    battery: 90000,
    dispatchable_inverter: 35000,
    vpp: 0,
  };
  const cost = ROUGH_COST[target];
  const payback = cost && upliftZar > 0 ? Math.round((cost / upliftZar) * 10) / 10 : null;

  const tierDef = TIER_DEFS.find((t) => t.gate === target)!;

  let headline = `Next step: ${tierDef.label}`;
  let body =
    `Unlocking ${target.replace(/_/g, " ")} could add roughly R${upliftZar.toFixed(0)} to your monthly value flow. ` +
    `This puts you at ${tierDef.label} and unlocks ${tierDef.revenueMechanic.toLowerCase()}.`;

  try {
    const completion = await Promise.race([
      client().chat.completions.create({
        model: "gpt-5-mini",
        max_completion_tokens: 400,
        messages: [
          {
            role: "system",
            content:
              "You are SunPay, a South African solar coaching assistant. Be specific, technical, calm, and conversational. Use rand (R) and Eskom Homeflex language. Never use emojis. Output strict JSON: {\"headline\": string<=70 chars, \"body\": string 2-3 sentences}.",
          },
          {
            role: "user",
            content: JSON.stringify({
              user: { firstName: req.user.firstName, suburb: household.suburb, province: household.province },
              currentTier: tier,
              currentTierLabel: TIER_DEFS[tier - 1]?.label,
              nextGate: target,
              nextTierLabel: tierDef.label,
              nextRevenueMechanic: tierDef.revenueMechanic,
              monthlyConsumptionKwh: Number(household.monthlyConsumptionKwh),
              solarKw: Number(household.solarKw),
              batteryKwh: Number(household.batteryKwh),
              estMonthlyUpliftZar: upliftZar,
              estPaybackMonths: payback,
            }),
          },
        ],
        response_format: { type: "json_object" },
      }),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("llm-timeout")), 8000)),
    ]);
    const content = (completion as any).choices?.[0]?.message?.content;
    if (content) {
      const parsed = JSON.parse(content);
      if (parsed.headline && parsed.body) {
        headline = String(parsed.headline).slice(0, 90);
        body = String(parsed.body).slice(0, 600);
      }
    }
  } catch (e) {
    req.log.warn({ err: (e as Error).message }, "llm-recommendation-fallback");
  }

  const [saved] = await db
    .insert(recommendationsTable)
    .values({
      householdId: household.id,
      targetGate: target,
      headline,
      body,
      estMonthlyUpliftZar: String(upliftZar),
      estPaybackMonths: payback != null ? String(payback) : null,
      tierAtGeneration: tier,
    })
    .returning();

  const payload = {
    id: saved!.id,
    targetGate: target,
    headline,
    body,
    estMonthlyUpliftZar: upliftZar,
    estPaybackMonths: payback,
    generatedAt: saved!.generatedAt.toISOString(),
    cached: false,
  };
  const validated = GetRecommendationsResponse.safeParse(payload);
  if (!validated.success) {
    req.log.error({ err: validated.error, payload }, "recommendation-schema-mismatch");
    res.json(payload);
    return;
  }
  res.json(validated.data);
});

export default router;
