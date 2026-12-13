// Turns city procurement open data into "open contracts" for the Bids tab:
// public construction work you can bid on now, with the agency's published
// estimate when the notice has one and recent awards of the same kind of work
// (what the city actually paid) to price against.
// Pure functions only (no network), so they can be unit tested.
// Sources (no keys needed):
//   New York City: City Record Online notices (dg92-zbpx), solicitations + awards
//   Los Angeles: RAMP LA open bids (hf3r-utnq) + awards (h8mw-iegk)
//   Colorado: Denver (current bids page, each bid's estimate, bid tabulations),
//     CDOT Go Sheet (advertised and upcoming state highway projects, ArcGIS),
//     Boulder County (current solicitations chart), Grand Junction (current projects)
// Only the notice, the agency and the amounts are copied: no contact names, emails or phones.

/** Kind of work, first match wins. The first five match the Estimator's trades. */
export const WORK_TYPES = [
  ["roofing", "Roofing", /\b(RE-?ROOF\w*|ROOF\w*)/],
  ["facade", "Facade & masonry", /\b(FA[CÇ]ADES?|MASONRY|BRICK\w*|PARAPETS?|RE-?POINT\w*|STUCCO|TERRA ?COTTA|LOCAL LAW 11|LL ?11)\b/],
  ["concrete", "Concrete & sidewalks", /\b(CONCRETE|SIDEWALKS?|CURBS?|PEDESTRIAN RAMPS?|RETAINING WALLS?|SLABS?|FOUNDATIONS?|FLATWORK|PLAZA)\b/],
  ["paint", "Painting", /\b(PAINT\w*|COATINGS?)\b/],
  ["drywall", "Interior renovation", /\b(INTERIOR|RENOVAT\w*|REMODEL\w*|TENANT IMPROVEMENTS?|BUILD-?OUTS?|COMFORT STATIONS?|RESTROOMS?|BATHROOMS?|KITCHENS?|CEILINGS?|DRYWALL|GYPSUM|FLOOR(ING|S)?|VC FLOOR)\b/],
  ["site", "Streets, sewer & water", /\b(SEWERS?|WATER MAINS?|STORM ?DRAIN\w*|DRAINAGE|PAVING|PAVEMENT|RESURFAC\w*|STREET (IMPROVEMENTS?|RECONSTRUCTION|RESURFACING|LIGHTING)|ROADWAYS?|STREETSCAPE|BIKE|GREEN INFRASTRUCTURE|PUMPING STATION|TRAFFIC SIGNALS?|BRIDGES?|BULKHEAD|CULVERTS?|UTILIT\w*|ATP|SAFE ROUTES|WASTEWATER|SANITARY|INTERCEPTOR|MANHOLES?|PIPE|MILL\b|OVERLAY|CHIP ?SEAL|CRACK SEAL|REPAVING|PAVEMENT MARKING|INTERSECTIONS?|MEDIANS|MULTIMODAL|HIGHWAY|TRAILS?|GUARDRAIL|STRIPING|SIGNALS?|RESERVOIR|CATCH BASINS?|CSO|FLOOD\w*|DAMS?|TUNNELS?|SHAFTS?|OUTLETS?)\b/],
  ["mep", "Electrical, HVAC & plumbing", /\b(ELECTRIC\w*|HVAC|MECHANICAL|PLUMBING|BOILERS?|ELEVATORS?|LIGHTING|FIRE ALARM|SPRINKLERS?|GENERATORS?|CHILLERS?|SOLAR|POWER|COOLING|FREEZERS?|REFRIGERAT\w*)\b/],
  ["parks", "Parks & playgrounds", /\b(PARKS?|PLAYGROUNDS?|PLAY STRUCTURES?|GREENING|FIELDS?|LANDSCAP\w*|TREES?|COURTS?)\b/],
  ["building", "General construction", /\b(RECONSTRUCT\w*|CONSTRUCT\w*|REHAB\w*|RESTOR\w*|BUILDINGS?|ADDITIONS?|ABATEMENT|DEMOLITION|IMPROVEMENTS?|GENERAL|MODERNIZ\w*|SEISMIC|REPAIRS?|RETROFIT\w*|MODULAR|DESIGN-?BUILD|HOUSING)\b/],
];
export const WORK_LABEL = Object.fromEntries(WORK_TYPES.map(([k, l]) => [k, l]));
export const ESTIMATOR_TRADES = ["roofing", "concrete", "paint", "drywall"];

