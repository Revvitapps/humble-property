// Renders the RevvedUp hero's still first frame from the live 3D scene, so the
// swap from still to 3D is invisible. Run after changing components/signature/scene.ts:
//   npm run build && npm run poster:make && npm run build
// Devices keep the old still for a while: rename the files (here and in
// components/signature/poster.tsx) when the picture changes noticeably.
// Requires Playwright (preinstalled in Revvit's cloud sessions).
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import sharp from "sharp";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(process.env.PLAYWRIGHT_PATH ?? "/opt/node22/lib/node_modules/playwright")); }

const port = process.env.CHECK_PORT ?? "3993";
const base = `http://127.0.0.1:${port}`;
const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "ignore" });
process.on("exit", () => server.kill("SIGTERM"));
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(base + "/robots.txt")).ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [name, width, height] of [["desktop", 1600, 900], ["phone", 720, 1560]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5 });
  await page.addInitScript(() => localStorage.setItem("hpig-3d", "on")); // draw without a graphics chip
  await page.goto(`${base}/revvedup`);
  await page.waitForSelector(".tour-stage[data-live][data-still=true]", { timeout: 60000 });
  await page.addStyleTag({ content: "body *{visibility:hidden!important}.tour-canvas{visibility:visible!important}" });
  await page.waitForTimeout(700); // the fade from the old still
  const file = `public/signature/poster-${name}.jpg`;
  const info = await sharp(await page.screenshot()).jpeg({ quality: 86, mozjpeg: true }).toFile(file);
  console.log(`${file} ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`);
  await page.close();
}
await browser.close();
server.kill("SIGTERM");
