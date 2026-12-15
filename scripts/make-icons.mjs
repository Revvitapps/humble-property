// Builds the home-screen icons and the default share image from the
// recovered logo (public/brand/hpig-logo.png, sage on transparent) on the
// brand navy. Run with `npm run icons:make`.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const LOGO = "public/brand/hpig-logo.png";
const NAVY = { r: 18, g: 55, b: 75, alpha: 1 };

const logo = (width) => sharp(LOGO).resize({ width, kernel: sharp.kernel.lanczos3 }).png().toBuffer();

async function square(size, logoWidth, out) {
  await sharp({ create: { width: size, height: size, channels: 4, background: NAVY } })
    .composite([{ input: await logo(logoWidth), gravity: "centre" }])
    .png()
    .toFile(out);
}

await mkdir("public/pwa", { recursive: true });
// Regular icons: logo across ~78% of the tile.
await square(192, 150, "public/pwa/icon-192.png");
await square(512, 400, "public/pwa/icon-512.png");
await square(180, 140, "public/pwa/apple-touch-icon.png");
// Maskable: logo inside the central 80% safe circle (logo is wider than tall).
await square(192, 112, "public/pwa/icon-maskable-192.png");
await square(512, 300, "public/pwa/icon-maskable-512.png");
await square(48, 40, "app/icon.png");

// Default share image, 1200x630: logo left, tagline right, on navy.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#12374B"/>
  <rect x="0" y="600" width="1200" height="30" fill="#D0E39A"/>
  <text x="520" y="250" font-family="Helvetica, Arial, sans-serif" font-size="46" fill="#D0E39A">Professional Association &amp;</text>
  <text x="520" y="306" font-family="Helvetica, Arial, sans-serif" font-size="46" fill="#D0E39A">Business Operations Consulting</text>
  <text x="520" y="384" font-family="Helvetica, Arial, sans-serif" font-size="28" fill="#FFFFFF">Experience You Can Trust. Solutions That Work.</text>
  <text x="520" y="430" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="#B8C6CD">Northwest Florida · (850) 520-1280</text>
</svg>`;
await sharp(Buffer.from(svg))
  .composite([{ input: await logo(380), left: 80, top: 150 }])
  .png()
  .toFile("public/og-default.png");

console.log("Wrote public/pwa/*, app/icon.png and public/og-default.png");
