import { describe, expect, it } from "vitest";
import { arcDay, companyName, dedupeJobs, jobFromAspen, jobFromBoulder, jobFromDenver, permitPullers, genericJob, jobFromFiling, jobFromLA, jobFromSF, jobFromSeattle, linkLeads, sentenceCase, shortDescription, tradesFor, unsafeFacades } from "../../scripts/leads-core.mjs";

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

describe("Other cities and counties", () => {
  const base = { id: "B1", addr: "123 MAIN ST", zip: "60601", region: "Loop", filed: "2026-11-20T00:00:00", cost: 80000, desc: "Kitchen remodel . Kitchen remodel . ", url: "https://example.gov/p/B1" };

  it("keeps only company names, never a person's", () => {
    expect(companyName("ACME ROOFING LLC")).toBe("Acme Roofing LLC");
    expect(companyName("John Smith")).toBe("");
    expect(companyName("")).toBe("");
  });

  it("splits filed plans from issued permits and drops closed ones", () => {
    const open = genericJob({ ...base, status: "IN REVIEW" });
    expect(open?.kind).toBe("open");
    expect(open?.contractor).toBeUndefined();
    expect(open?.addr).toBe("123 Main St");
    expect(open?.desc).toBe("Kitchen remodel");
    const issued = genericJob({ ...base, status: "Issued", issued: "2026-11-25T00:00:00", contractor: "JANE DOE" });
    expect(issued?.kind).toBe("permitted");
    expect(issued?.contractor).toBeUndefined();
    expect(genericJob({ ...base, status: "Issued", issued: "2026-11-25", contractor: "BIG BUILDERS INC" })?.contractor).toBe("Big Builders INC");
    expect(genericJob({ ...base, status: "Finaled" })).toBeNull();
    expect(genericJob({ ...base, status: "Withdrawn" })).toBeNull();
  });
});

describe("Colorado permits", () => {
  const denver = { PERMIT_NUM: "2026-RESCON-0003265", ADDRESS: "843 N Ogden ST", CLASS: "Alteration/Tenant Finish", VALUATION: 51843,
    CONTRACTOR_NAME: "WH CONSTRUCTION LLC", DATE_ISSUED: Date.UTC(2026, 11, 10), DATE_RECEIVED: Date.UTC(2026, 10, 2), FINAL_DATE: null, CANCEL: null, NEIGHBORHOOD: "Capitol Hill" };
  it("reads a Denver permit as permitted, with the company and a remodel trade", () => {
    const j = jobFromDenver(denver, "Residential")!;
    expect(j).toMatchObject({ kind: "permitted", addr: "843 N Ogden St", region: "Capitol Hill", cost: 51843, issued: "2026-12-10", filed: "2026-11-02", contractor: "WH Construction LLC" });
    expect(j.trades).toContain("drywall");
  });
  it("drops finished or cancelled Denver permits", () => {
    expect(jobFromDenver({ ...denver, FINAL_DATE: Date.UTC(2026, 11, 11) }, "Residential")).toBeNull();
    expect(jobFromDenver({ ...denver, CANCEL: Date.UTC(2026, 11, 11) }, "Residential")).toBeNull();
  });
  const boulder = { PermitNum: "BLD-SFD2026-00700", PermitType: "Building Permit - Single Family Detached Dwelling", PermitWorkType: "Alteration",
    Description: "Remodel of the primary bathroom", AppliedDate: "2026-12-01", IssuedDate: null, StatusCurrent: "Received", OriginalAddress: "325 FOX CT",
    OriginalZip: "80302", EstProjectCost: "30000.0", ContractorCompanyName: "Waiting for Licensed Contractor" };
  it("treats a Boulder application waiting for a contractor as an open job", () => {
    expect(jobFromBoulder(boulder)).toMatchObject({ kind: "open", addr: "325 Fox Ct", zip: "80302", cost: 30000, type: "Single Family Detached Dwelling" });
  });
  it("skips a Boulder application that already names a contractor, and non-building permits", () => {
    expect(jobFromBoulder({ ...boulder, ContractorCompanyName: "ACME BUILDERS LLC" })).toBeNull();
    expect(jobFromBoulder({ ...boulder, PermitType: "Sign Permit" })).toBeNull();
    expect(jobFromBoulder({ ...boulder, IssuedDate: "2026-12-05", ContractorCompanyName: "ACME BUILDERS LLC" })).toMatchObject({ kind: "permitted", contractor: "Acme Builders LLC" });
  });
  it("never copies Aspen's applicant (a person)", () => {
    const j = jobFromAspen({ Permit__Number: "26-4233", Address__Street: "455 RIO GRANDE PL", Type: "Building", Status: "New Application", Applicant: "Jane Doe",
      New_Application_Date: Date.UTC(2026, 11, 1), Issue_Date: null, Description: "Kitchen remodel", Valuation: 90000, Class_of_Work: "Alteration", Use_of_Building: "Commercial" })!;
    expect(j).toMatchObject({ kind: "open", addr: "455 Rio Grande Pl", filed: "2026-12-01" });
    expect(JSON.stringify(j)).not.toContain("Jane");
  });
  it("arcDay reads epoch and text dates", () => {
    expect(arcDay(Date.UTC(2026, 0, 5))).toBe("2026-01-05");
    expect(arcDay("2026-02-03")).toBe("2026-02-03");
    expect(arcDay(null)).toBe("");
  });
  it("ranks who is pulling permits, merging spellings and leaving out owners and people", () => {
    const p = permitPullers([
      { name: "THRASHER INC", cost: 1000, date: "2026-12-01", type: "Repair" },
      { name: "Thrasher, Inc.", cost: 2000, date: "2026-12-09", type: "Repair" },
      { name: "DBS INC DBA COLORADO STRUCTURAL REPAIR", cost: 500, date: "2026-12-02", type: "Repair" },
      { name: "ENERGY TRANSITION PARTNERS INC dba", cost: 10, date: "2026-12-02", type: "Electrical" },
      { name: "HOME OWNER", cost: 9, date: "2026-12-02", type: "Addition" },
      { name: "John Smith", cost: 9, date: "2026-12-02", type: "Addition" },
    ]);
    expect(p[0]).toMatchObject({ name: "Thrasher INC", permits: 2, value: 3000, last: "2026-12-09", types: ["Repair"] });
    expect(p.map((x) => x.name)).toEqual(["Thrasher INC", "DBS INC", "Energy Transition Partners INC"]);
  });
});
