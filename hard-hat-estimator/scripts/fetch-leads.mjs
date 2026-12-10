// Fetches open jobs for every supported city and writes
// public/data/leads/<city>.json plus index.json (the app's city list).
// Runs daily in the deploy workflow. No keys needed. A city whose site is down
// keeps its last good file; the script fails only if every city failed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GENERIC_CITIES } from "./leads-cities.mjs";
import { OPEN_STATUSES, SEATTLE_OPEN, dedupeJobs, genericJob, jobFromFiling, jobFromLA, jobFromSF, jobFromSeattle, linkLeads, unsafeFacades } from "./leads-core.mjs";

const DAYS = Number(process.env.LEADS_DAYS || 60);
const MIN_COST = 25000;
const DIR = path.resolve("public/data/leads");
const since = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
const list = (xs) => xs.map((s) => `'${s}'`).join(",");

async function soql(host, dataset, query) {
  const url = `https://${host}/resource/${dataset}.json?$query=${encodeURIComponent(query.replace(/\s+/g, " "))}`;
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

/** Cities with their own readers (applications before they're issued, richer fields). */
const CITIES = {
  nyc: {
    name: "New York City", state: "NY", regionLabel: "Borough",
    source: "NYC Open Data, Department of Buildings (DOB NOW job filings and facade inspection filings)",
    async load() {
      const filings = await soql("data.cityofnewyork.us", "w9ak-ipjd", `SELECT job_filing_number, house_no, street_name, borough, postcode, nta, bin, initial_cost, job_type, filing_status, filing_date, approved_date, first_permit_date, job_description, building_type
        WHERE first_permit_date IS NULL AND initial_cost::number >= ${MIN_COST} AND filing_status IN (${list(OPEN_STATUSES)})
          AND filing_date >= '${since(DAYS)}' AND job_type != 'Full Demolition' ORDER BY filing_date DESC LIMIT 50000`);
      const facades = await soql("data.cityofnewyork.us", "xubg-57si", `SELECT bin, house_no, street_name, borough, filing_date, current_status, exterior_wall_material_s_
        WHERE filing_date >= '${since(730)}' ORDER BY filing_date DESC LIMIT 50000`);
      const linked = linkLeads(dedupeJobs(filings.map(jobFromFiling)), unsafeFacades(facades).filter((u) => u.filed >= since(365)));
      return { rows: filings.length, ...linked };
    },
  },
  la: {
    name: "Los Angeles", state: "CA", regionLabel: "Area",
    source: "Los Angeles Open Data, Department of Building and Safety (building permits submitted)",
    async load() {
      const rows = await soql("data.lacity.org", "gwh9-jnip", `SELECT permit_nbr, primary_address, zip_code, apc, cpa, cnc, permit_group, permit_type, use_desc, submitted_date, issue_date, status_desc, valuation, work_desc
        WHERE issue_date IS NULL AND permit_group = 'Building' AND valuation::number >= ${MIN_COST} AND submitted_date >= '${since(DAYS)}'
        ORDER BY submitted_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromLA)) };
    },
  },
  sf: {
    name: "San Francisco", state: "CA", regionLabel: "Neighborhood",
    source: "DataSF, Department of Building Inspection (building permits)",
    async load() {
      const rows = await soql("data.sf.gov", "i98e-djp9", `SELECT permit_number, permit_type_definition, street_number, street_name, street_suffix, zipcode, neighborhoods_analysis_boundaries, status, filed_date, approved_date, issued_date, estimated_cost, revised_cost, description, existing_use, proposed_use
        WHERE issued_date IS NULL AND status IN ('filed','approved','reinstated') AND estimated_cost::number >= ${MIN_COST} AND filed_date >= '${since(DAYS)}'
        ORDER BY filed_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromSF)) };
    },
  },
  seattle: {
    name: "Seattle", state: "WA", regionLabel: null,
    source: "Seattle Open Data, Department of Construction and Inspections (building permits)",
    async load() {
      const rows = await soql("data.seattle.gov", "76t5-zqzr", `SELECT permitnum, permitclass, permittypedesc, description, estprojectcost, applieddate, issueddate, statuscurrent, originaladdress1, originalzip, contractorcompanyname, link
        WHERE issueddate IS NULL AND contractorcompanyname IS NULL AND statuscurrent IN (${list(SEATTLE_OPEN)}) AND estprojectcost >= ${MIN_COST} AND applieddate >= '${since(DAYS)}'
        ORDER BY applieddate DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromSeattle)) };
    },
  },
};

/** Every other city: one generic reader driven by leads-cities.mjs. */
for (const c of GENERIC_CITIES) {
  CITIES[c.id] = {
    name: c.name, state: c.state, regionLabel: c.regionLabel ?? "Area", source: c.source,
    async load() {
      const query = `SELECT ${c.select} WHERE ${c.date} >= '${since(DAYS)}' AND ${c.cost}::number >= ${MIN_COST}${c.where ? ` AND (${c.where})` : ""} ORDER BY ${c.date} DESC LIMIT 20000`;
      const rows = [];
      for (const ds of [c.dataset, ...(c.extra ?? []).map((e) => e.dataset)]) rows.push(...(await soql(c.host, ds, query)));
      return { rows: rows.length, jobs: dedupeJobs(rows.map((r) => genericJob(c.map(r)))) };
    },
  };
}

mkdirSync(DIR, { recursive: true });
const indexPath = path.join(DIR, "index.json");
const index = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, "utf8")) : {};
let ok = 0;
for (const [id, city] of Object.entries(CITIES)) {
  try {
    const { rows, jobs, unsafe } = await city.load();
    const data = { updated: new Date().toISOString(), source: city.source, minCost: MIN_COST, days: DAYS, jobs, ...(unsafe ? { unsafe } : {}) };
    writeFileSync(path.join(DIR, `${id}.json`), JSON.stringify(data));
    const open = jobs.filter((j) => j.kind !== "permitted").length;
    index[id] = { name: city.name, state: city.state, regionLabel: city.regionLabel, unsafe: Boolean(unsafe), updated: data.updated,
      jobs: jobs.length, open, permitted: jobs.length - open, value: jobs.reduce((a, j) => a + j.cost, 0) };
    console.log(`leads ${id}: ${index[id].open} open + ${index[id].permitted} permitted from ${rows} rows${unsafe ? `, ${unsafe.length} unsafe facades` : ""}`);
    ok++;
  } catch (e) {
    console.warn(`leads ${id}: refresh failed, keeping the last copy. ${e.message}`);
  }
}
writeFileSync(indexPath, JSON.stringify(index));
if (!ok) process.exit(1);
