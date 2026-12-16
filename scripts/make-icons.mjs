// Builds the home-screen icons and the default share image from the
// recovered logo (public/brand/hpig-logo.png, sage on transparent) on the
// brand navy. Run with `npm run icons:make`.
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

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
// Maskable: logo inside the central 80% safe circle (logo is wider than tall).
await square(192, 112, "public/pwa/icon-maskable-192.png");
await square(512, 300, "public/pwa/icon-maskable-512.png");
// Favicon: the house mark alone, redrawn as vector with heavier strokes so it
// stays readable at 16 px (the full logo with its wordmark turns to mud there).
// Geometry is traced from the logo: roof, two walls, cross, ground arc.
const mark = (stroke, fill = "#E9FFAE") => `
  <g fill="none" stroke="${fill}" stroke-width="${stroke}" stroke-linejoin="miter" stroke-miterlimit="6">
    <path d="M316 262 L593 36 L870 262"/>
    <path d="M366 236 V470 M820 236 V470" stroke-linecap="butt"/>
    <path d="M593 160 V452 M496 254 H690"/>
  </g>
  <path fill="${fill}" d="M150 528 Q593 372 1036 528 Q593 ${452 + stroke * 0.45} 150 528 Z"/>`;
// Mark box is roughly x 150-1036, y 0-530; centre it in a 1186 square.
const tile = (stroke, radius, scale = 0.86) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1186 1186">
  <rect width="1186" height="1186" rx="${radius}" fill="#12374B"/>
  <g transform="translate(593 593) scale(${scale}) translate(-593 -282)">${mark(stroke)}</g>
</svg>`;
await writeFile("public/icon.svg", tile(74, 220));
const png = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png().toBuffer();
// .ico holding 16, 32 and 48 px PNGs; the smallest gets the heaviest strokes.
const sizes = [[16, tile(92, 170, 1.04)], [32, tile(84, 200, 0.94)], [48, tile(74, 220)]];
const imgs = await Promise.all(sizes.map(([n, svg]) => png(svg, n)));
const head = Buffer.alloc(6 + 16 * imgs.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(imgs.length, 4);
let offset = head.length;
imgs.forEach((img, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(sizes[i][0], at);
  head.writeUInt8(sizes[i][0], at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(img.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += img.length;
});
await writeFile("public/favicon.ico", Buffer.concat([head, ...imgs]));
// Apple touch icon: same mark, square corners (iOS rounds them itself).
await writeFile("public/pwa/apple-touch-icon.png", await png(tile(58, 0), 180));

// Share image, 1200x630. Chat apps often crop previews to a centre square, so
// everything sits inside the middle 630 px: logo, then three short lines.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#12374B"/>
  <rect x="0" y="616" width="1200" height="14" fill="#D0E39A"/>
  <g font-family="Inter, Helvetica, Arial, sans-serif" text-anchor="middle">
    <text x="600" y="456" font-size="33" font-weight="500" fill="#FFFFFF">Association &amp; Business</text>
    <text x="600" y="500" font-size="33" font-weight="500" fill="#FFFFFF">Operations Consulting</text>
    <text x="600" y="558" font-size="25" fill="#B8C6CD" letter-spacing="1">Northwest Florida</text>
  </g>
</svg>`;
await sharp(Buffer.from(svg))
  .composite([{ input: await logo(390), left: 405, top: 44 }])
  .png()
  .toFile("public/og-share.png");

console.log("Wrote public/pwa/*, public/icon.svg, public/favicon.ico and public/og-share.png");
