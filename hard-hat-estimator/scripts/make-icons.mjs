// Renders the app icons and the social preview image (og.png) using the
// Hard Hat Facts hard hat from the "Gear We Use" page. Run: npm run icons
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { readFileSync } from "node:fs";
const font = (f) => `data:font/woff2;base64,${readFileSync(path.resolve("node_modules/@fontsource", f)).toString("base64")}`;
const { chromium } = createRequire(import.meta.url)("playwright");

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public");
const HAT = `<ellipse cx="60" cy="84" rx="56" ry="8" fill="#111" opacity=".25"/>
<path d="M14 76 Q14 28 60 24 Q106 28 106 76 Z" fill="#111"/>
<path d="M18 74 Q20 32 60 28 Q100 32 102 74 Z" fill="#ffd23f"/>
<path d="M52 28 Q60 22 68 28 L66 72 L54 72 Z" fill="#e0a400"/>
<path d="M30 44 Q40 34 52 32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
<rect x="4" y="72" width="112" height="12" rx="6" fill="#111"/>
<rect x="8" y="73" width="104" height="8" rx="4" fill="#e0a400"/>`;
const STRIPE = `<pattern id="hz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="28" fill="#111"/><rect x="14" width="14" height="28" fill="#F5B700"/></pattern>`;

const icon = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${STRIPE}</defs>
  <rect width="512" height="512" fill="#F5B700"/>
  <rect y="${512 - 60 * scale}" width="512" height="${60 * scale + 1}" fill="url(#hz)"/>
  <g transform="translate(256 ${236}) scale(${3.3 * scale}) translate(-60 -54)">${HAT}</g></svg>`;

const og = `<!doctype html><html><head><style>
@font-face{font-family:Anton;src:url("${font("anton/files/anton-latin-400-normal.woff2")}")}
@font-face{font-family:Archivo;font-weight:700;src:url("${font("archivo/files/archivo-latin-700-normal.woff2")}")}
body{margin:0;width:1200px;height:630px;background:#F5B700;position:relative;font-family:Archivo;color:#111;overflow:hidden}
.s{position:absolute;left:0;right:0;bottom:0;height:34px;background:repeating-linear-gradient(-45deg,#111 0 20px,#F5B700 20px 40px)}
h1{font-family:Anton;font-weight:400;font-size:128px;line-height:1;margin:0;text-transform:uppercase}
.w{position:absolute;left:80px;top:96px}
p{font-size:36px;font-weight:700;margin:22px 0 0;max-width:640px;line-height:1.25}
.pill{display:inline-block;margin-top:26px;background:#111;color:#F5B700;padding:10px 22px;border-radius:999px;font-size:30px;font-weight:700}
svg{position:absolute;right:70px;top:120px;width:360px}
</style></head><body><div class="w"><h1>Hard Hat<br>Estimator</h1><p>Free material lists, costs &amp; bids for your next job.</p><span class="pill">@hardhat9956</span></div>
<svg viewBox="0 0 120 96">${HAT}</svg><div class="s"></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, scale] of [["icon-192", 192, 1], ["icon-512", 512, 1], ["maskable-512", 512, 0.78], ["apple-touch-icon", 180, 0.92], ["favicon-32", 32, 1.15]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${icon(scale)}`);
  await page.screenshot({ path: path.join(pub, "icons", `${name}.png`) });
}
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(og);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(pub, "og.png") });
await browser.close();
console.log("icons + og.png written");
