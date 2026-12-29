// Fetches open jobs for every supported city and writes
// public/data/leads/<city>.json plus index.json (the app's city list).
// Runs daily in the deploy workflow. No keys needed. A city whose site is down
// keeps its last good file; the script fails only if every city failed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GENERIC_CITIES } from "./leads-cities.mjs";
import { OPEN_STATUSES, SEATTLE_OPEN, arcDay, boulderContractor, dedupeJobs, genericJob, jobFromAspen, jobFromBoulder, jobFromDenver, jobFromFiling, jobFromLA, jobFromSF, jobFromSeattle, linkLeads, permitPullers, unsafeFacades } from "./leads-core.mjs";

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

/** Every page of an ArcGIS layer query (servers cap each page at 1,000 to 2,000 rows). */
async function arcgis(layer, where, fields, order) {
  const out = [];
  for (let offset = 0; offset < 50000;) {
    const qs = new URLSearchParams({ where, outFields: fields, orderByFields: order, resultOffset: String(offset), resultRecordCount: "2000", returnGeometry: "false", f: "json" });
    let d;
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch(`${layer}/query?${qs}`, { headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(`${layer}: HTTP ${res.status}`);
        d = await res.json();
        if (d.error) throw new Error(`${layer}: ${d.error.message} ${(d.error.details || []).join(" ")}`);
        break;
      } catch (e) {
        if (attempt >= 3) throw e;
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
    const rows = (d.features || []).map((f) => f.attributes);
    out.push(...rows);
    if (!rows.length || !d.exceededTransferLimit) break;
    offset += rows.length;
  }
  return out;
}
/** Window for "who's pulling permits" (longer than the job list, so small towns have enough). */
const PULL_DAYS = 90;
const DENVER = "https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/arcgis/rest/services";
const BOULDER = "https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/Construction_Permits/FeatureServer/0";
const ASPEN = "https://gispub.cityofaspen.com/server/rest/services/Permits/Permits/MapServer/6";

/** Cities with their own readers (applications before they're issued, richer fields). */
const CITIES = {
  denver: {
    name: "Denver", state: "CO", regionLabel: "Neighborhood",
    source: "Denver Open Data, Community Planning and Development (residential and commercial construction permits)",
    async load() {
      const fields = "PERMIT_NUM,ADDRESS,CLASS,VALUATION,CONTRACTOR_NAME,DATE_ISSUED,DATE_RECEIVED,FINAL_DATE,CANCEL,NEIGHBORHOOD";
      const jobs = [], pulls = [];
      let rows = 0;
      for (const [svc, kind] of [["ODC_DEV_RESIDENTIALCONSTPERMIT_P/FeatureServer/316", "Residential"], ["ODC_DEV_COMMERCIALCONSTPERMIT_P/FeatureServer/317", "Commercial"]]) {
        const list = await arcgis(`${DENVER}/${svc}`, `DATE_ISSUED >= DATE '${since(PULL_DAYS)}'`, fields, "DATE_ISSUED DESC");
        rows += list.length;
        for (const r of list) {
          const issued = arcDay(r.DATE_ISSUED);
          if (!r.CANCEL && r.CLASS !== "Special Event") pulls.push({ name: r.CONTRACTOR_NAME, cost: r.VALUATION, date: issued, type: `${kind} ${String(r.CLASS || "").toLowerCase()}` });
          if (issued >= since(DAYS) && Number(r.VALUATION) >= MIN_COST) jobs.push(jobFromDenver(r, kind));
        }
      }
      return { rows, jobs: dedupeJobs(jobs), pullers: permitPullers(pulls) };
    },
  },
  boulder: {
    name: "Boulder", state: "CO", regionLabel: null,
    source: "City of Boulder Open Data, Planning and Development Services (construction permits)",
    async load() {
      const today = new Date().toISOString().slice(0, 10);
      const list = await arcgis(BOULDER, `AppliedDate >= '${since(PULL_DAYS)}' AND AppliedDate <= '${today}'`,
        "PermitNum,Description,AppliedDate,IssuedDate,StatusCurrent,OriginalAddress,OriginalZip,PermitType,PermitWorkType,EstProjectCost,ContractorCompanyName", "AppliedDate DESC");
      const pulls = list.filter((r) => !/void|withdr/i.test(r.StatusCurrent || "") && !/^(Sign|Temporary Event|Utility|Floodplain|Wetland|Wireless|Right-of-Way|Grading|Erosion|Construction\/Sales|Fence)/i.test(r.PermitType || ""))
        .map((r) => ({ name: boulderContractor(r.ContractorCompanyName), cost: r.EstProjectCost, date: arcDay(r.AppliedDate), type: String(r.PermitType || "").replace(/^Building Permit - /, "").replace(/ Permit$/, "") }));
      const jobs = list.filter((r) => arcDay(r.AppliedDate) >= since(DAYS) && Number(r.EstProjectCost) >= MIN_COST).map(jobFromBoulder);
      return { rows: list.length, jobs: dedupeJobs(jobs), pullers: permitPullers(pulls) };
    },
  },
  aspen: {
    name: "Aspen", state: "CO", regionLabel: null,
    source: "City of Aspen GIS, Community Development (building permits in review)",
    async load() {
      const list = await arcgis(ASPEN, `New_Application_Date >= DATE '${since(DAYS)}'`,
        "Permit__Number,Address__Street,Type,Status,New_Application_Date,Issue_Date,Description,Valuation,Class_of_Work,Use_of_Building", "New_Application_Date DESC");
      return { rows: list.length, jobs: dedupeJobs(list.filter((r) => Number(r.Valuation) >= MIN_COST).map(jobFromAspen)) };
    },
  },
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
    const { rows, jobs, unsafe, pullers } = await city.load();
    const data = { updated: new Date().toISOString(), source: city.source, minCost: MIN_COST, days: DAYS, jobs, ...(unsafe ? { unsafe } : {}), ...(pullers?.length ? { pullers, pullDays: PULL_DAYS } : {}) };
    writeFileSync(path.join(DIR, `${id}.json`), JSON.stringify(data));
    const open = jobs.filter((j) => j.kind !== "permitted").length;
    index[id] = { name: city.name, state: city.state, regionLabel: city.regionLabel, unsafe: Boolean(unsafe), updated: data.updated,
      jobs: jobs.length, open, permitted: jobs.length - open, value: jobs.reduce((a, j) => a + j.cost, 0), pullers: pullers?.length ?? 0 };
    console.log(`leads ${id}: ${index[id].open} open + ${index[id].permitted} permitted from ${rows} rows${pullers?.length ? `, ${pullers.length} contractors pulling permits` : ""}${unsafe ? `, ${unsafe.length} unsafe facades` : ""}`);
    ok++;
  } catch (e) {
    console.warn(`leads ${id}: refresh failed, keeping the last copy. ${e.message}`);
  }
}
writeFileSync(indexPath, JSON.stringify(index));
if (!ok) process.exit(1);
