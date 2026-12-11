import { describe, expect, it } from "vitest";
import { inviteHash, matchWorker, mergeEntries, parseTimecard, readInvite } from "./transfer";
import type { TimeEntry, Worker } from "./types";

const e = (p: Partial<TimeEntry> = {}): TimeEntry => ({
  id: "e1", workerId: "phone-w", workerName: "José", date: "2026-12-07", hours: 8, workDone: "Hung board", accomplished: "Kitchen done",
  media: [{ id: "m1", kind: "photo", type: "image/jpeg", name: "a.jpg", size: 10 }], status: "submitted", createdAt: "2026-12-07T20:00:00Z", updatedAt: "2026-12-07T20:00:00Z", ...p,
});
const w = (p: Partial<Worker> = {}): Worker => ({ id: "w1", name: "José Ruiz", kind: "employee", rate: 25, createdAt: "", updatedAt: "", ...p });

describe("invite link", () => {
  it("round-trips name, kind and jobs, including accents", () => {
    const h = inviteHash(w(), "Smith Drywall", [{ id: "j1", name: "Kitchen – 12 Elm" }]);
    expect(readInvite("#" + h)).toEqual({ workerId: "w1", name: "José Ruiz", kind: "employee", company: "Smith Drywall", jobs: [{ id: "j1", name: "Kitchen – 12 Elm" }] });
  });
  it("ignores junk", () => {
    expect(readInvite("#join=%%%")).toBeNull();
    expect(readInvite("#other=1")).toBeNull();
    expect(readInvite("#join=" + btoa("{}"))).toBeNull();
  });
});

describe("timecard file", () => {
  const file = (entries: unknown[], media: Record<string, string> = {}) =>
    JSON.stringify({ app: "hard-hat-estimator", kind: "timecard", version: 1, sentAt: "", worker: { id: "phone-w", name: " José Ruiz ", kind: "employee" }, entries, media });
  it("keeps good entries and image/video data only", () => {
    const t = parseTimecard(file([e(), { id: "bad" }], { m1: "data:image/jpeg;base64,AAAA", m2: "javascript:alert(1)" }));
    expect(t.entries).toHaveLength(1);
    expect(Object.keys(t.media)).toEqual(["m1"]);
    expect(t.worker.name).toBe("José Ruiz");
  });
  it("rejects other files", () => {
    expect(() => parseTimecard("{}")).toThrow(/isn't a timecard/);
    expect(() => parseTimecard("nope")).toThrow(/isn't a timecard/);
    expect(() => parseTimecard(file([{ id: "bad" }]))).toThrow(/no days/);
  });
  it("matches the worker by id, then by name", () => {
    expect(matchWorker([w({ id: "phone-w" })], { id: "phone-w", name: "x", kind: "employee" })).toEqual({ id: "phone-w" });
    expect(matchWorker([w()], { id: "zzz", name: "josé ruiz ", kind: "employee" })).toEqual({ id: "w1" });
    expect(matchWorker([w()], { id: "zzz", name: "Ann", kind: "employee" })).toEqual({ create: true });
  });
});

describe("merging timecards", () => {
  it("adds new days as submitted, under this device's worker", () => {
    const r = mergeEntries([], [e({ status: "returned", rate: 99, payId: "x" })], "w1", "José Ruiz", new Set(["m1"]));
    expect(r.added).toBe(1);
    expect(r.save[0]).toMatchObject({ workerId: "w1", workerName: "José Ruiz", status: "submitted" });
    expect(r.save[0].rate).toBeUndefined();
    expect(r.save[0].payId).toBeUndefined();
  });
  it("never changes approved or paid days, and skips drafts", () => {
    const r = mergeEntries([e({ status: "approved" }), e({ id: "e2", status: "submitted", payId: "p" })], [e({ hours: 12 }), e({ id: "e2" }), e({ id: "e3", status: "draft" })], "w1", "J", new Set());
    expect(r).toMatchObject({ added: 0, updated: 0, locked: 2 });
  });
  it("updates a returned day the worker fixed, and drops media that didn't come", () => {
    const r = mergeEntries([e({ status: "returned", reviewNote: "Wrong job" })], [e({ jobName: "Bath", updatedAt: "2026-12-08T00:00:00Z" })], "w1", "J", new Set());
    expect(r.updated).toBe(1);
    expect(r.save[0]).toMatchObject({ status: "submitted", jobName: "Bath", media: [] });
    expect(r.save[0].reviewNote).toBeUndefined();
  });
});

import { quickPayLink, payrollCsv } from "./payout";
describe("paying", () => {
  it("quick-pay links fill in the amount", () => {
    expect(quickPayLink("venmo", { venmo: "@jose-ruiz" }, 950, "Week of Dec 7")).toBe("https://venmo.com/?txn=pay&recipients=jose-ruiz&amount=950.00&note=Week%20of%20Dec%207");
    expect(quickPayLink("cashapp", { cashApp: "$JoseR" }, 12.5, "")).toBe("https://cash.app/$JoseR/12.50");
    expect(quickPayLink("venmo", { venmo: "bad handle!" }, 1, "")).toBeNull();
    expect(quickPayLink("zelle", {}, 1, "")).toBeNull();
  });
  it("payroll CSV has a row per person and a total, safe from formulas", () => {
    const csv = payrollCsv([{ workerId: "w", name: "=Bob", kind: "employee", regHours: 40, otHours: 5, dtHours: 0, gross: 950, laborCost: 1045, owed: 0, owedEntryIds: [], paid: 950, waiting: 0, returned: 0, drafts: 0 }],
      [{ id: "p", workerId: "w", workerName: "Bob", periodStart: "2026-12-07", periodEnd: "2026-12-13", entryIds: [], regHours: 40, otHours: 5, dtHours: 0, gross: 950, laborCost: 1045, method: "check", reference: "1043", paidOn: "2026-12-14", createdAt: "", updatedAt: "" }],
      { start: "2026-12-07", end: "2026-12-13" }, 10);
    const rows = csv.trim().split("\r\n");
    expect(rows[2]).toBe("'=Bob,Employee,40,5,0,950.00,1045.00,950.00,0.00,2026-12-14,check,1043");
    expect(rows[3]).toMatch(/^Total,,40,5,0,950.00,1045.00/);
  });
});
