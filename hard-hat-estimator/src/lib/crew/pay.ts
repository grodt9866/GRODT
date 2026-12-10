/**
 * Hours, overtime, pay and labor cost. Pure functions, no storage, so they're easy to test and
 * can move to a server unchanged when accounts arrive.
 *
 * Overtime is worked out per worker per workweek, in the order the hours were worked
 * (the "chronological" method), so each entry, and the job it's charged to, carries the
 * overtime it actually caused.
 */
import type { CrewSettings, OvertimeRule, TimeEntry, Worker, WorkerKind } from "./types";

/* ---------- Dates (local calendar days as YYYY-MM-DD) ---------- */

const pad = (x: number) => String(x).padStart(2, "0");
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayYmd = () => ymd(new Date());
export const isYmd = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseYmd(s).getTime());
/** Noon local time, so adding days never trips over a daylight-saving change. */
export const parseYmd = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s: string, n: number) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dayOfWeek = (s: string) => parseYmd(s).getDay();
export const daysBetween = (a: string, b: string) => Math.round((parseYmd(b).getTime() - parseYmd(a).getTime()) / 86400000);

export function weekStart(day: string, weekStartsOn: number): string {
  return addDays(day, -((dayOfWeek(day) - weekStartsOn + 7) % 7));
}

/** The pay period holding `day`. Periods always start on the workweek's first day. */
export function periodFor(day: string, s: Pick<CrewSettings, "payPeriod" | "periodAnchor" | "weekStartsOn">): { start: string; end: string } {
  const ws = weekStart(day, s.weekStartsOn);
  if (s.payPeriod === "weekly") return { start: ws, end: addDays(ws, 6) };
  const anchor = weekStart(isYmd(s.periodAnchor) ? s.periodAnchor : "2026-01-05", s.weekStartsOn);
  const weeks = Math.floor(daysBetween(anchor, ws) / 7);
  const start = (((weeks % 2) + 2) % 2) === 0 ? ws : addDays(ws, -7);
  return { start, end: addDays(start, 13) };
}

export const inRange = (day: string, r: { start: string; end: string }) => day >= r.start && day <= r.end;

export function formatDay(s: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) {
  return isYmd(s) ? parseYmd(s).toLocaleDateString("en-US", opts) : s;
}

/* ---------- Hours ---------- */

const clock = (t?: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? "");
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
};

/** Minutes worked. Clock times win over typed hours; a shift past midnight wraps (end < start). */
export function entryMinutes(e: Pick<TimeEntry, "start" | "end" | "breakMin" | "hours">): number {
  const a = clock(e.start), b = clock(e.end);
  if (a !== null && b !== null) {
    const span = (b - a + 1440) % 1440;
    return Math.max(0, span - Math.max(0, Math.round(Number(e.breakMin) || 0)));
  }
  const h = Number(e.hours);
  return Number.isFinite(h) && h > 0 ? Math.min(24 * 60, Math.round(h * 60)) : 0;
}

export const entryHours = (e: Pick<TimeEntry, "start" | "end" | "breakMin" | "hours">) => entryMinutes(e) / 60;

/** Split of one entry's minutes into straight time, overtime (1.5x) and double time (2x). */
export interface Split { reg: number; ot: number; dt: number }

const order = (a: TimeEntry, b: TimeEntry) =>
  a.date.localeCompare(b.date) || (clock(a.start) ?? 9999) - (clock(b.start) ?? 9999) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

/**
 * Overtime split for ONE worker's entries. Pass every entry that counts toward their hours
 * (whole workweeks), not just one pay period, so a week that crosses a period still adds up.
 */
