import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import type { AuthUser } from "@workspace/api-zod";
import { PERSONAS, isPersonaEmail, personaByEmail } from "../lib/personas";
import { tierFromCaps, tierLabel } from "../lib/tier";
import { buildMeSnapshot } from "../lib/snapshot";
import { createSession, SESSION_COOKIE, SESSION_TTL } from "../lib/auth";
import { seedPersona } from "../lib/seed-runtime";

const router: IRouter = Router();

function toAuthUser(u: typeof usersTable.$inferSelect): AuthUser {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    profileImageUrl: u.profileImageUrl,
  };
}

// Demo-only metadata feed for the persona switcher. Reflects the live snapshot
// (tier label + monthly figure) so the switcher matches each persona's home
// screen exactly; falls back to the static spec values before seeding.
router.get("/dev/personas", async (_req, res) => {
  const personas = [];
  for (const p of PERSONAS) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, p.id));
    if (u) {
      const snap = await buildMeSnapshot(toAuthUser(u));
      personas.push({
        email: p.email,
        name: `${p.firstName} ${p.lastName}`,
        firstName: p.firstName,
        tier: snap.tier,
        tierLabel: snap.tierLabel,
        suburb: snap.household?.suburb ?? p.suburb,
        province: snap.household?.province ?? p.province,
        monthlyZar: snap.headline.monthlySavingsZar,
        seeded: true,
      });
    } else {
      const tier = tierFromCaps(p.caps);
      personas.push({
        email: p.email,
        name: `${p.firstName} ${p.lastName}`,
        firstName: p.firstName,
        tier,
        tierLabel: tierLabel(tier),
        suburb: p.suburb,
        province: p.province,
        monthlyZar: p.expectedMonthlyZar,
        seeded: false,
      });
    }
  }
  res.json({ personas });
});

// Demo-only session switch. This reuses the existing session mechanism (the same
// createSession + sid cookie the OIDC callback issues) — it is NOT a new auth
// provider. It is strictly limited to the hardcoded @sunpay.local persona
// allowlist, which holds no real user data or privileges, so it can never be
// used to assume a real account.
router.post("/dev/persona-login", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email : "";
  if (!isPersonaEmail(email)) {
    res.status(403).json({ error: "Not a demo persona" });
    return;
  }
  const persona = personaByEmail(email)!;
  let [u] = await db.select().from(usersTable).where(eq(usersTable.id, persona.id));
  if (!u) {
    // Self-heal: the public demo seeds personas on boot, but if that hasn't run
    // (or a fresh DB), seed this persona on demand so login always works.
    await seedPersona(persona);
    [u] = await db.select().from(usersTable).where(eq(usersTable.id, persona.id));
    if (!u) {
      res.status(500).json({ error: "Could not initialise demo persona." });
      return;
    }
  }

  // No refresh_token / expires_at: authMiddleware treats a session without an
  // expiry as always-valid and never attempts an OIDC refresh.
  const sid = await createSession({
    user: toAuthUser(u),
    access_token: "demo-persona",
  });
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
  res.json({ ok: true });
});

export default router;
