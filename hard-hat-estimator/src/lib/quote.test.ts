import { describe, expect, it } from "vitest";
import { COMMON_EXCLUSIONS, exclusionList, formatDay, jobTotals, materialsCsv, quoteTimeline, todayYmd, toggleExclusion, validDays } from "./quote";
import { DEFAULT_BID, type Job } from "./jobs";

const job: Job = { id: "j", name: "Bath", client: "", address: "", scope: "", createdAt: "", updatedAt: "", items: [], bid: { ...DEFAULT_BID, laborRate: 0 } };

describe("hand-entered materials", () => {
  it("are taxed and listed like calculator materials", () => {
    const t = jobTotals({ ...job, extras: [{ id: "e1", name: "Vanity", qty: 1, unit: "ea", price: 400 }, { id: "e2", name: "Blank", qty: 0, unit: "ea", price: 5 }] }, {});
    expect(t.materialsSubtotal).toBe(400);
    expect(t.bid.tax).toBe(32);
    expect(t.materials).toEqual([{ name: "Vanity", qty: 1, unit: "ea" }]);
  });
});

describe("labor lines", () => {
  it("adds crew hours × rate to labor, not to subs", () => {
    const lines = [
      { id: "a", name: "Tapers", amount: 0, kind: "labor" as const, hours: 10, rate: 45.5 },
      { id: "b", name: "Electrician", amount: 300, kind: "sub" as const },
    ];
    const { bid } = jobTotals({ ...job, bid: { ...job.bid, laborHours: 2, laborRate: 50, lines } }, {});
    expect(bid.labor).toBe(100 + 455);
    expect(bid.subs).toBe(300);
  });
});

describe("materials CSV", () => {
  it("merges lines, prices them, and keeps formulas out", () => {
    const items = [{ id: "i", calculator: "drywall", title: "t", inputs: {}, stats: [], lines: [
      { priceKey: "a", name: "Sheets, 4x8", qty: 2, unit: "sheet" }, { priceKey: "a", name: "Sheets, 4x8", qty: 1, unit: "sheet" },
    ] }];
    const extras = [{ id: "e", name: "=HYPERLINK(1)", qty: 1, unit: "ea", price: 5 }];
    const csv = materialsCsv({ ...job, items, extras } as unknown as Job, { a: 10 });
    expect(csv.split("\r\n")).toEqual([
      "Item,Qty,Unit,Unit price,Total", '"Sheets, 4x8",3,sheet,10.00,30.00', "'=HYPERLINK(1),1,ea,5.00,5.00", "Materials total (before tax),,,,35.00", "",
    ]);
  });
});

describe("price lock", () => {
  const items = [{ id: "i", calculator: "drywall", title: "t", inputs: {}, stats: [], lines: [{ priceKey: "a", name: "A", qty: 2, unit: "ea" }, { priceKey: "b", name: "B", qty: 1, unit: "ea" }] }];
  it("keeps locked prices but lets a real price replace one locked at $0", () => {
    const j = { ...job, items, priceLock: { at: "", prices: { a: 5, b: 0 } } } as unknown as Job;
    expect(jobTotals(j, { a: 9, b: 3 }).materialsSubtotal).toBe(2 * 5 + 3);
  });
});

describe("fixed price", () => {
  const items = [{ id: "i", calculator: "drywall", title: "t", inputs: {}, stats: [], lines: [{ priceKey: "a", name: "A", qty: 10, unit: "ea" }] }];
  const base = { ...job, items, bid: { ...DEFAULT_BID, taxPct: 0, laborHours: 0, overheadPct: 10, markupPct: 20 } } as unknown as Job;
  it("replaces the calculated bid; profit is what's left after cost and overhead", () => {
    const calc = jobTotals(base, { a: 10 }).bid;
    expect(calc.bid).toBe(132);
    const { bid } = jobTotals({ ...base, bid: { ...base.bid, fixedPrice: 150 } }, { a: 10 });
    expect(bid.bid).toBe(150);
    expect(bid.jobCost).toBe(100);
    expect(bid.overhead).toBe(10);
    expect(bid.profit).toBe(40);
    expect(bid.margin).toBeCloseTo(40 / 150);
  });
  it("shows a loss when the price is below cost, and 0 when empty", () => {
    expect(jobTotals({ ...base, bid: { ...base.bid, fixedPrice: 90 } }, { a: 10 }).bid.profit).toBe(-20);
    expect(jobTotals({ ...base, bid: { ...base.bid, fixedPrice: 0 } }, { a: 10 }).bid.bid).toBe(0);
    expect(jobTotals({ ...base, bid: { ...base.bid, fixedPrice: -5 } }, { a: 10 }).bid.bid).toBe(0);
    expect(jobTotals({ ...base, bid: { ...base.bid, fixedPrice: NaN } }, { a: 10 }).bid.bid).toBe(0);
  });
  it("ignores bid rounding", () => {
    expect(jobTotals({ ...base, bid: { ...base.bid, roundTo: 100, fixedPrice: 149.5 } }, { a: 10 }).bid.bid).toBe(149.5);
  });
});

describe("exclusions", () => {
  it("cleans bullets, blanks and duplicates", () => {
    expect(exclusionList("• Permits\n\n- painting\n  * Permits  \nPainting")).toEqual(["Permits", "painting"]);
    expect(exclusionList(undefined)).toEqual([]);
  });
  it("toggles a common exclusion on and off", () => {
    const on = toggleExclusion("Painting", COMMON_EXCLUSIONS[0]);
    expect(on).toBe(`Painting\n${COMMON_EXCLUSIONS[0]}`);
    expect(toggleExclusion(on, COMMON_EXCLUSIONS[0].toUpperCase())).toBe("Painting");
  });
});

describe("timeline and validity", () => {
  it("formats a start date without shifting the day", () => {
    expect(formatDay("2027-01-05")).toBe("Tue, Jan 5, 2027");
    expect(formatDay("2027-02-30")).toBe("");
    expect(formatDay("")).toBe("");
  });
  it("prints only what was filled in", () => {
    expect(quoteTimeline({})).toBeNull();
    expect(quoteTimeline({ duration: 3 })).toEqual({ start: "To be scheduled on acceptance", duration: "About 3 working days" });
    expect(quoteTimeline({ startDate: "2027-01-05", duration: 1, durationUnit: "weeks" })).toEqual({ start: "Tue, Jan 5, 2027", duration: "About 1 week" });
    expect(quoteTimeline({ startDate: "2027-01-05" })?.duration).toBe("To be confirmed");
  });
  it("keeps the valid-for days between 1 and 365", () => {
    expect(validDays({})).toBe(30);
    expect(validDays({ validDays: 14 })).toBe(14);
    expect(validDays({ validDays: 0 })).toBe(30);
    expect(validDays({ validDays: 9999 })).toBe(365);
  });
  it("gives today's date in local time", () => {
    expect(todayYmd(new Date(2027, 0, 5, 23, 30))).toBe("2027-01-05");
  });
});
