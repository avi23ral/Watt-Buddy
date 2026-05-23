import { Router, type IRouter } from "express";
import {
  db,
  referralCodesTable,
  referralsTable,
  usersTable,
  pointsLedgerTable,
  householdsTable,
} from "@workspace/db";
import { and, eq, sum } from "drizzle-orm";
import { ApplyReferralCodeBody, GetMyReferralsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

async function buildState(userId: string) {
  let code = await db
    .select()
    .from(referralCodesTable)
    .where(eq(referralCodesTable.userId, userId))
    .limit(1);
  if (!code[0]) {
    // Generate on demand if missing
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
    [code[0]] = await db
      .insert(referralCodesTable)
      .values({ userId, code: s })
      .returning();
  }

  const referrals = await db
    .select({
      r: referralsTable,
      u: usersTable,
    })
    .from(referralsTable)
    .leftJoin(usersTable, eq(usersTable.id, referralsTable.referredUserId))
    .where(eq(referralsTable.ownerUserId, userId));

  const referredBy = await db
    .select({ code: referralsTable.code })
    .from(referralsTable)
    .where(eq(referralsTable.referredUserId, userId))
    .limit(1);

  const household = await db
    .select()
    .from(householdsTable)
    .where(eq(householdsTable.userId, userId))
    .limit(1);

  let totalPoints = 0;
  if (household[0]) {
    const [pt] = await db
      .select({ total: sum(pointsLedgerTable.points).mapWith(Number) })
      .from(pointsLedgerTable)
      .where(
        and(
          eq(pointsLedgerTable.householdId, household[0].id),
          eq(pointsLedgerTable.source, "referral"),
        ),
      );
    totalPoints = Number(pt?.total ?? 0);
  }

  const totalCreditedZar = referrals
    .filter((r) => r.r.status === "credited")
    .reduce((s, r) => s + Number(r.r.creditedZar ?? 0), 0);

  return {
    code: code[0]!.code,
    totalReferred: referrals.length,
    totalCreditedZar,
    totalPoints,
    referredBy: referredBy[0]?.code ?? null,
    referrals: referrals.map((r) => ({
      id: r.r.id,
      referredAt: r.r.createdAt.toISOString(),
      status: r.r.status as "pending" | "credited",
      displayName:
        [r.u?.firstName, r.u?.lastName].filter(Boolean).join(" ") ||
        r.u?.email ||
        "Someone",
      creditedZar: r.r.creditedZar != null ? Number(r.r.creditedZar) : null,
      creditedAt: r.r.creditedAt?.toISOString() ?? null,
    })),
  };
}

router.get("/referrals/me", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const state = await buildState(req.user.id);
  res.json(GetMyReferralsResponse.parse(state));
});

router.post("/referrals/apply", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const parsed = ApplyReferralCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const code = parsed.data.code.toUpperCase();

  const owner = await db
    .select()
    .from(referralCodesTable)
    .where(eq(referralCodesTable.code, code))
    .limit(1);
  if (!owner[0] || owner[0].userId === req.user.id) {
    res.status(400).json({ error: "Invalid referral code." });
    return;
  }

  const existing = await db
    .select()
    .from(referralsTable)
    .where(eq(referralsTable.referredUserId, req.user.id))
    .limit(1);
  if (existing[0]) {
    res.status(400).json({ error: "You've already applied a referral code." });
    return;
  }

  await db.insert(referralsTable).values({
    code,
    ownerUserId: owner[0].userId,
    referredUserId: req.user.id,
    status: "pending",
  });

  const state = await buildState(req.user.id);
  res.json(GetMyReferralsResponse.parse(state));
});

export default router;
