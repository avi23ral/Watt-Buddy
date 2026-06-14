import { sql, notInArray } from "drizzle-orm";
import { db, pool, partnersTable } from "@workspace/db";
import { PARTNER_SEED, seedRowFor } from "../lib/partners";

async function main() {
  // Idempotent and non-destructive: upsert on the stable `name` key so partner
  // ids stay constant across reseeds and captured `partner_intents` are kept.
  // Only partners no longer in the seed list are pruned (cascading just their
  // own intents).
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

  console.log(`Seeded ${rows.length} partners.`);
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });
