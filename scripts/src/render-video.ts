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
// Slow-motion record factor. The headless swiftshader compositor cannot paint
// the heavy phone-scroll + framer-motion scenes fast enough at real-time, so
// captured frames lag the scene state and accumulate drift (the outro paints
// ~6s late). Running the app in slow-motion gives the renderer more wall-clock
// budget per frame; finalize-demo.mjs speeds the video back up with setpts so
// the separately-built audio stays aligned. Defaults to 1 (no scaling).
const SLOW = Number(process.env.RENDER_SLOW || "1");
const maxWaitMs = Number(
  process.env.RENDER_MAX_WAIT_MS || String(120000 * SLOW + 40000),
);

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

  page.on("pageerror", (e) => console.log("[page-error]", e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(`[page-${m.type()}]`, m.text());
  });

  // tsx/esbuild injects a `__name` keep-names helper into serialized functions,
  // but that helper is undefined in the page (causing "__name is not defined").
  // Define it via a raw-string init script (raw strings aren't esbuild-processed)
  // so the typed addInitScript below can reference it safely.
  await page.addInitScript({
    content: "globalThis.__name = globalThis.__name || function (f) { return f; };",
  });

  // Install a virtual slow-motion clock (when SLOW > 1) and capture the
  // recording lifecycle markers fired by useVideoPlayer. The markers
  // deliberately use the *real* (unscaled) clock so OFFSET_SEC and LOOP_MS
  // measure true wall time, while the app's setTimeout / rAF / performance.now
  // are scaled so every scene, beat, and framer-motion tween runs SLOW× slower.
  await page.addInitScript((slow: number) => {
    const w = globalThis as unknown as {
      setTimeout: (fn: (...a: unknown[]) => void, d?: number, ...a: unknown[]) => unknown;
      setInterval: (fn: (...a: unknown[]) => void, d?: number, ...a: unknown[]) => unknown;
      requestAnimationFrame: (cb: (t: number) => void) => unknown;
      performance: { now: () => number };
      Date: { now: () => number };
      [key: string]: unknown;
    };
    const realPerfNow = w.performance.now.bind(w.performance);
    const realDateNow = w.Date.now.bind(w.Date);
    const t0 = realPerfNow();
    const scaledNow = () => t0 + (realPerfNow() - t0) / slow;

    // Define markers FIRST so they exist even if the scaling block below throws.
    w.startRecording = async () => {
      w.__t0 = realPerfNow();
      w.__t0wall = realDateNow();
    };
    w.stopRecording = () => {
      w.__tend = realPerfNow();
      w.__tendwall = realDateNow();
    };

    if (slow !== 1) {
      try {
        const _setTimeout = w.setTimeout.bind(w);
        const _setInterval = w.setInterval.bind(w);
        const _raf = w.requestAnimationFrame.bind(w);
        w.setTimeout = (fn: (...a: unknown[]) => void, d?: number, ...a: unknown[]) =>
          _setTimeout(fn, (d || 0) * slow, ...a);
        w.setInterval = (fn: (...a: unknown[]) => void, d?: number, ...a: unknown[]) =>
          _setInterval(fn, (d || 0) * slow, ...a);
        w.requestAnimationFrame = (cb: (t: number) => void) =>
          _raf(() => cb(scaledNow()));
        Object.defineProperty(w.performance, "now", {
          configurable: true,
          writable: true,
          value: scaledNow,
        });
      } catch (e) {
        console.error("[slowmo-setup-failed]", (e as Error).message);
      }
    }
  }, SLOW);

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
