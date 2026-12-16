// Renders video/software-film/film.html to public/video/software-film.mp4 and a
// poster. The film is a pure function of time, so each frame is a screenshot.
// Needs ffmpeg on the PATH. Run: node scripts/render-film.mjs
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(process.env.PLAYWRIGHT_PATH ?? "/opt/node22/lib/node_modules/playwright")); }
const fps = 30;
const src = pathToFileURL(path.resolve("video/software-film/film.html")).href;
const out = "public/video/software-film.mp4";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(src);
await page.evaluate(() => document.fonts.ready);
const duration = await page.evaluate(() => window.DURATION);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], { stdio: ["pipe", "inherit", "inherit"] });
for (let f = 0; f < duration * fps; f++) {
  await page.evaluate((t) => window.render(t), f / fps);
  const shot = await page.screenshot({ type: "jpeg", quality: 92 });
  if (!ff.stdin.write(shot)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await page.evaluate(() => window.render(15.9));
await page.screenshot({ path: "public/video/software-film-poster.jpg", type: "jpeg", quality: 82 });
for (const t of process.env.FILM_PROOF ? [12, 17, 26, 40, 46] : []) { await page.evaluate((x) => window.render(x), t); await page.screenshot({ path: `/tmp/film-${t}.jpg`, type: "jpeg", quality: 60, clip: { x: 0, y: 0, width: 1920, height: 1080 } }); }
await browser.close();
console.log(`Rendered ${duration}s at ${fps} fps to ${out}`);
