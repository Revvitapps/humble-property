// Accessibility audit. Serves the production build and runs axe-core over each
// page type in jsdom. Layout-dependent rules (contrast, target size) cannot run
// without a real browser and are checked by hand; everything else is enforced
// here. Requires `npm run build` first. Run with `npm run check:a11y`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";

const axeSource = readFileSync("node_modules/axe-core/axe.min.js", "utf8");

const port = process.env.CHECK_PORT ?? "3996";
const base = `http://127.0.0.1:${port}`;
const paths = ["/", "/services", "/services/interim-management", "/consult", "/team", "/contact", "/service-area", "/audit", "/privacy", "/accessibility"];

// Needs a browser to measure: checked manually against the design tokens.
const layoutRules = { "color-contrast": { enabled: false }, "target-size": { enabled: false } };

const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: ["ignore", "pipe", "pipe"] });
const stop = () => server.kill("SIGTERM");
process.on("exit", stop);

try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + "/robots.txt")).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }

  let checks = 0;
  const failures = [];
  for (const path of paths) {
    const res = await fetch(base + path);
    const html = await res.text();
    const virtualConsole = new VirtualConsole(); // swallow jsdom CSS parse noise
    const dom = new JSDOM(html, { url: base + path, pretendToBeVisual: true, runScripts: "outside-only", virtualConsole });
    const { window } = dom;
    window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    window.eval(axeSource);
    const results = await window.axe.run(window.document, { resultTypes: ["violations"], rules: layoutRules });
    checks += results.passes.length + results.violations.length;
    for (const v of results.violations) {
      failures.push(`${path}: ${v.id} (${v.impact}) — ${v.help}\n    ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 120)).join("\n    ")}`);
    }
    dom.window.close();
  }

  // Contrast: axe needs a real browser to measure, so check the token pairs the
  // design actually uses. Ratios follow WCAG 2.1 (4.5:1 body, 3:1 large text).
  const hex = (c) => c.replace("#", "").match(/../g).map((h) => parseInt(h, 16));
  const luminance = (c) =>
    hex(c)
      .map((v) => v / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => {
    const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const blend = (fg, bg, alpha) => "#" + hex(fg).map((v, i) => Math.round(v * alpha + hex(bg)[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("");

  // Brand tokens from app/globals.css.
  const navy = "#12374b", ink = "#0c2735", sage = "#d0e39a", glow = "#e9ffae", deep = "#4f6b1f";
  const paper = "#f5f7ef", white = "#ffffff", mist = "#b8c6cd", slate = "#5a6e78", soft = "#1b4760";
  const pairs = [
    ["headline sage on navy", sage, navy, 4.5],
    ["body white on navy", white, navy, 4.5],
    ["muted mist on navy", mist, navy, 4.5],
    ["muted mist on footer ink", mist, ink, 4.5],
    ["body navy on paper", navy, paper, 4.5],
    ["body navy on white", navy, white, 4.5],
    ["muted slate on paper", slate, paper, 4.5],
    ["muted slate on white", slate, white, 4.5],
    ["eyebrow sage-deep on paper", deep, paper, 4.5],
    ["eyebrow sage-deep on white", deep, white, 4.5],
    ["sage button label", navy, sage, 4.5],
    ["sage button hover", navy, glow, 4.5],
    ["navy button label", white, navy, 4.5],
    ["navy button hover", white, soft, 4.5],
    ["county tile", white, soft, 4.5],
    ["county tile caption", mist, soft, 4.5],
    ["tab label", mist, ink, 4.5],
    ["active tab", sage, ink, 4.5],
    ["offline banner", navy, glow, 4.5],
    ["hero eyebrow glow on navy shade", glow, navy, 4.5],
    ["placeholder tag", "#5c4400", "#fdeeb0", 4.5],
    ["Revvit credit", "#c6f94d", ink, 4.5],
    ["focus ring sage-deep on paper (non-text)", deep, paper, 3],
    ["focus ring sage on navy (non-text)", sage, navy, 3],
  ];
  for (const [name, fg, bg, min] of pairs) {
    const r = ratio(fg, bg);
    checks++;
    if (r < min) failures.push(`contrast: ${name} is ${r.toFixed(2)}:1, needs ${min}:1 (${fg} on ${bg})`);
  }

  if (failures.length) {
    console.error("Accessibility violations:\n" + failures.join("\n"));
    assert.fail(`${failures.length} accessibility violation(s)`);
  }
  console.log(`PASS a11y: no axe violations across ${paths.length} page types, and ${pairs.length} design colour pairs meet WCAG contrast (${checks} checks).`);
} finally {
  stop();
}
