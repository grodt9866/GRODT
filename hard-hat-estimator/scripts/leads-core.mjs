// Turns city building-permit open data into "open jobs" for the app: permit
// applications filed with the city that have no permit issued yet.
// Pure functions only (no network), so they can be unit tested.
// Cities (only ones that publish not-yet-issued applications with a dollar value):
//   New York: DOB NOW job filings (w9ak-ipjd) + facade (FISP) filings (xubg-57si)
//   Los Angeles: LADBS building permits submitted (gwh9-jnip)
//   San Francisco: DBI building permits (i98e-djp9)
//   Seattle: SDCI building permits (76t5-zqzr)
// No person's name is ever copied out: only the building, the work and the dates.

/** Trades the app's calculators cover, matched on the job description. */
export const TRADE_PATTERNS = {
  roofing: /\b(RE-?ROOF\w*|ROOFING|NEW ROOF|ROOF (REPLACEMENT|REPAIRS?|MEMBRANE|COVERING|DECK)|REPLACE (THE )?ROOF)\b/,
  facade: /\b(FA[CÇ]ADES?|PARAPETS?|MASONRY|BRICK\w*|RE-?POINT\w*|LINTELS?|FISP|LL ?11|LOCAL LAW 11|CORNICES?|STUCCO|TERRA ?COTTA|SIDING)\b/,
  drywall: /\b(PARTITIONS?|GYPSUM|SHEETROCK|DRYWALL|GUT RENOVATION|INTERIOR RENOVATION|RENOVAT\w*|FINISHES|REMODEL\w*|KITCHENS?|BATHROOMS?|TENANT IMPROVEMENTS?|BUILD-?OUTS?|FINISH-?OUTS?|ADDITIONS?|BASEMENT FINISH\w*)\b/,
  paint: /\b(PAINT\w*)\b/,
  concrete: /\b(CONCRETE|SIDEWALKS?|SLABS?|FOUNDATIONS?|CURBS?|DRIVEWAYS?|RETAINING WALLS?|UNDERPINNING|PATIOS?|FLATWORK|STEM WALLS?)\b/,
};
export const TRADES = Object.keys(TRADE_PATTERNS);

/** Filing statuses that mean "plan is in, no permit yet". */
export const OPEN_STATUSES = ["Approved", "Plan Examiner Review", "Objections", "Pending Plan Examiner Assignment"];

/** Mentions of other filings ("in conjunction with the interior renovation under job X") aren't this job's work. */
const stripCrossRefs = (d) => d.replace(/\b(IN CONJUNCTION WITH|IN CONNECTION WITH|FILED UNDER|COVERED UNDER|AS PART OF)\b[^.;]*/g, " ");

const WHOLE_BUILDING = /\b(ERECT\w*|CONSTRUCT\w*|NEW)\b.*\b(BUILDINGS?|DWELLINGS?|RESIDENCES?|HOUSES?|HOMES?|STOR(Y|IES)|UNITS?|APARTMENTS?|TOWNHOUSES?|SFD|ADU)\b|\b\d+[- ]STOR(Y|IES)\b/;
const SMALL_STRUCTURE = /\b(SHEDS?|FENCES?|SIGNS?|CARPORTS?|PERGOLAS?|GAZEBOS?|TRELLIS\w*|POOLS?|SPAS?)\b/;

export function tradesFor(description, jobType) {
  const d = stripCrossRefs(String(description || "").toUpperCase());
  // A whole new building needs every trade; its side filings (pavement plans, plumbing) don't.
  if (/^New Building/i.test(String(jobType || "")) && WHOLE_BUILDING.test(d) && !SMALL_STRUCTURE.test(d)) return [...TRADES];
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
const day = (s) => (s ? String(s).slice(0, 10) : "");
export const address = (houseNo, street) => tidy(`${tidy(houseNo)} ${title(street)}`);

export function shortDescription(s, max = 180) {
  const t = tidy(s);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,.;:\s]+$/, "") + "…";
}

