import { Router, type IRouter } from "express";
import {
  db,
  capabilitiesTable,
  householdsTable,
  pointsLedgerTable,
  referralCodesTable,
  referralsTable,
  streaksTable,
} from "@workspace/db";
import { and, eq, isNull } from "drizzle-orm";
import { CompleteOnboardingBody } from "@workspace/api-zod";
import { tierFromCaps, type CapabilityFlags } from "../lib/tier";
import { hashString } from "../lib/rng";
import { getHouseholdByUser, getCapabilities } from "../lib/db-helpers";
import { buildMeSnapshot } from "../lib/snapshot";
import { GetMeResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function randomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return s;
}

router.post("/onboarding", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const parsed = CompleteOnboardingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const input = parsed.data;
  // Capability flags are derived directly from the onboarding selections.
  // sseg and vpp have no onboarding card, so they default false for a new
  // household and are preserved (never downgraded) on re-onboarding.
  const solarKw = input.solarKw ?? 0;
  const batteryKwh = input.batteryKwh ?? 0;
  const flags: CapabilityFlags = {
    eskom_account: input.hasEskomAccount ?? false,
    smart_meter: input.hasSmartMeter ?? false,
    solar: solarKw > 0,
    sseg: false,
    battery: batteryKwh > 0,
    dispatchable_inverter: input.hasInverter ?? false,
    vpp: false,
  };
  // Coerce to signed 32-bit int — PG `integer` column rejects values > 2^31-1.
  const seed =
    hashString(`${req.user.id}|${input.suburb}|${input.province}|${solarKw}|${batteryKwh}`) | 0;
  // The legacy starting_profile column is NOT NULL but no longer drives any
  // logic; write a stable sentinel to satisfy the constraint. See deferral note.
  const STARTING_PROFILE_SENTINEL = "onboarding_v2";

  const existing = await getHouseholdByUser(req.user.id);

  if (existing) {
    const currentCaps = await getCapabilities(existing.id);
    await db
      .update(householdsTable)
      .set({
        suburb: input.suburb,
        province: input.province,
        monthlyConsumptionKwh: String(input.monthlyConsumptionKwh),
        solarKw: String(solarKw),
        batteryKwh: String(batteryKwh),
      })
      .where(eq(householdsTable.id, existing.id));
    await db
      .update(capabilitiesTable)
      .set({
        eskomAccount: flags.eskom_account,
        smartMeter: flags.smart_meter,
        solar: flags.solar,
        sseg: currentCaps?.sseg ?? false,
        battery: flags.battery,
        dispatchableInverter: flags.dispatchable_inverter,
        vpp: currentCaps?.vpp ?? false,
      })
      .where(eq(capabilitiesTable.householdId, existing.id));
    const snapshot = await buildMeSnapshot(req.user);
    res.json(GetMeResponse.parse(snapshot));
    return;
  }

  const [household] = await db
    .insert(householdsTable)
    .values({
      userId: req.user.id,
      suburb: input.suburb,
      province: input.province,
      monthlyConsumptionKwh: String(input.monthlyConsumptionKwh),
      solarKw: String(solarKw),
      batteryKwh: String(batteryKwh),
      startingProfile: STARTING_PROFILE_SENTINEL,
      simSeed: seed,
    })
    .returning();

  await db.insert(capabilitiesTable).values({
    householdId: household!.id,
    eskomAccount: flags.eskom_account,
    smartMeter: flags.smart_meter,
    solar: flags.solar,
    sseg: flags.sseg,
    battery: flags.battery,
    dispatchableInverter: flags.dispatchable_inverter,
    vpp: flags.vpp,
  });

  // Seed referral code
  let code = randomCode();
  for (let i = 0; i < 5; i++) {
    const dupe = await db
      .select()
      .from(referralCodesTable)
      .where(eq(referralCodesTable.code, code))
      .limit(1);
    if (dupe.length === 0) break;
    code = randomCode();
  }
  await db
    .insert(referralCodesTable)
    .values({ userId: req.user.id, code })
    .onConflictDoNothing();

  // Seed streaks
  await db
    .insert(streaksTable)
    .values([
      { householdId: household!.id, kind: "export_days", current: 0, longest: 0 },
      { householdId: household!.id, kind: "peak_avoid_days", current: 0, longest: 0 },
      { householdId: household!.id, kind: "dispatch_days", current: 0, longest: 0 },
    ])
    .onConflictDoNothing();

  // Seed some achievement points for each pre-flipped capability
  const seededEvents = (Object.keys(flags) as Array<keyof typeof flags>)
    .filter((k) => flags[k])
    .map((k) => ({
      householdId: household!.id,
      source: "gate_unlock" as const,
      label: `Started at ${k.replace(/_/g, " ")}`,
      points: 50,
    }));
  if (seededEvents.length > 0) {
    await db.insert(pointsLedgerTable).values(seededEvents);
  }

  // Apply referral code if provided
  if (input.referralCode) {
    const owner = await db
      .select()
      .from(referralCodesTable)
      .where(eq(referralCodesTable.code, input.referralCode.toUpperCase()))
      .limit(1);
    if (owner[0] && owner[0].userId !== req.user.id) {
      const newTier = tierFromCaps(flags);
      const reachedL3 = newTier >= 3;
      await db
        .insert(referralsTable)
        .values({
          code: input.referralCode.toUpperCase(),
          ownerUserId: owner[0].userId,
          referredUserId: req.user.id,
          status: reachedL3 ? "credited" : "pending",
          creditedZar: reachedL3 ? "50.00" : null,
          creditedAt: reachedL3 ? new Date() : null,
        })
        .onConflictDoNothing();
      if (reachedL3) {
        const ownerHousehold = await db
          .select()
          .from(householdsTable)
          .where(eq(householdsTable.userId, owner[0].userId))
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
  }

  const snapshot = await buildMeSnapshot(req.user);
  res.json(GetMeResponse.parse(snapshot));
});

router.delete("/onboarding", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  // Cascade deletes wipe capabilities, gate_events, points_ledger, streaks,
  // and recommendations via FK ON DELETE CASCADE.
  await db.delete(householdsTable).where(eq(householdsTable.userId, req.user.id));
  // referralCodes and referrals reference usersTable (not householdsTable), so
  // they don't cascade — wipe them explicitly so a fresh code is generated on
  // re-onboarding instead of leaving the user "half-reset".
  await db.delete(referralsTable).where(eq(referralsTable.referredUserId, req.user.id));
  await db.delete(referralCodesTable).where(eq(referralCodesTable.userId, req.user.id));
  res.status(204).end();
});

export default router;
