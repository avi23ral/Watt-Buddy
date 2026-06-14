import { chromium } from "playwright-core";
import { mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const CHROME =
  process.env.CHROME_PATH ||
  "/nix/store/0n9rl5l9syy808xi9bk4f6dhnfrvhkww-playwright-browsers-chromium/chromium-1080/chrome-linux/chrome";

const url = process.env.RENDER_URL || "about:blank";
const outPath = process.env.RENDER_OUT || "scripts/.tmp/out.webm";
const width = Number(process.env.RENDER_W || "1920");
const height = Number(process.env.RENDER_H || "1080");
const maxWaitMs = Number(process.env.RENDER_MAX_WAIT_MS || "140000");

async function main() {
  const tmpDir = join(dirname(outPath), ".rec_" + Date.now());
  mkdirSync(tmpDir, { recursive: true });
  mkdirSync(dirname(outPath), { recursive: true });

  const browser = await chromium.launch({
    executablePath: CHROME,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--use-gl=swiftshader",
      "--enable-unsafe-swiftshader",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
    ],
  });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    recordVideo: { dir: tmpDir, size: { width, height } },
  });
  const page = await context.newPage();

  // Capture the recording lifecycle markers fired by useVideoPlayer.
  await page.addInitScript(() => {
    const w = globalThis as unknown as Record<string, unknown>;
    w.startRecording = async () => {
      w.__t0 = performance.now();
      w.__t0wall = Date.now();
    };
    w.stopRecording = () => {
      w.__tend = performance.now();
      w.__tendwall = Date.now();
    };
  });

  const recStartWall = Date.now();
  console.log(`[render] goto ${url}`);
  await page.goto(url, { waitUntil: "load", timeout: 60000 });

  // Wait for title scene to start (startRecording marker).
  await page.waitForFunction(() => (globalThis as unknown as Record<string, unknown>).__t0 !== undefined, undefined, {
    polling: 16,
    timeout: 30000,
  });
  const t0wall = (await page.evaluate(() => (globalThis as unknown as Record<string, unknown>).__t0wall)) as number;
  console.log(`[render] title started; recording full pass...`);

  // Wait for stopRecording marker (fires after the full 120s pass).
  await page.waitForFunction(() => (globalThis as unknown as Record<string, unknown>).__tend !== undefined, undefined, {
    polling: 50,
    timeout: maxWaitMs,
  });
  const timings = (await page.evaluate(() => ({
    t0: (globalThis as unknown as Record<string, unknown>).__t0,
    tend: (globalThis as unknown as Record<string, unknown>).__tend,
  }))) as { t0: number; tend: number };

  // Small tail buffer so the final frame is flushed.
  await page.waitForTimeout(700);

  await context.close();
  await browser.close();

  const files = readdirSync(tmpDir).filter((f) => f.endsWith(".webm"));
  if (!files.length) throw new Error("No webm produced");
  renameSync(join(tmpDir, files[0]), outPath);
  rmSync(tmpDir, { recursive: true, force: true });

  const offsetSec = (t0wall - recStartWall) / 1000;
  const loopMs = timings.tend - timings.t0;
  console.log(`[render] wrote ${outPath}`);
  console.log(`OFFSET_SEC=${offsetSec.toFixed(3)}`);
  console.log(`LOOP_MS=${loopMs.toFixed(1)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
