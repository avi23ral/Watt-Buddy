import { eq, sql, notInArray } from "drizzle-orm";
import {
  db,
  usersTable,
  householdsTable,
  capabilitiesTable,
  referralCodesTable,
  streaksTable,
  pointsLedgerTable,
  partnersTable,
} from "@workspace/db";
import { PERSONAS, type PersonaDef } from "./personas";
import { tierFromCaps } from "./tier";
import { PARTNER_SEED, seedRowFor } from "./partners";
import { ensureBrainLedger } from "../brain/ledger";

// The legacy starting_profile column is NOT NULL but no longer drives logic;
// write the same sentinel the onboarding route uses.
const STARTING_PROFILE_SENTINEL = "onboarding_v2";

/**
 * Clean (re)seed of a single demo persona. Deleting the user cascades the
 * household (and through it capabilities, streaks, points_ledger,
 * recommendations and brain_actions) plus the referral_codes row, so every run
 * recreates a pristine account. Used by the `seed:personas` script.
 */
export async function seedPersona(p: PersonaDef): Promise<number> {
  await db.delete(usersTable).where(eq(usersTable.id, p.id));

  await db.insert(usersTable).values({
    id: p.id,
    email: p.email,
    firstName: p.firstName,
    lastName: p.lastName,
    profileImageUrl: null,
  });

  const [household] = await db
    .insert(householdsTable)
    .values({
      userId: p.id,
      suburb: p.suburb,
      province: p.province,
      monthlyConsumptionKwh: String(p.monthlyConsumptionKwh),
      solarKw: String(p.solarKw),
      batteryKwh: String(p.batteryKwh),
      startingProfile: STARTING_PROFILE_SENTINEL,
      simSeed: p.simSeed,
    })
    .returning();

  await db.insert(capabilitiesTable).values({
    householdId: household!.id,
    eskomAccount: p.caps.eskom_account,
    smartMeter: p.caps.smart_meter,
    solar: p.caps.solar,
    sseg: p.caps.sseg,
    battery: p.caps.battery,
    dispatchableInverter: p.caps.dispatchable_inverter,
    vpp: p.caps.vpp,
  });

  await db.insert(referralCodesTable).values({ userId: p.id, code: p.referralCode });

  await db.insert(streaksTable).values([
    { householdId: household!.id, kind: "export_days", current: 0, longest: 0 },
    { householdId: household!.id, kind: "peak_avoid_days", current: 0, longest: 0 },
    { householdId: household!.id, kind: "dispatch_days", current: 0, longest: 0 },
  ]);

  // Mirror onboarding: seed achievement points for each pre-flipped capability.
  const seededEvents = (Object.keys(p.caps) as Array<keyof typeof p.caps>)
    .filter((k) => p.caps[k])
    .map((k) => ({
      householdId: household!.id,
      source: "gate_unlock" as const,
      label: `Started at ${k.replace(/_/g, " ")}`,
      points: 50,
    }));
  if (seededEvents.length > 0) {
    await db.insert(pointsLedgerTable).values(seededEvents);
  }

  const tier = tierFromCaps(p.caps);
  await ensureBrainLedger(
    household!.id,
    {
      simSeed: p.simSeed,
      province: p.province,
      suburb: p.suburb,
      monthlyConsumptionKwh: p.monthlyConsumptionKwh,
      solarKw: p.solarKw,
      batteryKwh: p.batteryKwh,
    },
    p.caps,
    tier,
  );

  return tier;
}

/**
 * Idempotent boot-time seeding (DATA, not schema): seed any demo persona whose
 * user row is missing. Never deletes an existing persona's data, so it is safe
 * to run on every server start. The published demo runs on a fresh production
 * database, so this is what populates the three personas there.
 */
export async function ensurePersonasSeeded(): Promise<number> {
  let seeded = 0;
  for (const p of PERSONAS) {
    const [u] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.id, p.id));
    if (!u) {
      await seedPersona(p);
      seeded++;
    }
  }
  return seeded;
}

/**
 * Idempotent, non-destructive partner catalogue seed: upsert on the stable
 * `name` key (so ids and captured intents survive) and prune partners no longer
 * in the seed list. Safe to run on every start. Shared by the `seed:partners`
 * script and boot-time seeding.
 */
export async function ensurePartnersSeeded(): Promise<number> {
  const rows = PARTNER_SEED.map(seedRowFor);
  await db
    .insert(partnersTable)
    .values(rows)
    .onConflictDoUpdate({
      target: partnersTable.name,
      set: {
        category: sql`excluded.category`,
        subCategory: sql`excluded.sub_category`,
        oneLiner: sql`excluded.one_liner`,
        tierRelevance: sql`excluded.tier_relevance`,
        logoSlot: sql`excluded.logo_slot`,
        ctaText: sql`excluded.cta_text`,
        isAnchor: sql`excluded.is_anchor`,
        orderInCategory: sql`excluded.order_in_category`,
        updatedAt: sql`now()`,
      },
    });

  await db.delete(partnersTable).where(
    notInArray(
      partnersTable.name,
      rows.map((r) => r.name),
    ),
  );

  return rows.length;
}
