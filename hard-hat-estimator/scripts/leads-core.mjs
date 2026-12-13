// Turns city building-permit open data into "open jobs" for the app: permit
// applications filed with the city that have no permit issued yet.
// Pure functions only (no network), so they can be unit tested.
// Cities (only ones that publish not-yet-issued applications with a dollar value):
//   New York: DOB NOW job filings (w9ak-ipjd) + facade (FISP) filings (xubg-57si)
//   Los Angeles: LADBS building permits submitted (gwh9-jnip)
//   San Francisco: DBI building permits (i98e-djp9)
//   Seattle: SDCI building permits (76t5-zqzr)
//   Colorado (ArcGIS): Denver construction permits, Boulder construction permits, Aspen permits in review
// Denver and Boulder also give "who's pulling permits": permits per contractor company (permitPullers).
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
  // ALL CAPS → Title Case, keeping suffixes and vowel-less abbreviations (DBS, WH) upper.
  return t === t.toUpperCase() ? title(t).replace(/\b(Llc|Inc|Hvac|Lp|Llp|Pllc)\b/g, (m) => m.toUpperCase()).replace(/\b[B-DF-HJ-NP-TV-Z][b-df-hj-np-tv-z]{1,3}\b/g, (m) => m.toUpperCase()) : t;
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

// ---------- Colorado (ArcGIS feeds: Denver, Boulder, Aspen) ----------

/** ArcGIS dates come as epoch milliseconds (Denver, Aspen) or as text (Boulder). */
export const arcDay = (v) => (v == null || v === "" ? "" : typeof v === "number" ? new Date(v).toISOString().slice(0, 10) : day(v));

/** Denver lists a permit class but no description: say what the class means so trades can be matched. */
const DENVER_CLASS = {
  "New Building": "New building", "Addition": "Addition", "Alteration/Tenant Finish": "Interior remodel or tenant finish",
  "Repair/Replace": "Repair or replace", "Phased Construction": "Phased construction", "Foundation Only/Excavation": "Foundation and excavation",
  "New Non-Building Structure": "New structure (not a building)",
};
/** Denver residential / commercial construction permits (issued, with the contractor). */
export function jobFromDenver(r, kind) {
  if (!r || r.CANCEL || r.FINAL_DATE || !DENVER_CLASS[r.CLASS]) return null;
  return genericJob({
    id: r.PERMIT_NUM, addr: streetAddress(r.ADDRESS), region: title(r.NEIGHBORHOOD), area: title(r.NEIGHBORHOOD),
    cost: r.VALUATION, desc: DENVER_CLASS[r.CLASS], type: `${kind}: ${r.CLASS}`, isNew: r.CLASS === "New Building",
    status: "Issued", filed: arcDay(r.DATE_RECEIVED), issued: arcDay(r.DATE_ISSUED), contractor: r.CONTRACTOR_NAME, bldg: kind,
  });
}

/** Boulder construction permits: open until issued; "Waiting for Licensed Contractor" means nobody is hired. */
export const BOULDER_TYPES = /^(Building Permit|Roofing Replacement|Siding Replacement)/;
export const boulderContractor = (s) => (/waiting for/i.test(s || "") ? "" : String(s || ""));
export function jobFromBoulder(r) {
  if (!r || !BOULDER_TYPES.test(r.PermitType || "")) return null;
  const contractor = boulderContractor(r.ContractorCompanyName);
  // Filed with a contractor already named: not a lead (but still counted as a permit pulled).
  if (!r.IssuedDate && companyName(contractor)) return null;
  return genericJob({
    id: r.PermitNum, addr: streetAddress(r.OriginalAddress), zip: r.OriginalZip, cost: r.EstProjectCost,
    desc: [r.PermitWorkType, r.Description].filter(Boolean).join(". "), isNew: /new/i.test(r.PermitWorkType || ""),
    type: String(r.PermitType || "").replace(/^Building Permit - /, "").replace(/ Permit$/, ""),
    status: r.StatusCurrent, filed: arcDay(r.AppliedDate), issued: arcDay(r.IssuedDate), contractor,
    url: `https://www.google.com/search?q=${encodeURIComponent(`Boulder permit ${r.PermitNum}`)}`,
  });
}

/** Aspen building permits still in review (the applicant is a person, so it's never copied). */
export function jobFromAspen(r) {
  if (!r || r.Issue_Date || !/^Building/i.test(r.Type || "")) return null;
  return genericJob({
    id: r.Permit__Number, addr: streetAddress(r.Address__Street), cost: r.Valuation,
    desc: [r.Class_of_Work, r.Description].filter(Boolean).join(". "), isNew: /^New/i.test(r.Class_of_Work || ""),
    type: [r.Type, r.Class_of_Work].filter(Boolean).join(": "), status: r.Status, filed: arcDay(r.New_Application_Date), bldg: r.Use_of_Building,
  });
}

/**
 * "Who's pulling permits": permits per contractor company over a window, busiest first.
 * rows: { name, cost, date, type }. Owner-builders and people's names are left out.
 */
export function permitPullers(rows, top = 60) {
  const by = new Map();
  for (const r of rows) {
    // "X INC DBA Y": show the trade name Y, or X when Y alone doesn't read as a company.
    const [legal, trade] = String(r.name || "").replace(/[,\s]+D\/?B\/?A\.?$/i, "").split(/\s+D\/?B\/?A\s+/i);
    const name = (trade && companyName(trade)) || companyName(legal);
    if (!name || /\b(home ?owner|owner)\b/i.test(name)) continue;
    const key = name.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\b(llc|inc|corp|corporation|co|company|ltd)\b/g, "").replace(/\s+/g, "");
    const p = by.get(key) ?? { name, permits: 0, value: 0, last: "", types: new Map() };
    p.permits++; p.value += Math.max(0, Math.round(Number(r.cost) || 0));
    if (r.date > p.last) p.last = r.date;
    const t = tidy(r.type);
    if (t) p.types.set(t, (p.types.get(t) ?? 0) + 1);
    by.set(key, p);
  }
  return [...by.values()]
    .sort((a, b) => b.permits - a.permits || b.value - a.value)
    .slice(0, top)
    .map((p) => ({ name: p.name, permits: p.permits, value: p.value, last: p.last, types: [...p.types].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t) }));
}
