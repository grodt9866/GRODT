// Builds public/data/subs/co.json: trade companies licensed in Colorado (today:
// City of Boulder's licensed-contractor list) with specialty, business phone and
// base city, plus how many permits each pulled lately in Denver and Boulder
// (from the open-jobs files written by fetch-leads.mjs). Runs in the daily deploy.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildDirectory, companyKey } from "./subs-core.mjs";

const LICENSES = "https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/Licensed_Contractors/FeatureServer/0";
const OUT = path.resolve("public/data/subs");

async function all(layer, where, fields) {
  const out = [];
  for (let offset = 0; offset < 50000;) {
    const qs = new URLSearchParams({ where, outFields: fields, orderByFields: "ObjectId", resultOffset: String(offset), resultRecordCount: "2000", returnGeometry: "false", f: "json" });
    const res = await fetch(`${layer}/query?${qs}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();
    if (d.error) throw new Error(d.error.message);
    const rows = (d.features || []).map((f) => f.attributes);
    out.push(...rows);
    if (!rows.length || !d.exceededTransferLimit) break;
    offset += rows.length;
  }
  return out;
}

const rows = await all(LICENSES, "CompanyName IS NOT NULL", "LicenseStatus,LicenseType,LicenseClassification,CompanyName,BusinessPhone,Address,ExpirationDate,ObjectId");

// Permit activity from the open-jobs files (Denver, Boulder): permits per company.
const activity = new Map();
for (const [id, city] of [["denver", "Denver"], ["boulder", "Boulder"]]) {
  const f = path.resolve(`public/data/leads/${id}.json`);
  if (!existsSync(f)) continue;
  for (const p of JSON.parse(readFileSync(f, "utf8")).pullers ?? []) {
    const k = companyKey(p.name);
    const prev = activity.get(k);
    activity.set(k, prev ? { permits: prev.permits + p.permits, last: p.last > prev.last ? p.last : prev.last, city: `${prev.city} & ${city}` } : { permits: p.permits, last: p.last, city });
  }
}

const subs = buildDirectory(rows, activity);
if (subs.length < 100) throw new Error(`only ${subs.length} companies: the license feed looks broken, keeping the last copy`);
mkdirSync(OUT, { recursive: true });
writeFileSync(path.join(OUT, "co.json"), JSON.stringify({
  updated: new Date().toISOString(),
  source: "City of Boulder Open Data, licensed contractors (companies licensed to work in Boulder); permit counts from Denver and Boulder building permits",
  subs,
}));
console.log(`subs: ${subs.length} companies from ${rows.length} licenses, ${subs.filter((s) => s.permits).length} with recent permits`);
