import { describe, expect, it } from "vitest";
import {
  areaFromAddress, bidRequestText, compareBids, EMPTY_REQUEST, mailHref, mapsSearchUrl, smsHref, stateFromArea, stateFromZip, telHref,
  type ReceivedBid,
} from "./bids";
import { boardFor, FEDERAL, STATE_BOARDS } from "./stateBoards";

const bid = (id: string, amount: number, extra: Partial<ReceivedBid> = {}): ReceivedBid => ({
  id, from: id, phone: "", email: "", amount, days: 0, start: "", license: "", insured: false, notes: "", at: "", ...extra,
});

describe("where", () => {
  it("maps ZIPs to states", () => {
    expect(stateFromZip("80239")).toBe("CO");
    expect(stateFromZip("10001")).toBe("NY");
    expect(stateFromZip("73301")).toBe("TX"); // Austin IRS ZIP in the OK range
    expect(stateFromZip("90210")).toBe("CA");
    expect(stateFromZip("99501")).toBe("AK");
    expect(stateFromZip("20001")).toBe("DC");
    expect(stateFromZip("00901")).toBeNull(); // Puerto Rico: no state board
    expect(stateFromZip("hello")).toBeNull();
  });
  it("reads a state from what people type", () => {
    expect(stateFromArea("Denver, CO")).toBe("CO");
    expect(stateFromArea("tx")).toBe("TX");
    expect(stateFromArea("Aurora CO 80012")).toBe("CO");
    expect(stateFromArea("Denver")).toBeNull();
    expect(stateFromArea("123 Main St")).toBeNull();
    expect(stateFromArea("near me")).toBeNull();
    expect(stateFromArea("Bangor, me")).toBe("ME");
    expect(stateFromZip("12345 Elm St, Denver, CO 80202")).toBe("CO");
  });
  it("never shares the street address", () => {
    expect(areaFromAddress("123 Main St, Denver, CO 80239")).toBe("Denver, CO 80239");
    expect(areaFromAddress("4410 Elm Ave, Aurora, co")).toBe("Aurora, CO");
    expect(areaFromAddress("88 Pine Rd 80239")).toBe("80239");
    expect(areaFromAddress("123 Main St, CO")).toBe("CO");
    expect(areaFromAddress("")).toBe("");
    expect(areaFromAddress("12345 Elm St 80202")).toBe("80202");
  });
});

describe("bid request", () => {
  const ctx = {
    scope: "Hang and finish basement walls.",
    materials: [{ name: "drywall sheet 4x8", qty: 21, unit: "sheet" }, { name: "joint compound box", qty: 1, unit: "box" }],
    business: { name: "Peak Builders", phone: "303-555-0100", email: "" },
    appUrl: "https://grodt9866.github.io/GRODT/",
    applyUrl: "https://forms.example/apply",
  };
  it("is short, complete and recruits", () => {
    const t = bidRequestText({ ...EMPTY_REQUEST, title: "Basement finish", trade: "Drywall", area: "Denver, CO", due: "2026-12-15", notes: "Ceilings are 9 ft." }, ctx);
    expect(t.split("\n")[0]).toBe("Bid request – drywall: Basement finish (Denver, CO)");
    expect(t).not.toContain("Smith");
    expect(t).toContain("• 21 sheets drywall sheet 4x8");
    expect(t).toContain("• 1 box joint compound box");
    expect(t).not.toContain("boxs");
    expect(t).toContain("Ceilings are 9 ft.");
    expect(t).toContain("Please reply by Tue, Dec 15 with your price");
    expect(t).toContain("– Peak Builders · 303-555-0100");
    expect(t).toContain("Get your business listed: https://forms.example/apply");
    expect(t).not.toMatch(/\$/); // never prices
  });
  it("can leave quantities out", () => {
    const t = bidRequestText({ ...EMPTY_REQUEST, includeQuantities: false }, ctx);
    expect(t).not.toContain("Quantities");
    expect(t.split("\n")[0]).toBe("Bid request: Construction work");
    expect(bidRequestText({ ...EMPTY_REQUEST, trade: "Roofing" }, ctx).split("\n")[0]).toBe("Bid request – roofing: Roofing work");
    expect(t).toContain("Please reply with your price");
  });
});

describe("links", () => {
  it("builds safe contact links", () => {
    expect(smsHref("(303) 555-0100", "Hi & bye")).toBe("sms:3035550100?&body=Hi%20%26%20bye");
    expect(mailHref("a@b.co", "S", "x y")).toBe("mailto:a@b.co?subject=S&body=x%20y");
    expect(telHref("+1 303-555-0100")).toBe("tel:+13035550100");
    expect(telHref("n/a")).toBeUndefined();
    expect(mapsSearchUrl("Roofing", "80239")).toBe("https://www.google.com/maps/search/roofing%20contractor%20near%2080239");
    expect(mapsSearchUrl("General contractor", "")).toContain("general%20contractor%20near%20me");
  });
});

describe("compare bids", () => {
  it("sorts by price, flags the low bid and compares to your estimate", () => {
    const c = compareBids([bid("a", 5200), bid("b", 4800), bid("c", 0), bid("d", 6100)], 5000);
    expect(c.sorted.map((b) => b.id)).toEqual(["b", "a", "d", "c"]);
    expect(c.lowId).toBe("b");
    expect([c.low, c.high, c.avg]).toEqual([4800, 6100, 5366.67]);
    expect(c.vsEstimate).toEqual({ a: 200, b: -200, d: 1100 });
  });
  it("puts the accepted bid first and doesn't flag a lone bid", () => {
    expect(compareBids([bid("a", 100), bid("b", 300, { accepted: true })]).sorted[0].id).toBe("b");
    expect(compareBids([bid("a", 100)]).lowId).toBeNull();
  });
});

describe("state boards", () => {
  it("covers every state and DC with https links", () => {
    expect(STATE_BOARDS).toHaveLength(51);
    expect(FEDERAL.bids).toMatch(/^https:\/\/sam\.gov\//);
    for (const s of STATE_BOARDS) {
      expect(s.bids, s.code).toMatch(/^https:\/\//);
      if (s.license) expect(s.license, s.code).toMatch(/^https:\/\//);
      if (s.bids2) expect(s.bids2, s.code).toMatch(/^https:\/\//);
    }
    expect(boardFor("co")?.name).toBe("Colorado");
  });
});
