/**
 * The local-subs marketplace: turning cloud listings into directory pros, and
 * the "who's pulling permits here" list built from the open-data permit feeds.
 * Pure functions — no React, no network — so they're unit-tested.
 */
import type { Availability, Pro } from "./directory";

/** A listing as the database's sub_public() returns it. */
export interface CloudListing {
  id: string; business: string; contact: string; trades: string[]; city: string; state: string; zip: string; radius: number;
  phone: string; email: string; web: string; license: string; insured: boolean; crew: number; years: number; openTo: string[];
  about: string; availability: Availability; availableFrom: string | null; rate: string; photos: string[]; since: string | null;
  rating: number | null; reviews: number;
}

/** What the "My listing" form edits (photos are storage paths). */
export type ListingDraft = Omit<CloudListing, "id" | "since" | "rating" | "reviews">;

export const EMPTY_DRAFT: ListingDraft = {
  business: "", contact: "", trades: [], city: "", state: "", zip: "", radius: 25, phone: "", email: "", web: "", license: "",
  insured: false, crew: 0, years: 0, openTo: [], about: "", availability: "now", availableFrom: null, rate: "", photos: [],
};

export const LISTING_ID = "l:";
export const isListing = (id: string) => id.startsWith(LISTING_ID);

/** Public URL of a photo in the sub-photos bucket. */
export const photoUrl = (base: string, path: string) =>
  `${base.replace(/\/$/, "")}/storage/v1/object/public/sub-photos/${path.split("/").map(encodeURIComponent).join("/")}`;

export function listingToPro(l: CloudListing, base: string): Pro {
  return {
    id: LISTING_ID + l.id, business: l.business, contact: l.contact, trades: l.trades ?? [], city: l.city, state: l.state, zip: l.zip,
    phone: l.phone, email: l.email, web: l.web, license: l.license, openTo: l.openTo ?? [], about: l.about, featured: false,
    source: "listing", photos: (l.photos ?? []).map((p) => photoUrl(base, p)), rating: l.rating == null ? null : Number(l.rating),
    reviews: Number(l.reviews ?? 0), availability: l.availability, availableFrom: l.availableFrom, insured: l.insured, crew: l.crew,
    years: l.years, radius: l.radius, rate: l.rate, since: l.since,
  };
}

/** What a draft is missing before it can be sent for review (same rules as sub_save). */
export function draftProblems(d: ListingDraft): string[] {
  const out: string[] = [];
  if (!d.business.trim()) out.push("Add your business name.");
  if (!d.trades.length) out.push("Pick at least one trade.");
  if (!d.city.trim()) out.push("Add your city.");
  if (!/^[A-Za-z]{2}$/.test(d.state.trim())) out.push("Add your state (2 letters, e.g. CO).");
  if (!d.phone.trim() && !d.email.trim()) out.push("Add a phone number or email so people can reach you.");
  if (d.availability === "soon" && !d.availableFrom) out.push("Say when you're free from.");
  return out;
}

const shortDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** "Available now", "Booking from Jan 6", "Fully booked" — or "" when the listing doesn't say. */
export function availabilityLabel(p: Pick<Pro, "availability" | "availableFrom">, today = new Date().toISOString().slice(0, 10)): string {
  if (p.availability === "now") return "Available now";
  if (p.availability === "soon") return p.availableFrom && p.availableFrom > today ? `Booking from ${shortDate(p.availableFrom)}` : "Available now";
  if (p.availability === "booked") return "Fully booked";
  return "";
}

/* ---------- contractors named on permits ---------- */

/** One job from data/leads/<city>.json (only the fields used here). */
export interface PermitJob { contractor?: string; cost: number; issued?: string; filed: string; trades: string[]; region: string; desc: string; addr: string }

export interface PermitContractor {
  name: string; permits: number; value: number; last: string; trades: string[]; regions: string[];
  /** The most recent permit's description, to show what kind of work they take. */
  latest: string;
}

/** "OHT Construction LLC ***MAIN***" → "OHT Construction LLC"; "Premier South LLC - Christopher Sutton" → "Premier South LLC". */
export function cleanContractor(name: string): string {
  let n = name.replace(/\*+[^*]*\*+/g, " ").replace(/\s+/g, " ").trim();
  const dash = n.match(/^(.*?\b(?:LLC|INC|CORP|CORPORATION|CO|COMPANY|LTD|LP|LLP|PLLC)\.?)\s+-\s+.+$/i);
  if (dash) n = dash[1];
  return n.replace(/[,.\s]+$/, "");
}

const key = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\b(llc|inc|corp|corporation|co|company|ltd)\b/g, "").trim();

/** Contractors on the city's recently issued permits, busiest first. */
export function permitContractors(jobs: PermitJob[]): PermitContractor[] {
  const by = new Map<string, PermitContractor>();
  for (const j of jobs) {
    if (!j.contractor) continue;
    const name = cleanContractor(j.contractor);
    const k = key(name);
    if (!k) continue;
    const date = j.issued || j.filed;
    const c = by.get(k) ?? { name, permits: 0, value: 0, last: "", trades: [], regions: [], latest: "" };
    c.permits++;
    c.value += j.cost || 0;
    if (date >= c.last) { c.last = date; c.latest = j.desc; }
    for (const t of j.trades) if (!c.trades.includes(t)) c.trades.push(t);
    if (j.region && !/^(none|n\/a|unknown)$/i.test(j.region) && !c.regions.includes(j.region)) c.regions.push(j.region);
    by.set(k, c);
  }
  return [...by.values()].sort((a, b) => b.permits - a.permits || b.value - a.value || a.name.localeCompare(b.name));
}

/** A web search for the company in its city (permit records rarely carry a phone number). */
export const lookupLink = (name: string, city: string, state: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(`"${name}" ${city} ${state} contractor`)}`;
