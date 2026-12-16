#!/usr/bin/env node
// Post a TikTok photo carousel through Zernio with TikTok's recommended (trending) music.
// Kai, Dec 13, 2026: "Add audio to the carousels on TikTok ... choose trending audios ... I don't wanna tap".
// Buffer can't add sounds; Zernio's API passes TikTok's auto_add_music flag.
//
// Usage:
//   node tools/zernio-post.mjs post  request.json   -> prints {"id","status","scheduledFor"}
//   node tools/zernio-post.mjs check <postId>       -> prints the post's status
//   node tools/zernio-post.mjs accounts             -> lists connected accounts (no secrets)
// request.json: {"brand": "hardhat"|"benchwarmer", "caption": "...", "title": "<=90 chars, optional",
//                "images": ["https://...jpg", ...], "scheduledFor": "2026-12-14T06:00:00-07:00", "dryRun": false,
//                "aiImages": false}
// AI label (Kai, Dec 16, 2026): TikTok requires its AI-generated label only for realistic AI images, audio or
// video. Drawn slides, text and real photos don't need it, and TikTok refuses the label on photo posts sent
// through its API (HTTP 400), which left carousels on Buffer with no music. So the label is off by default.
// Set "aiImages": true when any slide has a realistic AI-made image: this script then stops, nothing is
// created, and the playbook's Buffer fallback posts it with the AI label (no music).
// Needs env ZERNIO_API_KEY. Images must be public HTTPS URLs that stay up until the post time.
import { readFileSync } from "node:fs";

const BASE = "https://zernio.com/api/v1";
const KEY = process.env.ZERNIO_API_KEY;
// Which Zernio profile holds each brand's TikTok (Dec 13, 2026).
const PROFILE = { hardhat: "Default", benchwarmer: "Benchwarmer" };
const USERNAME = { hardhat: "hardhat258" };

function die(msg, code = 1) { console.log(JSON.stringify({ ok: false, error: msg })); process.exit(code); }
if (!KEY) die("ZERNIO_API_KEY is not set (add it as a GitHub secret)", 2);

async function api(path, init = {}) {
  const r = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const text = await r.text();
  let body; try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 500) }; }
  if (!r.ok) die(`${init.method || "GET"} ${path} -> HTTP ${r.status}: ${JSON.stringify(body).slice(0, 400)}`);
  return body;
}

async function findAccount(brand) {
  const { accounts = [] } = await api("/accounts");
  const tiktok = accounts.filter((a) => a.platform === "tiktok" && a.isActive !== false);
  const want = PROFILE[brand];
  const hit = tiktok.find((a) => (USERNAME[brand] && a.username === USERNAME[brand]))
    || tiktok.find((a) => (a.profileId?.name || "") === want);
  if (!hit) die(`no connected TikTok for ${brand} (Zernio profile "${want}"); connect it in the Zernio dashboard`, 3);
  return { accountId: hit._id, profileId: hit.profileId?._id || hit.profileId, username: hit.username };
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "accounts") {
  const { accounts = [] } = await api("/accounts");
  console.log(JSON.stringify(accounts.map((a) => ({ id: a._id, platform: a.platform, username: a.username, profile: a.profileId?.name }))));
} else if (cmd === "check") {
  if (!arg) die("check needs a post id");
  const b = await api(`/posts/${arg}`);
  const p = b.post || b;
  console.log(JSON.stringify({ ok: true, id: p._id, status: p.status, scheduledFor: p.scheduledFor, platforms: (p.platforms || []).map((x) => ({ status: x.status, error: x.errorMessage || x.error, url: x.platformPostUrl })) }));
} else if (cmd === "post") {
  const req = JSON.parse(readFileSync(arg, "utf8"));
  if (!PROFILE[req.brand]) die(`brand must be hardhat or benchwarmer`);
  if (!Array.isArray(req.images) || req.images.length < 2 || req.images.length > 35) die("need 2-35 image URLs");
  if (req.images.some((u) => !/^https:\/\//.test(u))) die("image URLs must be https");
  const when = new Date(req.scheduledFor);
  if (isNaN(when) || when.getTime() < Date.now() + 2 * 60 * 1000) die("scheduledFor must be at least 2 minutes in the future");
  if (req.aiImages === true) die("aiImages: a slide has a realistic AI-made image, so it needs TikTok's AI label, which TikTok's API refuses on photo posts. Nothing was created; use the Buffer fallback with the AI label.", 4);
  const acct = await findAccount(req.brand);
  const body = {
    content: req.caption,
    profileId: acct.profileId,
    platforms: [{ platform: "tiktok", accountId: acct.accountId }],
    mediaItems: req.images.map((url) => ({ type: "image", url })),
    tiktokSettings: {
      media_type: "photo",
      auto_add_music: true, // TikTok picks a recommended, trending track (the API can't choose a specific sound)
      privacy_level: "PUBLIC_TO_EVERYONE",
      allow_comment: true, allow_duet: true, allow_stitch: true,
      commercial_content_type: "none",
      content_preview_confirmed: true,
      express_consent_given: true,
      ...(req.title ? { title: String(req.title).slice(0, 90) } : {}),
    },
    scheduledFor: when.toISOString(),
  };
  if (req.dryRun) { console.log(JSON.stringify({ ok: true, dryRun: true, account: acct.username, images: req.images.length, scheduledFor: body.scheduledFor })); process.exit(0); }
  const b = await api("/posts", { method: "POST", body: JSON.stringify(body) });
  const p = b.post || b;
  console.log(JSON.stringify({ ok: true, id: p._id, status: p.status, scheduledFor: p.scheduledFor, account: acct.username }));
} else {
  die("usage: zernio-post.mjs post <request.json> | check <postId> | accounts");
}
