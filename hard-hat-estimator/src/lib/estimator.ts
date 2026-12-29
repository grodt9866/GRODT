/**
 * The Estimator: one guided estimate across trades. It reuses each calculator
 * for quantities, swaps in the material types picked, prices them, works out
 * labor hours from the crew's pace, and lays the work out on a calendar.
 * Pure functions — no React, no browser APIs — so they're unit-tested.
 */
import { SPECS, toInput, type RawInputs } from "@/calculators/specs";
import { calcBid, priceLines, ruleDefaults, type BidResult, type MaterialLine, type PriceBook, type Stat } from "./calc";
import type { CalculatorId } from "./jobs";

/** Trades in the order the work usually happens on site. */
export const TRADE_ORDER: CalculatorId[] = ["concrete", "framing", "roofing", "drywall", "paint"];
export const TRADE_LABEL: Record<CalculatorId, string> = {
  concrete: "Concrete (slab, footings, posts)", framing: "Wall framing", roofing: "Roofing", drywall: "Drywall hang & finish", paint: "Interior painting",
};

/* ---------- the job ---------- */

export interface Choice { value: string; label: string }
const opts = (...xs: [string, string][]): Choice[] => xs.map(([value, label]) => ({ value, label }));

/** Questions about the whole job. Factors apply to every trade's labor. */
export const JOB_QUESTIONS: { key: string; label: string; options: Choice[]; factor?: Record<string, number> }[] = [
  { key: "jobType", label: "Type of job", options: opts(["repair", "Repair"], ["remodel", "Remodel"], ["new", "New construction"], ["addition", "Addition"]) },
  { key: "property", label: "Property", options: opts(["house", "Single-family house"], ["condo", "Townhouse or condo"], ["multi", "Multi-family building"], ["commercial", "Commercial space"]) },
  { key: "occupied", label: "Will people be living or working there?", options: opts(["vacant", "No, it's empty"], ["occupied", "Yes: protect floors and furniture, clean up daily"]), factor: { vacant: 1, occupied: 1.15 } },
  { key: "access", label: "Getting materials in", options: opts(["easy", "Easy: drive up, ground floor"], ["stairs", "Stairs or a long carry"], ["tight", "Tight site: elevator, permits for parking"]), factor: { easy: 1, stairs: 1.1, tight: 1.2 } },
  { key: "urgency", label: "When does it need to start?", options: opts(["flexible", "Flexible"], ["soon", "Within 2 weeks"], ["asap", "ASAP / emergency"]) },
];
export const JOB_DEFAULTS: Record<string, string> = { jobType: "remodel", property: "house", occupied: "vacant", access: "easy", urgency: "flexible" };

/* ---------- per-trade details and material types ---------- */

export interface Detail { key: string; label: string; options: Choice[]; default: string; factor?: Record<string, number>; hint?: string }
/** A material choice: each option points a calculator line at another price (and name). */
export interface MaterialChoice { key: string; label: string; default: string; options: (Choice & { swap?: Record<string, { priceKey: string; name: string }> })[] }

