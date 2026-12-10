// Fetches open jobs (permit applications with no permit issued yet) for every
// supported city and writes public/data/leads/<city>.json plus index.json.
// Runs daily in the deploy workflow. No keys needed. A city whose site is down
// keeps its last good file; the script fails only if every city failed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { AUSTIN_WORK, OPEN_STATUSES, SEATTLE_OPEN, SF_OPEN, dedupeJobs, jobFromAustin, jobFromChicago, jobFromFiling, jobFromLA, jobFromMoco, jobFromSF, jobFromSeattle, linkLeads, unsafeFacades } from "./leads-core.mjs";

const DAYS = Number(process.env.LEADS_DAYS || 60);
const MIN_COST = 25000;
/** Cities that only publish issued permits: how far back "just permitted" goes. */
const ISSUED_DAYS = Number(process.env.LEADS_ISSUED_DAYS || 30);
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

/** Each city: where its data comes from and how to read it. Keep in step with src/lib/leadCities.ts. */
const CITIES = {
  nyc: {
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
    source: "Los Angeles Open Data, Department of Building and Safety (building permits submitted)",
    async load() {
      const rows = await soql("data.lacity.org", "gwh9-jnip", `SELECT permit_nbr, primary_address, zip_code, apc, cpa, cnc, permit_group, permit_type, use_desc, submitted_date, issue_date, status_desc, valuation, work_desc
        WHERE issue_date IS NULL AND permit_group = 'Building' AND valuation::number >= ${MIN_COST} AND submitted_date >= '${since(DAYS)}'
        ORDER BY submitted_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromLA)) };
    },
  },
  sf: {
    source: "DataSF, Department of Building Inspection (building permits)",
    async load() {
      const rows = await soql("data.sf.gov", "i98e-djp9", `SELECT permit_number, permit_type_definition, street_number, street_name, street_suffix, zipcode, neighborhoods_analysis_boundaries, status, filed_date, permit_creation_date, approved_date, issued_date, estimated_cost, revised_cost, description, existing_use, proposed_use
        WHERE issued_date IS NULL AND status IN (${list(SF_OPEN)}) AND (estimated_cost::number >= ${MIN_COST} OR revised_cost::number >= ${MIN_COST})
          AND permit_creation_date >= '${since(DAYS)}'
        ORDER BY permit_creation_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromSF)) };
    },
  },
  seattle: {
    source: "Seattle Open Data, Department of Construction and Inspections (building permits)",
    async load() {
      const rows = await soql("data.seattle.gov", "76t5-zqzr", `SELECT permitnum, permitclass, permittypedesc, description, estprojectcost, applieddate, issueddate, statuscurrent, originaladdress1, originalzip, contractorcompanyname, link
        WHERE issueddate IS NULL AND contractorcompanyname IS NULL AND statuscurrent IN (${list(SEATTLE_OPEN)}) AND estprojectcost >= ${MIN_COST} AND applieddate >= '${since(DAYS)}'
        ORDER BY applieddate DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromSeattle)) };
    },
  },
  moco: {
    source: "dataMontgomery, Department of Permitting Services (residential and commercial building permits)",
    async load() {
      const q = `SELECT permitno, status, stno, predir, stname, suffix, postdir, city, zip, addeddate, issueddate, buildingarea, declaredvaluation, description, applicationtype, worktype, usecode
        WHERE status = 'Open' AND issueddate IS NULL AND declaredvaluation >= ${MIN_COST} AND addeddate >= '${since(DAYS)}' ORDER BY addeddate DESC LIMIT 50000`;
      const rows = [...await soql("data.montgomerycountymd.gov", "m88u-pqki", q), ...await soql("data.montgomerycountymd.gov", "i26v-w6bd", q)];
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromMoco)) };
    },
  },
  chicago: {
    kind: "issued",
    days: ISSUED_DAYS,
    source: "Chicago Data Portal, Department of Buildings (building permits)",
    async load() {
      const rows = await soql("data.cityofchicago.org", "ydr8-5enu", `SELECT *
        WHERE issue_date >= '${since(ISSUED_DAYS)}' AND reported_cost >= ${MIN_COST}
          AND permit_type IN ('PERMIT - NEW CONSTRUCTION', 'PERMIT - RENOVATION/ALTERATION', 'PERMIT – EXPRESS PERMIT PROGRAM')
        ORDER BY issue_date DESC LIMIT 50000`);
      return { rows: rows.length, jobs: dedupeJobs(rows.map(jobFromChicago), "issued") };
    },
  },
  austin: {
    kind: "issued",
    days: ISSUED_DAYS,
    source: "City of Austin Open Data, Development Services (issued construction permits)",
    async load() {
      const rows = await soql("datahub.austintexas.gov", "3syk-w9eu", `SELECT permittype, permit_number, permit_class_mapped, permit_class, work_class, description, issue_date, applieddate, status_current,
          remodel_repair_sqft, total_new_add_sqft, number_of_floors, original_address1, original_zip, council_district, link, contractor_trade, contractor_company_name
        WHERE permittype = 'BP' AND status_current = 'Active' AND issue_date >= '${since(ISSUED_DAYS)}' AND work_class IN (${list(AUSTIN_WORK)})
        ORDER BY issue_date DESC LIMIT 50000`);
      // One row per contractor on the permit: keep the general contractor's row first.
      rows.sort((a, b) => (b.contractor_trade === "General Contractor") - (a.contractor_trade === "General Contractor"));
      const jobs = dedupeJobs(rows.map(jobFromAustin), "issued").filter((j) => (j.facts?.sqft ?? 0) >= 200);
      return { rows: rows.length, jobs };
    },
  },
};

mkdirSync(DIR, { recursive: true });
const indexPath = path.join(DIR, "index.json");
const index = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, "utf8")) : {};
let ok = 0;
for (const [id, city] of Object.entries(CITIES)) {
  try {
    const { rows, jobs, unsafe } = await city.load();
    const data = { updated: new Date().toISOString(), kind: city.kind ?? "filed", source: city.source, minCost: MIN_COST, days: city.days ?? DAYS, jobs, ...(unsafe ? { unsafe } : {}) };
    writeFileSync(path.join(DIR, `${id}.json`), JSON.stringify(data));
    index[id] = { updated: data.updated, jobs: jobs.length, value: jobs.reduce((a, j) => a + (j.cost || 0), 0) };
    console.log(`leads ${id}: ${jobs.length} open jobs from ${rows} rows${unsafe ? `, ${unsafe.length} unsafe facades` : ""}`);
    ok++;
  } catch (e) {
    console.warn(`leads ${id}: refresh failed, keeping the last copy. ${e.message}`);
  }
}
writeFileSync(indexPath, JSON.stringify(index));
if (!ok) process.exit(1);
