import { describe, expect, it } from "vitest";
import { bidPlan, bidQuery, calcsFor } from "./leadBid";
import { parsePrefill } from "./prefill";
import { SPECS } from "@/calculators/specs";
import { advanceSeen, withJobStatus } from "./leadTracker";

describe("bid from a lead", () => {
  it("maps trades to calculators", () => {
    expect(calcsFor(["facade"])).toEqual([]);
    expect(calcsFor(["roofing", "facade", "drywall", "paint", "concrete"])).toEqual(["roofing", "drywall", "paint", "concrete"]);
  });

  it("ballparks drywall and paint from floor area, in inputs the calculator accepts", () => {
    const plan = bidPlan("drywall", { sqft: 1600 });
    expect(plan.params).toMatchObject({ rooms: "1", length: "40", width: "40", ceiling: "yes", extraArea: String(2.5 * 1600 - 4 * 40 * 8) });
    const pre = parsePrefill(SPECS.drywall.fields, new URLSearchParams(bidQuery("j1", plan)));
    expect(pre).toMatchObject({ length: "40", width: "40", ceiling: true, extraArea: "2720" });
    // Ceiling (1600) + walls (4000) = 3.5 × floor area
    expect(bidPlan("paint", { sqft: 1600 }).params).toMatchObject({ doors: "0", windows: "0" });
    expect(bidPlan("drywall", { sqft: 200000 }).params).toEqual({});
    expect(bidPlan("drywall", {}).notes[0]).toMatch(/doesn't give a floor area/);
  });

  it("uses roof and slab sizes only when the plan gives them", () => {
    expect(bidPlan("roofing", { roofSqft: 2400 }).params).toEqual({ measuredSquares: "24" });
    expect(bidPlan("roofing", { sqft: 2000 }).params).toEqual({});
    expect(bidPlan("roofing", { sqft: 2000, stories: 2 }, true).params).toMatchObject({ length: "31.6", width: "31.6", ridges: "31.6", eaves: "63.2" });
    expect(bidPlan("concrete", { slab: { l: 20, w: 30 }, slabIn: 5 }).params).toEqual({ length: "20", width: "30", holes: "0", thicknessIn: "5" });
    const pre = parsePrefill(SPECS.roofing.fields, new URLSearchParams(bidQuery("j1", bidPlan("roofing", { sqft: 2000, stories: 2 }, true))));
    expect(pre).toMatchObject({ length: "31.6", eaves: "63.2", hips: "0" });
  });
});

describe("lead tracker", () => {
  it("moves the lead along with its job's quote", () => {
    expect(withJobStatus("saved", "sent")).toBe("bid");
    expect(withJobStatus("contacted", "draft")).toBe("contacted");
    expect(withJobStatus("bid", "won")).toBe("won");
    expect(withJobStatus("won", "paid")).toBe("won");
    expect(withJobStatus("saved", "lost")).toBe("lost");
    expect(withJobStatus("lost", undefined)).toBe("lost");
  });

  it("marks leads new since the last list you saw, and keeps the badges until the next refresh", () => {
    const first = advanceSeen(null, "d1", ["a", "b"]);
    expect(first.baseline).toBeNull();
    const again = advanceSeen(first.next, "d1", ["a", "b"]);
    expect(again.baseline).toBeNull();
    const day2 = advanceSeen(again.next, "d2", ["a", "b", "c"]);
    expect([...day2.baseline!]).toEqual(["a", "b"]);
    const day2Later = advanceSeen(day2.next, "d2", ["a", "b", "c"]);
    expect([...day2Later.baseline!]).toEqual(["a", "b"]);
    expect(advanceSeen(day2Later.next, "d3", ["c", "d"]).baseline!.has("c")).toBe(true);
  });
});