/** Shared shape: one open job, or null when it isn't a lead (no cost, no trade we cover). */
function openJob(f) {
  const cost = Math.round(Number(f.cost) || 0);
  if (cost <= 0 || !f.id || !f.addr) return null;
  const trades = tradesFor(f.desc, f.isNew ? "New Building" : f.type);
  if (!trades.length) return null;
  return {
    id: String(f.id), addr: f.addr, region: tidy(f.region), area: tidy(f.area), zip: tidy(f.zip).slice(0, 5), cost,
    type: tidy(f.type), status: tidy(f.status), filed: day(f.filed), approved: day(f.approved),
    desc: shortDescription(sentenceCase(f.desc)), bldg: tidy(f.bldg), trades, url: f.url,
    ...(f.bin ? { bin: tidy(f.bin) } : {}),
  };
}
const streetAddress = (s) => title(s).replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (_, n, x) => n + x.toLowerCase()).replace(/\b([NSEW])\b(?=\s)/g, (m) => m.toUpperCase());

/** The city's public building record (owner, filings, violations) by NYC building ID. */
export const nycRecord = (bin) => `https://a810-bisweb.nyc.gov/bisweb/PropertyProfileOverviewServlet?bin=${encodeURIComponent(bin)}`;

/** One DOB NOW job filing row → an open job, or null if it isn't one. */
export function jobFromFiling(r) {
  if (!r || r.first_permit_date) return null;
  if (!OPEN_STATUSES.includes(r.filing_status)) return null;
  return openJob({
    id: String(r.job_filing_number || "").replace(/-[A-Z]\d+$/, ""),
    addr: address(r.house_no, r.street_name), region: r.borough, area: r.nta, zip: r.postcode, bin: r.bin,
    cost: r.initial_cost, type: r.job_type, status: r.filing_status, filed: r.filing_date, approved: r.approved_date,
    desc: r.job_description, bldg: r.building_type === "Other" ? "" : r.building_type, url: nycRecord(r.bin),
  });
}

/** Los Angeles: submitted building permits not yet issued. */
export const LA_CLOSED = ["Permit Issued", "Permit Finaled", "Issued", "Cancelled", "Withdrawn", "Expired", "Closed", "Permit Expired", "Permit Closed", "Application Expired", "Plans on Hold", "No Progress"];
export function jobFromLA(r) {
  if (!r || r.issue_date || LA_CLOSED.includes(r.status_desc) || r.permit_group !== "Building") return null;
  if (/demolition/i.test(r.permit_type || "")) return null;
  const parts = String(r.permit_nbr || "").split("-");
  return openJob({
    id: r.permit_nbr, addr: streetAddress(r.primary_address), region: r.apc, area: title(r.cnc || r.cpa).replace(/\b(Cc|Nc)\b/g, (m) => m.toUpperCase()), zip: r.zip_code,
    cost: r.valuation, type: String(r.permit_type || "").replace(/^Nonbldg-/, "Non-building: ").replace(/^Bldg-/, "Building: "), isNew: /^Bldg-New/i.test(r.permit_type || ""),
    status: r.status_desc, filed: r.submitted_date, approved: "", desc: r.work_desc, bldg: r.use_desc,
    url: parts.length === 3 ? `https://www.ladbsservices2.lacity.org/OnlineServices/PermitReport/PcisPermitDetail?id1=${parts[0]}&id2=${parts[1]}&id3=${parts[2]}` : undefined,
  });
}

/** San Francisco: permits filed or approved, not yet issued. */
export function jobFromSF(r) {
  if (!r || r.issued_date || !["filed", "approved", "reinstated"].includes(r.status)) return null;
  if (/demolition/i.test(r.permit_type_definition || "")) return null;
  const cost = Number(r.revised_cost) > 0 ? r.revised_cost : r.estimated_cost;
  return openJob({
    id: r.permit_number, addr: tidy(`${tidy(r.street_number)} ${title(r.street_name)} ${title(r.street_suffix)}`),
    region: title(r.neighborhoods_analysis_boundaries), area: title(r.neighborhoods_analysis_boundaries), zip: r.zipcode,
    cost, type: sentenceCase(String(r.permit_type_definition || "").toUpperCase()).replace(/^Otc /, "Over-the-counter "), isNew: /new construction/i.test(r.permit_type_definition || ""),
    status: title(r.status), filed: r.filed_date, approved: r.approved_date, desc: r.description, bldg: title(r.proposed_use || r.existing_use),
    url: `https://dbiweb02.sfgov.org/dbipts/default.aspx?page=PermitDetails&PermitNumber=${encodeURIComponent(r.permit_number || "")}`,
  });
}

