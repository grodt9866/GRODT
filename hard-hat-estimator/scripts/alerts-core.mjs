// New-lead alerts: works out which open jobs are new since the last deploy, and
// turns them into Atom feeds and Buttondown alert emails (one per city and trade).
// Pure functions only (no network), so they can be unit tested.
//
// How "new" is tracked with no database: each job carries `seen` (the day it
// first showed up on the live site). The daily build reads the live site's
// copy of each city file before replacing it, so a job id missing from the live
// copy is new. `pending: 1` marks a job that is new but hasn't been emailed
// yet (a deploy from a code push saw it first); the next daily run emails it.

/** Keep in step with TRADE_LABEL in src/app/leads/page.tsx and LEAD_CITIES in src/lib/leadCities.ts. */
export const TRADE_LABEL = { drywall: "Drywall & interiors", paint: "Paint", concrete: "Concrete", roofing: "Roofing", facade: "Facade & masonry" };
export const CITY_NAME = { nyc: "New York City", la: "Los Angeles", sf: "San Francisco", seattle: "Seattle" };
const CITY_PLACE = { nyc: "New York, NY", la: "Los Angeles, CA", sf: "San Francisco, CA", seattle: "Seattle, WA" };

/** Buttondown tags. The app's sign-up form applies the same names (src/lib/signup.ts). */
export const ALERT_TAG = "lead-alerts";
export const cityTag = (city) => `city-${city}`;
export const tradeTag = (trade) => `trade-${trade}`;

/** A job found missing from the live copy is only alert-worthy if it was filed recently (guards against stale fallbacks). */
export const FRESH_DAYS = 10;
/** Feeds keep this many days of new jobs. */
export const FEED_DAYS = 14;
/** Most jobs listed in one email; the rest are a link away. */
export const EMAIL_MAX = 25;

const dayMs = 86400000;
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * dayMs).toISOString().slice(0, 10);

/**
 * Stamp each job with `seen`, using the live site's copy of the same city.
 * @param {{ updated?: string, jobs: any[] }} data   freshly fetched city file
 * @param {{ updated?: string, jobs: any[] } | null} live  the city file currently on the live site, or null if it couldn't be read
 * @param {string} today  YYYY-MM-DD
 * @param {boolean} send  true on the daily run that sends emails
 * @returns {{ data: { updated?: string, jobs: any[] }, fresh: any[] }} the stamped file, and the jobs to email now
 */
export function stampSeen(data, live, today, send) {
  const jobs = data.jobs ?? [];
  // No live copy (first deploy, site down): no way to tell what's new, so email nothing.
  if (!live || !Array.isArray(live.jobs)) {
    return { data: { ...data, jobs: jobs.map((j) => ({ ...j, seen: j.seen || j.filed || today })) }, fresh: [] };
  }
  const prev = new Map(live.jobs.map((j) => [j.id, j]));
  // The city refresh failed and this is the older committed copy: keep what the live site says.
  const stale = data.updated && live.updated && data.updated <= live.updated;
  const oldest = addDays(today, -FRESH_DAYS);
  const fresh = [];
  const out = jobs.map((j) => {
    const p = prev.get(j.id);
    if (p) {
      const seen = p.seen || p.filed || today;
      if (p.pending && send) { fresh.push(j); return { ...j, seen }; }
      return { ...j, seen, ...(p.pending ? { pending: 1 } : {}) };
    }
    if (stale || (j.filed && j.filed < oldest)) return { ...j, seen: j.filed || today };
    if (send) { fresh.push(j); return { ...j, seen: today }; }
    return { ...j, seen: today, pending: 1 };
  });
  return { data: { ...data, jobs: out }, fresh };
}

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const where = (j) => [...new Set([j.area, j.region])].filter(Boolean).join(", ");
const short = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Feed file names: <city>.xml for every trade, <city>-<trade>.xml for one. */
export const feedName = (city, trade) => (trade ? `${city}-${trade}.xml` : `${city}.xml`);

