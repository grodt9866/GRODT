// Fetches NYC open jobs from NYC Open Data and writes public/data/nyc-leads.json.
// Runs daily in the deploy workflow. No key needed. If the city's site is down,
// it exits non-zero and leaves the last good file in place.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OPEN_STATUSES, dedupeJobs, jobFromFiling, linkLeads, unsafeFacades } from "./nyc-leads-core.mjs";

const API = "https://data.cityofnewyork.us/resource";
const DAYS_JOBS = Number(process.env.LEADS_DAYS || 60);
const MIN_COST = 25000;
const OUT = path.resolve("public/data/nyc-leads.json");

const since = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

async function soql(dataset, query) {
  const url = `${API}/${dataset}.json?$query=${encodeURIComponent(query)}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`${dataset}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
      return await res.json();
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

const statuses = OPEN_STATUSES.map((s) => `'${s}'`).join(",");
const filings = await soql("w9ak-ipjd", `SELECT job_filing_number, house_no, street_name, borough, postcode, nta, bin, initial_cost, job_type, filing_status, filing_date, approved_date, first_permit_date, job_description, building_type
  WHERE first_permit_date IS NULL AND initial_cost::number >= ${MIN_COST} AND filing_status IN (${statuses})
    AND filing_date >= '${since(DAYS_JOBS)}' AND job_type != 'Full Demolition'
  ORDER BY filing_date DESC LIMIT 50000`);
const facades = await soql("xubg-57si", `SELECT bin, house_no, street_name, borough, filing_date, current_status, exterior_wall_material_s_
  WHERE filing_date >= '${since(730)}' ORDER BY filing_date DESC LIMIT 50000`);

const jobs = dedupeJobs(filings.map(jobFromFiling));
const unsafe = unsafeFacades(facades).filter((u) => u.filed >= since(365));
const linked = linkLeads(jobs, unsafe);

const data = {
  updated: new Date().toISOString(),
  city: "New York City",
  source: "NYC Open Data, Department of Buildings (DOB NOW job filings and facade inspection filings)",
  minCost: MIN_COST,
  days: DAYS_JOBS,
  jobs: linked.jobs,
  unsafe: linked.unsafe,
};
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(data));
console.log(`nyc-leads: ${data.jobs.length} open jobs from ${filings.length} filings, ${data.unsafe.length} unsafe facades → ${path.relative(process.cwd(), OUT)}`);
