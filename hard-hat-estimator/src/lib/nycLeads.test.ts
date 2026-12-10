import { describe, expect, it } from "vitest";
import { dedupeJobs, jobFromFiling, linkLeads, sentenceCase, shortDescription, tradesFor, unsafeFacades } from "../../scripts/nyc-leads-core.mjs";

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
    expect(unsafe).toEqual([{ bin: "2", addr: "1 Main St", boro: "Bronx", filed: "2026-09-23", wall: "Masonry" }]);
    const job = { ...jobFromFiling(row()), bin: "2" };
    const linked = linkLeads([job], unsafe);
    expect(linked.jobs[0].unsafe).toBe("2026-09-23");
    expect(linked.unsafe[0].planFiled).toBe(true);
  });

  it("makes all-caps descriptions readable", () => {
    expect(sentenceCase("REPAIR FACADE PER LL11. NO CHANGE IN USE")).toBe("Repair facade per LL11. No change in use");
    expect(sentenceCase("Interior renovation, Level 2")).toBe("Interior renovation, Level 2");
  });

  it("shortens long descriptions on a word", () => {
    expect(shortDescription("word ".repeat(80), 40)).toMatch(/^(word ){6,}word…$/);
  });
});
