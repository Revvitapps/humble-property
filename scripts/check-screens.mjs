// Screenshots every main route at phone (390x844) and desktop (1440x900),
// fails on horizontal overflow, confirms the tab bar renders, then kills the
// network and confirms the offline fallback. Requires `npm run build` and
// Playwright (preinstalled in Revvit's cloud sessions; `npx playwright install chromium` elsewhere).
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require(process.env.PLAYWRIGHT_PATH ?? "/opt/node22/lib/node_modules/playwright"));
}

const port = process.env.CHECK_PORT ?? "3997";
const base = `http://127.0.0.1:${port}`;
const routes = ["/", "/services", "/services/interim-management", "/consult", "/software", "/team", "/contact", "/service-area", "/audit", "/privacy"];
const viewports = { phone: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };

const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "ignore" });
process.on("exit", () => server.kill("SIGTERM"));
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(base + "/robots.txt")).ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

await mkdir("shots", { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const failures = [];
for (const [name, viewport] of Object.entries(viewports)) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: name === "phone" ? 2 : 1, isMobile: name === "phone", hasTouch: name === "phone" });
  // The home intro layer plays once per session; these checks look at the pages under it.
  await context.addInitScript(() => { try { sessionStorage.setItem("hpig-intro", "1"); } catch {} });
  const page = await context.newPage();
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) failures.push(`${name} ${route}: horizontal overflow ${overflow}px`);
    if (!(await page.locator("nav.tab-bar").isVisible())) failures.push(`${name} ${route}: tab bar missing`);
    // Scroll through so lazy images load before the full-page capture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(300);
    const file = `shots/${name}${route === "/" ? "-home" : route.replaceAll("/", "-")}.png`;
    await page.screenshot({ path: file, fullPage: route === "/" || route === "/audit" });
  }
  // The property check: tick two gaps, capture the card that names the matching services.
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /out of town/i }).click();
  await page.getByRole("button", { name: /wear out the pool/i }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `shots/${name}-home-checked.png` });
  await page.locator(".check-card").screenshot({ path: `shots/${name}-home-answer.png` });
  // Ask helper.
  await page.getByRole("button", { name: /^Ask$/ }).click();
  await page.getByRole("button", { name: "What does it cost?" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${name}-ask.png` });
  await context.close();
}

// Offline: let the service worker install, then cut the network.
const ctx = await browser.newContext({ viewport: viewports.phone, isMobile: true });
const page = await ctx.newPage();
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.evaluate(async () => { await navigator.serviceWorker.ready; });
await page.reload({ waitUntil: "networkidle" });
await page.goto(base + "/team", { waitUntil: "networkidle" });
await ctx.setOffline(true);
await page.goto(base + "/team");
if (!(await page.getByRole("heading", { name: /understand your community/i }).isVisible())) failures.push("offline: visited page not served");
await page.goto(base + "/never-visited");
if (!(await page.getByText("No signal right now.").isVisible())) failures.push("offline: fallback page not served");
await page.screenshot({ path: "shots/phone-offline.png" });
await page.goto(base + "/consult");
if (!(await page.getByText("Who are you?").isVisible())) failures.push("offline: precached /consult not served");
await ctx.close();
await browser.close();
server.kill("SIGTERM");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`PASS screens: ${routes.length} routes x 2 viewports, no overflow, tab bar on every screen, offline fallback works. Screenshots in shots/.`);
