// Renders the app icon (an original hard-hat drawing, no brand marks) to PNGs.
// Run once: node scripts/make-icons.mjs   (uses the preinstalled Playwright Chromium)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { fileURLToPath } from "node:url";
import path from "node:path";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/icons");
const icon = (pad) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#0B0B0B"/>
  <g transform="translate(256 270) scale(${pad}) translate(-256 -270)">
    <path d="M96 330c0-110 72-196 160-196s160 86 160 196z" fill="#F5B700"/>
    <rect x="232" y="120" width="48" height="86" rx="10" fill="#0B0B0B"/>
    <rect x="64" y="322" width="384" height="52" rx="24" fill="#F5B700"/>
  </g>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [["icon-192", 192, 1], ["icon-512", 512, 1], ["maskable-512", 512, 0.72], ["apple-touch-icon", 180, 0.9], ["favicon-32", 32, 1.1]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${icon(pad)}`);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
}
await browser.close();
console.log("icons written to", out);
