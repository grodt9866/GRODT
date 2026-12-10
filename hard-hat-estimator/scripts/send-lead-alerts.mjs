// Sends the alert emails that lead-alerts.mjs wrote to .alerts/outbox.json, through
// Buttondown, each to the subscribers tagged lead-alerts + city-<id> + trade-<id>.
// Runs after the site deploys. Needs the BUTTONDOWN_API_KEY secret and LEAD_ALERTS=on;
// without them this logs what it would send and stops. Tagging needs Buttondown's paid
// "Tagging & segmentation" add-on; the free plan can't send to a tag.
//   node scripts/send-lead-alerts.mjs            send the outbox
//   node scripts/send-lead-alerts.mjs --dry-run  print it only
import { readFileSync } from "node:fs";
import { ALERT_TAG, CITY_NAME, TRADE_LABEL, cityTag, tagFilter, tradeTag } from "./alerts-core.mjs";

const KEY = process.env.BUTTONDOWN_API_KEY || "";
// Must be switched on on purpose (repo variable LEAD_ALERTS=on): if tagging isn't on the
// Buttondown plan, a filtered email could reach the whole list, waitlist included.
const ON = process.env.LEAD_ALERTS === "on";
const DRY = process.argv.includes("--dry-run") || !KEY || !ON;
const API = "https://api.buttondown.com/v1";
const outbox = JSON.parse(readFileSync(process.argv.find((a) => a.endsWith(".json")) || ".alerts/outbox.json", "utf8"));

async function api(method, url, body, extra = {}) {
  const res = await fetch(API + url, {
    method,
    headers: { Authorization: `Token ${KEY}`, "Content-Type": "application/json", "X-API-Version": "2026-04-01", ...extra },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error(`${method} ${url}: HTTP ${res.status} ${text.slice(0, 300)}`), { status: res.status, text });
  return text ? JSON.parse(text) : null;
}

/** Every tag the sign-up form can apply, created if missing so subscribers' tags always match. Returns name → id. */
async function ensureTags() {
  const want = [ALERT_TAG, "pro-waitlist", ...Object.keys(CITY_NAME).map(cityTag), ...Object.keys(TRADE_LABEL).map(tradeTag)];
  const have = new Map();
  for (let page = 1; page < 20; page++) {
    const res = await api("GET", `/tags?page=${page}`);
    for (const t of res.results ?? []) have.set(t.name, t.id);
    if (!res.next) break;
  }
  for (const name of want) {
    if (have.has(name)) continue;
    const t = await api("POST", "/tags", { name, color: "#F5B700" });
    have.set(name, t.id);
    console.log(`buttondown: created tag ${name}`);
  }
  return have;
}

if (!outbox.emails?.length) {
  console.log("lead alerts: nothing to send today");
  process.exit(0);
}
if (DRY) {
  console.log(`lead alerts: ${!KEY ? "BUTTONDOWN_API_KEY not set" : !ON ? "LEAD_ALERTS is not on" : "dry run"}, not sending. Would send:`);
  for (const e of outbox.emails) console.log(`  [${e.tags.join(" + ")}] ${e.subject}`);
  process.exit(0);
}

let sent = 0;
let failed = 0;
try {
  const tags = await ensureTags();
  for (const e of outbox.emails) {
    try {
      const body = { subject: e.subject, body: e.body, status: "about_to_send", filters: tagFilter(e.tags.map((t) => tags.get(t))) };
      // The first send from a new API key needs Buttondown's one-time confirmation header.
      await api("POST", "/emails", body).catch((err) => {
        if (/sending_requires_confirmation/.test(err.text || "")) return api("POST", "/emails", body, { "X-Buttondown-Live-Dangerously": "true" });
        throw err;
      });
      sent++;
      console.log(`sent: ${e.subject}`);
    } catch (err) {
      failed++;
      console.warn(`not sent: ${e.subject}. ${err.message}`);
    }
  }
} catch (err) {
  console.warn(`lead alerts: Buttondown setup failed. ${err.message}`);
  failed = outbox.emails.length;
}
console.log(`lead alerts: ${sent} sent, ${failed} failed`);
if (failed && !sent) process.exit(1);