/** Seattle: building permit applications in review, with no contractor named yet. */
export const SEATTLE_OPEN = ["Application Completed", "Reviews In Process", "Corrections Required", "Corrections Submitted", "Awaiting Information", "Reviews Completed", "Ready for Issuance"];
export function jobFromSeattle(r) {
  if (!r || r.issueddate || r.contractorcompanyname || !SEATTLE_OPEN.includes(r.statuscurrent)) return null;
  if (/demolition/i.test(r.permittypedesc || "")) return null;
  return openJob({
    id: r.permitnum, addr: streetAddress(r.originaladdress1), region: "", area: "", zip: r.originalzip,
    cost: r.estprojectcost, type: tidy(r.permittypedesc), isNew: /^New$/i.test(r.permittypedesc || ""),
    status: r.statuscurrent, filed: r.applieddate, approved: "", desc: r.description, bldg: r.permitclass,
    url: r.link?.url,
  });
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
      region: tidy(r.borough),
      url: nycRecord(tidy(r.bin)),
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
    jobs: jobs.map((j) => (unsafeBins.has(j.bin) ? { ...j, unsafe: unsafeBins.get(j.bin) } : j)).map((j) => { const { bin, ...rest } = j; void bin; return rest; }),
    unsafe: unsafe.map((u) => (facadePlanBins.has(u.bin) ? { ...u, planFiled: true } : u)),
  };
}

/** Statuses that mean the job is over or dead, not a lead. */
export const CLOSED_STATUS = /(final|complete|closed|withdr|cancel|void|expire|abandon|abort|denied|revoked|suspend|c of [co]|certificate|inactive)/i;
const BUSINESS = /\b(L\.?L\.?C|INC|CORP\w*|CO|COMPANY|LTD|L\.?L?\.?P|PLLC|CONSTRUCTION|BUILDERS?|BUILDING|ROOFING|CONTRACT\w*|SERVICES?|GROUP|HOMES?|RENOVATIONS?|REMODEL\w*|DEVELOPMENT|ENTERPRISES?|SOLAR|ELECTRIC\w*|PLUMBING|MECHANICAL|HVAC|PAINTING|CONCRETE|MASONRY|DESIGN|PROPERTIES|SYSTEMS|ENERGY|EXTERIORS?|INTERIORS?|INDUSTRIES|SOLUTIONS|ASSOCIATES)\b/i;
/** Only a company name is shown for a contractor; a bare person's name is dropped. */
export function companyName(s) {
  const t = tidy(String(s || "").replace(/^"|"$/g, ""));
  if (!t || !BUSINESS.test(t)) return "";
  return t === t.toUpperCase() ? title(t).replace(/\b(Llc|Inc|Hvac|Lp|Llp|Pllc)\b/g, (m) => m.toUpperCase()) : t;
}

/**
 * Any city's permit row, already mapped to common fields (see leads-cities.mjs) →
 * an "open" job (filed, not issued: no contractor yet) or a "permitted" one
 * (issued: contractor hired, useful to subs and suppliers), or null.
 */
export function genericJob(f) {
  if (!f || CLOSED_STATUS.test(f.status || "")) return null;
  const permitted = Boolean(f.issued) || /^(issued|active)$/i.test(tidy(f.status));
  // Feeds glue type and description fields together: drop repeats and stray separators.
  const parts = [...new Set(String(f.desc || "").split(/\s+\.\s+|\s*\.\s*$/).map(tidy).filter(Boolean))];
  const status = tidy(f.status) === tidy(f.status).toUpperCase() ? title(f.status) : tidy(f.status);
  const j = openJob({ ...f, desc: parts.join(". "), status, addr: f.addr === String(f.addr).toUpperCase() ? title(f.addr) : f.addr });
  if (!j) return null;
  const contractor = permitted ? companyName(f.contractor) : "";
  return { ...j, kind: permitted ? "permitted" : "open", ...(permitted ? { issued: day(f.issued || f.filed) } : {}), ...(contractor ? { contractor } : {}) };
}
