import { Router, type IRouter } from "express";
import { db, pointsLedgerTable, streaksTable } from "@workspace/db";
import { and, desc, eq, gte, sql, sum } from "drizzle-orm";
import { GetPointsSummaryResponse } from "@workspace/api-zod";
import { getHouseholdByUser } from "../lib/db-helpers";

const router: IRouter = Router();

router.get("/points/summary", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Onboarding required" });
    return;
  }

  const [tot] = await db
    .select({ total: sum(pointsLedgerTable.points).mapWith(Number) })
    .from(pointsLedgerTable)
    .where(eq(pointsLedgerTable.householdId, household.id));

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [thisMonth] = await db
    .select({ total: sum(pointsLedgerTable.points).mapWith(Number) })
    .from(pointsLedgerTable)
    .where(
      and(
        eq(pointsLedgerTable.householdId, household.id),
        gte(pointsLedgerTable.occurredAt, monthStart),
      ),
    );

  const bySource = await db
    .select({
      source: pointsLedgerTable.source,
      points: sum(pointsLedgerTable.points).mapWith(Number),
    })
    .from(pointsLedgerTable)
    .where(eq(pointsLedgerTable.householdId, household.id))
    .groupBy(pointsLedgerTable.source);

  const streaks = await db
    .select()
    .from(streaksTable)
    .where(eq(streaksTable.householdId, household.id));

  const recent = await db
    .select()
    .from(pointsLedgerTable)
    .where(eq(pointsLedgerTable.householdId, household.id))
    .orderBy(desc(pointsLedgerTable.occurredAt))
    .limit(25);

  res.json(
    GetPointsSummaryResponse.parse({
      totalPoints: Number(tot?.total ?? 0),
      thisMonthPoints: Number(thisMonth?.total ?? 0),
      bySource: bySource.map((b) => ({ source: b.source, points: Number(b.points) })),
      streaks: streaks.map((s) => ({
        kind: s.kind,
        current: s.current,
        longest: s.longest,
      })),
      recentEvents: recent.map((r) => ({
        id: r.id,
        occurredAt: r.occurredAt.toISOString(),
        source: r.source,
        points: r.points,
        label: r.label,
        kwh: r.kwh != null ? Number(r.kwh) : null,
        zarValue: r.zarValue != null ? Number(r.zarValue) : null,
      })),
    }),
  );
});

export default router;
