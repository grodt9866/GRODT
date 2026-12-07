/**
 * Getting bids from other contractors: the request message, links to send it,
 * and comparing what comes back. Pure functions — no React, no network.
 */

export interface BidRequest {
  trade: string;
  /** City/ZIP shown to bidders — never the street address. */
  area: string;
  /** YYYY-MM-DD, or "" for no deadline. */
  due: string;
  notes: string;
  includeQuantities: boolean;
  /** Directory pro ids the request was sent to. */
  sentTo: string[];
}

export interface ReceivedBid {
  id: string;
  from: string;
  phone: string;
  email: string;
  amount: number;
  /** Working days to finish; 0 = not given. */
  days: number;
  start: string;
  license: string;
  insured: boolean;
  notes: string;
  at: string;
  accepted?: boolean;
}

export const EMPTY_REQUEST: BidRequest = { trade: "", area: "", due: "", notes: "", includeQuantities: true, sentTo: [] };

/* ---------- Where ---------- */

/** ZIP3 prefix ranges → state (first ZIP3 of each run). */
const ZIP3: [number, string][] = [
  [5, "NY"], [6, ""], [10, "MA"], [28, "RI"], [30, "NH"], [39, "ME"], [50, "VT"], [55, "MA"], [56, "VT"], [60, "CT"], [70, "NJ"],
  [90, ""], [100, "NY"], [150, "PA"], [197, "DE"], [200, "DC"], [201, "VA"], [202, "DC"], [206, "MD"], [220, "VA"], [247, "WV"],
  [270, "NC"], [290, "SC"], [300, "GA"], [320, "FL"], [340, ""], [342, "FL"], [350, "AL"], [370, "TN"], [386, "MS"], [398, "GA"],
  [400, "KY"], [428, ""], [430, "OH"], [460, "IN"], [480, "MI"], [500, "IA"], [529, ""], [530, "WI"], [550, "MN"], [568, ""],
  [569, "DC"], [570, "SD"], [578, ""], [580, "ND"], [589, ""], [590, "MT"], [600, "IL"], [630, "MO"], [659, ""], [660, "KS"],
  [680, "NE"], [694, ""], [700, "LA"], [715, ""], [716, "AR"], [730, "OK"], [733, "TX"], [734, "OK"], [750, "TX"], [800, "CO"],
  [817, ""], [820, "WY"], [832, "ID"], [839, ""], [840, "UT"], [848, ""], [850, "AZ"], [866, ""], [870, "NM"], [885, "TX"],
  [886, ""], [889, "NV"], [899, ""], [900, "CA"], [962, ""], [967, "HI"], [969, ""], [970, "OR"], [980, "WA"], [995, "AK"],
];

export function stateFromZip(zip: string): string | null {
  const m = zip.match(/\b(\d{5})(?:-\d{4})?\b/);
  if (!m) return null;
  const z3 = parseInt(m[1].slice(0, 3), 10);
  let st = "";
  for (const [start, s] of ZIP3) { if (z3 >= start) st = s; else break; }
  return st || null;
}

/** "Denver, CO", "co", "80239", "Aurora CO 80012" → state code. */
export function stateFromArea(area: string): string | null {
  const z = stateFromZip(area);
  if (z) return z;
  const m = area.trim().match(/(?:^|[,\s])([A-Za-z]{2})\.?$/);
  return m ? m[1].toUpperCase() : null;
}

/** Pull a shareable area from a full address: "City, ST ZIP" minus the street. */
export function areaFromAddress(address: string): string {
  const a = address.replace(/\s+/g, " ").trim();
  if (!a) return "";
  const parts = a.split(",").map((s) => s.trim());
  const tail = parts.length > 1 ? parts[parts.length - 1].match(/^([A-Za-z]{2})\.?(?:\s+(\d{5})(?:-\d{4})?)?$/) : null;
  if (tail) {
    // "Street, City, ST" → City. "City, ST" → City. "123 Main St, ST" → no city (that's the street).
    const cand = parts.length >= 3 ? parts[parts.length - 2] : parts[0];
    const city = /\d/.test(cand) ? "" : cand;
    const st = tail[1].toUpperCase();
    return [city ? `${city}, ${st}` : st, tail[2]].filter(Boolean).join(" ");
  }
  return a.match(/\b\d{5}\b/)?.[0] ?? "";
}

