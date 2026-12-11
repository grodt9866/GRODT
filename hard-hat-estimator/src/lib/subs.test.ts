import { describe, expect, it } from "vitest";
import { findPros, type Pro } from "./directory";
import { EMPTY_DRAFT, availabilityLabel, cleanContractor, draftProblems, listingToPro, permitContractors, photoUrl, type CloudListing } from "./subs";

const L: CloudListing = {
  id: "abc", business: "Ace Drywall", contact: "Sam", trades: ["Drywall"], city: "Denver", state: "CO", zip: "80202", radius: 30,
  phone: "303-555-0100", email: "", web: "", license: "D-1", insured: true, crew: 4, years: 9, openTo: ["Subcontract work"], about: "",
  availability: "now", availableFrom: null, rate: "", photos: ["u1/a b.jpg"], since: "2026-12-01", rating: 4.5, reviews: 6,
};

describe("marketplace listings", () => {
  it("become directory pros with public photo URLs", () => {
    const p = listingToPro(L, "https://x.supabase.co/");
    expect(p.id).toBe("l:abc");
    expect(p.source).toBe("listing");
    expect(p.photos).toEqual(["https://x.supabase.co/storage/v1/object/public/sub-photos/u1/a%20b.jpg"]);
    expect(photoUrl("https://x.supabase.co", "u/1.jpg")).toBe("https://x.supabase.co/storage/v1/object/public/sub-photos/u/1.jpg");
  });

  it("filter by availability, license, insurance and saved, and sort by rating", () => {
    const a = listingToPro(L, "https://x");
    const b: Pro = { ...a, id: "l:b", business: "Bee Drywall", availability: "booked", insured: false, license: "", rating: 5, reviews: 20 };
    const sheet: Pro = { ...a, id: "0-Sheet", business: "Sheet Co", source: "sheet", availability: undefined, insured: undefined, rating: undefined, reviews: undefined, photos: undefined };
    const all = [a, b, sheet];
    expect(findPros(all, { available: true }).near.map((p) => p.id)).toEqual(["l:abc"]);
    expect(findPros(all, { insured: true }).near.map((p) => p.id)).toEqual(["l:abc"]);
    expect(findPros(all, { licensed: true }).near.map((p) => p.id).sort()).toEqual(["0-Sheet", "l:abc"]);
    expect(findPros(all, { only: ["l:b"] }).near.map((p) => p.id)).toEqual(["l:b"]);
    expect(findPros(all, { sort: "rating" }).near[0].id).toBe("l:b");
    // Nearby still beats rating.
    expect(findPros([a, { ...b, city: "Boulder", zip: "80301" }], { sort: "rating", where: "Denver, CO" }).near.map((p) => p.id)).toEqual(["l:abc", "l:b"]);
    // Same city name in another state isn't nearby.
    expect(findPros([a], { where: "Denver, NC" }).near).toEqual([]);
  });

  it("check a draft before it's sent for review", () => {
    expect(draftProblems(EMPTY_DRAFT)).toHaveLength(5);
    expect(draftProblems({ ...EMPTY_DRAFT, business: "A", trades: ["Tile"], city: "Mesa", state: "AZ", email: "a@b.co" })).toEqual([]);
    expect(draftProblems({ ...EMPTY_DRAFT, business: "A", trades: ["Tile"], city: "Mesa", state: "AZ", phone: "1", availability: "soon" }))
      .toEqual(["Say when you're free from."]);
  });

  it("label availability", () => {
    expect(availabilityLabel({ availability: "now" })).toBe("Available now");
    expect(availabilityLabel({ availability: "soon", availableFrom: "2027-01-06" }, "2026-12-11")).toBe("Booking from Jan 6");
    expect(availabilityLabel({ availability: "soon", availableFrom: "2026-12-01" }, "2026-12-11")).toBe("Available now");
    expect(availabilityLabel({ availability: "booked" })).toBe("Fully booked");
    expect(availabilityLabel({})).toBe("");
  });
});

describe("contractors on permits", () => {
  it("clean up names from the feeds", () => {
    expect(cleanContractor("OHT Construction LLC ***MAIN***")).toBe("OHT Construction LLC");
    expect(cleanContractor("The Burt Group**MAIN**")).toBe("The Burt Group");
    expect(cleanContractor("Premier South LLC - Christopher Todd Sutton")).toBe("Premier South LLC");
    expect(cleanContractor("Smith-Jones Roofing")).toBe("Smith-Jones Roofing");
  });

  it("group a city's permits by company, busiest first", () => {
    const job = (contractor: string, cost: number, issued: string, trades: string[] = ["roofing"]) =>
      ({ contractor, cost, issued, filed: issued, trades, region: "North", desc: `job ${issued}`, addr: "1 Main" });
    const out = permitContractors([
      job("Premier South LLC - C. Sutton", 1000, "2026-12-01"), job("Premier South LLC", 2000, "2026-12-05", ["drywall"]),
      job("Lifetime Roofing LLC", 500, "2026-11-01"), { ...job("", 9, "2026-12-01") },
    ]);
    expect(out.map((c) => [c.name, c.permits, c.value])).toEqual([["Premier South LLC", 2, 3000], ["Lifetime Roofing LLC", 1, 500]]);
    expect(out[0]).toMatchObject({ last: "2026-12-05", latest: "job 2026-12-05", trades: ["roofing", "drywall"], regions: ["North"] });
  });
});
