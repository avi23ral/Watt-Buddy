import { db, householdsTable, capabilitiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function getHouseholdByUser(userId: string) {
  const rows = await db
    .select()
    .from(householdsTable)
    .where(eq(householdsTable.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function getCapabilities(householdId: string) {
  const rows = await db
    .select()
    .from(capabilitiesTable)
    .where(eq(capabilitiesTable.householdId, householdId))
    .limit(1);
  return rows[0] ?? null;
}