export const DETAILS: Record<CalculatorId, Detail[]> = {
  drywall: [
    { key: "level", label: "Finish level", default: "4", hint: "Level 4 is the usual for painted walls. Level 5 adds a skim coat over everything for smooth light.",
      options: opts(["3", "Level 3: under texture"], ["4", "Level 4: standard smooth"], ["5", "Level 5: skim coat, premium smooth"]) },
    { key: "texture", label: "Texture", default: "none", options: opts(["none", "None (smooth)"], ["orange", "Orange peel"], ["knock", "Knockdown"]), factor: { none: 1, orange: 1.05, knock: 1.1 } },
    { key: "tall", label: "Ceiling height", default: "std", options: opts(["std", "Up to 10 ft"], ["tall", "Over 10 ft (lift or scaffold)"]), factor: { std: 1, tall: 1.3 } },
  ],
  paint: [
    { key: "condition", label: "Wall condition", default: "good", options: opts(["good", "Good: light cleaning"], ["patch", "Nail holes, small patches"], ["heavy", "Lots of repairs, peeling or stains"]) },
    { key: "sheen", label: "Sheen", default: "eggshell", options: opts(["flat", "Flat / matte"], ["eggshell", "Eggshell"], ["satin", "Satin"], ["semi", "Semi-gloss (trim, baths)"]) },
    { key: "colors", label: "Colors", default: "same", options: opts(["same", "Same color as now"], ["change", "Color change (more coverage)"], ["accent", "Several colors / accent walls"]), factor: { same: 1, change: 1.1, accent: 1.2 } },
  ],
  concrete: [
    { key: "use", label: "What is it?", default: "patio", options: opts(["patio", "Patio or walkway"], ["drive", "Driveway"], ["garage", "Garage or shop slab"], ["footing", "Footings / posts only"]) },
    { key: "site", label: "Site prep", default: "ready", options: opts(["ready", "Graded, ready for forms"], ["dig", "Needs digging and gravel base"], ["remove", "Break out old concrete first"]), factor: { ready: 1, dig: 1.6, remove: 2.2 } },
    { key: "finish", label: "Surface finish", default: "broom", options: opts(["broom", "Broom (non-slip)"], ["smooth", "Smooth trowel"], ["stamped", "Stamped / decorative"]), factor: { broom: 1, smooth: 1.2, stamped: 2 } },
  ],
  framing: [
    { key: "wallType", label: "Walls", default: "interior", options: opts(["interior", "Interior partitions"], ["exterior", "Exterior / load-bearing"]), factor: { interior: 1, exterior: 1.3 } },
    { key: "height", label: "Wall height", default: "8", options: opts(["8", "8 ft"], ["9", "9–10 ft"], ["tall", "Over 10 ft"]), factor: { "8": 1, "9": 1.15, tall: 1.4 } },
  ],
  roofing: [
    { key: "stories", label: "Stories", default: "1", options: opts(["1", "1 story"], ["2", "2 stories"], ["3", "3 or more"]), factor: { "1": 1, "2": 1.15, "3": 1.3 } },
    { key: "cutUp", label: "Roof shape", default: "simple", options: opts(["simple", "Simple gable or hip"], ["cut", "Cut-up: dormers, valleys, skylights"]), factor: { simple: 1, cut: 1.25 } },
  ],
};

export const MATERIALS: Record<CalculatorId, MaterialChoice[]> = {
  drywall: [],   // board type and sheet size are the calculator's own fields
  paint: [{
    key: "grade", label: "Paint grade", default: "mid", options: [
      { value: "contractor", label: "Contractor grade", swap: { paint_wall_gal: { priceKey: "paint_wall_gal_contractor", name: "Wall paint, contractor grade" } } },
      { value: "mid", label: "Mid grade (most jobs)" },
      { value: "premium", label: "Premium (scrubbable, better hide)", swap: { paint_wall_gal: { priceKey: "paint_wall_gal_premium", name: "Wall paint, premium" } } },
    ],
  }],
  concrete: [{
    key: "mix", label: "Ready-mix strength", default: "std", options: [
      { value: "std", label: "Standard (3,000–4,000 psi)" },
      { value: "high", label: "High strength (5,000 psi, driveways in freeze areas)", swap: { concrete_readymix_yd: { priceKey: "concrete_readymix_yd_5000", name: "Ready-mix concrete, 5,000 psi" } } },
    ],
  }],
  framing: [{
    key: "stud", label: "Stud material", default: "wood", options: [
      { value: "wood", label: "Wood (2×4 / 2×6)" },
      { value: "steel", label: "Light-gauge steel", swap: {
        framing_stud: { priceKey: "framing_steel_stud", name: "Steel stud" }, framing_plate_board: { priceKey: "framing_steel_track", name: "Steel track" } } },
    ],
  }],
  roofing: [{
    key: "shingle", label: "Shingle type", default: "arch", options: [
      { value: "3tab", label: "3-tab (budget)", swap: { roof_shingle_bundle: { priceKey: "roof_shingle_bundle_3tab", name: "Shingles, 3-tab" } } },
      { value: "arch", label: "Architectural (most common)" },
      { value: "designer", label: "Designer / luxury", swap: { roof_shingle_bundle: { priceKey: "roof_shingle_bundle_designer", name: "Shingles, designer" } } },
    ],
  }],
};

