#!/usr/bin/env node
// Post a TikTok photo carousel through Zernio with TikTok's recommended (trending) music.
// Kai, Dec 13, 2026: "Add audio to the carousels on TikTok ... choose trending audios ... I don't wanna tap".
// Buffer can't add sounds; Zernio's API passes TikTok's auto_add_music flag.
//
// Usage:
//   node tools/zernio-post.mjs post  request.json   -> prints {"id","status","scheduledFor"}
//   node tools/zernio-post.mjs check <postId>       -> prints the post's status
//   node tools/zernio-post.mjs accounts             -> lists connected accounts (no secrets)
//   node tools/zernio-post.mjs music <brand>        -> TikTok's top trending Commercial Music Library tracks (US), by rank
// MUSIC (Kai, Dec 17, 2026: auto-added music on the Benchwarmer carousel was "the worst audio choice I've ever heard";
// "choose one of the top five trending audios that is relevant to the topic, don't choose a sad song"):
// run `music`, pick ONE of the top 5 that fits the topic and is upbeat, and put its "soundId" in request.json as
// "musicSoundId". post refuses a sound that isn't in the current top 5 or looks sad/slow. TikTok's random
// auto_add_music is only used if the music library is unavailable for the account (the post then says so).
// BENCHWARMER (Kai, Dec 23, 2026: "Stop using the same audio for the slideshows. It's creepy and it's not relevant"):
// the live top 5 held one usable song, so the same eerie track ran four slideshows in a row. Now this script picks
// the song itself from brands/benchwarmer/carousel-music.json: the one that has gone longest without being used.
// Any "musicSoundId" or "allowRandomMusic" in a Benchwarmer request is ignored.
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

const SAD = /\b(sad|sadness|melanchol\w*|ballad|slow|lo-?fi|sleep\w*|piano|ambient|emotional|heartbreak\w*|cry\w*|lonely|tears?|grief|acoustic|calm|relax\w*|meditat\w*|lullaby|somber|sombre|dark)\b/i;
async function topTracks(accountId) {
  const b = await api(`/accounts/${accountId}/tiktok/commercial-music?countryCode=US`);
  return (b.tracks || []).slice().sort((x, y) => (x.rank ?? 1e9) - (y.rank ?? 1e9)).map((t, i) => ({
    rank: t.rank ?? i + 1, name: t.name, artist: t.artist, genres: t.genres || [], durationSec: t.durationSec,
    soundId: (t.clip && t.clip.id) || t.id, previewUrl: (t.clip && t.clip.previewUrl) || t.previewUrl,
    looksSad: SAD.test([t.name, ...(t.genres || [])].join(" ")),
    notASong: (t.durationSec || 0) < 30 || /\b(sound effect|sfx|sound|buzz|noise)\b/i.test(t.name || ""),
  }));
}

// Benchwarmer: least recently used song from the screened list, read from the account's own post history.
async function rotationPick(accountId) {
  const { songs, banned } = JSON.parse(readFileSync(new URL("../brands/benchwarmer/carousel-music.json", import.meta.url), "utf8"));
  const no = new Set(banned.map((b) => b.soundId));
  const pool = songs.filter((s) => !no.has(s.soundId));
  let recent;
  try {
    const r = await fetch(`${BASE}/posts?limit=100&platform=tiktok`, { headers: { Authorization: `Bearer ${KEY}` } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    recent = ((await r.json()).posts || [])
      .flatMap((p) => (p.platforms || []).filter((x) => String(x.accountId?._id || x.accountId) === String(accountId))
        .map((x) => ({ at: Date.parse(p.scheduledFor || p.createdAt) || 0, id: String(x.platformSpecificData?.tiktokSettings?.musicSoundInfo?.musicSoundId || "") })))
      .filter((x) => x.id).sort((a, b) => b.at - a.at);
  } catch (e) { // history unavailable: step through the list by half-day so posts still go out and still change song
    return { pick: pool[Math.floor(Date.now() / 432e5) % pool.length], recent: [], note: `history unavailable (${e.message})` };
  }
  const last = (s) => recent.find((x) => x.id === s.soundId)?.at ?? -1;
  const pick = pool.slice().sort((a, b) => last(a) - last(b))[0]; // stable: never-used songs go in list order
  return { pick, recent: recent.slice(0, 10).map((x) => songs.concat(banned).find((s) => s.soundId === x.id)?.name || x.id) };
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "accounts") {
  const { accounts = [] } = await api("/accounts");
  console.log(JSON.stringify(accounts.map((a) => ({ id: a._id, platform: a.platform, username: a.username, profile: a.profileId?.name }))));
} else if (cmd === "music") {
  if (!PROFILE[arg]) die("music needs a brand: hardhat or benchwarmer");
  const acct = await findAccount(arg);
  if (arg === "benchwarmer") { console.log(JSON.stringify({ ok: true, account: acct.username, ...(await rotationPick(acct.accountId)) }, null, 1)); process.exit(0); }
  const tracks = await topTracks(acct.accountId);
  if (!tracks.length) die("TikTok returned no trending tracks for this account", 5);
  console.log(JSON.stringify({ ok: true, account: acct.username, top: tracks.slice(0, 10) }, null, 1));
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
  let music = { auto_add_music: true }, track = null;
  if (req.brand === "benchwarmer") {
    track = (await rotationPick(acct.accountId)).pick;
    music = { auto_add_music: false, musicSoundInfo: { musicSoundId: track.soundId } };
  } else if (req.musicSoundId) {
    const top = await topTracks(acct.accountId);
    const i = top.findIndex((t) => String(t.soundId) === String(req.musicSoundId));
    if (i < 0 || i > 4) die(`musicSoundId ${req.musicSoundId} is not in TikTok's current top 5 trending tracks; run "music ${req.brand}" and pick again`, 6);
    track = top[i];
    if (track.notASong) die(`"${track.name}" is a sound effect, not a song; pick a real track`, 7);
    if (track.looksSad) die(`"${track.name}" looks sad or slow (${track.genres.join(", ")}); pick an upbeat one`, 7);
    music = { auto_add_music: false, musicSoundInfo: { musicSoundId: String(track.soundId) } };
  } // no musicSoundId: Hard Hat keeps TikTok's pick for now
  const body = {
    content: req.caption,
    profileId: acct.profileId,
    platforms: [{ platform: "tiktok", accountId: acct.accountId }],
    mediaItems: req.images.map((url) => ({ type: "image", url })),
    tiktokSettings: {
      media_type: "photo",
      ...music, // Benchwarmer: screened rotation; Hard Hat: a chosen top-5 track or TikTok's pick
      privacy_level: "PUBLIC_TO_EVERYONE",
      allow_comment: true, allow_duet: true, allow_stitch: true,
      commercial_content_type: "none",
      content_preview_confirmed: true,
      express_consent_given: true,
      ...(req.title ? { title: String(req.title).slice(0, 90) } : {}),
    },
    scheduledFor: when.toISOString(),
  };
  if (req.dryRun) { console.log(JSON.stringify({ ok: true, dryRun: true, account: acct.username, music: track ? `${track.name} - ${track.artist}` : "random", images: req.images.length, scheduledFor: body.scheduledFor })); process.exit(0); }
  const b = await api("/posts", { method: "POST", body: JSON.stringify(body) });
  const p = b.post || b;
  console.log(JSON.stringify({ ok: true, id: p._id, status: p.status, scheduledFor: p.scheduledFor, account: acct.username, music: track ? `${track.name} - ${track.artist}` : "random (TikTok auto-add)" }));
} else {
  die("usage: zernio-post.mjs post <request.json> | check <postId> | accounts | music <brand>");
}
