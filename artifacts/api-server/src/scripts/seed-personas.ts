import { eq } from "drizzle-orm";
import {
  db,
  pool,
  usersTable,
  householdsTable,
  capabilitiesTable,
  referralCodesTable,
  streaksTable,
  pointsLedgerTable,
} from "@workspace/db";
import { PERSONAS, type PersonaDef } from "../lib/personas";
import { tierFromCaps } from "../lib/tier";
import { ensureBrainLedger } from "../brain/ledger";

// The legacy starting_profile column is NOT NULL but no longer drives logic;
// write the same sentinel the onboarding route uses.
const STARTING_PROFILE_SENTINEL = "onboarding_v2";

async function seedPersona(p: PersonaDef): Promise<number> {
  // Idempotent: deleting the user cascades the household (and through it the
  // capabilities, streaks, points_ledger, recommendations and brain_actions),
  // plus the referral_codes row — so every run recreates a clean account.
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

  // Generate the Brain ledger through the same code path the live app uses, so
  // the demo history is deterministic (driven by simSeed) and tier-appropriate:
  // dispatch history for Naledi, export history for Thabo, a single "watching"
  // fallback for Sipho.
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

async function main() {
  for (const p of PERSONAS) {
    const tier = await seedPersona(p);
    console.log(
      `Seeded ${p.firstName} ${p.lastName} <${p.email}> — tier ${tier}, simSeed ${p.simSeed}, code ${p.referralCode}`,
    );
  }
  console.log(`Seeded ${PERSONAS.length} personas.`);
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });
