import { describe, expect, it } from "vitest";
import { jobTotals } from "./quote";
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
