import { describe, expect, it } from "vitest";
import { award, cleanTitle, comparables, contractFromLA, contractFromNYC, dedupeContracts, parseEstimate, workType } from "../../scripts/bids-core.mjs";
import { daysLeft, estimatorLink, filterContracts, isListRange, jobForContract, suggestBid, type OpenContract } from "./openContracts";
import type { Job } from "./jobs";

describe("open contracts feed", () => {
  it("reads the agency estimate from the notice", () => {
    expect(parseEstimate("<p>The estimated construction cost for these projects will range from $2,000,000 to $25,000,000.</p>")).toEqual({ min: 2e6, max: 25e6 });
    expect(parseEstimate("estimated construction cost for these projects is up to $3,000,000.00.")).toEqual({ max: 3e6 });
    expect(parseEstimate("Estimate Range is Under $2,100,000.00")).toEqual({ max: 2.1e6 });
    expect(parseEstimate("estimated construction cost would be greater than $15,000,000.")).toEqual({ min: 15e6 });
    expect(parseEstimate("The estimated construction cost for these projects will range from $5,000,000 to less than $15M")).toEqual({ min: 5e6 });
    expect(parseEstimate("Engineer's estimate: $1.2 million")).toEqual({ min: 1.2e6, max: 1.2e6 });
    expect(parseEstimate("Bids due at 10 AM. Bid security $50,000.")).toBeNull();
  });

  it("cleans notice codes off titles", () => {
    expect(cleanTitle("HWXPRATT - RECONSTRUCTION OF PRATT AVENUE RETAINING WALL, THE BRONX")).toBe("Reconstruction of pratt avenue retaining wall, the bronx");
    expect(cleanTitle("82627B0009-BEPA: GI-CONS-4: Installation of green infrastructure")).toBe("Installation of green infrastructure");
    expect(cleanTitle("Correction: CT Scanner Suite Renovation")).toBe("CT Scanner Suite Renovation (amended)");
    expect(cleanTitle("Warner ES - Roofing Replacement")).toBe("Warner ES - Roofing Replacement");
  });

  it("sorts work into kinds and skips services", () => {
    expect(workType("Installation of SBS Modified Bitumen RoofingSystem")).toBe("roofing");
    expect(workType("Sidewalk Repair Program - Package No. 79")).toBe("concrete");
    expect(workType("Const Mgmt for Misc Projects (North)", "building")).toBeNull();
    expect(workType("Something new", "building")).toBe("building");
    expect(workType("Something new")).toBeNull();
  });

  it("keeps no contact details", () => {
    const n = contractFromNYC({ request_id: "2026", short_title: "Roof replacement at PS 1", agency_name: "Education", due_date: "2027-01-05T10:00:00.000", start_date: "2026-12-01T00:00:00.000", selection_method_description: "Competitive Sealed Bids", contact_name: "JANE DOE", email: "jane@x.gov", additional_description_1: "Estimated cost $400,000" });
    expect(n).toMatchObject({ id: "nyc-2026", type: "roofing", due: "2027-01-05", estimate: { min: 4e5, max: 4e5 }, url: expect.stringContaining("2026") });
    expect(JSON.stringify(n)).not.toMatch(/JANE|jane@/);
    const l = contractFromLA({ rampid: "9", title: "Warner ES - Roofing Replacement", type: "RFB - Request For Bid", bidpost: "2026-12-01T00:00:00", closedate: "2026-12-21T01:00:00", department: "LAUSD", url: { url: "https://www.rampla.org/x" } });
    expect(l).toMatchObject({ id: "la-9", method: "Request For Bid", url: "https://www.rampla.org/x" });
  });

  it("builds the middle-half range of awards, once per award", () => {
    const aw = [1, 2, 3, 4, 5].map((m) => award("la", "Sidewalk repair", m * 100000, "2026-11-0" + m));
    aw.push(award("la", "Sidewalk repair", 100000, "2026-11-01"));
    expect(award("la", "Sidewalk repair", 500, "2026-11-01")).toBeNull();
    expect(comparables(aw)["la:concrete"]).toMatchObject({ n: 5, low: 200000, median: 300000, high: 400000 });
    expect(comparables(aw.slice(0, 2))).toEqual({});
  });

  it("keeps the latest of a re-posted notice", () => {
    const a = { city: "la", title: "X", due: "2027-01-01", posted: "2026-12-01" };
    expect(dedupeContracts([a, { ...a, title: "x ", posted: "2026-11-01" }])).toEqual([a]);
    expect(dedupeContracts([a, { ...a, posted: "2026-12-05", id: 2 }])).toEqual([{ ...a, posted: "2026-12-05", id: 2 }]);
  });
});

