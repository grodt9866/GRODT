// Fetches open public construction contracts and recent awards, and writes
// public/data/bids.json for the Bids tab. Runs daily in the deploy workflow.
// No keys needed. A city whose site is down keeps its last good data.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { award, comparables, contractFromCDOT, contractFromDenver, contractFromLA, contractFromNYC, dedupeContracts, parseBoulderCounty, parseDenverAwards, parseDenverList, parseGrandJunction } from "./bids-core.mjs";

const FILE = path.resolve("public/data/bids.json");
const today = new Date().toISOString().slice(0, 10);
const since = (days) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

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

async function page(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: "text/html,application/json", "User-Agent": "Mozilla/5.0 (compatible; HardHatEstimator/1.0; public bid listings)" } });
      if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

const GOSHEET = "https://services.arcgis.com/yzB9WM8W0BO3Ql7d/arcgis/rest/services/GoSheet_Projects/FeatureServer/0/query";

// Colorado first: it's the app's home market.
const CITIES = {
  denver: {
    name: "Denver", state: "CO",
    source: "City and County of Denver, Department of Transportation and Infrastructure (current bidding opportunities and bid tabulations)",
    async load() {
      const list = parseDenverList(await page("https://www.denvergov.org/Business/Contract-Administration/Current")).filter((x) => x.open && x.due >= today);
      const contracts = [];
      for (const item of list) contracts.push(contractFromDenver(item, await page(item.url).catch(() => "")));
      const awards = parseDenverAwards(await page("https://www.denvergov.org/Business/Contract-Administration/Results"));
      return { contracts: contracts.filter(Boolean), awards };
    },
  },
  cdot: {
    name: "Colorado statewide (CDOT)", state: "CO",
    source: "Colorado Department of Transportation, Go Sheet (advertised and upcoming highway and bridge projects)",
    async load() {
      const q = new URLSearchParams({ where: "1=1", outFields: "ProjectId,PROJECT_ID,ProjectNumber,ProjectLocation,County,ProposalOfWork,DeliveryMethod,AdBy,BudgetRange,ActualAd_Date,ScheduledAd_Date,Letting_Date", returnGeometry: "false", f: "json", resultRecordCount: "2000" });
      const data = JSON.parse(await page(`${GOSHEET}?${q}`));
      if (!Array.isArray(data.features)) throw new Error("CDOT Go Sheet: no features");
      return { contracts: data.features.map((f) => contractFromCDOT(f.attributes, today)).filter(Boolean), awards: [] };
    },
  },
  boulder: {
    name: "Boulder County", state: "CO",
    source: "Boulder County Procurement (current solicitations chart)",
    async load() {
      return { contracts: parseBoulderCounty(await page("https://bouldercounty.gov/government/budget-and-finance/procurement/bid-opportunities/")).filter((c) => c.due >= today), awards: [] };
    },
  },
  gj: {
    name: "Grand Junction", state: "CO",
    source: "City of Grand Junction Purchasing (current projects)",
    async load() {
      return { contracts: parseGrandJunction(await page("https://www.gjcity.org/501/Purchasing-Bids")).filter((c) => c.due >= today), awards: [] };
    },
  },
  nyc: {
    name: "New York City", state: "NY",
    source: "NYC Open Data, The City Record Online (solicitations and award notices)",
    async load() {
      const open = await soql("data.cityofnewyork.us", "dg92-zbpx", `SELECT request_id, start_date, due_date, agency_name, short_title, selection_method_description, additional_description_1, other_info_1
        WHERE type_of_notice_description = 'Solicitation' AND category_description like 'Construction%' AND due_date > '${today}' LIMIT 2000`);
      const won = await soql("data.cityofnewyork.us", "dg92-zbpx", `SELECT short_title, contract_amount, start_date
        WHERE type_of_notice_description = 'Award' AND category_description like 'Construction%' AND contract_amount > 0 AND start_date > '${since(540)}' LIMIT 5000`);
      return { contracts: open.map(contractFromNYC).filter(Boolean), awards: won.map((r) => award("nyc", r.short_title, r.contract_amount, r.start_date)).filter(Boolean) };
    },
  },
  la: {
    name: "Los Angeles", state: "CA",
    source: "Los Angeles Open Data, RAMP LA (open bids and awards)",
    async load() {
      const open = await soql("data.lacity.org", "hf3r-utnq", `SELECT rampid, title, type, bidpost, closedate, department, url
        WHERE category = 'Construction' AND closedate > '${today}' LIMIT 2000`);
      const won = await soql("data.lacity.org", "h8mw-iegk", `SELECT opptitle, awardamt, awarddate
        WHERE opptype like 'RFB%' AND awardamt::number > 0 AND awarddate > '${since(540)}' AND awarddate <= '${today}' LIMIT 5000`);
      return { contracts: open.map(contractFromLA).filter(Boolean), awards: won.map((r) => award("la", r.opptitle, r.awardamt, r.awarddate)).filter(Boolean) };
    },
  },
};

const previous = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { cities: {}, contracts: [], awards: [] };
const cities = {}, contracts = [], awards = [];
let ok = 0;
for (const [id, c] of Object.entries(CITIES)) {
  try {
    const got = await c.load();
    cities[id] = { name: c.name, state: c.state, source: c.source, updated: today };
    contracts.push(...got.contracts); awards.push(...got.awards); ok++;
    console.log(`${id}: ${got.contracts.length} open contracts, ${got.awards.length} awards`);
  } catch (e) {
    console.warn(`${id}: ${e.message}; keeping the last good data`);
    if (previous.cities?.[id]) {
      cities[id] = previous.cities[id];
      contracts.push(...(previous.contracts || []).filter((x) => x.city === id && x.due > today));
      awards.push(...(previous.awards || []).filter((x) => x.city === id));
    }
  }
}
if (!ok) { console.error("Every city failed"); process.exit(1); }
mkdirSync(path.dirname(FILE), { recursive: true });
writeFileSync(FILE, JSON.stringify({ updated: today, cities, contracts: dedupeContracts(contracts.filter((c) => c.due >= today)), comparables: comparables(awards), awards }));
console.log(`wrote ${FILE}`);
