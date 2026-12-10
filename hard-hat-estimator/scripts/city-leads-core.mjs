// Turns Los Angeles, San Francisco and Seattle permit open data into "open jobs":
// building permits that were applied for but not issued yet, with a dollar value.
// Same output shape as nyc-leads-core.mjs, so the leads page treats every city alike.
// Pure functions only (no network), so they can be unit tested. No names are copied out.
import { address, day, sentenceCase, scrubNames, shortDescription, tidy, title, tradesFor } from "./nyc-leads-core.mjs";

const money = (...vals) => Math.round(Math.max(0, ...vals.map((v) => Number(v) || 0)));
/** Readable sentence: all-caps filings get sentence case, all-lowercase ones (San Francisco) a capital first letter. */
const describe = (s) => shortDescription(sentenceCase(scrubNames(s)).replace(/^[a-z]/, (c) => c.toUpperCase()));

/** Shared tail: drop rows with no cost or no trade the app covers. */
function finish(job, description, isNew) {
  if (!job.id || job.cost <= 0) return null;
  const trades = tradesFor(description, job.type, isNew);
  if (!trades.length) return null;
  return { ...job, trades };
}

/* ---------- Los Angeles: LADBS "Building Permits Submitted from 2020 to Present" (gwh9-jnip) ---------- */

export const LA_TYPES = ["Bldg-New", "Bldg-Addition", "Bldg-Alter/Repair", "Nonbldg-New", "Nonbldg-Alter/Repair"];
/** Statuses that mean the application is dead, not waiting on plan check. */
export const LA_CLOSED = ["Issued", "Permit Finaled", "CofO Issued", "Cancelled", "Expired", "Withdrawn", "Closed", "Refund Completed", "Void"];

export function jobFromLA(r) {
  if (!r || r.issue_date || LA_CLOSED.includes(r.status_desc) || !LA_TYPES.includes(r.permit_type)) return null;
  const nbr = tidy(r.permit_nbr);
  // "24010-10001-05152" is a supplemental (revision) to permit 24010-10000-05152, not a new job.
  if (/^\d{5}-\d{4}[1-9]-\d+$/.test(nbr)) return null;
  const [id1, id2, id3] = nbr.split("-");
  return finish({
    id: nbr,
    filing: nbr,
    addr: title(r.primary_address).replace(/\b([NSEW])\b/g, (m) => m.toUpperCase()),
    boro: tidy(r.cpa),
    zip: tidy(r.zip_code).slice(0, 5),
    area: "",
    bin: "",
    link: id3 ? `https://www.ladbsservices2.lacity.org/OnlineServices/PermitReport/PcisPermitDetail?id1=${id1}&id2=${id2}&id3=${id3}` : "",
    cost: money(r.valuation),
    type: tidy(r.permit_type).replace(/^Bldg-/, "Building ").replace(/^Nonbldg-/, "Non-building ").replace("/", " / "),
    status: tidy(r.status_desc),
    filed: day(r.submitted_date),
    approved: "",
    desc: describe(r.work_desc),
    bldg: tidy(r.permit_sub_type),
  }, r.work_desc, r.permit_type === "Bldg-New" || r.permit_type === "Bldg-Addition");
}

/* ---------- San Francisco: DBI "Building Permits" (i98e-djp9) ---------- */

/** Filed and in review, no permit issued yet. */
export const SF_OPEN = ["filed", "triage", "filing", "plancheck", "approved", "reinstated"];

export function jobFromSF(r) {
  if (!r || r.issued_date || !SF_OPEN.includes(String(r.status || "").toLowerCase())) return null;
  const kind = tidy(r.permit_type_definition);
  if (/demolition/i.test(kind)) return null;
  const unit = tidy(r.unit).replace(/\.0$/, "");
  const nbr = tidy(r.permit_number);
  return finish({
    id: nbr,
    filing: nbr,
    addr: address(r.street_number, `${tidy(r.street_name)} ${tidy(r.street_suffix)}`) + (unit && unit !== "0" ? ` #${unit}` : ""),
    boro: tidy(r.neighborhoods_analysis_boundaries),
    zip: tidy(r.zipcode),
    area: "",
    bin: "",
    link: nbr ? `https://dbiweb02.sfgov.org/dbipts/default.aspx?page=Permit&PermitNumber=${encodeURIComponent(nbr)}` : "",
    cost: money(r.estimated_cost, r.revised_cost),
    type: kind ? kind[0].toUpperCase() + kind.slice(1) : "",
    status: tidy(r.status).replace(/^./, (c) => c.toUpperCase()),
    filed: day(r.filed_date || r.permit_creation_date),
    approved: day(r.approved_date),
    desc: describe(r.description),
    bldg: title(r.proposed_use || r.existing_use),
  }, r.description, /new construction/i.test(kind));
}

/* ---------- Seattle: SDCI "Building Permits" (76t5-zqzr) ---------- */

export const SEA_CLOSED = ["Issued", "Completed", "Closed", "Canceled", "Cancelled", "Withdrawn", "Expired", "Denied"];

export function jobFromSeattle(r) {
  if (!r || r.issueddate || SEA_CLOSED.includes(r.statuscurrent) || r.permittypemapped !== "Building") return null;
  const nbr = tidy(r.permitnum);
  return finish({
    id: nbr,
    filing: nbr,
    addr: title(r.originaladdress1).replace(/\b(Ne|Nw|Se|Sw|N|S|E|W)\b/g, (m) => m.toUpperCase()),
    boro: "",
    zip: tidy(r.originalzip).slice(0, 5),
    area: "",
    bin: "",
    link: r.link?.url || (nbr ? `https://services.seattle.gov/portal/customize/LinkToRecord.aspx?altId=${encodeURIComponent(nbr)}` : ""),
    cost: money(r.estprojectcost),
    type: tidy(r.permittypedesc),
    status: tidy(r.statuscurrent),
    filed: day(r.applieddate),
    approved: "",
    desc: describe(r.description),
    bldg: tidy(r.permitclass),
  }, r.description, r.permittypedesc === "New");
}
