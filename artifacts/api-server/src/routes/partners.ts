import { Router, type IRouter } from "express";
import { and, eq, sql } from "drizzle-orm";
import { db, partnersTable, partnerIntentsTable, type Partner } from "@workspace/db";
import {
  GetAllPartnersResponse,
  GetPartnersForTierParams,
  GetPartnersForTierResponse,
  CreatePartnerIntentParams,
  CreatePartnerIntentBody,
  CreatePartnerIntentResponse,
} from "@workspace/api-zod";
import { initialsFor, logoFor, PARTNER_CATEGORY_ORDER, type PartnerCategory } from "../lib/partners";
import { getHouseholdByUser } from "../lib/db-helpers";

const router: IRouter = Router();

function serialize(p: Partner) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    subCategory: p.subCategory,
    oneLiner: p.oneLiner,
    tierRelevance: p.tierRelevance,
    logoInitials: initialsFor(p.name),
    logoUrl: logoFor(p.name),
    ctaText: p.ctaText,
    isAnchor: p.isAnchor,
  };
}

// Anchors first, then ascending order_in_category.
function sortPartners(a: Partner, b: Partner): number {
  if (a.isAnchor !== b.isAnchor) return a.isAnchor ? -1 : 1;
  return a.orderInCategory - b.orderInCategory;
}

function groupByCategory(rows: Partner[]) {
  return PARTNER_CATEGORY_ORDER.map((category) => {
    const partners = rows
      .filter((r) => r.category === category)
      .sort(sortPartners)
      .map(serialize);
    return { category, partners };
  }).filter((g) => g.partners.length > 0);
}

router.get("/partners", async (_req, res) => {
  const rows = await db.select().from(partnersTable);
  res.json(GetAllPartnersResponse.parse({ groups: groupByCategory(rows) }));
});

router.get("/partners/:tier", async (req, res) => {
  const parsed = GetPartnersForTierParams.safeParse({ tier: Number(req.params.tier) });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const tier = parsed.data.tier;
  const rows = await db
    .select()
    .from(partnersTable)
    .where(sql`${tier} = ANY(${partnersTable.tierRelevance})`);
  res.json(GetPartnersForTierResponse.parse({ tier, groups: groupByCategory(rows) }));
});

router.post("/partners/:id/intent", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const params = CreatePartnerIntentParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = CreatePartnerIntentBody.safeParse(req.body ?? {});
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const intentType = body.data.intentType ?? "quote_requested";

  const household = await getHouseholdByUser(req.user.id);
  if (!household) {
    res.status(400).json({ error: "Complete onboarding before activating a partner." });
    return;
  }

  const [partner] = await db
    .select()
    .from(partnersTable)
    .where(eq(partnersTable.id, params.data.id))
    .limit(1);
  if (!partner) {
    res.status(404).json({ error: "Partner not found" });
    return;
  }

  await db.insert(partnerIntentsTable).values({
    householdId: household.id,
    partnerId: partner.id,
    intentType,
  });

  const message =
    intentType === "info_viewed"
      ? `Thanks for exploring ${partner.name}. We'll keep you posted.`
      : `We've saved your details. ${partner.name} will be in touch within 24 hours.`;

  res.json(CreatePartnerIntentResponse.parse({ success: true, message }));
});

export default router;
