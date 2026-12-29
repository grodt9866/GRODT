import { describe, expect, it } from "vitest";
import { jobTotals, materialsCsv } from "./quote";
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