/** Point calculator lines at the picked material types. Quantities don't change. */
export function applyMaterials(trade: CalculatorId, lines: MaterialLine[], picked: Record<string, string>): MaterialLine[] {
  const swaps: Record<string, { priceKey: string; name: string }> = {};
  for (const m of MATERIALS[trade]) {
    const o = m.options.find((x) => x.value === (picked[m.key] ?? m.default));
    Object.assign(swaps, o?.swap ?? {});
  }
  return lines.map((l) => (swaps[l.priceKey] ? { ...l, ...swaps[l.priceKey] } : l));
}

/* ---------- the crew ---------- */

export interface Pace {
  drywallHang: number;     // sq ft per worker-hour
  drywallFinish: number;   // sq ft per worker-hour, per coat
  paint: number;           // sq ft per worker-hour, per coat
  concretePrep: number;    // sq ft per worker-hour (forms, base)
  concretePlace: number;   // sq ft per worker-hour (place and broom finish)
  framing: number;         // linear ft of wall per worker-hour
  roofing: number;         // squares per worker-hour (install)
  tearOff: number;         // squares per worker-hour, per layer
}

/**
 * Starting guesses for a crew's pace. Not published rules of thumb: every crew
 * is different, so the Estimator shows them under "Your crew's pace" to change.
 */
export const DEFAULT_PACE: Pace = {
  drywallHang: 40, drywallFinish: 150, paint: 150, concretePrep: 50, concretePlace: 100, framing: 8, roofing: 0.6, tearOff: 1.2,
};

export interface Profile {
  crew: number; laborRate: number; hoursPerDay: number; overheadPct: number; markupPct: number; taxPct: number; saturdays: boolean; pace: Pace;
}
export const DEFAULT_PROFILE: Profile = { crew: 2, laborRate: 65, hoursPerDay: 8, overheadPct: 10, markupPct: 20, taxPct: 8, saturdays: false, pace: DEFAULT_PACE };

/* ---------- work phases ---------- */

export interface Phase {
  trade: CalculatorId;
  name: string;
  /** Worker-hours of labor. */
  hours: number;
  /** Calendar days to wait after it (drying, curing) before the next step. */
  waitDays?: number;
  waitLabel?: string;
  note?: string;
}

const num = (v: unknown) => { const x = typeof v === "number" ? v : parseFloat(String(v)); return Number.isFinite(x) ? x : 0; };
const factorOf = (d: Detail, v: string | undefined) => d.factor?.[v ?? d.default] ?? 1;

export interface TradeState { raw: RawInputs; details: Record<string, string>; materials: Record<string, string> }

export interface TradeEstimate {
  trade: CalculatorId;
  title: string;
  lines: MaterialLine[];
  stats: Stat[];
  inputs: Record<string, unknown>;
  phases: Phase[];
  hours: number;
}

