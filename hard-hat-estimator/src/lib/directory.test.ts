import { describe, expect, it } from "vitest";
import { contactLinks, findPros, parseCSV, rowsToPros, type Pro } from "./directory";

const CSV = `Timestamp,Business name,Your name,Trades,City,State,ZIP code,Phone,Email,Instagram or website,License number,Open to,About your business,Consent,Approved,Featured
12/7/2026 10:00:00,"Peak Drywall, LLC",Sam,"Drywall, Painting",Denver,CO,80205,(303) 555-0101,sam@peak.example,@peakdrywall,DRY-1,"Homeowner jobs, Subcontract work","Hang, tape, ""level 5"" finish",Yes,Yes,
12/7/2026 11:00:00,Front Range Roofing,Alex,Roofing,Aurora,CO,80239,303-555-0102,alex@frr.example,frontrange.example,,"Referrals, Hiring subs",Roofs,Yes,Yes,Yes
12/7/2026 12:00:00,Not Approved Co,Pat,Drywall,Denver,CO,80205,3035550103,,,,,,Yes,,
12/7/2026 13:00:00,Mountain Concrete,Jo,Concrete,Boulder,CO,80301,303 555 0104,bad-email,javascript:alert(1),,Homeowner jobs,"Multi
line about",Yes,yes,`;

const pros = rowsToPros(parseCSV(CSV));

describe("directory", () => {
  it("parses quoted CSV and keeps only approved rows", () => {
    expect(pros.map((p) => p.business)).toEqual(["Peak Drywall, LLC", "Front Range Roofing", "Mountain Concrete"]);
    expect(pros[0].trades).toEqual(["Drywall", "Painting"]);
    expect(pros[0].about).toBe('Hang, tape, "level 5" finish');
    expect(pros[2].about).toBe("Multi line about");
    expect(pros[1].featured).toBe(true);
  });
  it("filters by trade and mode", () => {
    expect(findPros(pros, { trade: "drywall" }).near.map((p) => p.business)).toEqual(["Peak Drywall, LLC"]);
    expect(findPros(pros, { mode: "hire" }).near.map((p) => p.business)).not.toContain("Front Range Roofing");
    expect(findPros(pros, { mode: "network" }).near.map((p) => p.business)).not.toContain("Mountain Concrete");
  });
  it("sorts by nearness: same ZIP, then ZIP region; others separate", () => {
    const r = findPros(pros, { where: "80205" });
    expect(r.near.map((p) => p.business)).toEqual(["Peak Drywall, LLC", "Front Range Roofing"]); // 802xx region
    expect(r.other.map((p) => p.business)).toEqual(["Mountain Concrete"]);
    expect(findPros(pros, { where: "boulder" }).near[0].business).toBe("Mountain Concrete");
  });
  it("builds only safe contact links", () => {
    expect(contactLinks(pros[0])).toEqual({
      call: "tel:3035550101", text: "sms:3035550101", email: "mailto:sam@peak.example",
      web: "https://www.instagram.com/peakdrywall", webLabel: "Instagram",
    });
    expect(contactLinks(pros[1]).web).toBe("https://frontrange.example/");
    const bad = contactLinks(pros[2] as Pro);
    expect(bad.email).toBeUndefined();
    expect(bad.web ?? "").not.toMatch(/^javascript/i);
  });

  it("reads the live sheet's exact headers", () => {
    const csv = [
      "Timestamp,Business name,Your name,Trades,City,State,ZIP code,Phone,Email,Instagram or website,License number,Open to,About your business,Agreement,Approved,Featured",
      '12/7/2026 9:00:00,Peak Drywall,Sam Lee,"Drywall, Paint",Denver,co,80239,303-555-0100,sam@peak.example,@peakdrywall,DEN-123,"Homeowner jobs, Subcontract work",Hang and finish.,I agree,Yes,Yes',
      "12/7/2026 9:05:00,Pending Co,Al,Roofing,Austin,TX,78701,,,,,,,I agree,,",
    ].join("\n");
    const pros = rowsToPros(parseCSV(csv));
    expect(pros).toHaveLength(1);
    expect(pros[0]).toMatchObject({
      business: "Peak Drywall", contact: "Sam Lee", trades: ["Drywall", "Paint"], city: "Denver", state: "CO",
      zip: "80239", phone: "303-555-0100", email: "sam@peak.example", web: "@peakdrywall", license: "DEN-123",
      openTo: ["Homeowner jobs", "Subcontract work"], about: "Hang and finish.", featured: true,
    });
  });

  it("never lets a listing inject mailto headers or recipients", () => {
    const base = { business: "X", contact: "", trades: [], city: "", state: "", zip: "", web: "", license: "", openTo: [], about: "", featured: false, id: "1" };
    expect(contactLinks({ ...base, phone: "", email: "a@b.com?subject=Pay%20now" }).email).toBeUndefined();
    expect(contactLinks({ ...base, phone: "", email: "a@b.com,victim@x.com" }).email).toBeUndefined();
    expect(contactLinks({ ...base, phone: "303+555+0100+99", email: "ok@shop.co" })).toMatchObject({ call: "tel:303555010099", email: "mailto:ok@shop.co" });
  });
});
