// Runs in the deploy workflow right after fetch-leads.mjs. For each city:
//   1. reads the copy of public/data/leads/<city>.json that's live on the site now,
//   2. stamps each job with the day it was first seen (see alerts-core.mjs),
//   3. writes Atom feeds of new jobs to public/data/leads/feeds/,
//   4. writes the alert emails to send to .alerts/outbox.json (sent after deploy
//      by send-lead-alerts.mjs, and only on the daily run: LEAD_ALERTS_SEND=1).
// Never fails the build: any problem is logged and the deploy goes on.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { TRADE_LABEL, alertEmails, atomFeed, feedName, stampSeen } from "./alerts-core.mjs";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const SEND = process.env.LEAD_ALERTS_SEND === "1";
const DIR = path.resolve("public/data/leads");
const FEEDS = path.join(DIR, "feeds");
const OUTBOX = path.resolve(".alerts/outbox.json");
const today = new Date().toISOString().slice(0, 10);

async function live(id) {
  if (!SITE) return null;
  try {
    const res = await fetch(`${SITE}/data/leads/${id}.json`, { headers: { Accept: "application/json" }, cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

const cities = readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, ""));
mkdirSync(FEEDS, { recursive: true });
const outbox = [];
for (const id of cities) {
  try {
    const file = path.join(DIR, `${id}.json`);
    const prev = await live(id);
    const { data, fresh } = stampSeen(JSON.parse(readFileSync(file, "utf8")), prev, today, SEND);
    writeFileSync(file, JSON.stringify(data));
    const site = SITE || "https://grodt9866.github.io/GRODT";
    for (const trade of [null, ...Object.keys(TRADE_LABEL)]) {
      writeFileSync(path.join(FEEDS, feedName(id, trade)), atomFeed({ city: id, trade, jobs: data.jobs, site, updated: data.updated, today }));
    }
    const emails = alertEmails({ city: id, fresh, site, today });
    outbox.push(...emails);
    const pending = data.jobs.filter((j) => j.pending).length;
    console.log(`alerts ${id}: ${prev ? "compared with the live site" : "no live copy, nothing marked new"}; ${fresh.length} new to email in ${emails.length} emails${pending ? `, ${pending} waiting for the daily run` : ""}`);
  } catch (e) {
    console.warn(`alerts ${id}: skipped. ${e.message}`);
  }
}
mkdirSync(path.dirname(OUTBOX), { recursive: true });
writeFileSync(OUTBOX, JSON.stringify({ date: today, emails: SEND ? outbox : [] }, null, 1));
