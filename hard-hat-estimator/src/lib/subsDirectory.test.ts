import { describe, expect, it } from "vitest";
import { buildDirectory, companyKey, companyTitle, formatPhone, specialtyFor, splitAddress } from "../../scripts/subs-core.mjs";

describe("subcontractor directory", () => {
  it("maps license classes to specialties", () => {
    expect(specialtyFor("Contractor - Electrical", "Electrical")).toBe("Electrical");
    expect(specialtyFor("Contractor - General", "Class D-2 Roofing")).toBe("Roofing");
    expect(specialtyFor("Contractor - Mechanical", "Class E Boilers, Water Heat and Hydronics")).toBe("Boilers & hydronics");
    expect(specialtyFor("Contractor - General", "Class C")).toBe("General contractor (residential)");
    expect(specialtyFor("Contractor - General", "Class D-9 Rental Housing Inspector")).toBeNull();
  });
  it("formats phones and splits addresses, including two-word cities and ZIP+4", () => {
    expect(formatPhone("3037105987 ")).toBe("(303) 710-5987");
    expect(formatPhone("555")).toBe("");
    expect(splitAddress("13115 MONROE CT THORNTON, CO 80241")).toEqual({ street: "13115 Monroe Ct", city: "Thornton", state: "CO", zip: "80241" });
    expect(splitAddress("3054 LAKE CANAL CT 100 FORT COLLINS, CO 805248423")).toMatchObject({ city: "Fort Collins", zip: "80524" });
  });
  it("cleans company names and merges spellings", () => {
    expect(companyTitle("ENERGY TRANSITION PARTNERS INC dba")).toBe("Energy Transition Partners INC");
    expect(companyTitle("DBS ELECTRIC LLC")).toBe("DBS Electric LLC");
    expect(splitAddress("11091 CLERMONT THORNTON, 80233")).toMatchObject({ city: "Thornton", zip: "80233" });
    expect(companyKey("Acme, Inc.")).toBe(companyKey("ACME INC"));
  });
  it("builds one entry per company with all its specialties, skipping people and lapsed licenses", () => {
    const base = { LicenseStatus: "Issued", BusinessPhone: "3035551234", Address: "1 MAIN ST DENVER, CO 80202", ExpirationDate: "2027-01-01" };
    const d = buildDirectory([
      { ...base, LicenseType: "Contractor - Plumbing", LicenseClassification: "Plumbing", CompanyName: "ACME MECHANICAL INC" },
      { ...base, LicenseType: "Contractor - Mechanical", LicenseClassification: "Class A All Mechanical Work", CompanyName: "Acme Mechanical, Inc." },
      { ...base, LicenseType: "Contractor - Electrical", LicenseClassification: "Electrical", CompanyName: null },
      { ...base, LicenseStatus: "Expired", LicenseType: "Contractor - Electrical", LicenseClassification: "Electrical", CompanyName: "OLD CO LLC" },
    ], new Map([[companyKey("Acme Mechanical"), { permits: 4, last: "2026-12-01", city: "Denver" }]]));
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ name: "Acme Mechanical INC", specialties: ["HVAC & mechanical", "Plumbing"], phone: "(303) 555-1234", city: "Denver", permits: 4 });
  });
});
