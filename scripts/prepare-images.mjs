// Turns the recovered Wix originals into web-sized photos in public/photos.
// Usage: node scripts/prepare-images.mjs <folder with hpig-* originals>
// Originals were saved from static.wixstatic.com on 2026-12-15 (see
// docs/recovered/humblepropertyintegritygroup-2026-12-15/README.md).
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const src = process.argv[2] ?? "docs/recovered/humblepropertyintegritygroup-2026-12-15/assets";
const jobs = [
  ["hpig-hero-beach.jpg", "coast-aerial.jpg", 2400],
  ["hpig-stock-2125170844.jpg", "gated-entry.jpg", 2000],
  ["hpig-stock-622634448.jpg", "neighborhood-aerial.jpg", 2000],
  ["hpig-april-knight.jpg", "team/april-knight.jpg", 1000],
  ["hpig-team-cricket-kennedy.jpg", "team/cricket-kennedy.jpg", 800],
  ["hpig-team-katrina-schlumpf.jpg", "team/katrina-schlumpf.jpg", 800],
  ["hpig-team-tiffany-aral.jpg", "team/tiffany-aral.jpg", 800],
  ["hpig-team-hailey-mccullough.jpg", "team/hailey-mccullough.jpg", 800],
  ["hpig-team-phillip-tracy.jpg", "team/phillip-tracy.jpg", 800],
];
await mkdir("public/photos/team", { recursive: true });
for (const [input, output, width] of jobs) {
  await sharp(path.join(src, input))
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join("public/photos", output));
  console.log("wrote public/photos/" + output);
}
// Logo: trim the transparent margin, keep a 1200px master.
await sharp(path.join(src, "hpig-logo.png")).trim().resize({ width: 1200 }).png().toFile("public/brand/hpig-logo.png");
console.log("wrote public/brand/hpig-logo.png");
