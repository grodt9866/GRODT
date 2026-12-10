// Turns city building-permit open data into "open jobs" for the app: permit
// applications filed with the city that have no permit issued yet.
// Pure functions only (no network), so they can be unit tested.
// Cities (only ones that publish not-yet-issued applications with a dollar value):
//   New York: DOB NOW job filings (w9ak-ipjd) + facade (FISP) filings (xubg-57si)
//   Los Angeles: LADBS building permits submitted (gwh9-jnip)
//   San Francisco: DBI building permits (i98e-djp9)
//   Seattle: SDCI building permits (76t5-zqzr)
//   Montgomery County, MD: DPS residential (m88u-pqki) and commercial (i26v-w6bd) permits, status Open
// Cities that only publish issued permits get a second kind of lead, "just permitted":
// the general contractor is hired, so subs pitch their trade to the GC.
//   Chicago: building permits (ydr8-5enu)
//   Austin: issued construction permits (3syk-w9eu)
// No person's name is ever copied out: only the building, the work and the dates.

/** Trades the app's calculators cover, matched on the job description. */
export const TRADE_PATTERNS = {
  roofing: /\b(RE-?ROOF\w*|ROOFING|NEW ROOF|ROOF (REPLACEMENT|REPAIRS?|MEMBRANE|COVERING|DECK)|(REPAIR|REPLACE|REBUILD) (THE |EXISTING |\(E\) )?ROOF)\b/,
  facade: /\b(FA[CÇ]ADES?|PARAPETS?|MASONRY|BRICK\w*|RE-?POINT\w*|LINTELS?|FISP|LL ?11|LOCAL LAW 11|CORNICES?|STUCCO|TERRA ?COTTA)\b/,
  drywall: /\b(PARTITIONS?|GYPSUM|SHEETROCK|DRYWALL|GUT RENOVATION|INTERIOR RENOVATION|RENOVAT\w*|FINISHES)\b/,
  paint: /\b(PAINT\w*)\b/,
  concrete: /\b(CONCRETE|SIDEWALKS?|SLABS?|FOUNDATIONS?|CURBS?|DRIVEWAYS?|RETAINING WALLS?|UNDERPINNING)\b/,
};
export const TRADES = Object.keys(TRADE_PATTERNS);

/** Filing statuses that mean "plan is in, no permit yet". */
export const OPEN_STATUSES = ["Approved", "Plan Examiner Review", "Objections", "Pending Plan Examiner Assignment"];

/** Mentions of other filings ("in conjunction with the interior renovation under job X") aren't this job's work. */
const stripCrossRefs = (d) => d.replace(/\b(IN CONJUNCTION WITH|IN CONNECTION WITH|FILED UNDER|COVERED UNDER|AS PART OF)\b[^.;]*/g, " ");
/** "Renovate a brick building" says what the building is made of, not that there's masonry work. */
const stripBuildingMaterial = (d) => d.replace(/\b(BRICK|MASONRY|FRAME|STUCCO)(\s*(AND|&|\/)\s*(BRICK|MASONRY|FRAME|STUCCO))?\s+(SINGLE|ONE|TWO|THREE|MULTI|\d)?[\w-]*\s*(FAMILY\s+)?(BUILDING|DWELLING|RESIDENCE|HOUSE|HOME|STRUCTURE|GARAGE|BLDG|COACH HOUSE)S?\b/g, " ");

const WHOLE_BUILDING = /\b(ERECT\w*|CONSTRUCT\w*|NEW)\b.*\b(BUILDINGS?|DWELLINGS?|RESIDENCES?|HOUSES?|HOMES?|STOR(Y|IES)|UNITS?|APARTMENTS?|TOWNHOUSES?|SFD|ADU)\b|\b\d+[- ]STOR(Y|IES)\b/;
const SMALL_STRUCTURE = /\b(SHEDS?|FENCES?|SIGNS?|CARPORTS?|PERGOLAS?|GAZEBOS?|TRELLIS\w*|POOLS?|SPAS?)\b/;

export function tradesFor(description, jobType) {
  const d = stripBuildingMaterial(stripCrossRefs(String(description || "").toUpperCase()));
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
/** Filings sometimes carry a staff note like "ATTN JANE DOE EMAILED 12/03/2026" (LA does): drop it, so no names leave the city's data. */
export const scrubNames = (s) => String(s || "")
  .replace(/\bATTN:?\s+[A-Za-z][A-Za-z'.-]*(\s+[A-Za-z][A-Za-z'.-]*)?(\s+EMAILED)?(\s+\d{1,2}\/\d{1,2}\/\d{2,4})?/gi, " ")
  .replace(/\b(EMAILED|EMAIL(ED)? TO)\s+\d{1,2}\/\d{1,2}\/\d{2,4}/gi, " ");
