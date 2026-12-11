import { describe, expect, it } from "vitest";
import { homeOrder, isProfile, leadsCityFor, profileDefaults, tabsFor, type LeadsCity, type Profile } from "./profile";
import { RESTORABLE } from "./backup";

const index: Record<string, LeadsCity> = {
  nyc: { name: "New York City", state: "NY", jobs: 3675, open: 3675, permitted: 0 },
  chicago: { name: "Chicago", state: "IL", jobs: 974, open: 0, permitted: 974 },
  mesa: { name: "Mesa", state: "AZ", jobs: 51, open: 7, permitted: 44 },
  empty: { name: "Nowhere", state: "TX", jobs: 0, open: 0, permitted: 0 },
};
const at = "2026-12-11T12:00:00.000Z";

describe("leadsCityFor", () => {
  it("matches a typed city to the open jobs list", () => {
    expect(leadsCityFor(index, "New York, NY")).toBe("nyc");
    expect(leadsCityFor(index, "new york city")).toBe("nyc");
    expect(leadsCityFor(index, "Mesa, AZ")).toBe("mesa");
    expect(leadsCityFor(index, "Chicago")).toBe("chicago");
  });
  it("needs the right state and a city with jobs", () => {
    expect(leadsCityFor(index, "Mesa, CA")).toBeUndefined();
    expect(leadsCityFor(index, "Nowhere, TX")).toBeUndefined();
    expect(leadsCityFor(index, "85201")).toBeUndefined();
    expect(leadsCityFor(index, "Denver, CO")).toBeUndefined();
  });
});

describe("profileDefaults", () => {
  it("sets pros, bids state and leads city for any role", () => {
    const d = profileDefaults({ role: "owner", city: "Mesa, AZ", leadsCity: "mesa", at }, index);
    expect(d).toMatchObject({ "pros-where": "Mesa, AZ", "bids-state": "AZ", "leads-city": "mesa", "pros-permit-city": "mesa", "pros-mode": "hire" });
    expect(d["leads-kind"]).toBeUndefined();
  });
  it("points a GC at jobs with no contractor, and a sub at fresh permits", () => {
    expect(profileDefaults({ role: "gc", city: "Mesa, AZ", leadsCity: "mesa", at }, index)).toMatchObject({ "pros-mode": "network", "leads-kind": "open" });
    expect(profileDefaults({ role: "sub", city: "Mesa, AZ", leadsCity: "mesa", at }, index)).toMatchObject({ "pros-mode": "network", "leads-kind": "permitted", "leads-min": 25000 });
  });
  it("falls back to the view the city actually has", () => {
    expect(profileDefaults({ role: "gc", city: "Chicago, IL", leadsCity: "chicago", at }, index)["leads-kind"]).toBe("permitted");
    const nyc = profileDefaults({ role: "sub", city: "New York, NY", leadsCity: "nyc", at }, index);
    expect(nyc["leads-kind"]).toBe("open");
    expect(nyc["pros-permit-city"]).toBeUndefined(); // NYC lists no issued permits
  });
  it("works for a city with no open jobs feed", () => {
    const d = profileDefaults({ role: "gc", city: "Denver, CO", at }, index);
    expect(d).toMatchObject({ "pros-where": "Denver, CO", "bids-state": "CO" });
    expect(d["leads-city"]).toBeUndefined();
  });
  it("ignores a leads city that's no longer listed, and sets nothing when skipped", () => {
    expect(profileDefaults({ role: "sub", city: "Gone, TX", leadsCity: "gone", at }, index)["leads-city"]).toBeUndefined();
    expect(profileDefaults({ role: null, city: "", at }, index)).toEqual({});
  });
});

describe("what shows first", () => {
  it("puts each role's main tool up front", () => {
    expect(homeOrder("owner").slice(0, 3)).toEqual(["start", "recent", "calcs"]);
    expect(homeOrder("gc")[2]).toBe("leads");
    expect(homeOrder("sub").slice(2, 4)).toEqual(["leads", "pros"]);
    expect(homeOrder(null)).not.toContain("start");
  });
  it("every layout keeps every block and five tabs", () => {
    for (const r of ["owner", "gc", "sub", null] as const) {
      expect(new Set(homeOrder(r).filter((b) => b !== "start"))).toEqual(new Set(homeOrder(null)));
      expect(tabsFor(r)).toHaveLength(5);
      expect(tabsFor(r)[0]).toBe("estimate");
    }
    expect(tabsFor("gc")).toContain("leads");
    expect(tabsFor(null)).toEqual(["estimate", "jobs", "bids", "pros", "prices"]);
  });
});

describe("profile checks", () => {
  const p: Profile = { role: "gc", city: "Mesa, AZ", leadsCity: "mesa", at };
  it("accepts real profiles and restores them from a backup", () => {
    expect(isProfile(p)).toBe(true);
    expect(isProfile({ role: null, city: "", at })).toBe(true);
    expect(RESTORABLE.profile(p)).toBe(true);
  });
  it("rejects anything else", () => {
    expect(isProfile({ ...p, role: "admin" })).toBe(false);
    expect(isProfile({ ...p, city: 5 })).toBe(false);
    expect(isProfile({ ...p, leadsCity: "../x" })).toBe(false);
    expect(isProfile(null)).toBe(false);
  });
});