/** Not construction work, even when filed under a construction category. */
const NOT_WORK = /(\b(ENGINEERING )?DESIGN( SERVICES)?\s*$|\bENGINEERING DESIGN\b|\b30% |\bLEASE\b|\bHAULING\b|\bRENTAL\b|\bSURVEY\b)|\b(CONSTRUCTION MANAGEMENT|CONST(RUCTION)? MGMT|DESIGN SERVICES|ENGINEERING SERVICES|INSPECTION SERVICES|TESTING|CONSULTANT|CONSULTING|ARCHITECT\w*|SURVEY\w*|SOFTWARE|PARTS|SUPPLIES|TRAINING|REQUEST FOR INFORMATION|ENVIRONMENTAL SERVICES|RESIDENT ENGINEERING|DECANTING)\b/;

export const tidy = (s) => String(s || "").replace(/\s+/g, " ").trim();
const day = (s) => (s ? String(s).slice(0, 10) : "");

const NOTICE_PREFIX = /^(correction|bid extension|amended|amendment|addendum|re-?bid|re-?advertis\w*)\s*[:\-–]\s*/i;
/** A leading code: has a digit ("82627B0009-BEPA:", "PW77ELEV,") or is a short tag before " - " ("HWXPRATT - "). */
const CODE = /^(\|\s*|(?:RFQ|RFP|RFB|PIN|CIP|IFB|FORMAL|LAUSD|SMD[\w&-]*)\b\s*#?\s*|[A-Z0-9_&'#-]*\d[A-Z0-9_&'#-]*(?:\s*\([A-Z]+\))?\s*(?:[,:|]|\s[-–|])\s*|(?=[A-Z0-9_&'#-]*\d)[A-Z0-9_&'#-]{7,}\s+|[A-Z]{3,12}\s+[-–|]\s+)/;

/** Notice titles carry codes and shouting: "82627B0009-BEPA: GI-CONS-4: Installation of …" → "Installation of …". */
export function cleanTitle(s) {
  let t = tidy(s), amended = false;
  for (let i = 0; i < 8; i++) {
    const before = t;
    if (NOTICE_PREFIX.test(t)) { amended = true; t = t.replace(NOTICE_PREFIX, ""); }
    t = t.replace(CODE, "").replace(/^[-–:|,\s]+/, "");
    if (t === before) break;
  }
  t = t.replace(/\s*-\s*Closing:.*$/i, "");
  if (t.length < 8) t = tidy(s);
  if (t === t.toUpperCase()) t = t.toLowerCase().replace(/(^|\.\s+|\|\s+)([a-z])/g, (m) => m.toUpperCase());
  t = t.length > 140 ? `${t.slice(0, 137).replace(/\s+\S*$/, "")}…` : t;
  return amended ? `${t} (amended)` : t;
}

/**
 * Kind of work from a title. `fallback` is used for notices already filed as construction.
 * @param {string} title
 * @param {string | null} [fallback]
 * @returns {string | null}
 */
export function workType(title, fallback = null) {
  const d = tidy(title).toUpperCase();
  if (!d || NOT_WORK.test(d)) return null;
  for (const [k, , re] of WORK_TYPES) if (re.test(d)) return k;
  return fallback;
}

const strip = (html) => tidy(String(html || "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#36;/g, "$").replace(/<[^>]+>/g, " "));
const dollars = (n, unit) => Math.round(Number(String(n).replace(/,/g, "")) * (/^m/i.test(unit || "") ? 1e6 : 1));

/**
 * The agency's published estimate, when the notice states one:
 * "estimated construction cost … will range from $2,000,000 to $25,000,000" → {min, max};
 * "is up to $3,000,000" / "Under $2,100,000" → {max}; "greater than $15,000,000" → {min}.
 */
export function parseEstimate(text) {
  const t = strip(text);
  const m = t.match(/estimat\w*[^$]{0,80}?\$\s?(\d[\d,]*(?:\.\d+)?)\s*(million|m\b)?(?:\s*(?:to|-|–|and)\s*\$?\s?(\d[\d,]*(?:\.\d+)?)\s*(million|m\b)?)?/i);
  if (!m) return null;
  const a = dollars(m[1], m[2]);
  const b = m[3] ? dollars(m[3], m[4] || m[2]) : null;
  if (!(a > 0)) return null;
  const lead = m[0].slice(0, m[0].indexOf("$")).toLowerCase();
  if (b && b > a) return { min: a, max: b };
  if (/(up to|under|less|below|not to exceed|maximum|not exceed)/.test(lead)) return { max: a };
  if (/(greater|more|over|exceed|at least|minimum|range)/.test(lead)) return { min: a };
  return { min: a, max: a };
}

export const nycNoticeUrl = (id) => `https://a856-cityrecord.nyc.gov/RequestDetail/${encodeURIComponent(id)}`;

export function contractFromNYC(r) {
  const type = workType(r.short_title, "building");
  if (!type) return null;
  return {
    id: `nyc-${r.request_id}`, city: "nyc", title: cleanTitle(r.short_title), type, agency: tidy(r.agency_name),
    method: tidy(r.selection_method_description), posted: day(r.start_date), due: day(r.due_date),
    estimate: parseEstimate(`${r.additional_description_1 || ""} ${r.other_info_1 || ""}`),
    // A request for qualifications gets you on a list for future jobs; it is not a bid with a price.
    prequalified: /qualifi|PQL/i.test(`${r.selection_method_description} ${r.short_title}`),
    url: nycNoticeUrl(r.request_id),
  };
}

export function contractFromLA(r) {
  const type = workType(r.title, "building");
  if (!type) return null;
  return {
    id: `la-${r.rampid}`, city: "la", title: cleanTitle(r.title), type, agency: tidy(r.department),
    method: tidy(String(r.type || "").replace(/^\w+ - /, "")), posted: day(r.bidpost), due: day(r.closedate),
    estimate: null, prequalified: /\bRFQ\b|qualifications/i.test(`${r.type} ${r.title}`), url: r.url?.url || "https://www.rampla.org/",
  };
}

/** An award becomes a comparable: kind of work and what the city paid. */
export function award(city, title, amount, date) {
  const type = workType(title);
  const amt = Math.round(Number(amount));
  if (!type || !(amt >= 10000)) return null;
  return { city, type, amount: amt, date: day(date), title: cleanTitle(title) };
}

function quantile(sorted, q) {
  const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return Math.round(sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo));
}

/**
 * Middle half of what the city paid for this kind of work (needs at least 3 awards).
 * @returns {Record<string, {n: number, low: number, median: number, high: number, recent: object[]}>}
 */
export function comparables(awards) {
  /** @type {Record<string, any[]>} */
  const groups = {};
  const seen = new Set();
  for (const a of awards) {
    const key = `${a.city}|${a.title}|${a.amount}`;
    if (seen.has(key)) continue;
    seen.add(key);
    (groups[`${a.city}:${a.type}`] ??= []).push(a);
  }
  /** @type {Record<string, any>} */
  const out = {};
  for (const [k, xs] of Object.entries(groups)) {
    if (xs.length < 3) continue;
    const s = xs.map((x) => x.amount).sort((a, b) => a - b);
    const recent = [...xs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map(({ title, amount, date }) => ({ title, amount, date }));
    out[k] = { n: s.length, low: quantile(s, 0.25), median: quantile(s, 0.5), high: quantile(s, 0.75), recent };
  }
  return out;
}

/** Same notice posted twice (an amendment) → keep the latest. */
export function dedupeContracts(list) {
  const seen = new Map();
  for (const c of list) {
    const key = `${c.city}:${c.title.toLowerCase().replace(/\W+/g, " ").trim()}`;
    const prev = seen.get(key);
    if (!prev || c.posted > prev.posted || (c.posted === prev.posted && c.due > prev.due)) seen.set(key, c);
  }
  return [...seen.values()].sort((a, b) => a.due.localeCompare(b.due));
}

// ---------- Colorado ----------

const MONTHS = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
/** "January 29, 2027" or "01/22/2027" → "2027-01-29". */
export function usDate(s) {
  const t = String(s || "");
  let m = t.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(\d{4})/i);
  if (m) return `${m[3]}-${String(MONTHS[m[1].toLowerCase()]).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  m = t.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  return "";
}
/** HTML → plain text, keeping line breaks between blocks. */
export function htmlText(h) {
  return String(h || "")
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(br|\/p|\/li|\/h\d|\/tr|\/div|\/strong)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&#36;/g, "$").replace(/&ndash;/g, "–")
    .split("\n").map(tidy).filter(Boolean).join("\n");
}

/** Denver "Current Bidding Opportunities": one entry per open bid. */
export function parseDenverList(html) {
  const out = [];
  const re = /<a href="(https:\/\/www\.denvergov\.org\/Business\/Contract-Administration\/Bids\/(\d+))"[^>]*>([\s\S]*?)<\/a>/g;
  for (const m of String(html).matchAll(re)) {
    const block = htmlText(m[3]);
    const title = tidy((m[3].match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1]?.replace(/<[^>]+>/g, " "));
    const due = usDate((block.match(/Clos\w+[^\n]*\n?[^\n]*/) || [""])[0]);
    const status = (block.match(/Status:\s*(\w+)/) || [])[1] || "";
    if (title && due) out.push({ id: m[2], url: m[1], title, due, open: /open/i.test(status) });
  }
  return out;
}

export function contractFromDenver(item, detailHtml) {
  const type = workType(item.title, "building");
  if (!type) return null;
  const text = htmlText(detailHtml || "");
  return {
    id: `denver-${item.id}`, city: "denver", place: "Denver", title: cleanTitle(item.title), type, agency: "City and County of Denver",
    method: /^RFQ\b/i.test(item.title) ? "Request for Qualifications" : /^RFP\b/i.test(item.title) ? "Request for Proposals" : "Invitation for Bid",
    posted: usDate((text.match(/Contract No\.[^\n]*\n?([A-Z][a-z]+ \d{1,2}, \d{4})/) || [])[1]) || "", due: item.due,
    estimate: parseEstimate(text),
    prequalified: /^RFQ\b/i.test(item.title),
    url: item.url,
  };
}

/** Denver bid tabulations: what the city awarded. The number starts with the year. */
export function parseDenverAwards(html) {
  const out = [];
  for (const row of String(html).split(/<tr[\s>]/).slice(1)) {
    const m = row.match(/(\d{9})\s*-\s*([^<]+?)\s*<span/);
    const amt = row.match(/<td[^>]*>\s*\$([\d,]+(?:\.\d+)?)\s*<\/td>/);
    if (!m || !amt) continue;
    const a = award("denver", m[2].replace(/&amp;/g, "&").replace(/&nbsp;/g, " "), Number(amt[1].replace(/,/g, "")), `${m[1].slice(0, 4)}-07-01`);
    if (a) out.push(a);
  }
  return out;
}

/** Boulder County "Current Solicitations Chart": due, number, title (link), department. */
export function parseBoulderCounty(html) {
  const out = [];
  const re = /<tr>\s*<td>([^<]+)<\/td>\s*<td>([^<]+)<\/td>\s*<td><a href="([^"]+)">([^<]+)<\/a><\/td>\s*<td>([^<]+)<\/td>\s*<\/tr>/g;
  for (const m of String(html).matchAll(re)) {
    const title = tidy(m[4]), type = workType(title);
    if (!type) continue;
    out.push({
      id: `boulder-${tidy(m[2])}`, city: "boulder", place: "Boulder County", title: cleanTitle(title), type, agency: `Boulder County ${tidy(m[5])}`,
      method: /^RFQ/i.test(m[2]) ? "Request for Qualifications" : /^RFP/i.test(m[2]) ? "Request for Proposals" : "Invitation for Bid",
      posted: "", due: usDate(m[1]), estimate: null, prequalified: /^RFQ/i.test(m[2]), url: m[3],
    });
  }
  return out;
}

/** Grand Junction "Current Projects": title, number, "Responses Due <date>". */
export function parseGrandJunction(html) {
  const lines = htmlText(html).split("\n");
  const out = [];
  for (let i = 1; i < lines.length - 1; i++) {
    if (!/^(RFP|IFB|RFQ|SOQ|ITB)-[\w-]+$/i.test(lines[i]) || !/^Responses Due/i.test(lines[i + 1])) continue;
    const title = lines[i - 1], type = workType(title);
    if (!type) continue;
    out.push({
      id: `gj-${lines[i]}`, city: "gj", place: "Grand Junction", title: cleanTitle(title), type, agency: "City of Grand Junction",
      method: /^IFB|^ITB/i.test(lines[i]) ? "Invitation for Bid" : /^RFQ|^SOQ/i.test(lines[i]) ? "Request for Qualifications" : "Request for Proposals",
      posted: "", due: usDate(lines[i + 1]), estimate: null, prequalified: /^RFQ|^SOQ/i.test(lines[i]), url: "https://www.gjcity.org/501/Purchasing-Bids",
    });
  }
  return out;
}

/** CDOT budget category → estimate. "$1 to $1,000,000" is "under $1M". */
export function cdotBudget(s) {
  const t = String(s || "");
  if (/pending/i.test(t)) return null;
  const n = [...t.matchAll(/\$([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
  if (/greater|more|over/i.test(t) && n[0]) return { min: n[0] };
  if (n.length === 2) return n[0] <= 1 ? { max: n[1] } : { min: n[0], max: n[1] };
  return null;
}
const isoDay = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : "");
const titleCase = (s) => tidy(s).toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (m) => m.toUpperCase()).replace(/\b(Us|Sh|I|Ada|Hma|Fdr|Hsip|Ccd|Cm|Gc)\b/g, (w) => w.toUpperCase());

/**
 * CDOT Go Sheet project. Advertised with a bid date ahead → open now.
 * Not advertised yet → coming soon, with the planned ad date. Names and phones are not copied.
 */
export function contractFromCDOT(a, today) {
  const letting = isoDay(a.Letting_Date), ad = isoDay(a.ActualAd_Date), planned = isoDay(a.ScheduledAd_Date);
  const open = Boolean(ad && letting && letting >= today);
  const upcoming = !ad && planned && planned >= today;
  if (!open && !upcoming) return null;
  const work = tidy(a.ProposalOfWork), where = tidy(String(a.ProjectLocation || "").replace(/\n/g, " "));
  const type = workType(work, "site") === "building" ? "site" : workType(work, "site");
  if (!type || !work) return null;
  const county = tidy(a.County);
  return {
    id: `cdot-${a.ProjectId || a.PROJECT_ID}`, city: "cdot", place: county ? `${county} County` : "Colorado", title: `${titleCase(work)}${where ? ` · ${titleCase(where)}` : ""}`.slice(0, 160),
    type, agency: a.AdBy === "LOCAL" ? "Local agency, CDOT-funded" : "Colorado Department of Transportation",
    method: /CM\/GC|CM@Risk/i.test(a.DeliveryMethod || "") ? "CM/GC" : "Design-Bid-Build", posted: ad || "", due: open ? letting : planned,
    status: open ? "open" : "upcoming",
    estimate: cdotBudget(a.BudgetRange), prequalified: false,
    project: tidy(a.ProjectNumber),
    url: "https://www.codot.gov/business/bidding/future-bidding-opportunities",
  };
}