/** Quantities, materials and labor phases for one trade. */
export function estimateTrade(trade: CalculatorId, s: TradeState, job: Record<string, string>, p: Profile): TradeEstimate {
  const spec = SPECS[trade];
  const input = toInput(spec, { ...spec.defaults, ...s.raw });
  const result = spec.compute(input as never, ruleDefaults(spec.rules)) as unknown as Record<string, number> & { lines: MaterialLine[]; stats: Stat[] };
  const lines = applyMaterials(trade, result.lines, s.materials);
  const pace = { ...DEFAULT_PACE, ...p.pace };
  const jobFactor = JOB_QUESTIONS.reduce((f, q) => f * (q.factor?.[job[q.key] ?? JOB_DEFAULTS[q.key]] ?? 1), 1);
  const detailFactor = DETAILS[trade].reduce((f, d) => f * factorOf(d, s.details[d.key]), 1);
  const k = jobFactor * detailFactor;
  const d = (key: string) => s.details[key] ?? DETAILS[trade].find((x) => x.key === key)?.default ?? "";
  const hrs = (qty: number, rate: number, extra = 1) => (rate > 0 ? (qty / rate) * k * extra : 0);
  const phases: Phase[] = [];

  if (trade === "drywall") {
    const area = num(result.area);
    const level = d("level");
    phases.push({ trade, name: "Hang board", hours: hrs(area, pace.drywallHang) });
    phases.push({ trade, name: "Tape and first coat", hours: hrs(area, pace.drywallFinish, 1.3), waitDays: 1, waitLabel: "Mud dries" });
    phases.push({ trade, name: "Second coat", hours: hrs(area, pace.drywallFinish), waitDays: 1, waitLabel: "Mud dries" });
    if (level !== "3") phases.push({ trade, name: "Third coat", hours: hrs(area, pace.drywallFinish), waitDays: 1, waitLabel: "Mud dries" });
    if (level === "5") phases.push({ trade, name: "Skim coat (Level 5)", hours: hrs(area, pace.drywallFinish, 1.2), waitDays: 1, waitLabel: "Skim dries" });
    phases.push({ trade, name: d("texture") === "none" ? "Sand and touch up" : "Sand, then texture", hours: hrs(area, pace.drywallFinish * 2) });
  } else if (trade === "paint") {
    const area = num(result.wallArea) + num(result.ceilingArea);
    const coats = Math.max(1, num((input as Record<string, unknown>).coats));
    // Worker-hours of prep per 100 sq ft, by condition (starting guesses, like the pace).
    const prep = { good: 0.1, patch: 0.4, heavy: 1 }[d("condition") as "good" | "patch" | "heavy"] ?? 0.1;
    phases.push({ trade, name: "Protect, prep and patch", hours: (area / 100) * prep * k + 1 });
    if ((input as Record<string, unknown>).prime) phases.push({ trade, name: "Prime", hours: hrs(area, pace.paint) });
    for (let c = 1; c <= coats; c++) phases.push({ trade, name: coats === 1 ? "Paint" : `Coat ${c}`, hours: hrs(area, pace.paint) });
    phases.push({ trade, name: "Touch up and clean up", hours: Math.max(1, hrs(area, pace.paint * 6)) });
  } else if (trade === "concrete") {
    const slab = num((input as Record<string, unknown>).length) * num((input as Record<string, unknown>).width);
    const holes = num((input as Record<string, unknown>).holes);
    const use = d("use");
    phases.push({ trade, name: "Dig, base and forms", hours: hrs(slab, pace.concretePrep) + holes * 0.75 * k });
    phases.push({
      trade, name: "Pour and finish", hours: Math.max(2, hrs(slab, pace.concretePlace) + holes * 0.25 * k),
      waitDays: use === "drive" ? 7 : use === "footing" ? 2 : 3, waitLabel: use === "drive" ? "Cure before driving on it" : "Cure before loading or building on it",
      note: "Pour on a dry day above freezing; keep it damp while it cures.",
    });
    if (slab > 0) phases.push({ trade, name: "Strip forms and backfill", hours: Math.max(1, hrs(slab, pace.concretePrep * 4)) });
  } else if (trade === "framing") {
    const lf = num((input as Record<string, unknown>).wallLength);
    phases.push({ trade, name: "Lay out and frame walls", hours: hrs(lf, pace.framing) });
    phases.push({ trade, name: "Blocking, headers and punch list", hours: hrs(lf, pace.framing * 4), note: "Book the framing inspection if the job is permitted." });
  } else if (trade === "roofing") {
    const sq = num(result.squares);
    const layers = num((input as Record<string, unknown>).tearOffLayers);
    if (layers > 0) phases.push({ trade, name: `Tear off ${layers} layer${layers === 1 ? "" : "s"}`, hours: hrs(sq * layers, pace.tearOff) });
    phases.push({ trade, name: "Dry-in and install shingles", hours: hrs(sq, pace.roofing), note: "Needs dry weather; don't leave the deck open overnight." });
    phases.push({ trade, name: "Flashing, ridge and clean-up", hours: Math.max(2, hrs(sq, pace.roofing * 5)) });
  }
  const clean = phases.filter((x) => x.hours > 0.05).map((x) => ({ ...x, hours: Math.round(x.hours * 10) / 10 }));
  return {
    trade, title: spec.describe(input), lines, stats: result.stats, inputs: input as Record<string, unknown>,
    phases: clean, hours: Math.round(clean.reduce((t, x) => t + x.hours, 0) * 10) / 10,
  };
}

/* ---------- calendar ---------- */

export interface ScheduledPhase extends Phase { start: string; end: string; days: number }

const iso = (d: Date) => d.toISOString().slice(0, 10);
const parse = (s: string) => new Date(s + "T12:00:00Z");
/** Sundays off; Saturdays too unless the crew works them. */
const workday = (d: Date, saturdays: boolean) => d.getUTCDay() !== 0 && (saturdays || d.getUTCDay() !== 6);

/**
 * Lay the phases out on the calendar from a start date. Each phase takes
 * hours ÷ (crew × hours a day) working days, rounded up to half days; a short
 * phase can share a day with the one before. Waits (drying, curing) count
 * calendar days, weekends included.
 */
export function schedule(phases: Phase[], start: string, p: Profile): { phases: ScheduledPhase[]; finish: string; workDays: number } {
  const perDay = Math.max(1, p.crew) * Math.max(1, p.hoursPerDay);
  const day = parse(start);
  while (!workday(day, p.saturdays)) day.setUTCDate(day.getUTCDate() + 1);
  let used = 0;          // fraction of the current day already used
  let workDays = 0;
  const out: ScheduledPhase[] = [];
  const nextWorkday = () => { do day.setUTCDate(day.getUTCDate() + 1); while (!workday(day, p.saturdays)); used = 0; };
  for (const ph of phases) {
    const days = Math.max(0.5, Math.ceil((ph.hours / perDay) * 2) / 2);
    if (used >= 1) nextWorkday();
    const s = iso(day);
    let left = days;
    while (left > 0) {
      const take = Math.min(left, 1 - used);
      used += take; left -= take; workDays += take;
      if (left > 0) nextWorkday();
    }
    out.push({ ...ph, days, start: s, end: iso(day) });
    if (ph.waitDays) {
      day.setUTCDate(day.getUTCDate() + ph.waitDays);
      while (!workday(day, p.saturdays)) day.setUTCDate(day.getUTCDate() + 1);
      used = 0;
    }
  }
  return { phases: out, finish: out.length ? out[out.length - 1].end : start, workDays: Math.round(workDays * 2) / 2 };
}

/* ---------- the whole estimate ---------- */

export interface Estimate {
  trades: TradeEstimate[];
  materials: number;
  hours: number;
  bid: BidResult;
  samples: boolean;
}

export function estimate(trades: CalculatorId[], states: Partial<Record<CalculatorId, TradeState>>, job: Record<string, string>, p: Profile, prices: PriceBook, isSample: (key: string) => boolean): Estimate {
  const list = TRADE_ORDER.filter((t) => trades.includes(t)).map((t) => estimateTrade(t, states[t] ?? { raw: {}, details: {}, materials: {} }, job, p));
  const lines = list.flatMap((t) => t.lines);
  const materials = priceLines(lines, prices).total;
  const hours = Math.round(list.reduce((s, t) => s + t.hours, 0) * 10) / 10;
  const bid = calcBid({
    materialsSubtotal: materials, taxPct: p.taxPct, laborHours: hours, laborRate: p.laborRate, equipment: 0, dumpster: 0, permits: 0, misc: 0,
    overheadPct: p.overheadPct, markupPct: p.markupPct, roundTo: 10,
  });
  return { trades: list, materials, hours, bid, samples: lines.some((l) => l.qty > 0 && isSample(l.priceKey)) };
}

/** Plain-language scope for the quote, from the answers. */
export function scopeText(est: Estimate, job: Record<string, string>, states: Partial<Record<CalculatorId, TradeState>>): string {
  const label = (q: { options: Choice[] }, v: string) => q.options.find((o) => o.value === v)?.label ?? v;
  const head = JOB_QUESTIONS.slice(0, 2).map((q) => label(q, job[q.key] ?? JOB_DEFAULTS[q.key])).join(", ");
  const rows = est.trades.map((t) => {
    const s = states[t.trade];
    const det = DETAILS[t.trade].map((d) => label(d, s?.details[d.key] ?? d.default).replace(/:.*$/, ""));
    const mats = MATERIALS[t.trade].map((m) => label(m, s?.materials[m.key] ?? m.default).replace(/\s*\(.*\)$/, ""));
    return `• ${t.title}. ${[...det, ...mats].join(", ")}.`;
  });
  return [`${head}.`, ...rows].join("\n");
}
