import { Router, type IRouter } from "express";
import {
  db,
  capabilitiesTable,
  gateEventsTable,
  householdsTable,
  pointsLedgerTable,
  referralsTable,
} from "@workspace/db";
import { and, eq, sql } from "drizzle-orm";
import { VerifyGateBody, VerifyGateParams } from "@workspace/api-zod";
import { getHouseholdByUser, getCapabilities } from "../lib/db-helpers";
import { flagsFromRow, GATE_KEYS, tierFromCaps, type GateKey } from "../lib/tier";
import { buildMeSnapshot } from "../lib/snapshot";
import { GetMeResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const GATE_COLUMN: Record<GateKey, keyof typeof capabilitiesTable.$inferSelect> = {
  eskom_account: "eskomAccount",
  smart_meter: "smartMeter",
  solar: "solar",
  sseg: "sseg",
  battery: "battery",
  dispatchable_inverter: "dispatchableInverter",
  vpp: "vpp",
};

router.post("/gates/:gate/verify", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const paramsParse = VerifyGateParams.safeParse(req.params);
  if (!paramsParse.success) {
    res.status(400).json({ error: paramsParse.error.message });
    return;
  }
  const bodyParse = VerifyGateBody.safeParse(req.body);
  if (!bodyParse.success) {
    res.status(400).json({ error: bodyParse.error.message });
    return;
  }
  const gate = paramsParse.data.gate as GateKey;
  if (!(GATE_KEYS as readonly string[]).includes(gate)) {
    res.status(400).json({ error: "Unknown gate" });
    return;
  }
  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Onboarding required" });
    return;
  }
  const caps = (await getCapabilities(household.id))!;
  const flags = flagsFromRow(caps);

  // Check prerequisite (gate above must be set, except eskom_account)
  const order = GATE_KEYS;
  const idx = order.indexOf(gate);
  for (let i = 0; i < idx; i++) {
    if (!flags[order[i]!]) {
      res.status(400).json({ error: `Verify ${order[i]} first.` });
      return;
    }
  }
  if (flags[gate]) {
    res.status(400).json({ error: "Already verified." });
    return;
  }

  // Apply side effects from form data
  const updates: Partial<typeof householdsTable.$inferInsert> = {};
  if (gate === "solar") {
    const v = bodyParse.data.solarKw;
    if (v == null || !Number.isFinite(v) || v <= 0) {
      res.status(400).json({ error: "Solar capacity (kW) must be greater than 0." });
      return;
    }
    updates.solarKw = String(v);
  }
  if (gate === "battery") {
    const v = bodyParse.data.batteryKwh;
    if (v == null || !Number.isFinite(v) || v <= 0) {
      res.status(400).json({ error: "Battery capacity (kWh) must be greater than 0." });
      return;
    }
    updates.batteryKwh = String(v);
  }
  if (Object.keys(updates).length > 0) {
    await db.update(householdsTable).set(updates).where(eq(householdsTable.id, household.id));
  }

  const col = GATE_COLUMN[gate];
  await db
    .update(capabilitiesTable)
    .set({ [col]: true } as Record<string, boolean>)
    .where(eq(capabilitiesTable.householdId, household.id));

  await db.insert(gateEventsTable).values({
    householdId: household.id,
    gate,
    payload: bodyParse.data as unknown as Record<string, unknown>,
  });

  await db.insert(pointsLedgerTable).values({
    householdId: household.id,
    source: "gate_unlock",
    label: `Unlocked ${gate.replace(/_/g, " ")}`,
    points: 250,
  });

  // Credit referrer if reaching L3 for the first time
  const newFlags = { ...flags, [gate]: true };
  const newTier = tierFromCaps(newFlags);
  if (newTier >= 3) {
    const ref = await db
      .select()
      .from(referralsTable)
      .where(
        and(eq(referralsTable.referredUserId, req.user.id), eq(referralsTable.status, "pending")),
      )
      .limit(1);
    if (ref[0]) {
      await db
        .update(referralsTable)
        .set({ status: "credited", creditedZar: "50.00", creditedAt: new Date() })
        .where(eq(referralsTable.id, ref[0].id));
      const ownerHousehold = await db
        .select()
        .from(householdsTable)
        .where(eq(householdsTable.userId, ref[0].ownerUserId))
        .limit(1);
      if (ownerHousehold[0]) {
        await db.insert(pointsLedgerTable).values({
          householdId: ownerHousehold[0].id,
          source: "referral",
          label: "Referral reached L3 Producer",
          points: 500,
          zarValue: "50.00",
        });
      }
    }
  }

  const snapshot = await buildMeSnapshot(req.user);
  res.json(GetMeResponse.parse(snapshot));
});

export default router;
