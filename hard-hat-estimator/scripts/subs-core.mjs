// Turns public contractor-license records into a directory of trade companies:
// name, specialties, business phone, where they're based, and how busy they are
// (permits pulled lately). Pure functions only, so they can be unit tested.
// Source today: City of Boulder licensed contractors (companies licensed to work
// in Boulder, based all over the Front Range). Only company records are kept;
// a license with no company name (a person) is skipped.

const tidy = (s) => String(s || "").replace(/\s+/g, " ").trim();
const titleWords = (s) => tidy(s).toLowerCase().replace(/(^|[\s\-/&(])([a-z])/g, (m) => m.toUpperCase())
  .replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (_, n, x) => n + x.toLowerCase());
/** Street lines: plain title case ("5741 Arapahoe Rd"). */
const title = (s) => titleWords(s).replace(/\b([NSEW]|Ne|Nw|Se|Sw)\b(?=\s)/g, (m) => m.toUpperCase());
/** Company names: drop a dangling "dba"; ALL CAPS → Title Case keeping LLC/INC and abbreviations (ABC Electric). */
export function companyTitle(s) {
  const t = tidy(s).replace(/[,\s]+d\/?b\/?a\.?$/i, "");
  const letters = t.replace(/[^A-Za-z]/g, "");
  if (!letters || letters.replace(/[^A-Z]/g, "").length / letters.length < 0.7) return t;
  return titleWords(t).replace(/\b(Llc|Inc|Hvac|Lp|Llp|Pllc|Ii|Iii|Usa)\b/g, (m) => m.toUpperCase())
    .replace(/\b[B-DF-HJ-NP-TV-Z][b-df-hj-np-tv-z]{1,3}\b/g, (m) => m.toUpperCase());
}

/** License classification → the specialty a GC would search for. null = not a trade (inspectors). */
export function specialtyFor(type, cls) {
  const t = `${type} ${cls}`;
  if (/Inspector/i.test(t)) return null;
  if (/Electrical/i.test(t)) return "Electrical";
  if (/Plumbing/i.test(t)) return "Plumbing";
  if (/Boilers|Hydronic/i.test(t)) return "Boilers & hydronics";
  if (/Mechanical/i.test(t)) return "HVAC & mechanical";
  if (/Fire/i.test(t)) return "Fire protection";
  if (/Right-of-Way/i.test(t)) return "Excavation & utilities";
  if (/Roofing/i.test(t)) return "Roofing";
  if (/Siding/i.test(t)) return "Siding";
  if (/Landscap|Irrigation|Sitework/i.test(t)) return "Landscaping & sitework";
  if (/Demolition/i.test(t)) return "Demolition";
  if (/Fences/i.test(t)) return "Fencing";
  if (/Mobile Home/i.test(t)) return "Mobile home setup";
  if (/Tree|Arborist/i.test(t)) return "Tree care";
  if (/Sign/i.test(t)) return "Signs";
  if (/Class A\b/.test(cls)) return "General contractor (commercial)";
  if (/Class B\b/.test(cls)) return "General contractor (mid-size)";
  if (/Class C\b/.test(cls)) return "General contractor (residential)";
  if (/D-8/.test(cls)) return "Specialty trade";
  return /General/i.test(type) ? "General contractor" : null;
}
/** Specialties a sub (rather than a GC) holds, for the "subs only" filter. */
export const isGC = (s) => s.startsWith("General contractor");

export function formatPhone(s) {
  const d = String(s || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : "";
}

const MULTI_WORD = ["Fort Collins", "Colorado Springs", "Castle Rock", "Commerce City", "Highlands Ranch", "Grand Junction", "Lone Tree", "Wheat Ridge", "Greenwood Village", "Castle Pines", "Glenwood Springs", "Steamboat Springs", "Canon City", "Federal Heights", "Cherry Hills Village", "Mountain View", "Lake City", "Sheridan Lake", "Estes Park", "Fort Lupton", "Fort Morgan", "Black Hawk", "Central City", "Idaho Springs", "Elizabeth", "Fort Worth", "Salt Lake City", "Las Vegas", "Los Angeles", "San Diego", "San Antonio", "Kansas City", "Oklahoma City", "Sioux Falls", "St Louis", "West Valley City"];
/** "13115 MONROE CT THORNTON, CO 80241" → { street, city, state, zip }. */
export function splitAddress(s) {
  const m = tidy(s).match(/^(.*?)[\s,]+(?:([A-Z]{2})\s+)?(\d{5})(?:-?\d{4})?$/i);
  if (!m) return { street: title(s), city: "", state: "", zip: "" };
  const before = title(m[1].replace(/,\s*$/, ""));
  const multi = MULTI_WORD.find((c) => before.toLowerCase().endsWith(" " + c.toLowerCase()) || before.toLowerCase() === c.toLowerCase());
  const city = multi ?? (before.match(/(\S+)$/) || ["", ""])[1];
  return { street: before.slice(0, before.length - city.length).replace(/[\s,]+$/, ""), city, state: (m[2] || "").toUpperCase(), zip: m[3] };
}

/** Same company, different spellings ("ACME, INC." / "Acme Inc") → one key. */
export const companyKey = (s) => tidy(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ")
  .replace(/\b(llc|inc|corp|corporation|co|company|ltd|the|dba)\b/g, " ").replace(/\s+/g, "");

/**
 * License rows → one entry per company, busiest-looking first.
 * activity: Map(companyKey → { permits, last, city }) from the permit feeds.
 */
export function buildDirectory(rows, activity = new Map()) {
  const by = new Map();
  for (const r of rows) {
    if (!/issued|active/i.test(r.LicenseStatus || "") || !tidy(r.CompanyName)) continue;
    const spec = specialtyFor(r.LicenseType || "", r.LicenseClassification || "");
    if (!spec) continue;
    const name = companyTitle(r.CompanyName);
    const key = companyKey(name);
    if (!key) continue;
    const addr = splitAddress(r.Address);
    const e = by.get(key) ?? { name, specialties: [], phone: "", street: addr.street, city: addr.city, state: addr.state, zip: addr.zip, licenses: 0, expires: "" };
    if (!e.specialties.includes(spec)) e.specialties.push(spec);
    if (!e.phone) e.phone = formatPhone(r.BusinessPhone);
    if (!e.city && addr.city) Object.assign(e, { street: addr.street, city: addr.city, state: addr.state, zip: addr.zip });
    e.licenses++;
    if ((r.ExpirationDate || "") > e.expires) e.expires = String(r.ExpirationDate || "").slice(0, 10);
    by.set(key, e);
  }
  const out = [];
  for (const [key, e] of by) {
    // Trades first, GC classes after: "Electrical, General contractor (residential)".
    e.specialties.sort((a, b) => Number(isGC(a)) - Number(isGC(b)) || a.localeCompare(b));
    const a = activity.get(key);
    out.push({ ...e, ...(a ? { permits: a.permits, lastPermit: a.last, permitCity: a.city } : {}) });
  }
  return out.sort((a, b) => (b.permits ?? 0) - (a.permits ?? 0) || a.name.localeCompare(b.name));
}
