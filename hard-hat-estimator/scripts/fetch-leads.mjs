// Fetches open jobs (permits applied for, not issued yet) for every city the leads
// page offers, from each city's Socrata open data portal. No keys needed.
// Writes public/data/<slug>-leads.json per city and public/data/leads-cities.json,
// the list the page's city dropdown is built from. A city goes in that list only
// if it has a file with jobs in it, so a city whose portal is down keeps its last
// good copy, and a city that never loaded is left out of the dropdown.
// Runs daily in the deploy workflow. `node scripts/fetch-leads.mjs sf la` runs only those cities.
// Exits non-zero if any city failed (after writing the others).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OPEN_STATUSES, dedupeJobs, jobFromFiling, linkLeads, unsafeFacades } from "./nyc-leads-core.mjs";
import { LA_CLOSED, LA_TYPES, SEA_CLOSED, SF_OPEN, jobFromLA, jobFromSF, jobFromSeattle } from "./city-leads-core.mjs";

const DAYS = Number(process.env.LEADS_DAYS || 60);
const MIN_COST = 25000;
const DIR = path.resolve("public/data");

const since = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
const list = (xs) => xs.map((s) => `'${s.replace(/'/g, "''")}'`).join(",");

async function soql(host, dataset, query) {
  const url = `https://${host}/resource/${dataset}.json?$query=${encodeURIComponent(query)}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`${host}/${dataset}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
      return await res.json();
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

const CITIES = [
  {
    slug: "nyc", name: "New York City", state: "NY", areaLabel: "Borough",
    source: "NYC Open Data, Department of Buildings (DOB NOW job filings and facade inspection filings)",
    async load() {
      const filings = await soql("data.cityofnewyork.us", "w9ak-ipjd", `SELECT job_filing_number, house_no, street_name, borough, postcode, nta, bin, initial_cost, job_type, filing_status, filing_date, approved_date, first_permit_date, job_description, building_type
        WHERE first_permit_date IS NULL AND initial_cost::number >= ${MIN_COST} AND filing_status IN (${list(OPEN_STATUSES)})
          AND filing_date >= '${since(DAYS)}' AND job_type != 'Full Demolition'
        ORDER BY filing_date DESC LIMIT 50000`);
      const facades = await soql("data.cityofnewyork.us", "xubg-57si", `SELECT bin, house_no, street_name, borough, filing_date, current_status, exterior_wall_material_s_
        WHERE filing_date >= '${since(730)}' ORDER BY filing_date DESC LIMIT 50000`);
      const unsafe = unsafeFacades(facades).filter((u) => u.filed >= since(365));
      return { rows: filings.length, ...linkLeads(dedupeJobs(filings.map(jobFromFiling)), unsafe) };
    },
  },
  {
    slug: "la", name: "Los Angeles", state: "CA", areaLabel: "Community",
    source: "Los Angeles Open Data, Department of Building and Safety (building permits submitted)",
    async load() {
      const rows = await soql("data.lacity.org", "gwh9-jnip", `SELECT permit_nbr, primary_address, zip_code, cpa, permit_type, permit_sub_type, submitted_date, issue_date, status_desc, valuation, work_desc
        WHERE issue_date IS NULL AND valuation::number >= ${MIN_COST} AND submitted_date >= '${since(DAYS)}'
          AND permit_type IN (${list(LA_TYPES)}) AND status_desc NOT IN (${list(LA_CLOSED)})
        ORDER BY submitted_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromLA)) };
    },
  },
  {
    slug: "sf", name: "San Francisco", state: "CA", areaLabel: "Neighborhood",
    source: "DataSF, Department of Building Inspection (building permits)",
    async load() {
      const rows = await soql("data.sf.gov", "i98e-djp9", `SELECT permit_number, permit_type_definition, street_number, street_name, street_suffix, unit, zipcode, neighborhoods_analysis_boundaries, estimated_cost, revised_cost, status, permit_creation_date, filed_date, approved_date, issued_date, description, proposed_use, existing_use
        WHERE issued_date IS NULL AND status IN (${list(SF_OPEN)}) AND permit_creation_date >= '${since(DAYS)}'
          AND (estimated_cost::number >= ${MIN_COST} OR revised_cost::number >= ${MIN_COST})
        ORDER BY permit_creation_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromSF)) };
    },
  },
  {
    slug: "seattle", name: "Seattle", state: "WA", areaLabel: "",
    source: "Seattle Open Data, Department of Construction and Inspections (building permits)",
    async load() {
      const rows = await soql("data.seattle.gov", "76t5-zqzr", `SELECT permitnum, permittypemapped, permittypedesc, permitclass, description, estprojectcost, statuscurrent, applieddate, issueddate, originaladdress1, originalzip, link
        WHERE issueddate IS NULL AND permittypemapped = 'Building' AND estprojectcost >= ${MIN_COST} AND applieddate >= '${since(DAYS)}'
          AND statuscurrent NOT IN (${list(SEA_CLOSED)})
        ORDER BY applieddate DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromSeattle)) };
    },
  },
];

const fileFor = (slug) => path.join(DIR, `${slug}-leads.json`);
const only = process.argv.slice(2);
mkdirSync(DIR, { recursive: true });

let failed = 0;
for (const city of CITIES.filter((c) => !only.length || only.includes(c.slug))) {
  try {
    const { rows, jobs, unsafe = [] } = await city.load();
    if (!jobs.length) throw new Error(`no open jobs in ${rows} rows; keeping the last good copy`);
    const data = { updated: new Date().toISOString(), city: city.name, state: city.state, areaLabel: city.areaLabel, source: city.source, minCost: MIN_COST, days: DAYS, jobs, unsafe };
    writeFileSync(fileFor(city.slug), JSON.stringify(data));
    console.log(`${city.slug}-leads: ${jobs.length} open jobs from ${rows} rows${unsafe.length ? `, ${unsafe.length} unsafe facades` : ""}`);
  } catch (e) {
    failed++;
    console.error(`::warning::${city.name} open jobs refresh failed: ${e.message}`);
  }
}

// The dropdown lists only cities whose file has jobs (fresh or the last good copy).
const index = CITIES.flatMap((c) => {
  if (!existsSync(fileFor(c.slug))) return [];
  try {
    const d = JSON.parse(readFileSync(fileFor(c.slug), "utf8"));
    return d.jobs?.length ? [{ slug: c.slug, name: c.name, file: `${c.slug}-leads.json`, jobs: d.jobs.length, updated: d.updated }] : [];
  } catch { return []; }
});
writeFileSync(path.join(DIR, "leads-cities.json"), JSON.stringify(index, null, 1));
console.log(`leads-cities: ${index.map((c) => `${c.name} (${c.jobs})`).join(", ") || "none"}`);
process.exitCode = failed ? 1 : 0;