export function splitOvertime(entries: TimeEntry[], rule: OvertimeRule, weekStartsOn: number): Map<string, Split> {
  const out = new Map<string, Split>();
  const weeks = new Map<string, TimeEntry[]>();
  for (const e of entries) {
    const k = weekStart(e.date, weekStartsOn);
    weeks.set(k, [...(weeks.get(k) ?? []), e]);
  }
  for (const [ws, list] of weeks) {
    list.sort(order);
    if (rule === "none") { for (const e of list) out.set(e.id, { reg: entryMinutes(e), ot: 0, dt: 0 }); continue; }
    // California: the 7th day of the workweek counts as the 7th straight day only if all 7 days were worked.
    const worked = new Set(list.filter((e) => entryMinutes(e) > 0).map((e) => e.date));
    const seventh = addDays(ws, 6);
    const allSeven = worked.size === 7;
    let weekReg = 0;
    const dayTotal = new Map<string, number>();
    for (const e of list) {
      const mins = entryMinutes(e);
      let reg = 0, ot = 0, dt = 0;
      if (rule === "federal") {
        reg = Math.min(mins, Math.max(0, 2400 - weekReg));
        ot = mins - reg;
      } else {
        // Daily tiers by where these minutes fall in the day's running total.
        const before = dayTotal.get(e.date) ?? 0;
        const tiers = allSeven && e.date === seventh ? [[0, 0], [480, 1], [Infinity, 2]] : [[480, 0], [720, 1], [Infinity, 2]];
        let pos = before, left = mins, lo = 0;
        const got = [0, 0, 0];
        for (const [hi, tier] of tiers) {
          if (left <= 0) break;
          const room = Math.max(0, hi - Math.max(pos, lo));
          const take = Math.min(left, room);
          got[tier] += take; left -= take; pos += take; lo = hi;
        }
        dayTotal.set(e.date, before + mins);
        // Weekly: straight-time minutes past 40 hours in the week become overtime (daily OT isn't counted twice).
        reg = Math.min(got[0], Math.max(0, 2400 - weekReg));
        ot = got[1] + (got[0] - reg);
        dt = got[2];
      }
      weekReg += reg;
      out.set(e.id, { reg, ot, dt });
    }
  }
  return out;
}

/* ---------- Money ---------- */

export const cents = (x: number) => Math.round(x * 100) / 100;
const pos = (x: unknown) => { const v = Number(x); return Number.isFinite(v) && v > 0 ? v : 0; };

/** Gross pay for one entry. Subs are paid straight time for hours plus any flat amount. */
export function entryGross(split: Split, rate: number, kind: WorkerKind, amount?: number): number {
  const r = pos(rate);
  if (kind === "sub") return ((split.reg + split.ot + split.dt) / 60) * r + pos(amount);
  return (split.reg / 60) * r + (split.ot / 60) * r * 1.5 + (split.dt / 60) * r * 2;
}

/** What the work costs you: employees carry the employer burden %, subs cost what they bill. */
export const laborCost = (gross: number, kind: WorkerKind, burdenPct: number) =>
  kind === "employee" ? gross * (1 + pos(burdenPct) / 100) : gross;

/** Entries that count as real hours worked (overtime is counted from these). */
export const countsForHours = (e: TimeEntry) => e.status === "submitted" || e.status === "approved" || Boolean(e.payId);
/** Entries that can be paid / charged to jobs. */
export const isApproved = (e: TimeEntry) => e.status === "approved" || Boolean(e.payId);

export interface CostedEntry { entry: TimeEntry; split: Split; minutes: number; rate: number; gross: number; cost: number; kind: WorkerKind }

/**
 * Pay and cost for every countable entry, across all workers. Rate comes from the entry
 * (frozen at approval) or else the worker's current rate.
 */
export function costEntries(entries: TimeEntry[], workers: Worker[], s: Pick<CrewSettings, "overtimeRule" | "weekStartsOn" | "burdenPct">): Map<string, CostedEntry> {
  const byWorker = new Map<string, TimeEntry[]>();
  for (const e of entries) if (countsForHours(e)) byWorker.set(e.workerId, [...(byWorker.get(e.workerId) ?? []), e]);
  const out = new Map<string, CostedEntry>();
  for (const [wid, list] of byWorker) {
    const w = workers.find((x) => x.id === wid);
    const kind: WorkerKind = w?.kind ?? "employee";
    const splits = splitOvertime(list, kind === "sub" ? "none" : s.overtimeRule, s.weekStartsOn);
    for (const e of list) {
      const split = splits.get(e.id)!;
      const rate = e.rate ?? w?.rate ?? 0;
      const gross = entryGross(split, rate, kind, e.amount);
      out.set(e.id, { entry: e, split, minutes: split.reg + split.ot + split.dt, rate, gross, cost: laborCost(gross, kind, s.burdenPct), kind });
    }
  }
  return out;
}

