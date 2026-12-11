import { describe, expect, it } from "vitest";
import { addDays, costEntries, crewCostPerHour, entryMinutes, jobLabor, payLines, periodFor, splitOvertime, weekStart } from "./pay";
import { DEFAULT_CREW_SETTINGS, type CrewSettings, type TimeEntry, type Worker } from "./types";

const MON = "2026-12-07"; // a Monday
let n = 0;
const entry = (p: Partial<TimeEntry>): TimeEntry => ({
  id: `e${++n}`, workerId: "w1", workerName: "Jose", date: MON, workDone: "", accomplished: "", media: [], status: "approved",
  createdAt: `2026-12-01T00:00:${String(n % 60).padStart(2, "0")}Z`, updatedAt: "", ...p,
});
const worker = (p: Partial<Worker> = {}): Worker => ({ id: "w1", name: "Jose", kind: "employee", rate: 20, createdAt: "", updatedAt: "", ...p });
const S: CrewSettings = { ...DEFAULT_CREW_SETTINGS, burdenPct: 10 };
const week = (hours: number[], p: Partial<TimeEntry> = {}) => hours.map((h, i) => entry({ date: addDays(MON, i), hours: h, ...p }));
const sum = (m: Map<string, { reg: number; ot: number; dt: number }>) => [...m.values()].reduce((a, s) => ({ reg: a.reg + s.reg / 60, ot: a.ot + s.ot / 60, dt: a.dt + s.dt / 60 }), { reg: 0, ot: 0, dt: 0 });

describe("hours", () => {
  it("uses clock times minus break, and wraps past midnight", () => {
    expect(entryMinutes({ start: "07:00", end: "15:30", breakMin: 30 })).toBe(480);
    expect(entryMinutes({ start: "22:00", end: "06:00" })).toBe(480);
    expect(entryMinutes({ hours: 7.25 })).toBe(435);
    expect(entryMinutes({ start: "07:00", end: "bad", hours: 3 })).toBe(180);
    expect(entryMinutes({ start: "08:00", end: "09:00", breakMin: 90 })).toBe(0);
  });
});

describe("periods", () => {
  it("weeks start on the chosen day", () => {
    expect(weekStart("2026-12-10", 1)).toBe(MON);
    expect(weekStart("2026-12-10", 0)).toBe("2026-12-06");
    expect(weekStart(MON, 1)).toBe(MON);
  });
  it("biweekly periods count from the anchor", () => {
    const s = { ...S, payPeriod: "biweekly" as const, periodAnchor: "2026-11-30" };
    expect(periodFor("2026-12-03", s)).toEqual({ start: "2026-11-30", end: "2026-12-13" });
    expect(periodFor("2026-12-13", s)).toEqual({ start: "2026-11-30", end: "2026-12-13" });
    expect(periodFor("2026-12-14", s)).toEqual({ start: "2026-12-14", end: "2026-12-27" });
    expect(periodFor("2026-11-29", s)).toEqual({ start: "2026-11-16", end: "2026-11-29" });
  });
});

describe("federal overtime", () => {
  it("over 40 in the workweek is 1.5x, in the order worked", () => {
    const es = week([10, 10, 10, 10, 6]);
    const m = splitOvertime(es, "federal", 1);
    expect(sum(m)).toEqual({ reg: 40, ot: 6, dt: 0 });
    expect(m.get(es[4].id)).toEqual({ reg: 0, ot: 360, dt: 0 });
    expect(m.get(es[3].id)).toEqual({ reg: 600, ot: 0, dt: 0 });
  });
  it("long days alone are not overtime federally", () => {
    expect(sum(splitOvertime(week([12, 12, 12]), "federal", 1))).toEqual({ reg: 36, ot: 0, dt: 0 });
  });
  it("each workweek starts over", () => {
    const es = [...week([10, 10, 10, 10, 10]), ...week([10], { date: addDays(MON, 7) })];
    expect(sum(splitOvertime(es, "federal", 1))).toEqual({ reg: 50, ot: 10, dt: 0 });
  });
  it("two jobs the same day: the later block carries the overtime", () => {
    const es = [...week([9, 9, 9, 9]), entry({ date: addDays(MON, 4), start: "07:00", end: "10:00", jobId: "A" }), entry({ date: addDays(MON, 4), start: "11:00", end: "15:00", jobId: "B" })];
    const m = splitOvertime(es, "federal", 1);
    expect(m.get(es[4].id)).toEqual({ reg: 180, ot: 0, dt: 0 }); // 36 + 3 = 39
    expect(m.get(es[5].id)).toEqual({ reg: 60, ot: 180, dt: 0 });
  });
});

