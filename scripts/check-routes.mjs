// Boots the production build and requests every route, every link in the tab
// bar, More sheet and footer, the PWA files, the legacy Wix redirects and the
// lead pipeline. Requires `npm run build` first.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = process.env.CHECK_PORT ?? "3999";
const base = `http://127.0.0.1:${port}`;
const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "ignore", env: { ...process.env, RESEND_API_KEY: "" } });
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
  const revved = await page("/revvedup", ["working as hard as you are", "Our manager left and the season did not wait", "film-tall.jpg", "Experience You Can Trust", "noindex"]);
  assert.match(revved, /role="switch"/, "version switch is on the page");
  assert.ok(!home.includes("/signature/"), "the standard home never asks for the RevvedUp poster");
  await page("/consult", ["Who are you?"]);
  await page("/software", ["One place to run the rentals.", "revv-stay-today", "revv-stay-demo.mp4", "Ask for a walkthrough", "TO CONFIRM"]);
  assert.equal((await fetch(base + "/video/revv-stay-demo.mp4")).headers.get("content-type"), "video/mp4", "demo video is served");
  for (const p of ["/services", "/service-area"]) assert.ok(!(await page(p)).includes("/signature/"), `the standard ${p} never asks for the RevvedUp film`);
  await page("/service-area", ["Map of Northwest Florida showing the six counties served", "Gulf of Mexico", "Escambia"]);
  await page("/team", ["April Knight", "Phillip Tracy", "Hailey McCullough"]);
  await page("/audit", ["Today vs. the new site", "Try it"]);
  for (const s of ["community-association-consulting", "remote-support", "interim-management", "business-operations", "pool-property", "technology-systems"]) {
    const plain = await page(`/services/${s}`, ["Book a free consultation", "PLACEHOLDER"]);
    assert.ok(!plain.includes("/signature/"), "the standard service pages never ask for the RevvedUp film");
    await page(`/revvedup/services/${s}`, ["Book a free consultation", "PLACEHOLDER", "-tall.jpg", "noindex"]);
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

  // The property report emails: previews only until all three settings are present, and nothing typed gets in as markup.
  await page("/revvedup/report", ["Your property report", "noindex"]);
  await page("/revvedup/software", ["The Cloud Workforce.", "Watch the video", "tcw-accounting", "One place to run the rentals.", "TO CONFIRM", "noindex"]);
  for (const f of ["cloud-workforce.mp4", "cloud-workforce-small.mp4", "cloud-workforce.vtt"]) assert.equal((await fetch(`${base}/video/${f}`, { method: "HEAD" })).status, 200, `${f} is served`);
  await page("/revvedup/services", ["Practical help, for boards and businesses", "overview-tall.jpg", "noindex"]);
  const area = await page("/revvedup/service-area", ["Map of Northwest Florida showing the six counties served", "data-tour", "noindex"]);
  assert.ok(!String(area).includes("/signature/"), "no film on the service area page");
  const report = (body) => fetch(base + "/api/report", { method: "POST", body: JSON.stringify(body) });
  const answers = { gaps: ["pool-property", "nope"], who: "Condominium board", place: "Bay County", open: ["Who watches the pool chemistry?", "<b>made up</b>"], name: "<i>Route</i> Check", property: "", email: "route@example.com" };
  const said = await (await report(answers)).json();
  assert.equal(said.sent, false, "no report email is sent without its settings");
  assert.match(said.preview.visitor.html, /Who watches the pool chemistry\?/);
  assert.ok(!/<i>|made up/.test(said.preview.visitor.html + said.preview.team.html), "typed markup and unknown answers stay out of the emails");
  for (const bad of [{ gaps: [] }, { email: "nope" }, { name: "" }, { name: "see www.example.com" }]) assert.equal((await report({ ...answers, ...bad })).status, 422);

  console.log(`PASS routes: ${links.length} linked paths, 6 service pages, PWA files, 6 Wix redirects, 404, pipeline validation, noindex.`);
} finally {
  stop();
}
