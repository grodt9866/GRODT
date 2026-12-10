/**
 * "Bid it" from an Open jobs lead: which calculators fit the lead's trades, and what each one
 * can start from. Inputs are filled only from sizes the plan's description (or the city's data)
 * gives; anything derived from them is a ballpark and says so in the notes shown on the calculator.
 */
import type { CalculatorId } from "./jobs";
import { trackerRepo } from "./leadTracker";

export interface PlanFacts {
  /** Floor area of the work, sq ft. */
  sqft?: number;
  stories?: number;
  /** Roof area named on the plan, sq ft. */
  roofSqft?: number;
  /** Slab, patio or driveway area, sq ft. */
  slabSqft?: number;
  slab?: { l: number; w: number };
  slabIn?: number;
}

/** Lead trades → the calculator that prices them. Facade and masonry has no calculator yet. */
const TRADE_CALC: Record<string, CalculatorId | undefined> = { roofing: "roofing", drywall: "drywall", paint: "paint", concrete: "concrete" };
export const calcsFor = (trades: string[]): CalculatorId[] =>
  [...new Set(trades.map((t) => TRADE_CALC[t]).filter((c): c is CalculatorId => Boolean(c)))];

/** Walls and ceilings ≈ 3.5 × floor area: a common drywall estimating rule of thumb (ceilings ≈ 1×, walls ≈ 2.5×). */
export const WALL_FACTOR = 2.5;
const MAX_INPUT = 100000; // calculator links accept up to this

const r1 = (n: number) => Math.round(n * 10) / 10;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export interface BidPlan { params: Record<string, string>; notes: string[] }

export function bidPlan(calc: CalculatorId, facts: PlanFacts = {}, isNew = false): BidPlan {
  const params: Record<string, string> = {};
  const notes: string[] = [];
  const area = facts.sqft ?? 0;

  if (calc === "roofing") {
    if (facts.roofSqft) {
      params.measuredSquares = String(r1(facts.roofSqft / 100));
      notes.push(`The plan gives ${fmt(facts.roofSqft)} sq ft of roof, entered as ${r1(facts.roofSqft / 100)} measured squares. Check whether that's the sloped area, then set the edges.`);
    } else if (isNew && area > 0) {
      const footprint = area / Math.max(1, facts.stories ?? 1);
      const side = r1(Math.sqrt(footprint));
      Object.assign(params, { length: String(side), width: String(side), eaves: String(r1(2 * side)), rakes: String(r1(2 * side)), ridges: String(side), hips: "0", valleys: "0", sections: "1" });
      notes.push(`Ballpark: ${fmt(area)} sq ft on the plan${facts.stories ? ` over ${facts.stories} ${facts.stories === 1 ? "story" : "stories"}` : ""} ≈ ${fmt(footprint)} sq ft footprint, entered as a ${side} × ${side} ft simple gable. Add the overhang and set the real pitch and edges from the plans.`);
    } else {
      notes.push("The plan doesn't give a roof size. Measure it or order a roof measurement report.");
    }
  }

  if (calc === "drywall" || calc === "paint") {
    const side = r1(Math.sqrt(area));
    const extra = Math.round(Math.max(0, WALL_FACTOR * area - 4 * side * 8));
    if (area > 0 && extra <= MAX_INPUT) {
      Object.assign(params, { rooms: "1", length: String(side), width: String(side), height: "8", ceiling: "yes", extraArea: String(extra) });
      if (calc === "paint") Object.assign(params, { doors: "0", windows: "0" });
      notes.push(`Ballpark from ${fmt(area)} sq ft on the plan: ceilings = floor area, walls ≈ ${WALL_FACTOR} × floor area (about ${fmt(WALL_FACTOR * area)} sq ft, a common estimating rule of thumb for 8 ft ceilings). Replace it with real room sizes before you send a price.`);
    } else if (area > 0) {
      notes.push(`${fmt(area)} sq ft is too big for a quick ballpark here. Take off the drawings room by room.`);
    } else {
      notes.push("The plan doesn't give a floor area. Enter the room sizes from the drawings or a walk-through.");
    }
  }

  if (calc === "concrete") {
    if (facts.slab) {
      Object.assign(params, { length: String(facts.slab.l), width: String(facts.slab.w), holes: "0" });
      notes.push(`The plan gives a ${facts.slab.l} × ${facts.slab.w} ft pour.`);
    } else if (facts.slabSqft) {
      const side = r1(Math.sqrt(facts.slabSqft));
      Object.assign(params, { length: String(side), width: String(side), holes: "0" });
      notes.push(`The plan gives ${fmt(facts.slabSqft)} sq ft of flatwork, entered as a ${side} × ${side} ft square (same area).`);
    } else {
      notes.push("The plan doesn't give a slab size. Enter it from the site plan.");
    }
    if (facts.slabIn) { params.thicknessIn = String(facts.slabIn); notes.push(`Thickness from the plan: ${facts.slabIn} in.`); }
  }

  return { params, notes };
}

export function bidQuery(jobId: string, plan: BidPlan): string {
  return new URLSearchParams({ ...plan.params, job: jobId }).toString();
}

/** Notes for the calculator banner: what was filled in from the lead this job came from. */
export function leadNotesFor(jobId: string, calc: CalculatorId): string[] {
  const lead = Object.values(trackerRepo.all()).find((l) => l.jobId === jobId);
  if (!lead) return [];
  return [`From the open job at ${lead.snap.addr}. Sizes come from the city filing: check them on site.`, ...bidPlan(calc, lead.snap.facts, lead.snap.isNew).notes];
}
