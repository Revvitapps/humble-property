// Boots the production build and requests every route, every link in the tab
// bar, More sheet and footer, the PWA files, the legacy Wix redirects and the
// lead pipeline. Requires `npm run build` first.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = process.env.CHECK_PORT ?? "3999";
const base = `http://127.0.0.1:${port}`;
const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "ignore" });
const stop = () => server.kill("SIGTERM");
process.on("exit", stop);
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(base + "/robots.txt")).ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const page = async (path, needles = []) => {
  const res = await fetch(base + path);
  assert.equal(res.status, 200, `${path} status`);
  const html = await res.text();
  for (const n of needles) assert.ok(html.includes(n), `${path} should contain ${JSON.stringify(n)}`);
  return html;
};
const redirect = async (from, to) => {
  const res = await fetch(base + from, { redirect: "manual" });
  assert.equal(res.status, 308, `${from} should 308`);
  assert.equal(new URL(res.headers.get("location"), base).pathname, to, `${from} target`);
};

try {
  const home = await page("/", ["Professional Association", "working as hard as you are", "Experience You Can Trust", "Concept prototype by"]);
  // Nav crawl: every internal link on the home page (tab bar, footer, cards) resolves.
  const links = [...new Set([...home.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]))].filter((l) => !l.startsWith("/_next") && !/\.(png|jpg|ico)$/.test(l));
  for (const l of [...links, "/service-area", "/audit", "/privacy", "/accessibility", "/contact"]) await page(l);
  const revved = await page("/revvedup", ["working as hard as you are", "Illustration, not a real property", "Our manager left and the season did not wait", "overview-tall.jpg", "Experience You Can Trust", "noindex"]);
  assert.match(revved, /role="switch"/, "version switch is on the page");
  assert.ok(!home.includes("/signature/"), "the standard home never asks for the RevvedUp poster");
  await page("/consult", ["Who are you?"]);
  await page("/software", ["One place to run the rentals.", "revv-stay-today", "revv-stay-demo.mp4", "Ask for a walkthrough", "TO CONFIRM"]);
  assert.equal((await fetch(base + "/video/revv-stay-demo.mp4")).headers.get("content-type"), "video/mp4", "demo video is served");
  await page("/service-area", ["Map of Northwest Florida showing the six counties served", "Gulf of Mexico", "Escambia"]);
  await page("/team", ["April Knight", "Phillip Tracy", "Hailey McCullough"]);
  await page("/audit", ["Today vs. the new site", "Try it"]);
  for (const s of ["community-association-consulting", "remote-support", "interim-management", "business-operations", "pool-property", "technology-systems"]) {
    await page(`/services/${s}`, ["Book a free consultation", "PLACEHOLDER"]);
  }
  await page("/manifest.webmanifest", ['"Humble Property"', "maskable"]);
  await page("/offline.html", ["No signal", "tel:+18505201280"]);
  await page("/sw.js", ["hpig-static"]);
  assert.equal((await fetch(base + "/sw.js")).headers.get("cache-control"), "no-cache", "sw.js must not be cached");
  const robots = await (await fetch(base + "/robots.txt")).text();
  assert.match(robots, /Disallow: \//, "prototype must stay unindexed");
  assert.match(home, /noindex/, "pages carry noindex until launch");

  for (const [from, to] of [["/blank", "/team"], ["/projects", "/services"], ["/portfolio-collections/my-portfolio", "/services"], ["/portfolio-collections/my-portfolio/project-title-4", "/services"], ["/privacy-policy", "/privacy"], ["/accessibility-statement", "/accessibility"]]) await redirect(from, to);

  assert.equal((await fetch(base + "/services/nope")).status, 404);
  const bad = await fetch(base + "/api/pipeline", { method: "POST", body: JSON.stringify({ name: "" }) });
  assert.equal(bad.status, 422);
  const ok = await fetch(base + "/api/pipeline", { method: "POST", body: JSON.stringify({ source: "consult", name: "Route Check", phone: "555-0100" }) });
  assert.equal(ok.status, 200);

  console.log(`PASS routes: ${links.length} linked paths, 6 service pages, PWA files, 6 Wix redirects, 404, pipeline validation, noindex.`);
} finally {
  stop();
}
