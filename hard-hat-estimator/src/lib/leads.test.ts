import { describe, expect, it } from "vitest";
import { businessName, dedupeJobs, jobFromAustin, jobFromChicago, jobFromMoco, planFacts, jobFromFiling, jobFromLA, jobFromSF, jobFromSeattle, linkLeads, scrubNames, sentenceCase, shortDescription, tradesFor, unsafeFacades } from "../../scripts/leads-core.mjs";

const row = (over: Record<string, string> = {}) => ({
  job_filing_number: "M01234567-I1", house_no: "425", street_name: "WEST END   AVENUE", borough: "Manhattan", postcode: "10024",
  nta: "Upper West Side", bin: "1033000", initial_cost: "612250", job_type: "Alteration", filing_status: "Approved",
  filing_date: "2026-10-30T00:00:00.000", approved_date: "2026-11-20T10:00:00.000",
  job_description: "REPAIR MASONRY FACADE AND REBUILD PARAPETS AS PER PLANS", building_type: "Other",
  applicant_first_name: "JANE", owner_first_name: "JOHN", owner_last_name: "DOE", ...over,
});

describe("NYC open jobs", () => {
  it("matches trades from the description, ignoring other filings it mentions", () => {
    expect(tradesFor("NEW ROOFING AND PARAPET REPAIR", "Alteration")).toEqual(["roofing", "facade"]);
    expect(tradesFor("PLUMBING WORK AS PER PLANS IN CONJUNCTION WITH INTERIOR RENOVATION UNDER JOB M01", "Alteration")).toEqual([]);
    expect(tradesFor("ERECT A NEW 6 STORY RESIDENTIAL BUILDING", "New Building")).toHaveLength(5);
    expect(tradesFor("PROPOSED BUILDING PAVEMENT PLAN IN CONJUNCTION WITH JOB X1", "New Building")).toEqual([]);
    expect(tradesFor("INSTALL NEW BOILER", "Alteration")).toEqual([]);
    // What the building is made of isn't masonry work.
    expect(tradesFor("RENOVATION OF A THREE DWELLING UNIT MASONRY BUILDING", "Alteration")).toEqual(["drywall"]);
    expect(tradesFor("RENOVATE EXISTING 2 STORY BRICK & FRAME SINGLE FAMILY DWELLING", "Alteration")).toEqual(["drywall"]);
    expect(tradesFor("TUCKPOINT AND REPAIR BRICK PARAPET", "Alteration")).toEqual(["facade"]);
  });

  it("keeps a filed plan with no permit, without any names", () => {
    const j = jobFromFiling(row());
    expect(j).toMatchObject({ id: "M01234567", addr: "425 West End Avenue", cost: 612250, trades: ["facade"], approved: "2026-11-20" });
    expect(JSON.stringify(j)).not.toMatch(/JANE|JOHN|DOE/i);
  });

  it("drops jobs that already have a permit, are closed, or have no cost or trade", () => {
    expect(jobFromFiling(row({ first_permit_date: "2026-12-01T00:00:00.000" }))).toBeNull();
    expect(jobFromFiling(row({ filing_status: "Permit Entire" }))).toBeNull();
    expect(jobFromFiling(row({ initial_cost: "0" }))).toBeNull();
    expect(jobFromFiling(row({ job_description: "SPRINKLER WORK ONLY" }))).toBeNull();
  });

  it("keeps one row per job, newest first", () => {
    const a = jobFromFiling(row({ job_filing_number: "M1-I1", approved_date: "2026-11-01" }));
    const b = jobFromFiling(row({ job_filing_number: "M1-S1", approved_date: "2026-11-05" }));
    const c = jobFromFiling(row({ job_filing_number: "M2-I1", approved_date: "2026-11-10" }));
    expect(dedupeJobs([a, b, c, null]).map((j: { id: string }) => j.id)).toEqual(["M2", "M1"]);
  });

  it("lists buildings whose latest facade report is unsafe and links them to filed plans", () => {
    const f = (bin: string, date: string, status: string) => ({ bin, house_no: "1", street_name: "MAIN ST", borough: "Bronx", filing_date: date, current_status: status, exterior_wall_material_s_: "MASONRY;OTHER" });
    const unsafe = unsafeFacades([f("1", "2026-01-01", "UNSAFE"), f("1", "2026-06-01", "SAFE"), f("2", "2026-09-23", "UNSAFE")]);
    expect(unsafe).toEqual([{ bin: "2", addr: "1 Main St", region: "Bronx", url: expect.stringContaining("bin=2"), filed: "2026-09-23", wall: "Masonry" }]);
    const job = jobFromFiling(row({ bin: "2" }));
    const linked = linkLeads([job], unsafe);
    expect(linked.jobs[0].unsafe).toBe("2026-09-23");
    expect(linked.jobs[0].bin).toBeUndefined();
    expect(linked.unsafe[0].planFiled).toBe(true);
  });

  it("reads Los Angeles, San Francisco and Seattle applications the same way", () => {
    const la = jobFromLA({ permit_nbr: "26016-10000-33661", primary_address: "5757 W WILSHIRE BLVD", zip_code: "90036", apc: "Central", cnc: "MID CITY WEST CC", permit_group: "Building", permit_type: "Bldg-Alter/Repair", status_desc: "PC Assigned", submitted_date: "2026-12-04T00:00:00.000", valuation: "75000", work_desc: "INTERIOR TENANT IMPROVEMENT, NEW PARTITIONS" });
    expect(la).toMatchObject({ addr: "5757 W Wilshire Blvd", region: "Central", area: "Mid City West CC", cost: 75000, trades: ["drywall"], url: expect.stringContaining("id1=26016&id2=10000&id3=33661") });
    expect(jobFromLA({ permit_nbr: "1-2-3", primary_address: "1 A ST", permit_group: "Building", permit_type: "Bldg-Alter/Repair", status_desc: "Permit Issued", valuation: "90000", work_desc: "REROOF" })).toBeNull();
    expect(jobFromLA({ permit_nbr: "1-2-3", primary_address: "1 A ST", permit_group: "Building", permit_type: "Nonbldg-New", status_desc: "Submitted", valuation: "90000", work_desc: "NEW RETAINING WALL" })!.trades).toEqual(["concrete"]);
    const sf = jobFromSF({ permit_number: "202612081632", permit_type_definition: "otc alterations permit", street_number: "238", street_name: "Hanover", street_suffix: "St", zipcode: "94112", neighborhoods_analysis_boundaries: "Excelsior", status: "filed", filed_date: "2026-12-08T00:00:00.000", estimated_cost: "175000.0", revised_cost: "0.0", description: "convert garage. new partitions" });
    expect(sf).toMatchObject({ addr: "238 Hanover St", cost: 175000, type: "Over-the-counter alterations permit", trades: ["drywall"] });
    expect(jobFromSF({ permit_number: "1", street_number: "1", street_name: "A", status: "issued", issued_date: "2026-12-01", estimated_cost: "90000", description: "reroof" })).toBeNull();
    const base = { permitnum: "7159271-CN", originaladdress1: "8710 DAYTON AVE N", originalzip: "98103", estprojectcost: "502287", applieddate: "2026-12-08T00:00:00.000", statuscurrent: "Application Completed", permittypedesc: "New", link: { url: "https://example.test/x" } };
    expect(jobFromSeattle({ ...base, description: "Construct new one-family dwelling per plan." })!.trades).toHaveLength(5);
    expect(jobFromSeattle({ ...base, description: "Construct new shed with concrete slab" })!.trades).toEqual(["concrete"]);
    expect(jobFromSeattle({ ...base, description: "New dwelling", contractorcompanyname: "ACME BUILDERS" })).toBeNull();
  });

  it("makes all-caps descriptions readable", () => {
    expect(sentenceCase("REPAIR FACADE PER LL11. NO CHANGE IN USE")).toBe("Repair facade per LL11. No change in use");
    expect(sentenceCase("Interior renovation, Level 2")).toBe("Interior renovation, Level 2");
  });

  it("shortens long descriptions on a word", () => {
    expect(shortDescription("word ".repeat(80), 40)).toMatch(/^(word ){6,}word…$/);
  });
});

