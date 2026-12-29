/**
 * Local pros directory. Listings come from a Google Sheet tab ("Directory")
 * published to the web as CSV: only rows the owner marked Approved = Yes.
 * Pure functions — no React, no network — so they're unit-tested.
 */

export const TRADES = [
  "Drywall", "Painting", "Concrete", "Framing", "Roofing", "General contractor", "Electrical",
  "Plumbing", "HVAC", "Flooring", "Tile", "Landscaping", "Handyman", "Other",
] as const;

export const OPEN_TO = ["Homeowner jobs", "Subcontract work", "Hiring subs", "Referrals", "Crew/tool sharing"] as const;

/** Calculator → directory trade, for "Rather hire it out?" links. */
export const CALC_TRADE: Record<string, string> = {
  drywall: "Drywall", paint: "Painting", concrete: "Concrete", framing: "Framing", roofing: "Roofing",
};

export interface Pro {
  id: string;
  business: string;
  contact: string;
  trades: string[];
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  web: string;
  license: string;
  openTo: string[];
  about: string;
  featured: boolean;
  /** Where the listing came from: the owner's Google Sheet, or a self-serve marketplace listing. */
  source?: "sheet" | "listing";
  /** Marketplace listings only (optional so sheet rows keep working). */
  photos?: string[];
  rating?: number | null;
  reviews?: number;
  availability?: Availability;
  availableFrom?: string | null;
  insured?: boolean;
  crew?: number;
  years?: number;
  radius?: number;
  rate?: string;
  since?: string | null;
}

/** now = taking work now; soon = booking from a date; booked = not taking work. */
export type Availability = "now" | "soon" | "booked";

/** RFC 4180-style CSV parser (quotes, escaped quotes, newlines inside quotes). */
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

/** Which form question feeds which field (matched loosely, so wording can change a bit). */
const COLS: [keyof Pro, RegExp][] = [
  ["business", /business|company/i],
  ["contact", /your name|contact name|^name$/i],
  ["trades", /trade/i],
  ["city", /city|town/i],
  ["state", /state/i],
  ["zip", /zip|postal/i],
  ["phone", /phone|mobile|cell/i],
  ["email", /e-?mail/i],
  ["web", /instagram|website|social/i],
  ["license", /licen[cs]e/i],
  ["openTo", /open to|looking for|available for/i],
  ["about", /about|describe|bio/i],
  ["featured", /featured/i],
];

const list = (s: string) => s.split(/[,;]\s*/).map((x) => x.trim()).filter(Boolean);
const clean = (s: string | undefined, max = 200) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function rowsToPros(rows: string[][]): Pro[] {
  if (rows.length < 2) return [];
  const header = rows[0];
  const idx = {} as Record<keyof Pro, number>;
  for (const [key, re] of COLS) idx[key] = header.findIndex((h, i) => re.test(h) && !Object.values(idx).includes(i));
  const approvedCol = header.findIndex((h) => /approved/i.test(h));
  const get = (r: string[], k: keyof Pro, max?: number) => (idx[k] >= 0 ? clean(r[idx[k]], max) : "");

  return rows.slice(1)
    .filter((r) => approvedCol < 0 || /^y(es)?$/i.test((r[approvedCol] ?? "").trim()))
    .map((r, i) => ({
      id: `${i}-${get(r, "business")}`,
      business: get(r, "business", 80),
      contact: get(r, "contact", 60),
      trades: list(get(r, "trades", 300)),
      city: get(r, "city", 60),
      state: get(r, "state", 30).toUpperCase(),
      zip: get(r, "zip", 10).replace(/[^\d-]/g, "").slice(0, 5),
      phone: get(r, "phone", 30),
      email: get(r, "email", 100),
      web: get(r, "web", 200),
      license: get(r, "license", 40),
      openTo: list(get(r, "openTo", 200)),
      about: get(r, "about", 280),
      featured: /^y(es)?$/i.test(get(r, "featured")),
      source: "sheet" as const,
    }))
    .filter((p) => p.business);
}