describe("California overtime", () => {
  it("over 8 a day is 1.5x, over 12 is 2x", () => {
    expect(sum(splitOvertime(week([13]), "california", 1))).toEqual({ reg: 8, ot: 4, dt: 1 });
  });
  it("weekly 40 doesn't double-count daily overtime", () => {
    // 5 x 10 = 50: daily OT 10 (2/day), straight 40, so no extra weekly OT.
    expect(sum(splitOvertime(week([10, 10, 10, 10, 10]), "california", 1))).toEqual({ reg: 40, ot: 10, dt: 0 });
    // 6 x 8 = 48: no daily OT, the 6th day is weekly OT.
    expect(sum(splitOvertime(week([8, 8, 8, 8, 8, 8]), "california", 1))).toEqual({ reg: 40, ot: 8, dt: 0 });
  });
  it("7th straight day: first 8 at 1.5x, beyond 8 at 2x", () => {
    const es = week([8, 8, 8, 8, 8, 0, 0]);
    es[5].hours = 4; es[6].hours = 10;
    const m = splitOvertime(es, "california", 1);
    expect(m.get(es[6].id)).toEqual({ reg: 0, ot: 480, dt: 120 });
    // Not every day worked: day 7 is just a day (here weekly OT, as 40 straight hours are already in).
    const es2 = week([8, 8, 8, 8, 8, 0, 6]);
    const m2 = splitOvertime(es2.filter((e) => e.hours! > 0), "california", 1);
    expect(m2.get(es2[6].id)).toEqual({ reg: 0, ot: 360, dt: 0 });
  });
});

describe("pay and cost", () => {
  it("gross, overtime premium and employer burden", () => {
    const es = week([10, 10, 10, 10, 5]);
    const [line] = payLines(es, [worker()], S, periodFor(MON, S));
    expect(line).toMatchObject({ regHours: 40, otHours: 5, gross: 40 * 20 + 5 * 30, laborCost: 950 * 1.1, owed: 950 });
  });
  it("subs: straight time plus flat amounts, no burden or overtime", () => {
    const es = week([10, 10, 10, 10, 10], { workerId: "s1" });
    es[0].amount = 250;
    const [line] = payLines(es, [worker({ id: "s1", kind: "sub", rate: 50 })], S, periodFor(MON, S));
    expect(line).toMatchObject({ regHours: 50, otHours: 0, gross: 2750, laborCost: 2750 });
  });
  it("only approved entries are owed; others are counted as waiting", () => {
    const es = [entry({ hours: 8 }), entry({ hours: 8, date: addDays(MON, 1), status: "submitted" }), entry({ hours: 8, date: addDays(MON, 2), status: "returned" }), entry({ hours: 8, date: addDays(MON, 3), status: "draft" })];
    const [line] = payLines(es, [worker()], S, periodFor(MON, S));
    expect(line).toMatchObject({ owed: 160, waiting: 1, returned: 1, drafts: 1, owedEntryIds: [es[0].id] });
  });
  it("submitted hours still push later approved hours into overtime", () => {
    const es = week([10, 10, 10, 10, 10]);
    es[0].status = "submitted";
    const c = costEntries(es, [worker()], S);
    expect(c.get(es[4].id)!.split).toEqual({ reg: 0, ot: 600, dt: 0 });
  });
  it("paid entries move from owed to paid", () => {
    const es = [entry({ hours: 8, payId: "p1" }), entry({ hours: 2, date: addDays(MON, 1) })];
    const [line] = payLines(es, [worker()], S, periodFor(MON, S));
    expect(line).toMatchObject({ paid: 160, owed: 40 });
  });
  it("frozen rate wins over the worker's current rate", () => {
    const [line] = payLines([entry({ hours: 10, rate: 18 })], [worker({ rate: 25 })], S, periodFor(MON, S));
    expect(line.gross).toBe(180);
  });
});

describe("job costing", () => {
  it("charges each job what its hours cost, overtime included", () => {
    const es = [...week([10, 10, 10, 10], { jobId: "A" }), entry({ date: addDays(MON, 4), hours: 4, jobId: "B" }), entry({ date: addDays(MON, 4), hours: 2, jobId: "B", status: "submitted" })];
    const a = jobLabor("A", es, [worker()], S);
    const b = jobLabor("B", es, [worker()], S);
    expect(a).toMatchObject({ hours: 40, otHours: 0, cost: 880, days: 4 });
    expect(b).toMatchObject({ hours: 4, otHours: 4, cost: 4 * 30 * 1.1, pendingHours: 2 });
  });
  it("crew cost per hour needs a full day of hours", () => {
    expect(crewCostPerHour([entry({ hours: 4 })], [worker()], S, "2026-01-01")).toBeNull();
    expect(crewCostPerHour(week([10, 10, 10, 10, 10]), [worker()], S, "2026-01-01")).toBe(Math.round(((40 * 20 + 10 * 30) * 1.1 / 50) * 100) / 100);
  });
});
