// Every city/county open-data permit feed the Open jobs page reads, apart from
// the four with their own readers in fetch-leads.mjs (NYC, LA, SF, Seattle).
// Found through the Socrata open-data catalog; kept only feeds updated daily or
// weekly that give an address, a dollar value, a work description and dates.
// Left out (checked Dec 2026): Dallas (no dollar value), Rockford (text dates),
// Roseville (no address), College Station and Sonoma County (no value or
// description), Everett (no status or issue date), Fort Collins (no API),
// Prince George's County (no description).
//
// Each entry: where the data is, which columns to ask for, and how to map a row
// to the common fields read by genericJob() in leads-core.mjs. A row is "open"
// (no contractor yet) when it has no issue date and an open status, and
// "permitted" when it was issued (the contractor's company is shown when the
// feed names one). Person names are never copied, only company names.

const title = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/(^|[\s\-/])([a-z])/g, (m) => m.toUpperCase());
const join = (...xs) => xs.map((x) => String(x || "").trim()).filter(Boolean).join(" ");
const url = (x) => (x && typeof x === "object" ? x.url : x) || undefined;

export const GENERIC_CITIES = [
  {
    id: "chicago", name: "Chicago", state: "IL", host: "data.cityofchicago.org", dataset: "ydr8-5enu",
    source: "Chicago Data Portal, Department of Buildings (building permits)",
    date: "issue_date", cost: "reported_cost",
    where: "permit_type in ('PERMIT - NEW CONSTRUCTION','PERMIT - RENOVATION/ALTERATION','PERMIT – EXPRESS PERMIT PROGRAM','PERMIT - PORCH CONSTRUCTION')",
    select: "id, permit_, permit_type, work_type, work_description, reported_cost, application_start_date, issue_date, permit_status, street_number, street_direction, street_name, community_area",
    map: (r) => ({ id: r.permit_ || r.id, addr: title(join(r.street_number, r.street_direction, r.street_name)), cost: r.reported_cost,
      desc: join(r.work_type, r.work_description), type: title(String(r.permit_type || "").replace(/^PERMIT\s*[-–]\s*/, "")),
      isNew: /NEW CONSTRUCTION/.test(r.permit_type || ""), status: r.permit_status, filed: r.application_start_date, issued: r.issue_date }),
  },
  {
    id: "austin", name: "Austin", state: "TX", host: "datahub.austintexas.gov", dataset: "3syk-w9eu",
    source: "City of Austin Open Data, Development Services (issued construction permits)",
    date: "issue_date", cost: "total_job_valuation",
    where: "permittype = 'BP'",
    select: "permit_number, permit_type_desc, permit_class, work_class, description, applieddate, issue_date, status_current, total_job_valuation, original_address1, original_zip, council_district, link, contractor_company_name",
    map: (r) => ({ id: r.permit_number, addr: title(r.original_address1), zip: r.original_zip, cost: r.total_job_valuation,
      desc: r.description, type: join(r.work_class, "·", r.permit_class), isNew: /^New$/i.test(r.work_class || ""),
      status: r.status_current === "Active" ? "Issued" : r.status_current, filed: r.applieddate, issued: r.issue_date,
      region: r.council_district ? `District ${r.council_district}` : "", contractor: r.contractor_company_name, url: url(r.link) }),
  },
  {
    id: "batonrouge", name: "Baton Rouge", state: "LA", host: "data.brla.gov", dataset: "7fq7-8j7r",
    source: "Open Data BR, East Baton Rouge Parish (building permits)",
    date: "creationdate", cost: "projectvalue",
    where: "permittype not like '%Occupancy%' AND permittype not like '%Electrical%' AND permittype not like '%Gas%' AND permittype not like '%Plumbing%' AND permittype not like '%Mechanical%' AND permittype not like '%Sign%'",
    select: "permitnumber, permittype, designation, projectdescription, projectvalue, creationdate, issueddate, streetaddress, zip, subdivision, contractorname",
    map: (r) => ({ id: r.permitnumber, addr: title(r.streetaddress), zip: r.zip, cost: r.projectvalue, desc: join(r.permittype, ".", r.projectdescription),
      type: String(r.permittype || "").replace(/\s*\([RC]\)$/, ""), isNew: /New Building/i.test(r.permittype || ""),
      status: r.issueddate ? "Issued" : "Applied", filed: r.creationdate, issued: r.issueddate, region: title(r.subdivision),
      contractor: /^(N\/A|NONE)?$/i.test(String(r.contractorname || "").trim()) ? "" : r.contractorname }),
  },
  {
    id: "mesa", name: "Mesa", state: "AZ", host: "citydata.mesaaz.gov", dataset: "dzpk-hxfb",
    source: "City of Mesa Open Data, Development Services (building permits)",
    date: "opened_date", cost: "total_valuation",
    select: "permit_number, property_address, record_type, type_of_work, application_name, description_of_work, total_valuation, opened_date, issued_date, status, council_district",
    map: (r) => ({ id: r.permit_number, addr: title(r.property_address), cost: r.total_valuation, desc: join(r.application_name, ".", r.description_of_work),
      type: join(r.record_type, "·", r.type_of_work), isNew: /new/i.test(r.type_of_work || ""), status: r.status, filed: r.opened_date,
      issued: r.issued_date, region: r.council_district ? `District ${r.council_district}` : "" }),
  },
  {
    id: "cincinnati", name: "Cincinnati", state: "OH", host: "data.cincinnati-oh.gov", dataset: "uhjb-xac9",
    source: "CincyInsights, Buildings & Inspections (building permits)",
    date: "applieddate", cost: "estprojectcostdec",
    where: "permittypemapped not like '%Plumbing%' AND permittypemapped not like '%Electric%' AND permittypemapped not like '%HVAC%'",
    select: "permitnum, description, permittypemapped, workclassmapped, applieddate, issueddate, statuscurrentmapped, estprojectcostdec, originaladdress1, originalzip, neighborhood, companyname, link",
    map: (r) => ({ id: r.permitnum, addr: title(r.originaladdress1), zip: r.originalzip, cost: r.estprojectcostdec,
      desc: join(r.permittypemapped, ".", r.workclassmapped, ".", r.description), type: join(r.permittypemapped, "·", r.workclassmapped),
      isNew: /new/i.test(r.workclassmapped || ""), status: r.statuscurrentmapped, filed: r.applieddate, issued: r.issueddate,
      region: title(r.neighborhood), contractor: String(r.companyname || "").replace(/^"|"$/g, ""), url: url(r.link) }),
  },
  {
    id: "corona", name: "Corona", state: "CA", host: "corstat.coronaca.gov", dataset: "2agx-camz",
    source: "CorStat, City of Corona (building permits)",
    date: "applied", cost: "jobvalue",
    where: "permittype not like 'ELECTRICAL%' AND permittype not like 'PLUMBING%' AND permittype not like 'MECHANICAL%'",
    select: "permit_no, applied, approved, issued, permittype, permitsubtype, status, site_addr, site_zip, description, jobvalue",
    map: (r) => ({ id: r.permit_no, addr: title(r.site_addr), zip: r.site_zip, cost: r.jobvalue, desc: join(r.permittype, r.permitsubtype, ".", r.description),
      type: title(join(r.permittype, "·", r.permitsubtype)), isNew: /NEW/i.test(r.permitsubtype || ""), status: title(r.status),
      filed: r.applied, approved: r.approved, issued: r.issued }),
  },
  {
    id: "cambridge", name: "Cambridge", state: "MA", host: "data.cambridgema.gov", dataset: "qu2z-8suj",
    source: "Cambridge Open Data, Inspectional Services (building permits: addition/alteration)",
    date: "applicant_submit_date", cost: "total_cost",
    select: "id, full_address, status, applicant_submit_date, issue_date, total_cost, detailed_description_of_work, building_use, firm_name, permit_type",
    map: (r) => ({ id: r.id, addr: title(String(r.full_address || "").replace(/,\s*Cambridge, MA.*$/i, "")), zip: (String(r.full_address).match(/\b(\d{5})\b/) || [])[1],
      cost: r.total_cost, desc: r.detailed_description_of_work, type: String(r.permit_type || "").replace(/^Building:\s*/, ""), status: r.status,
      filed: r.applicant_submit_date, issued: r.issue_date, bldg: r.building_use, contractor: r.firm_name }),
  },
  {
    id: "norfolk", name: "Norfolk", state: "VA", host: "data.norfolk.gov", dataset: "fahm-yuh4",
    source: "Norfolk Open Data, Department of City Planning (permits)",
    date: "application_date", cost: "project_cost",
    where: "type = 'Building'",
    select: "permit_number, address, type, use_class, work_type, structure, use_type, status, application_date, issue_date, project_cost",
    map: (r) => ({ id: r.permit_number, addr: title(r.address), cost: r.project_cost, desc: join(r.work_type, ".", r.structure),
      type: join(r.use_class, "·", r.work_type), isNew: /new/i.test(r.work_type || ""), status: r.status, filed: r.application_date, issued: r.issue_date, bldg: r.use_type }),
  },
  {
    id: "neworleans", name: "New Orleans", state: "LA", host: "data.nola.gov", dataset: "rcm3-fn58",
    source: "Data.NOLA.gov, Safety & Permits (permits)",
    date: "filingdate", cost: "constrval",
    where: "code in ('NEWC','RENO','ROOF','ACCS','POOL','CUSE')",
    select: "numstring, address, description, type, code, filingdate, issuedate, currentstatus, constrval, landuse, subdivision",
    map: (r) => ({ id: r.numstring, addr: title(r.address), cost: r.constrval, desc: join(r.type, ".", r.description), type: r.type,
      isNew: r.code === "NEWC", status: r.currentstatus, filed: r.filingdate, issued: r.issuedate, region: title(r.subdivision), bldg: r.landuse }),
  },
  {
    id: "orlando", name: "Orlando", state: "FL", host: "data.cityoforlando.net", dataset: "ryhf-m453",
    source: "City of Orlando Open Data, Permitting Services (permit applications)",
    date: "processed_date", cost: "estimated_cost",
    where: "application_type = 'Building Permit'",
    select: "permit_number, application_type, worktype, permit_address, plan_review_type, estimated_cost, processed_date, application_status, neighborhood, contractor_name",
    map: (r) => ({ id: r.permit_number, addr: title(r.permit_address), cost: r.estimated_cost, desc: join(r.worktype, ".", r.plan_review_type),
      type: join(r.worktype, "·", r.plan_review_type), isNew: /new/i.test(r.worktype || ""),
      // Orlando's feed has no issue date: an application still "Open" with a contractor named is underway.
      status: r.application_status, filed: r.processed_date, issued: r.contractor_name ? r.processed_date : "", region: title(r.neighborhood),
      contractor: r.contractor_name }),
  },
  {
    id: "montgomerycounty", name: "Montgomery County", state: "MD", host: "data.montgomerycountymd.gov", dataset: "m88u-pqki",
    extra: [{ dataset: "i26v-w6bd" }],
    source: "dataMontgomery, Department of Permitting Services (residential and commercial permits)",
    date: "addeddate", cost: "declaredvaluation",
    select: "permitno, status, stno, stname, suffix, city, zip, addeddate, issueddate, declaredvaluation, description, applicationtype, worktype, usecode",
    map: (r) => ({ id: r.permitno, addr: title(join(r.stno, r.stname, r.suffix)), zip: r.zip, cost: r.declaredvaluation,
      desc: join(r.worktype, r.usecode, ".", r.description), type: title(join(r.worktype, "·", r.usecode)), isNew: /CONSTRUCT/i.test(r.worktype || "") && !/DECK|FENCE|SHED|POOL/i.test(r.usecode || ""),
      status: r.status === "Open" ? "Application open" : r.status, filed: r.addeddate, issued: r.issueddate || (r.status === "Issued" ? r.addeddate : ""), region: title(r.city) }),
  },
  {
    id: "marincounty", name: "Marin County", state: "CA", host: "data.marincounty.gov", dataset: "mkbn-caye",
    source: "Marin County Open Data, Community Development (building permits)",
    date: "received_date", cost: "construction_value",
    select: "permit_number, address, zipcode, city_town, construction_value, construction, type_permit, permit_category, received_date, issued_date, contractor",
    map: (r) => ({ id: r.permit_number, addr: title(String(r.address || "").split(",")[0]), zip: r.zipcode, cost: r.construction_value,
      desc: String(r.construction || "").replace(/;\s*$/, ""), type: join(title(r.type_permit), "·", r.permit_category),
      isNew: /New (Dwelling|Building|SFD|Residence)/i.test(r.construction || ""), status: r.issued_date ? "Issued" : "Received",
      filed: r.received_date, issued: r.issued_date, region: title(r.city_town), contractor: r.contractor }),
  },
  {
    id: "sandiegocounty", name: "San Diego County", state: "CA", host: "internal-sandiegocounty.data.socrata.com", dataset: "red2-qccu",
    source: "San Diego County Open Data, Planning & Development Services (building permits, unincorporated areas)",
    date: "open_date", cost: "valuation",
    where: "record_type = 'Building'",
    select: "record_id, open_date, issued_date, record_status, record_category, primary_scope_code, use, street_address, city, zip_code, valuation, contractor_name",
    map: (r) => ({ id: r.record_id, addr: title(r.street_address), zip: r.zip_code, cost: r.valuation,
      desc: join(r.record_category, ".", String(r.primary_scope_code || "").replace(/^\d+\s*-\s*/, ""), ".", String(r.use || "").replace(/^Cross street:[^\n]*\n+/i, "").replace(/^Description\s*/i, "")),
      type: r.record_category, isNew: /New/i.test(r.record_category || ""), status: r.record_status, filed: r.open_date, issued: r.issued_date,
      region: title(r.city), contractor: r.contractor_name }),
  },
  {
    id: "piercecounty", name: "Pierce County", state: "WA", host: "internal.open.piercecountywa.gov", dataset: "nhnt-v7ka",
    source: "Pierce County Open GeoSpatial Data, Planning & Public Works (permits)",
    date: "applicationdate", cost: "buildingvaluation",
    where: "applicationtype in ('Construction Residential','Construction Commercial')",
    select: "applicationnumber, applicationtype, applicationstatus, worktype, buildingtype, buildingvaluation, applicationdate, approvaldate, issueddate, workdescription, siteaddress, projectname, urlonlinepermits",
    map: (r) => ({ id: r.applicationnumber, addr: title(r.siteaddress), cost: r.buildingvaluation, desc: join(r.workdescription, ".", r.worktype),
      type: join(r.applicationtype, "·", r.worktype), isNew: /new/i.test(r.worktype || ""), status: r.applicationstatus,
      filed: r.applicationdate, approved: r.approvaldate, issued: r.issueddate, bldg: r.buildingtype, url: url(r.urlonlinepermits) }),
  },
];