/** How close a pro is to what the user typed (ZIP or city/state). Higher = closer. */
export function nearness(p: Pro, where: string): number {
  const w = where.trim().toLowerCase();
  if (!w) return 0;
  const zip = w.match(/\b\d{5}\b/)?.[0];
  if (zip) {
    if (p.zip === zip) return 3;
    if (p.zip.slice(0, 3) === zip.slice(0, 3)) return 2; // same ZIP region
    return 0;
  }
  const [cityPart, statePart] = w.split(",").map((s) => s.trim());
  const otherState = statePart?.length === 2 && p.state && p.state.toLowerCase() !== statePart;
  if (cityPart && p.city.toLowerCase() === cityPart && !otherState) return 3;
  if ((statePart || cityPart).length === 2 && p.state.toLowerCase() === (statePart || cityPart)) return 1;
  return 0;
}

export type Mode = "hire" | "network";

export interface FindOpts {
  trade?: string; where?: string; mode?: Mode;
  /** Only pros taking work now (or soon). Sheet rows don't say, so they're dropped. */
  available?: boolean;
  licensed?: boolean;
  insured?: boolean;
  /** Only these ids (e.g. the saved ones). */
  only?: string[];
  sort?: "best" | "rating";
}

/** How good a listing is for sorting: rating weighted by how many reviews back it up. */
export const score = (p: Pro) => (p.rating ?? 0) * Math.min(p.reviews ?? 0, 10) / 10 + (p.photos?.length ? 0.2 : 0) + (p.availability === "now" ? 0.3 : 0);

/** Filter by trade + mode + filters, sort featured and nearby first. */
export function findPros(pros: Pro[], opts: FindOpts): { near: Pro[]; other: Pro[] } {
  const matches = pros.filter((p) => {
    if (opts.trade && !p.trades.some((t) => t.toLowerCase() === opts.trade!.toLowerCase())) return false;
    if (opts.mode === "hire" && p.openTo.length && !p.openTo.includes("Homeowner jobs")) return false;
    if (opts.mode === "network" && p.openTo.length && p.openTo.every((o) => o === "Homeowner jobs")) return false;
    if (opts.available && p.availability !== "now" && p.availability !== "soon") return false;
    if (opts.licensed && !p.license) return false;
    if (opts.insured && !p.insured) return false;
    if (opts.only && !opts.only.includes(p.id)) return false;
    return true;
  });
  const where = opts.where ?? "";
  const byRating = opts.sort === "rating";
  const scored = matches.map((p) => ({ p, s: nearness(p, where) }))
    .sort((a, b) => b.s - a.s
      || (byRating ? (b.p.rating ?? 0) - (a.p.rating ?? 0) || (b.p.reviews ?? 0) - (a.p.reviews ?? 0) : 0)
      || Number(b.p.featured) - Number(a.p.featured) || score(b.p) - score(a.p) || a.p.business.localeCompare(b.p.business));
  if (!where.trim()) return { near: scored.map((x) => x.p), other: [] };
  return { near: scored.filter((x) => x.s > 0).map((x) => x.p), other: scored.filter((x) => x.s === 0).map((x) => x.p) };
}

/** Plain address only: no "?subject=" or extra recipients smuggled into a mailto link. */
export const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/** Contact links — only safe schemes, never javascript: etc. */
export function contactLinks(p: Pro): { call?: string; text?: string; email?: string; web?: string; webLabel?: string } {
  const digits = p.phone.trim().replace(/(?!^\+)[^\d]/g, "");
  const out: ReturnType<typeof contactLinks> = {};
  if (digits.replace(/\D/g, "").length >= 10) { out.call = `tel:${digits}`; out.text = `sms:${digits}`; }
  if (EMAIL_RE.test(p.email)) out.email = `mailto:${p.email}`;
  const w = p.web.trim();
  const looksLikeSite = w.includes("/") || /\.[a-z]{2,}$/i.test(w);
  if (/^@?[A-Za-z0-9._]{2,30}$/.test(w) && (w.startsWith("@") || !looksLikeSite)) {
    out.web = `https://www.instagram.com/${w.replace(/^@/, "")}`; out.webLabel = "Instagram";
  } else if (w) {
    const url = /^https?:\/\//i.test(w) ? w : `https://${w}`;
    try {
      const u = new URL(url);
      // No "user@host" tricks (https://trusted.com@evil.com) in listing links.
      if ((u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password) {
        out.web = u.toString();
        out.webLabel = /instagram\.com/i.test(u.hostname) ? "Instagram" : "Website";
      }
    } catch { /* ignore bad URL */ }
  }
  return out;
}