describe("Extras", () => {
  const la = (over: Record<string, string> = {}) => ({ permit_nbr: "26014-20000-04593", primary_address: "13500 N HARLEY AVE", zip_code: "91342", apc: "North Valley", cpa: "Sylmar", permit_group: "Building", permit_type: "Bldg-Alter/Repair", status_desc: "Submitted", submitted_date: "2026-12-05T00:00:00.000", valuation: "85000", work_desc: "KITCHEN REMODEL, NEW PARTITIONS", ...over });
  it("drops staff notes that name a person", () => {
    const j = jobFromLA(la({ work_desc: "ATTN JANE DOE EMAILED 12/03/2026 SUPPLEMENTAL: NEW PARTITIONS AT 2ND FLOOR" }));
    expect(JSON.stringify(j)).not.toMatch(/JANE|DOE/i);
    expect(scrubNames("Repair facade per LL11")).toBe("Repair facade per LL11");
  });
  it("skips LA supplementals (revisions to another permit)", () => {
    expect(jobFromLA(la({ permit_nbr: "24010-10001-05152" }))).toBeNull();
    expect(jobFromLA(la())).not.toBeNull();
  });
  it("keeps SF permits still in intake triage, dated by creation", () => {
    const j = jobFromSF({ permit_number: "202612089999", permit_type_definition: "additions alterations or repairs", street_number: "84", street_name: "Anderson", street_suffix: "St", zipcode: "94110", neighborhoods_analysis_boundaries: "Bernal Heights", status: "triage", permit_creation_date: "2026-12-08T15:22:18.000", estimated_cost: "262091.0", description: "interior remodel: relocate bathroom, new partitions" });
    expect(j).toMatchObject({ filed: "2026-12-08", status: "Triage", desc: expect.stringMatching(/^Interior/) });
  });
  it("matches 'repair roof' wording", () => {
    expect(tradesFor("REPAIR ROOF AND ASSOCIATED ALTERATIONS", "Alteration")).toEqual(["roofing"]);
  });
});