export interface PayLine {
  workerId: string;
  name: string;
  kind: WorkerKind;
  regHours: number; otHours: number; dtHours: number;
  gross: number; laborCost: number;
  /** Approved and not yet paid: what you owe now. */
  owed: number;
  owedEntryIds: string[];
  paid: number;
  /** Entries in the period still waiting on you (submitted) or flagged (returned). */
  waiting: number;
  returned: number;
  drafts: number;
}

/** One line per worker for a pay period: hours, gross, labor cost, what's owed and what's paid. */
export function payLines(entries: TimeEntry[], workers: Worker[], s: CrewSettings, period: { start: string; end: string }): PayLine[] {
  const costed = costEntries(entries, workers, s);
  const lines = new Map<string, PayLine>();
  const line = (e: TimeEntry) => {
    let l = lines.get(e.workerId);
    if (!l) {
      const w = workers.find((x) => x.id === e.workerId);
      l = { workerId: e.workerId, name: w?.name ?? e.workerName, kind: w?.kind ?? "employee", regHours: 0, otHours: 0, dtHours: 0, gross: 0, laborCost: 0, owed: 0, owedEntryIds: [], paid: 0, waiting: 0, returned: 0, drafts: 0 };
      lines.set(e.workerId, l);
    }
    return l;
  };
  for (const e of entries) {
    if (!inRange(e.date, period)) continue;
    const l = line(e);
    if (e.status === "draft" && !e.payId) { l.drafts++; continue; }
    if (e.status === "returned" && !e.payId) { l.returned++; continue; }
    if (e.status === "submitted" && !e.payId) l.waiting++;
    const c = costed.get(e.id);
    if (!c || !isApproved(e)) continue;
    l.regHours += c.split.reg / 60; l.otHours += c.split.ot / 60; l.dtHours += c.split.dt / 60;
    l.gross += c.gross; l.laborCost += c.cost;
    if (e.payId) l.paid += c.gross;
    else { l.owed += c.gross; l.owedEntryIds.push(e.id); }
  }
  return [...lines.values()].map((l) => ({
    ...l, regHours: round2(l.regHours), otHours: round2(l.otHours), dtHours: round2(l.dtHours),
    gross: cents(l.gross), laborCost: cents(l.laborCost), owed: cents(l.owed), paid: cents(l.paid),
  })).sort((a, b) => a.name.localeCompare(b.name));
}

const round2 = (x: number) => Math.round(x * 100) / 100;

/** Approved crew hours and cost charged to one job, against what the bid planned. */
export function jobLabor(jobId: string, entries: TimeEntry[], workers: Worker[], s: CrewSettings) {
  const costed = costEntries(entries, workers, s);
  let minutes = 0, otMinutes = 0, cost = 0, pendingMinutes = 0;
  const days = new Set<string>();
  for (const c of costed.values()) {
    if (c.entry.jobId !== jobId) continue;
    if (!isApproved(c.entry)) { pendingMinutes += c.minutes; continue; }
    minutes += c.minutes; otMinutes += c.split.ot + c.split.dt; cost += c.cost; days.add(c.entry.date);
  }
  return { hours: round2(minutes / 60), otHours: round2(otMinutes / 60), cost: cents(cost), pendingHours: round2(pendingMinutes / 60), days: days.size };
}

/**
 * Your crew's real cost per hour (burdened, overtime included) over approved hours since `since`.
 * A grounded number for the labor rate on a new bid. null when there's too little to go on.
 */
export function crewCostPerHour(entries: TimeEntry[], workers: Worker[], s: CrewSettings, since: string, kinds: WorkerKind[] = ["employee"]): number | null {
  let minutes = 0, cost = 0;
  for (const c of costEntries(entries, workers, s).values()) {
    if (!isApproved(c.entry) || c.entry.date < since || !kinds.includes(c.kind) || c.entry.amount) continue;
    minutes += c.minutes; cost += c.cost;
  }
  return minutes >= 8 * 60 ? cents(cost / (minutes / 60)) : null;
}

export const fmtHours = (h: number) => { const r = Math.round(h * 100) / 100; return `${r.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${r === 1 ? "hr" : "hrs"}`; };
