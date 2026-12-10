import { describe, expect, it } from "vitest";
import { jobFromLA, jobFromSF, jobFromSeattle } from "../../scripts/city-leads-core.mjs";
import { scrubNames } from "../../scripts/nyc-leads-core.mjs";

const la = (over: Record<string, string> = {}) => ({
  permit_nbr: "26014-20000-04593", primary_address: "13500 N HARLEY AVE", zip_code: "91342", cpa: "Sylmar",
  permit_type: "Bldg-Alter/Repair", permit_sub_type: "1 or 2 Family Dwelling", submitted_date: "2026-12-05T00:00:00.000",
  status_desc: "PC Assigned", valuation: "85000", work_desc: "KITCHEN AND BATH REMODEL, REPLACE ROOF COVERING", ...over,
});
const sf = (over: Record<string, string> = {}) => ({
  permit_number: "202610279987", permit_type_definition: "additions alterations or repairs", street_number: "84",
  street_name: "Anderson", street_suffix: "St", unit: "0.0", zipcode: "94110", neighborhoods_analysis_boundaries: "Bernal Heights",
  estimated_cost: "262091.0", status: "filed", permit_creation_date: "2026-12-08T15:22:18.000", filed_date: "2026-12-08T15:22:17.000",
  description: "add a partial 3rd story. interior remodel: relocate bathroom, add 1 bath", proposed_use: "1 family dwelling", ...over,
});
const sea = (over: Record<string, unknown> = {}) => ({
  permitnum: "7159723-CN", permittypemapped: "Building", permittypedesc: "Addition/Alteration", permitclass: "Institutional",
  description: "Repair roof and associated alterations to existing office building per plan.", estprojectcost: "160000.0000",
  statuscurrent: "Application Completed", applieddate: "2026-12-08T00:00:00.000", originaladdress1: "3910 MONTLAKE BLVD NE", originalzip: "98195",
  link: { url: "https://services.seattle.gov/portal/customize/LinkToRecord.aspx?altId=7159723-CN" }, ...over,
});

describe("Los Angeles open jobs", () => {
  it("keeps a submitted, unissued permit with a value and a trade", () => {
    expect(jobFromLA(la())).toMatchObject({
      id: "26014-20000-04593", addr: "13500 N Harley Ave", boro: "Sylmar", zip: "91342", cost: 85000, filed: "2026-12-05",
      trades: ["roofing", "drywall"], link: expect.stringContaining("id1=26014&id2=20000&id3=04593"),
    });
  });
  it("treats a new dwelling as every trade and skips supplementals, issued and closed permits", () => {
    expect(jobFromLA(la({ permit_type: "Bldg-New", work_desc: "New detached ADU" }))?.trades).toHaveLength(5);
    expect(jobFromLA(la({ permit_nbr: "24010-10001-05152" }))).toBeNull();
    expect(jobFromLA(la({ issue_date: "2026-12-06T00:00:00.000" }))).toBeNull();
    expect(jobFromLA(la({ status_desc: "Cancelled" }))).toBeNull();
    expect(jobFromLA(la({ permit_type: "Sign" }))).toBeNull();
  });
  it("drops staff notes that name a person", () => {
    const j = jobFromLA(la({ work_desc: "ATTN JANE DOE EMAILED 12/03/2026 SUPPLEMENTAL: interior remodel of kitchen" }));
    expect(JSON.stringify(j)).not.toMatch(/JANE|DOE/i);
  });
});

describe("San Francisco open jobs", () => {
  it("keeps a filed permit with no issue date", () => {
    expect(jobFromSF(sf())).toMatchObject({ id: "202610279987", addr: "84 Anderson St", boro: "Bernal Heights", cost: 262091, status: "Filed", filed: "2026-12-08", trades: ["drywall"] });
  });
  it("skips issued, withdrawn and demolition permits, and solar with no trade", () => {
    expect(jobFromSF(sf({ issued_date: "2026-12-09T00:00:00.000" }))).toBeNull();
    expect(jobFromSF(sf({ status: "withdrawn" }))).toBeNull();
    expect(jobFromSF(sf({ permit_type_definition: "demolitions" }))).toBeNull();
    expect(jobFromSF(sf({ description: "solar permit: install 18 pv modules" }))).toBeNull();
  });
  it("uses the higher of estimated and revised cost", () => {
    expect(jobFromSF(sf({ estimated_cost: "5000.0", revised_cost: "40000.0" }))?.cost).toBe(40000);
  });
});

describe("Seattle open jobs", () => {
  it("keeps an applied-for building permit and its record link", () => {
    expect(jobFromSeattle(sea())).toMatchObject({ id: "7159723-CN", addr: "3910 Montlake Blvd NE", zip: "98195", cost: 160000, trades: ["roofing"], link: expect.stringContaining("7159723-CN") });
  });
  it("only treats new buildings as every trade, and skips issued or other permit kinds", () => {
    expect(jobFromSeattle(sea({ permittypedesc: "New", description: "Construct new one-family dwelling per plan." }))?.trades).toHaveLength(5);
    expect(jobFromSeattle(sea({ description: "Construct alterations to existing single family residence, per plan." }))).toBeNull();
    expect(jobFromSeattle(sea({ issueddate: "2026-12-09T00:00:00.000" }))).toBeNull();
    expect(jobFromSeattle(sea({ permittypemapped: "Demolition" }))).toBeNull();
  });
});

it("scrubNames leaves ordinary text alone", () => {
  expect(scrubNames("Repair facade per LL11")).toBe("Repair facade per LL11");
});