/** Atom feed of jobs first seen in the last FEED_DAYS days. */
export function atomFeed({ city, trade, jobs, site, updated, today }) {
  const since = addDays(today, -FEED_DAYS);
  const items = jobs
    .filter((j) => (j.seen || "") >= since && (!trade || j.trades.includes(trade)))
    .sort((a, b) => b.seen.localeCompare(a.seen) || b.cost - a.cost)
    .slice(0, 200);
  const name = CITY_NAME[city] ?? city;
  const title = `New ${trade ? TRADE_LABEL[trade].toLowerCase() + " " : ""}leads in ${name} · Hard Hat Estimator`;
  const self = `${site}/data/leads/feeds/${feedName(city, trade)}`;
  const entries = items.map((j) => {
    const link = j.url || `${site}/leads/`;
    const summary = `${usd(j.cost)} on the plan · ${where(j) || name} ${j.zip || ""} · ${j.status}, filed ${short(j.filed)}, no permit yet. ${j.desc}`;
    return `<entry><id>tag:hardhat-estimator,2026:lead:${esc(city)}:${esc(j.id)}</id><title>${esc(`${j.addr}: ${usd(j.cost)}`)}</title>` +
      `<updated>${j.seen}T12:00:00Z</updated><link href="${esc(link)}"/><category term="${esc(j.trades.join(" "))}"/>` +
      `<summary>${esc(summary.replace(/\s+/g, " ").trim())}</summary></entry>`;
  });
  return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"><title>${esc(title)}</title>` +
    `<subtitle>Building permit applications filed with the city that have no permit yet. From public records.</subtitle>` +
    `<id>${esc(self)}</id><link rel="self" href="${esc(self)}"/><link href="${esc(site)}/leads/"/>` +
    `<updated>${esc(updated)}</updated><author><name>Hard Hat Facts</name></author>${entries.join("")}</feed>\n`;
}

const mdText = (s) => String(s ?? "").replace(/([\\`*_[\]<>])/g, "\\$1").replace(/^(\s*)([#>+-]|\d+\.)/, "$1\\$2");
const mapLink = (j, city) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${j.addr}, ${CITY_PLACE[city] ?? city} ${j.zip || ""}`.trim())}`;

/** One email per trade that has new jobs today, sent to subscribers tagged with this city and trade. */
export function alertEmails({ city, fresh, site, today }) {
  const name = CITY_NAME[city] ?? city;
  const out = [];
  for (const trade of Object.keys(TRADE_LABEL)) {
    const jobs = fresh.filter((j) => j.trades.includes(trade)).sort((a, b) => b.cost - a.cost);
    if (!jobs.length) continue;
    const total = jobs.reduce((a, j) => a + j.cost, 0);
    const label = TRADE_LABEL[trade].toLowerCase();
    const shown = jobs.slice(0, EMAIL_MAX);
    const groups = new Map();
    for (const j of shown) {
      const g = j.region || name;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(j);
    }
    const lines = [
      `**${jobs.length} new ${label} ${jobs.length === 1 ? "lead" : "leads"} in ${name}**, worth ${usd(total)} on their plans. Each one is a building permit application filed with the city with no permit issued yet, which usually means no contractor is hired.`,
      "",
    ];
    for (const [g, js] of [...groups].sort((a, b) => a[0].localeCompare(b[0]))) {
      if (groups.size > 1 || g !== name) lines.push(`### ${mdText(g)}`, "");
      for (const j of js) {
        lines.push(`**${mdText(j.addr)}**${j.area && j.area !== g ? `, ${mdText(j.area)}` : ""}${j.zip ? ` ${j.zip}` : ""} · **${usd(j.cost)}** on the plan  `);
        lines.push(`${mdText(j.desc)}  `);
        const links = [j.url ? `[City record](${j.url})` : "", `[Map](${mapLink(j, city)})`].filter(Boolean).join(" · ");
        lines.push(`${mdText(j.status)}, filed ${short(j.filed)} · ${links}`, "");
      }
    }
    if (jobs.length > shown.length) lines.push(`Plus ${jobs.length - shown.length} more. `);
    lines.push(`[See every open job in ${name}](${site}/leads/)`, "",
      "From public building-permit records. No permit doesn't guarantee nobody is hired, and the dollar figure is the estimate on the plan, not a bid. Reach out yourself and respect do-not-contact requests.");
    out.push({
      city, trade,
      subject: `${jobs.length} new ${label} ${jobs.length === 1 ? "lead" : "leads"} in ${name} · ${short(today)}`,
      body: lines.join("\n"),
      tags: [ALERT_TAG, cityTag(city), tradeTag(trade)],
    });
  }
  return out;
}

/** Buttondown email filter: subscribers who carry every one of these tag ids. */
export const tagFilter = (tagIds) => ({
  predicate: "and",
  groups: [],
  filters: tagIds.map((id) => ({ field: "subscriber.tags", operator: "contains", value: id })),
});
