import app from "./app";
import { logger } from "./lib/logger";
import { ensurePersonasSeeded, ensurePartnersSeeded } from "./lib/seed-runtime";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Idempotent boot-time DATA seeding (not schema migration). This app ships as a
// fully public open demo and its published instance runs on a fresh production
// database, so we ensure the partner catalogue and the three demo personas
// exist on every start. Both helpers are safe to re-run and never delete an
// existing persona's data; failures are logged but never block serving.
async function ensureSeedData() {
  try {
    const partners = await ensurePartnersSeeded();
    logger.info({ partners }, "Partner catalogue ensured");
  } catch (err) {
    logger.error({ err }, "Partner seed on boot failed (continuing)");
  }
  try {
    const personas = await ensurePersonasSeeded();
    logger.info({ personas }, "Demo personas ensured");
  } catch (err) {
    logger.error({ err }, "Persona seed on boot failed (continuing)");
  }
}

async function bootstrap() {
  await ensureSeedData();

  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }

    logger.info({ port }, "Server listening");
  });
}

void bootstrap();
