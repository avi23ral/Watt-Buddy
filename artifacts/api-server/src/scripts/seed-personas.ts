import { pool } from "@workspace/db";
import { PERSONAS } from "../lib/personas";
import { seedPersona } from "../lib/seed-runtime";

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