const c = (over: Partial<OpenContract> = {}): OpenContract => ({ id: "la-1", city: "la", title: "Sidewalk repair", type: "concrete", agency: "Public Works", method: "Request For Bid", posted: "2026-12-01", due: "2026-12-30", estimate: null, prequalified: false, url: "https://x", ...over });
const comps = { "la:concrete": { n: 10, low: 100000, median: 200000, high: 400000, recent: [] } };

describe("suggested bid", () => {
  it("uses the agency estimate first, then similar awards", () => {
    expect(suggestBid(c({ estimate: { max: 500000 } }), comps, { overheadPct: 10, markupPct: 20 })).toMatchObject({ basis: "estimate", amount: 500000, factor: 1 });
    expect(suggestBid(c(), comps, { overheadPct: 10, markupPct: 20 })).toMatchObject({ basis: "comparables", amount: 200000, range: { low: 100000, high: 400000, n: 10 } });
    expect(suggestBid(c({ type: "paint" }), comps, { overheadPct: 10, markupPct: 20 })).toBeNull();
  });

  it("moves with your overhead and markup, within limits", () => {
    expect(suggestBid(c(), comps, { overheadPct: 15, markupPct: 25 })!.amount).toBe(218000);
    expect(suggestBid(c(), comps, { overheadPct: 0, markupPct: 0 })!.factor).toBe(0.8);
  });

  it("gives no price for qualification lists", () => {
    expect(isListRange({ min: 2e6, max: 25e6 })).toBe(true);
    expect(suggestBid(c({ estimate: { min: 2e6, max: 25e6 } }), comps, { overheadPct: 10, markupPct: 20 })).toBeNull();
    expect(suggestBid(c({ prequalified: true }), comps, { overheadPct: 10, markupPct: 20 })).toBeNull();
  });

  it("filters by city, kind and due date", () => {
    const list = [c(), c({ id: "b", city: "nyc", due: "2026-12-20" }), c({ id: "old", due: "2026-12-01" }), c({ id: "pql", prequalified: true })];
    expect(filterContracts(list, { city: "", types: [], within: 0, hidePQL: false }, "2026-12-13").map((x) => x.id)).toEqual(["b", "la-1", "pql"]);
    expect(filterContracts(list, { city: "la", types: ["concrete"], within: 10, hidePQL: true }, "2026-12-13")).toEqual([]);
    expect(daysLeft("2026-12-20T10:00:00", "2026-12-13")).toBe(7);
  });

  it("links to the Estimator and back to the priced job", () => {
    const link = estimatorLink(c(), "Los Angeles");
    expect(link).toMatch(/^\/estimator\?/);
    const q = new URLSearchParams(link.split("?")[1]);
    expect(q.get("trade")).toBe("concrete");
    expect(q.get("contract")).toBe("la-1");
    const jobs = [{ id: "a", updatedAt: "1", contract: { id: "la-1", url: "", due: "" } }, { id: "b", updatedAt: "2", contract: { id: "la-1", url: "", due: "" } }] as Job[];
    expect(jobForContract(jobs, "la-1")?.id).toBe("b");
  });
});