const day = (s) => (s ? String(s).slice(0, 10) : "");
export const address = (houseNo, street) => tidy(`${tidy(houseNo)} ${title(street)}`);

export function shortDescription(s, max = 180) {
  const t = tidy(s);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,.;:\s]+$/, "") + "…";
}

const WORD_NUM = { one: 1, single: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const num = (s) => parseFloat(String(s).replace(/,/g, ""));
const AREA = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*(?:\+\/-\s*)?(?:sq\.?\s*f(?:ee)?t\.?|square\s*f(?:ee|oo)t|s\.f\.?|sf)(?![a-z])/gi;
const CONCRETE_WORK = /\b(SLABS?|PATIOS?|DRIVEWAYS?|SIDEWALKS?(?! SHED)|CONCRETE PADS?|PADS?|FOOTINGS?)\b/i;

/**
 * Sizes a bidder can start from, read out of the plan's description: floor area of the work,
 * stories, roof area and slab size. Only what the text says; nothing is guessed here.
 */
export function planFacts(description) {
  const d = String(description || "");
  const facts = {};
  const sentences = d.split(/(?<!\b(?:sq|ft|approx|no|e|n)\.)(?<=[.;])\s+|\n+/i);
  for (const sentence of sentences) {
    for (const m of sentence.matchAll(AREA)) {
      const v = num(m[1]);
      if (!(v >= 20 && v <= 2000000)) continue;
      const before = sentence.slice(Math.max(0, m.index - 14), m.index);
      const after = sentence.slice(m.index + m[0].length, m.index + m[0].length + 24);
      if (/(\(e\)|exist\w*|ext'?g)\s*$/i.test(before) || /^\s*(of\s+)?(lot|parcel|site|land)\b/i.test(after)) continue;
      // Only the same clause counts: "1,600 sf, new roof" is floor area, "2,400 sf of roofing" is roof.
      const near = `${before.split(/[,;(]/).pop()} ${after.split(/[,;)]/)[0]}`;
      if (/roof ?(top )?deck/i.test(near)) continue;
      if (/roof/i.test(near)) { facts.roofSqft ??= Math.round(v); continue; }
      if (CONCRETE_WORK.test(sentence) && !/\b(ADU|DWELLING|ADDITION|STORY|UNIT|OFFICE|SUITE)\b/i.test(sentence)) facts.slabSqft ??= Math.round(v);
      else facts.sqft ??= Math.round(v);
    }
    const squares = sentence.match(/(\d+(?:\.\d+)?)\s*squares\b/i);
    if (squares && /roof/i.test(sentence)) facts.roofSqft ??= Math.round(num(squares[1]) * 100);
    if (CONCRETE_WORK.test(sentence)) {
      const dims = sentence.match(/(\d+(?:\.\d+)?)\s*(?:'|ft\.?|feet)?(?:\s*-\s*\d+\s*(?:"|in\.?))?\s*(?:x|by)\s*(\d+(?:\.\d+)?)\s*(?:'|ft\.?|feet)?(?![\d"])/i);
      if (dims && !facts.slab) {
        const [l, w] = [num(dims[1]), num(dims[2])];
        if (l >= 2 && w >= 2 && l <= 2000 && w <= 2000) facts.slab = { l, w };
      }
      const thick = sentence.match(/(\d+(?:\.\d+)?)\s*(?:"|in\.?|inch(?:es)?)\s*(?:thick\s*)?(?:reinforced\s*)?(?:concrete\s*)?(?:slab|concrete)/i);
      if (thick && num(thick[1]) >= 2 && num(thick[1]) <= 24) facts.slabIn ??= num(thick[1]);
    }
  }
  const st = d.match(/\b(\d{1,2}|one|single|two|three|four|five|six|seven|eight|nine|ten)[\s-]*(?:story|stories|storey|sty)\b/i);
  if (st) {
    const n = WORD_NUM[st[1].toLowerCase()] ?? Number(st[1]);
    if (n >= 1 && n <= 80) facts.stories = n;
  }
  return facts;
}

/** A contractor's business name, or "" when it looks like a person (we never copy out people's names). */
export function businessName(name) {
  const n = tidy(String(name || "").replace(/\*+\s*MAIN\s*\*+/gi, "").replace(/\*+/g, ""));
  if (!n || /,\s*[A-Z]+(\s+[A-Z]\.?)?$/i.test(n) && !/\b(INC|LLC|CORP|CO|LTD|LP)\.?$/i.test(n)) return "";
  if (!/\b(INC|LLC|L\.L\.C|CORP\w*|CO|COMPANY|CONSTRUCT\w*|BUILD\w*|GROUP|SERVICES?|CONTRACT\w*|ROOFING|RENOVATIONS?|REMODEL\w*|DEVELOP\w*|HOMES?|ENTERPRISES?|LTD|LP|PARTNERS|DESIGN\w*|RESTORATION|SOLUTIONS|INDUSTRIES|ASSOCIATES|MANAGEMENT|PROPERTIES|ELECTRIC|MECHANICAL|PLUMBING|SYSTEMS|& SONS)\b/i.test(n)) return "";
  return /[a-z]/.test(n) ? n : title(n).replace(/\b(Llc|Lp|Ii|Iii|Usa|Hvac)\b/g, (m) => m.toUpperCase());
}

/** Shared shape: one lead, or null when it isn't one (no size, no trade we cover). */
function openJob(f) {
  const cost = Math.round(Number(f.cost) || 0);
  const facts = { ...planFacts(f.desc), ...(Number(f.sqft) > 0 ? { sqft: Math.round(Number(f.sqft)) } : {}), ...(Number(f.stories) > 0 ? { stories: Number(f.stories) } : {}) };
  if ((cost <= 0 && !(f.noCost && facts.sqft)) || !f.id || !f.addr) return null;
  const trades = tradesFor(f.desc, f.isNew ? "New Building" : f.type);
  if (!trades.length) return null;
  return {
    id: String(f.id), addr: f.addr, region: tidy(f.region), area: tidy(f.area), zip: tidy(f.zip).slice(0, 5), cost,
    type: tidy(f.type), status: tidy(f.status), filed: day(f.filed), approved: day(f.approved),
    desc: shortDescription(sentenceCase(scrubNames(f.desc)).replace(/^[a-z]/, (c) => c.toUpperCase())), bldg: tidy(f.bldg), trades, url: f.url,
    ...(f.bin ? { bin: tidy(f.bin) } : {}),
    ...(Object.keys(facts).length ? { facts } : {}),
    ...(f.issued ? { issued: day(f.issued) } : {}),
    ...(f.gc ? { gc: f.gc } : {}),
    ...(f.isNew || /^New Building/i.test(String(f.type || "")) ? { isNew: true } : {}),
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
  // "24010-10001-05152" is a supplemental (revision) to permit 24010-10000-05152, not a new job.
  if (/^\d{5}-\d{4}[1-9]-\d+$/.test(String(r.permit_nbr || ""))) return null;
  const parts = String(r.permit_nbr || "").split("-");
  return openJob({
    id: r.permit_nbr, addr: streetAddress(r.primary_address), region: r.apc, area: title(r.cnc || r.cpa).replace(/\b(Cc|Nc)\b/g, (m) => m.toUpperCase()), zip: r.zip_code,
    cost: r.valuation, type: String(r.permit_type || "").replace(/^Nonbldg-/, "Non-building: ").replace(/^Bldg-/, "Building: "), isNew: /^Bldg-New/i.test(r.permit_type || ""),
    status: r.status_desc, filed: r.submitted_date, approved: "", desc: r.work_desc, bldg: r.use_desc,
    url: parts.length === 3 ? `https://www.ladbsservices2.lacity.org/OnlineServices/PermitReport/PcisPermitDetail?id1=${parts[0]}&id2=${parts[1]}&id3=${parts[2]}` : undefined,
  });
}

/** San Francisco: permits filed, in intake triage or approved, not yet issued. Triage rows have no filed_date yet. */
export const SF_OPEN = ["filed", "triage", "approved", "reinstated"];
export function jobFromSF(r) {
  if (!r || r.issued_date || !SF_OPEN.includes(r.status)) return null;
  if (/demolition/i.test(r.permit_type_definition || "")) return null;
  const cost = Number(r.revised_cost) > 0 ? r.revised_cost : r.estimated_cost;
  return openJob({
    id: r.permit_number, addr: tidy(`${tidy(r.street_number)} ${title(r.street_name)} ${title(r.street_suffix)}`),
    region: title(r.neighborhoods_analysis_boundaries), area: title(r.neighborhoods_analysis_boundaries), zip: r.zipcode,
    cost, type: sentenceCase(String(r.permit_type_definition || "").toUpperCase()).replace(/^Otc /, "Over-the-counter "), isNew: /new construction/i.test(r.permit_type_definition || ""),
    status: title(r.status), filed: r.filed_date || r.permit_creation_date, approved: r.approved_date, desc: r.description, bldg: title(r.proposed_use || r.existing_use),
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
export function dedupeJobs(jobs, by = "filed") {
  const seen = new Map();
  for (const j of jobs) if (j && !seen.has(j.id)) seen.set(j.id, j);
  const when = (j) => (by === "issued" ? j.issued : j.approved || j.filed) || "";
  return [...seen.values()].sort((a, b) => when(b).localeCompare(when(a)));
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

/** Montgomery County, MD: building permit applications still Open (not issued). */
export function jobFromMoco(r) {
  if (!r || r.issueddate || r.status !== "Open") return null;
  if (/demoli|raze/i.test(`${r.worktype} ${r.description}`)) return null;
  const desc = String(r.description || "").replace(/^(\s*Customer Wants To Use ePlans\s*|\s*Interior work only\s*|,)+/i, "");
  return openJob({
    id: r.permitno, addr: tidy(`${tidy(r.stno)} ${title([r.predir, r.stname, r.suffix, r.postdir].filter(Boolean).join(" "))}`),
    region: title(r.city), area: title(r.city), zip: r.zip, cost: r.declaredvaluation, sqft: r.buildingarea,
    type: `${title(r.worktype)}${/COMMERCIAL/i.test(r.applicationtype || "") ? " (commercial)" : ""}`, isNew: r.worktype === "CONSTRUCT" && !/ACCESSORY|GARAGE|SHED|DECK|POOL|FENCE/i.test(`${r.usecode} ${desc}`),
    status: "Open", filed: r.addeddate, approved: "", desc, bldg: title(r.usecode),
  });
}

const CHI_GC = /^CONTRACTOR-GENERAL CONTRACTOR$/;
/** Chicago: building permits issued recently, with the general contractor named. Revisions and wrecking are skipped. */
export function jobFromChicago(r) {
  if (!r || !r.issue_date || !/NEW CONSTRUCTION|RENOVATION|EXPRESS PERMIT/i.test(r.permit_type || "")) return null;
  if (/^\s*(DDS\s+)?(\d{4}\s+CB\w*\s+)?REVISION\b|\bREVISION TO PERMIT\b/i.test(r.work_description || "")) return null;
  let gc = "";
  for (let i = 1; i <= 15; i++) if (CHI_GC.test(r[`contact_${i}_type`] || "")) { gc = businessName(r[`contact_${i}_name`]); break; }
  return openJob({
    id: r.permit_ || r.id, addr: streetAddress(`${tidy(r.street_number)} ${tidy(r.street_direction)} ${tidy(r.street_name)}`),
    region: r.ward ? `Ward ${tidy(r.ward)}` : "", area: "", zip: "", cost: r.reported_cost,
    type: title(String(r.permit_type || "").replace(/^PERMIT\s*[-–]\s*/, "")), isNew: /NEW CONSTRUCTION/i.test(r.permit_type || ""),
    status: "Permit issued", filed: r.application_start_date, issued: r.issue_date, approved: "", gc,
    desc: String(r.work_description || "").replace(/^\s*([A-Z-]{2,10}\s+)?\d{4}\s+CB\w*\s*[:.\-–]?\s*/i, "").replace(/^\s*(SELF-CERT|DDS|SPR)\s*[:.\-–]?\s*/i, ""), bldg: "",
  });
}

/** Austin: building permits issued recently. The dataset has no dollar value, so leads are sized by square feet. */
export const AUSTIN_WORK = ["New", "Addition", "Addition and Remodel", "Remodel", "Repair", "Shell"];
export function jobFromAustin(r) {
  if (!r || !r.issue_date || r.permittype !== "BP" || !AUSTIN_WORK.includes(r.work_class) || r.status_current !== "Active") return null;
  const sqft = (Number(r.remodel_repair_sqft) || 0) + (Number(r.total_new_add_sqft) || 0);
  return openJob({
    id: r.permit_number, addr: streetAddress(r.original_address1), region: r.council_district ? `District ${tidy(r.council_district)}` : "", area: "", zip: r.original_zip,
    cost: 0, noCost: true, sqft, stories: r.number_of_floors,
    type: `${tidy(r.permit_class_mapped)} ${String(r.work_class || "").toLowerCase()}`, isNew: r.work_class === "New",
    status: "Permit issued", filed: r.applieddate, issued: r.issue_date, approved: "", gc: r.contractor_trade === "General Contractor" ? businessName(r.contractor_company_name) : "",
    desc: r.description, bldg: tidy(r.permit_class).replace(/^[RC]-\s*\d+\s*/, ""), url: r.link?.url,
  });
}