describe("plan sizes from the description", () => {
  it("reads the work area, skipping existing space and lots", () => {
    expect(planFacts("Interior tenant improvement, new partitions. (Area of Work: 3,368 SF) .")).toEqual({ sqft: 3368 });
    expect(planFacts("Renovation of (e) 1,169 sf dwelling. Demolish (e) 290 sf addition. Construct (n) 740 sf addition")).toEqual({ sqft: 740 });
    expect(planFacts("New 2,000 sq ft house on a 6,000 sf lot")).toEqual({ sqft: 2000 });
    expect(planFacts("Sidewalk shed (300 psf) along the frontage")).toEqual({});
  });
  it("reads roofs, slabs and stories", () => {
    expect(planFacts("RE-ROOF 2,400 SQ FT OF ROOFING ON 2-STORY HOUSE")).toEqual({ roofSqft: 2400, stories: 2 });
    expect(planFacts("Scope: roof replacement. Area: 2500 sq. Ft. Roof covering: asphalt shingles.")).toEqual({ roofSqft: 2500 });
    expect(planFacts("2 story addition and interior renovation, 1,600 SF, new roof and painting")).toEqual({ sqft: 1600, stories: 2 });
    expect(planFacts("Remove 25 squares of shingles and reroof")).toEqual({ roofSqft: 2500 });
    expect(planFacts("new roof deck above addition (220 sf roof deck)")).toEqual({});
    expect(planFacts('Pour new 20 x 30 concrete driveway, 4" thick concrete slab')).toEqual({ slab: { l: 20, w: 30 }, slabIn: 4 });
    expect(planFacts("new 500 sf patio slab")).toEqual({ slabSqft: 500 });
    expect(planFacts("Construct new two-story single family dwelling")).toEqual({ stories: 2 });
  });
});

describe("contractor names", () => {
  it("keeps businesses and drops people", () => {
    expect(businessName("ZSD CONSTRUCTION LLC")).toBe("Zsd Construction LLC");
    expect(businessName("DPR Construction  *MAIN**")).toBe("DPR Construction");
    expect(businessName("DRAPSZO, VICTOR")).toBe("");
    expect(businessName("LILIANA SADLER")).toBe("");
    expect(businessName("")).toBe("");
  });
});