/* ---------- The request ---------- */

export interface RequestContext {
  jobName: string;
  scope: string;
  materials: { name: string; qty: number; unit: string }[];
  business: { name: string; phone: string; email: string };
  appUrl: string;
  applyUrl: string;
}

export function formatDue(due: string): string {
  const m = due.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/** Short, plain-text bid request — works in a text message or an email. */
export function bidRequestText(req: BidRequest, ctx: RequestContext): string {
  const trade = req.trade ? req.trade.toLowerCase() : "";
  const out: string[] = [];
  out.push(`Bid request${trade ? ` – ${trade}` : ""}: ${ctx.jobName}${req.area ? ` (${req.area})` : ""}`);
  const scope = ctx.scope.trim();
  if (scope) out.push("", scope);
  if (req.includeQuantities && ctx.materials.length) {
    out.push("", "Quantities:");
    for (const m of ctx.materials.slice(0, 8)) out.push(`• ${m.qty} ${m.qty === 1 ? m.unit : m.unit + "s"} ${m.name}`);
    if (ctx.materials.length > 8) out.push(`• + ${ctx.materials.length - 8} more`);
  }
  if (req.notes.trim()) out.push("", req.notes.trim());
  out.push("", `Please reply${req.due ? ` by ${formatDue(req.due)}` : ""} with your price, earliest start, how many days, license # and proof of insurance.`);
  const who = [ctx.business.name, ctx.business.phone, ctx.business.email].filter(Boolean).join(" · ");
  if (who) out.push(`– ${who}`);
  out.push("", `Sent with Hard Hat Estimator (free): ${ctx.appUrl}`);
  if (ctx.applyUrl) out.push(`Get your business listed: ${ctx.applyUrl}`);
  return out.join("\n");
}

export function bidRequestSubject(req: BidRequest, jobName: string): string {
  return `Bid request: ${req.trade ? req.trade + " – " : ""}${jobName}${req.area ? ` (${req.area})` : ""}`;
}

/* ---------- Links ---------- */

const digits = (p: string) => p.replace(/[^\d+]/g, "");

/** `sms:NUM?&body=` works on both iOS and Android. */
export function smsHref(phone: string, body: string): string {
  return `sms:${digits(phone)}?&body=${encodeURIComponent(body)}`;
}

export function mailHref(email: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(email.trim()).replace(/%40/g, "@")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function telHref(phone: string): string | undefined {
  const d = digits(phone);
  return d.replace(/\D/g, "").length >= 7 ? `tel:${d}` : undefined;
}

export function mapsSearchUrl(trade: string, area: string): string {
  const what = trade && trade !== "Other" ? (/contractor$/i.test(trade) ? trade : `${trade} contractor`) : "contractor";
  return `https://www.google.com/maps/search/${encodeURIComponent(`${what.toLowerCase()} near ${area || "me"}`)}`;
}

export function localBidSearchUrl(area: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(`${area} construction bid opportunities city county school district`)}`;
}

/* ---------- Comparing bids ---------- */

export interface BidComparison {
  sorted: ReceivedBid[];
  lowId: string | null;
  low: number;
  high: number;
  avg: number;
  /** Each bid's difference from your own estimate (positive = over). */
  vsEstimate: Record<string, number>;
}

export function compareBids(bids: ReceivedBid[], yourEstimate = 0): BidComparison {
  const priced = bids.filter((b) => b.amount > 0);
  const sorted = [...bids].sort((a, b) =>
    Number(Boolean(b.accepted)) - Number(Boolean(a.accepted)) || (a.amount || Infinity) - (b.amount || Infinity));
  const amounts = priced.map((b) => b.amount);
  const low = amounts.length ? Math.min(...amounts) : 0;
  const lowBid = priced.find((b) => b.amount === low);
  const vsEstimate: Record<string, number> = {};
  if (yourEstimate > 0) for (const b of priced) vsEstimate[b.id] = Math.round((b.amount - yourEstimate) * 100) / 100;
  return {
    sorted,
    lowId: priced.length > 1 && lowBid ? lowBid.id : null,
    low,
    high: amounts.length ? Math.max(...amounts) : 0,
    avg: amounts.length ? Math.round((amounts.reduce((s, x) => s + x, 0) / amounts.length) * 100) / 100 : 0,
    vsEstimate,
  };
}
