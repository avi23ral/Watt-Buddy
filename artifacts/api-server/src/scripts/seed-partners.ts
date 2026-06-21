import { pool } from "@workspace/db";
import { ensurePartnersSeeded } from "../lib/seed-runtime";

async function main() {
  const count = await ensurePartnersSeeded();
  console.log(`Seeded ${count} partners.`);
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });
