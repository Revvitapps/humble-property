// Launch-readiness SEO checks on the production build: one h1, a title and
// description of sane length, a canonical, Open Graph image, JSON-LD on home,
// and a sitemap that lists only real pages. Requires `npm run build` first.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = process.env.CHECK_PORT ?? "3995";
const base = `http://127.0.0.1:${port}`;
const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "ignore" });
process.on("exit", () => server.kill("SIGTERM"));
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(base + "/robots.txt")).ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
assert.ok(urls.length >= 14, "sitemap lists every page");
const problems = [];
for (const path of urls) {
  const res = await fetch(base + path);
  if (res.status !== 200) { problems.push(`${path}: status ${res.status}`); continue; }
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) problems.push(`${path}: ${h1s} h1 elements`);
  if (title.length < 10 || title.length > 95) problems.push(`${path}: title length ${title.length}`);
  if (desc.length < 50 || desc.length > 200) problems.push(`${path}: description length ${desc.length}`);
  if (!html.includes('rel="canonical"')) problems.push(`${path}: no canonical`);
  if (!html.includes('property="og:image"')) problems.push(`${path}: no og:image`);
}
const home = await (await fetch(base + "/")).text();
assert.ok(home.includes('"@type":"ProfessionalService"'), "home has ProfessionalService JSON-LD");
server.kill("SIGTERM");
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`PASS seo: ${urls.length} sitemap pages each with one h1, title, description, canonical and OG image; JSON-LD on home.`);
