// Turns NYC Department of Buildings open data into "open jobs" for the app.
// Pure functions only (no network), so they can be unit tested.
// Data: NYC Open Data, DOB NOW job application filings (w9ak-ipjd) and
// DOB NOW facade (FISP) compliance filings (xubg-57si). Public records.
// No person's name is ever copied out: only the building, the work and the dates.

/** Trades the app's calculators cover, matched on the job description. */
export const TRADE_PATTERNS = {
  roofing: /\b(RE-?ROOF\w*|ROOFING|NEW ROOF|ROOF (REPLACEMENT|REPAIRS?|MEMBRANE|COVERING|DECK)|(REPAIR|REPLACE|REBUILD) (THE |EXISTING |\(E\) )?ROOF)\b/,
  facade: /\b(FA[CÇ]ADES?|PARAPETS?|MASONRY|BRICK\w*|RE-?POINT\w*|LINTELS?|FISP|LL ?11|LOCAL LAW 11|CORNICES?|STUCCO|TERRA ?COTTA)\b/,
  drywall: /\b(PARTITIONS?|GYPSUM|SHEETROCK|DRYWALL|GUT RENOVATION|INTERIOR RENOVATION|RENOVAT\w*|REMODEL\w*|FINISHES)\b/,
  paint: /\b(PAINT\w*)\b/,
  concrete: /\b(CONCRETE|SIDEWALKS?|SLABS?|FOUNDATIONS?|CURBS?|DRIVEWAYS?|RETAINING WALLS?|UNDERPINNING)\b/,
};
export const TRADES = Object.keys(TRADE_PATTERNS);

/** Filing statuses that mean "plan is in, no permit yet". */
export const OPEN_STATUSES = ["Approved", "Plan Examiner Review", "Objections", "Pending Plan Examiner Assignment"];

/** Mentions of other filings ("in conjunction with the interior renovation under job X") aren't this job's work. */
const stripCrossRefs = (d) => d.replace(/\b(IN CONJUNCTION WITH|IN CONNECTION WITH|FILED UNDER|COVERED UNDER|AS PART OF)\b[^.;]*/g, " ");

/** Words that mean a whole building (or a whole added unit) goes up, not a side filing. */
const WHOLE_BUILD = /\b(ERECT\w*|CONSTRUCT\w*|NEW (\d+[- ]STOR(Y|IES)|BUILDING)|\d+[- ]STOR(Y|IES)|DWELLINGS?|ADU|SFD|SFR|ADDITION)\b/;

/** `isNew`: the filing is for a new building (or an addition), per the city's own job type. */
export function tradesFor(description, jobType, isNew = /^New Building/i.test(String(jobType || ""))) {
  const d = stripCrossRefs(String(description || "").toUpperCase());
  // A whole new building needs every trade; its side filings (pavement plans, plumbing) don't.
  if (isNew && WHOLE_BUILD.test(d)) return [...TRADES];
  return TRADES.filter((t) => TRADE_PATTERNS[t].test(d));
}

const tidy = (s) => String(s || "").replace(/\s+/g, " ").trim();
const title = (s) => tidy(s).toLowerCase().replace(/(^|[\s\-/])([a-z])/g, (m) => m.toUpperCase());
/** City filings are often ALL CAPS: make them readable sentences. */
export const sentenceCase = (s) => {
  const t = tidy(s);
  const letters = t.replace(/[^A-Za-z]/g, "");
  if (!letters || letters.replace(/[^A-Z]/g, "").length / letters.length < 0.7) return t;
  return t.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(nyc|dob|fisp|ll ?11|hvac|ada|c of o|nb|alt)\b/g, (m) => m.toUpperCase());
};
/** Filings sometimes carry a staff note like "ATTN JANE DOE EMAILED 12/03/2026": drop it, no names leave the city's data. */
export const scrubNames = (s) => String(s || "")
  .replace(/\bATTN:?\s+[A-Za-z][A-Za-z'.-]*(\s+[A-Za-z][A-Za-z'.-]*)?(\s+EMAILED)?(\s+\d{1,2}\/\d{1,2}\/\d{2,4})?/gi, " ")
  .replace(/\b(EMAILED|EMAIL(ED)? TO)\s+\d{1,2}\/\d{1,2}\/\d{2,4}/gi, " ");
const day = (s) => (s ? String(s).slice(0, 10) : "");
export const address = (houseNo, street) => tidy(`${tidy(houseNo)} ${title(street)}`);
export { tidy, title, day };

export function shortDescription(s, max = 180) {
  const t = tidy(s);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,.;:\s]+$/, "") + "…";
}

/** One DOB NOW job filing row → an open job, or null if it isn't one. */
export function jobFromFiling(r) {
  if (!r || r.first_permit_date) return null;
  if (!OPEN_STATUSES.includes(r.filing_status)) return null;
  const cost = Math.round(Number(r.initial_cost) || 0);
  if (cost <= 0) return null;
  const trades = tradesFor(r.job_description, r.job_type);
  if (!trades.length) return null;
  return {
    id: String(r.job_filing_number || "").replace(/-[A-Z]\d+$/, ""),
    filing: r.job_filing_number,
    addr: address(r.house_no, r.street_name),
    boro: tidy(r.borough),
    zip: tidy(r.postcode),
    area: tidy(r.nta),
    bin: tidy(r.bin),
    link: r.bin ? `https://a810-bisweb.nyc.gov/bisweb/PropertyProfileOverviewServlet?bin=${encodeURIComponent(tidy(r.bin))}` : "",
    cost,
    type: tidy(r.job_type),
    status: tidy(r.filing_status),
    filed: day(r.filing_date),
    approved: day(r.approved_date),
    desc: shortDescription(sentenceCase(scrubNames(r.job_description))),
    bldg: tidy(r.building_type),
    trades,
  };
}

/** Keep one row per job (the first filing seen), newest first. */
export function dedupeJobs(jobs) {
  const seen = new Map();
  for (const j of jobs) if (j && !seen.has(j.id)) seen.set(j.id, j);
  return [...seen.values()].sort((a, b) => (b.approved || b.filed).localeCompare(a.approved || a.filed));
}

/** Facade filings → buildings whose latest report is UNSAFE. */
export function unsafeFacades(rows) {
  const latest = new Map();
  for (const r of rows) {
    const bin = tidy(r.bin);
    if (!bin) continue;
    const prev = latest.get(bin);
    if (!prev || day(r.filing_date) > day(prev.filing_date)) latest.set(bin, r);
  }
  return [...latest.values()]
    .filter((r) => r.current_status === "UNSAFE")
    .map((r) => ({
      bin: tidy(r.bin),
      addr: address(r.house_no, r.street_name),
      boro: tidy(r.borough),
      filed: day(r.filing_date),
      wall: String(r.exterior_wall_material_s_ || "").split(/;\s*/).map(title).filter((w) => w && w !== "Other").join(", "),
    }))
    .sort((a, b) => b.filed.localeCompare(a.filed));
}

/** Cross-link the two lists: jobs at unsafe buildings, and whether an unsafe building has a facade plan filed. */
export function linkLeads(jobs, unsafe) {
  const unsafeBins = new Map(unsafe.map((u) => [u.bin, u.filed]));
  const facadePlanBins = new Set(jobs.filter((j) => j.trades.includes("facade")).map((j) => j.bin));
  return {
    jobs: jobs.map((j) => (unsafeBins.has(j.bin) ? { ...j, unsafe: unsafeBins.get(j.bin) } : j)),
    unsafe: unsafe.map((u) => (facadePlanBins.has(u.bin) ? { ...u, planFiled: true } : u)),
  };
}