describe("new cities", () => {
  it("reads Montgomery County applications still open", () => {
    const r = { permitno: "1179505", status: "Open", stno: "12404", stname: "FELDON", suffix: "ST", city: "SILVER SPRING", zip: "20906", addeddate: "2026-12-04T11:12:48.000", buildingarea: "960", declaredvaluation: "80000", description: "Customer Wants To Use ePlans  Interior work only,INTERIOR: RENOVATE EXISTING 2 STORY DWELLING. NEW PARTITIONS", applicationtype: "BUILDING RESIDENTIAL PERMIT", worktype: "ALTER", usecode: "SINGLE FAMILY DWELLING" };
    expect(jobFromMoco(r)).toMatchObject({ id: "1179505", addr: "12404 Feldon St", region: "Silver Spring", cost: 80000, trades: ["drywall"], facts: { sqft: 960, stories: 2 }, desc: expect.stringMatching(/^Interior: renovate/) });
    expect(jobFromMoco({ ...r, status: "Issued" })).toBeNull();
    expect(jobFromMoco({ ...r, issueddate: "2026-12-05" })).toBeNull();
    expect(jobFromMoco({ ...r, worktype: "CONSTRUCT", usecode: "SINGLE FAMILY DWELLING", description: "New single family dwelling" })).toMatchObject({ isNew: true, trades: expect.arrayContaining(["roofing", "drywall"]) });
  });

  it("reads Chicago permits just issued, naming only a business GC", () => {
    const r = { permit_: "101088374", permit_type: "PERMIT - RENOVATION/ALTERATION", issue_date: "2026-11-12T00:00:00.000", application_start_date: "2026-09-11T00:00:00.000", reported_cost: "250000", street_number: "5232", street_direction: "S", street_name: "GREENWOOD AVE", ward: "4",
      work_description: "SELF-CERT 2019 CBRC: 2 STORY ADDITION AND INTERIOR RENOVATION OF SINGLE FAMILY RESIDENCE.", contact_1_type: "SELF CERT ARCHITECT", contact_1_name: "HUCHTING, WILLIAM P", contact_2_type: "CONTRACTOR-GENERAL CONTRACTOR", contact_2_name: "GDFL CONSTRUCTION LLC", contact_3_type: "OWNER OCCUPIED", contact_3_name: "PETER CALLAHAN" };
    const j = jobFromChicago(r);
    expect(j).toMatchObject({ id: "101088374", addr: "5232 S Greenwood Ave", region: "Ward 4", cost: 250000, issued: "2026-11-12", gc: "Gdfl Construction LLC", trades: ["drywall"] });
    expect(JSON.stringify(j)).not.toMatch(/HUCHTING|CALLAHAN/i);
    expect(jobFromChicago({ ...r, work_description: "DDS 2019 CBC REVISION TO PERMIT #101075524 TO ELIMINATE SHAFTS. RENOVATION" })).toBeNull();
    expect(jobFromChicago({ ...r, permit_type: "PERMIT - WRECKING/DEMOLITION" })).toBeNull();
  });

  it("reads Austin permits just issued, sized by square feet", () => {
    const r = { permittype: "BP", permit_number: "2026-155139 BP", work_class: "Remodel", status_current: "Active", issue_date: "2026-12-08T00:00:00.000", applieddate: "2026-11-30T00:00:00.000",
      description: "Re-roof existing commercial property", remodel_repair_sqft: "7410", number_of_floors: "1", original_address1: "14001 AVERY RANCH BLVD BLDG 28", original_zip: "78717", council_district: "6",
      permit_class: "C-1000 Commercial Remodel", permit_class_mapped: "Commercial", contractor_trade: "General Contractor", contractor_company_name: "Priority Roofing of Austin", link: { url: "https://abc.austintexas.gov/x" } };
    expect(jobFromAustin(r)).toMatchObject({ cost: 0, trades: ["roofing"], gc: "Priority Roofing of Austin", region: "District 6", facts: { sqft: 7410, stories: 1 }, url: "https://abc.austintexas.gov/x" });
    expect(jobFromAustin({ ...r, work_class: "Demolition" })).toBeNull();
    expect(jobFromAustin({ ...r, remodel_repair_sqft: "0" })).toBeNull();
  });
});
