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
    if (route === "/software" && !(await page.locator(".demo video").evaluate((v) => v.getBoundingClientRect().height > 100 && getComputedStyle(v).opacity === "1" && getComputedStyle(v).position === "static"))) failures.push(`${name} /software: the demo video is not showing`);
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
  // The version switch, and the RevvedUp film, playing and still.
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  if (requests.some((u) => u.includes("/signature/") || u.includes("poster-"))) failures.push(`${name} /: standard home asked for RevvedUp files`);
  await page.getByRole("switch", { name: "RevvedUp" }).click();
  await page.waitForURL("**/revvedup");
  await page.waitForSelector(".film video[data-live]", { timeout: 15000 }); // it plays without being touched
  await page.screenshot({ path: `shots/${name}-revvedup-start.png` });
  // It never rests: still running with the mouse over the words, and round the join of the loop.
  const at = () => page.evaluate(() => { const v = document.querySelector(".film video"); return [v.currentTime, v.paused, v.duration]; });
  await page.locator(".film-hero h1").hover();
  await page.evaluate(() => { const v = document.querySelector(".film video"); v.currentTime = v.duration - 0.5; });
  await page.waitForTimeout(2500);
  const [now, stopped, length] = await at();
  if (stopped || now > length - 0.5 || now < 0.2) failures.push(`${name} /revvedup: film did not run round its loop (${now} of ${length})`);
  await page.getByRole("button", { name: "Pause the film" }).click();
  await page.waitForTimeout(300);
  if (!(await at())[1]) failures.push(`${name} /revvedup: pause did not stop the film`);
  await page.getByRole("button", { name: /wear out the pool/i }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `shots/${name}-revvedup-end.png` });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (wide > 0) failures.push(`${name} /revvedup: horizontal overflow ${wide}px`);
  // The property report: three taps, the report, the two email previews, then the form already filled in.
  const wider = async (where) => { const by = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (by > 0) failures.push(`${name} ${where}: horizontal overflow ${by}px`); };
  await page.locator(".check-card").getByRole("link", { name: "Build my property report" }).click();
  await page.waitForURL("**/revvedup/report?gaps=pool-property");
  await page.getByRole("button", { name: "Condominium board" }).click();
  await page.getByRole("button", { name: "Walton County" }).click();
  await page.getByRole("button", { name: /pool chemistry/ }).click();
  await wider("report steps");
  await page.getByRole("button", { name: "Show my report" }).click();
  await page.reload({ waitUntil: "networkidle" }); // the address holds the answers
  await page.locator(".report-sheet").getByText("Who watches the pool chemistry?").waitFor();
  await page.getByRole("button", { name: "Email my report" }).click();
  if (!(await page.getByRole("alert").filter({ hasText: "working email" }).isVisible())) failures.push(`${name} report: empty email form was not caught`);
  await page.getByLabel("Your name").fill("Screen Check");
  await page.getByLabel("Email", { exact: true }).fill("screen@example.com");
  await page.getByRole("button", { name: "Email my report" }).click();
  await page.getByText("Preview only: nothing was sent.").waitFor();
  await wider("report");
  await page.screenshot({ path: `shots/${name}-revvedup-report.png`, fullPage: true });
  await page.locator(".report-next").getByRole("link", { name: "Request a free consultation" }).click();
  await page.waitForURL("**/consult?service=pool-property&who=Condominium+board&county=Walton+County");
  if (!(await page.getByRole("radio", { name: "Condominium board" }).isChecked())) failures.push(`${name} consult: answers from the report did not arrive`);
  // Every service page: its own scene playing, and the switch leads there and back.
  await page.getByRole("link", { name: "Services", exact: true }).click();
  await page.waitForURL(`${base}/revvedup/services`);
  await page.waitForSelector('.film video[data-live][src*="/overview-"]', { timeout: 15000 });
  await page.waitForTimeout(700);
  if ((await page.locator(".service-row").first().boundingBox()).y > page.viewportSize().height * 0.85) failures.push(`${name} /revvedup/services: the list starts too far down`);
  await wider("services");
  await page.screenshot({ path: `shots/${name}-revvedup-services.png` });
  await page.locator(".service-row").first().click();
  await page.waitForURL("**/revvedup/services/community-association-consulting");
  for (const [slug, scene] of [["community-association-consulting", "association"], ["remote-support", "remote"], ["interim-management", "interim"], ["business-operations", "business"], ["pool-property", "pool"], ["technology-systems", "software"]]) {
    await page.goto(`${base}/revvedup/services/${slug}`);
    await page.waitForSelector(`.film video[data-live][src*="/${scene}-"]`, { timeout: 15000 });
    await wider(slug);
    await page.screenshot({ path: `shots/${name}-revvedup-${scene}.png` });
  }
  await page.getByRole("switch", { name: "RevvedUp" }).click();
  await page.waitForURL(`${base}/services/technology-systems`);
  await page.getByRole("switch", { name: "RevvedUp" }).click();
  await page.waitForURL("**/revvedup/services/technology-systems");
  // Software page: April's video opens with its sound, and closing it stops it. Both videos are on the page.
  for (const [path, shot] of [["/revvedup/services/technology-systems", "-revvedup-technology"], ["/revvedup/software", "-revvedup-software"]]) {
    await page.goto(`${base}${path}`);
    await page.waitForSelector('.film video[data-live][src*="/software-"]', { timeout: 15000 });
    await wider(path);
    await page.screenshot({ path: `shots/${name}${shot}.png` });
    await page.getByRole("button", { name: /Watch the video/ }).click();
    await page.waitForFunction(() => document.querySelector(".watch video")?.currentTime > 1, null, { timeout: 15000 });
    if (await page.locator(".watch video").evaluate((v) => v.muted)) failures.push(`${name} ${path}: the video opened muted`);
    await page.screenshot({ path: `shots/${name}${shot}-video.png` });
    await page.getByRole("button", { name: "Close the video" }).click();
    await page.locator(".watch video").waitFor({ state: "detached", timeout: 3000 }).catch(() => failures.push(`${name} ${path}: closing did not stop the video`));
  }
  if ((await page.locator(".demo video").evaluate((v) => getComputedStyle(v).opacity)) !== "1") failures.push(`${name} /revvedup/software: the Revv Stay demo is not showing`);
  // Service area: no film, the counties light up in turn, and touching one takes over.
  await page.locator("footer .fmap").click();
  await page.waitForURL("**/revvedup/service-area");
  await page.waitForSelector('.smap[data-seen="true"]');
  const county = (n) => page.locator(".smap-counties path").nth(n).evaluate((el) => getComputedStyle(el).fill);
  await page.waitForFunction(() => getComputedStyle(document.querySelectorAll(".smap-counties path")[3]).fill === "rgb(208, 227, 154)", null, { timeout: 9000 });
  if ((await county(0)) === (await county(3))) failures.push(`${name} /revvedup/service-area: the counties are not lit one at a time`);
  await wider("service-area");
  await page.screenshot({ path: `shots/${name}-revvedup-area.png` });
  await page.getByRole("button", { name: "Bay County" }).click();
  if ((await page.locator(".smap").getAttribute("data-tour")) !== "done") failures.push(`${name} /revvedup/service-area: choosing a county did not end the tour`);
  if (await page.locator(".film").count()) failures.push(`${name} /revvedup/service-area: should carry no film`);
  await page.getByRole("link", { name: "Team", exact: true }).click();
  await page.waitForURL("**/team");
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await page.waitForURL("**/revvedup"); // Home stays RevvedUp while the switch is on
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "networkidle" });
  if ((await page.locator(".film-hero .gap:visible").count()) !== 6) failures.push(`${name} /revvedup: reduced motion should list all six gaps`);
  if (await page.locator(".film video").count()) failures.push(`${name} /revvedup: film loaded under reduced motion`);
  await page.screenshot({ path: `shots/${name}-revvedup-still.png`, fullPage: true });
  await page.emulateMedia({ reducedMotion: null });
  await page.getByRole("switch", { name: "RevvedUp" }).click();
  await page.waitForURL(base + "/");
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
await page.goto(base + "/revvedup", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await ctx.setOffline(true);
await page.goto(base + "/revvedup");
if (!(await page.getByRole("heading", { level: 1 }).isVisible())) failures.push("offline: RevvedUp page not served");
if (!(await page.evaluate(() => document.querySelector(".film-still").decode().then(() => true, () => false)))) failures.push("offline: RevvedUp still not served");
await page.screenshot({ path: "shots/phone-revvedup-offline.png" });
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
