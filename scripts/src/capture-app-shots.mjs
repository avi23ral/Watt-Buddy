import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME =
  process.env.CHROME_PATH ||
  "/nix/store/0n9rl5l9syy808xi9bk4f6dhnfrvhkww-playwright-browsers-chromium/chromium-1080/chrome-linux/chrome";

const DOMAIN = process.env.REPLIT_DEV_DOMAIN;
if (!DOMAIN) throw new Error("REPLIT_DEV_DOMAIN not set");
const BASE = `https://${DOMAIN}`;

const ALL_PERSONAS = [
  { key: "thabo", email: "thabo.demo@sunpay.local" },
  { key: "naledi", email: "naledi.demo@sunpay.local" },
  { key: "sipho", email: "sipho.demo@sunpay.local" },
];
const FILTER = (process.env.PERSONAS || "").split(",").map((s) => s.trim()).filter(Boolean);
const PERSONAS = FILTER.length ? ALL_PERSONAS.filter((p) => FILTER.includes(p.key)) : ALL_PERSONAS;

const ROUTES = [
  { name: "home", path: "/" },
  { name: "value-flow", path: "/value-flow" },
  { name: "ladder", path: "/ladder" },
  { name: "partners", path: "/partners" },
];

const OUT_ROOT = "artifacts/sunpay-demo/public/app-shots";

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"],
  });

  for (const persona of PERSONAS) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await context.addInitScript(() => {
      const nuke = () => {
        document.querySelectorAll("#replit-dev-banner").forEach((el) => el.remove());
      };
      const start = () => {
        nuke();
        const css = "#replit-dev-banner,.banner-text,.banner-link{display:none!important}";
        const s = document.createElement("style");
        s.textContent = css;
        (document.head || document.documentElement).appendChild(s);
        new MutationObserver(nuke).observe(document.documentElement, { childList: true, subtree: true });
      };
      if (document.documentElement) start();
      else document.addEventListener("DOMContentLoaded", start);
    });

    const loginRes = await context.request.post(`${BASE}/api/dev/persona-login`, {
      data: { email: persona.email },
      headers: { "content-type": "application/json" },
    });
    if (!loginRes.ok()) {
      throw new Error(`login failed for ${persona.key}: ${loginRes.status()} ${await loginRes.text()}`);
    }
    console.log(`[capture] logged in ${persona.key}`);

    const page = await context.newPage();
    const dir = join(OUT_ROOT, persona.key);
    mkdirSync(dir, { recursive: true });

    for (const route of ROUTES) {
      try {
        await page.goto(`${BASE}${route.path}`, { waitUntil: "load", timeout: 60000 });
        await page.waitForTimeout(3500);
        await page.evaluate(() => {
          document.querySelectorAll("#replit-dev-banner").forEach((el) => el.remove());
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(300);
        const file = join(dir, `${route.name}.png`);
        await page.screenshot({ path: file, fullPage: true });
        const dim = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
        console.log(`[capture] ${persona.key}/${route.name}.png  ${dim.w}x${dim.h}`);
      } catch (err) {
        console.error(`[capture] FAILED ${persona.key}/${route.name}: ${err}`);
      }
    }

    await context.close();
  }

  await browser.close();
  console.log("[capture] done");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
