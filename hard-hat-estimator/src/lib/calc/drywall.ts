import { ceilUp, fmt, n } from "./util";
import type { CalcResult, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

export type SheetSize = "4x8" | "4x10" | "4x12";
export const SHEET_SQFT: Record<SheetSize, number> = { "4x8": 32, "4x10": 40, "4x12": 48 };

/** Board type: regular 1/2", 5/8" Type X (fire-rated) or moisture-resistant 1/2". Each has its own price. */
export type BoardType = "half" | "typeX" | "mr";
export const BOARD_LABEL: Record<BoardType, string> = { half: "", typeX: ' 5/8" Type X', mr: " moisture-resistant" };

export interface DrywallInput {
  length: number;
  width: number;
  height: number;
  ceiling: boolean;
  sheet: SheetSize;
  openings: number;
  wastePct: number;
  /** Optional: outside corners to bead (count of full-height corners). Off unless entered. */
  outsideCorners?: number;
  /** Optional; regular 1/2" board when not set. */
  board?: BoardType;
}

export const DRYWALL_DEFAULT_INPUT: DrywallInput = {
  length: 14, width: 12, height: 8, ceiling: true, sheet: "4x8", openings: 0, wastePct: 10, outsideCorners: 0, board: "half",
};

const USG = "USG drywall finishing guide";
export const DRYWALL_RULES: RuleDef[] = [
  { key: "tapeFtPer1000", label: "Joint tape per 1,000 sq ft", unit: "ft", value: 370, source: USG },
  { key: "mudLbPer1000", label: "Joint compound per 1,000 sq ft", unit: "lb", value: 138, source: USG },
  { key: "screwsLbPer1000", label: "Screws per 1,000 sq ft", unit: "lb", value: 2.7, source: USG },
  { key: "bucketLb", label: "Joint compound per bucket", unit: "lb", value: 62, source: "Check your label" },
  { key: "rollFt", label: "Tape per roll", unit: "ft", value: 500, source: "Check your label" },
  { key: "beadStickFt", label: "Corner bead per stick", unit: "ft", value: 8, source: "Check your label" },
];

export interface DrywallResult extends CalcResult {
  wallArea: number;
  ceilingArea: number;
  area: number;
  sheets: number;
  tapeFt: number;
  tapeRolls: number;
  mudLb: number;
  buckets: number;
  screwsLb: number;
  beadSticks: number;
}

export function calcDrywall(input: DrywallInput, rules: Rules = ruleDefaults(DRYWALL_RULES)): DrywallResult {
  const L = n(input.length), W = n(input.width), H = n(input.height);
  const waste = n(input.wastePct) / 100;
  const sheetSqft = SHEET_SQFT[input.sheet] ?? 32;
  const board: BoardType = input.board && input.board in BOARD_LABEL ? input.board : "half";

  const wallArea = 2 * (L + W) * H;
  const ceilingArea = input.ceiling ? L * W : 0;
  const area = Math.max(0, wallArea + ceilingArea - n(input.openings));

  const sheets = ceilUp((area * (1 + waste)) / sheetSqft);
  const tapeFt = (area / 1000) * n(rules.tapeFtPer1000);
  const tapeRolls = n(rules.rollFt) ? ceilUp(tapeFt / rules.rollFt) : 0;
  const mudLb = (area / 1000) * n(rules.mudLbPer1000);
  const buckets = n(rules.bucketLb) ? ceilUp(mudLb / rules.bucketLb) : 0;
  const screwsLb = ceilUp((area / 1000) * n(rules.screwsLbPer1000));
  // One stick per corner per stick length of wall height (an 8 ft wall takes one 8 ft stick).
  const corners = n(input.outsideCorners);
  const beadSticks = corners && n(rules.beadStickFt ?? 8) ? corners * ceilUp(H / n(rules.beadStickFt ?? 8)) : 0;

  return {
    wallArea, ceilingArea, area, sheets, tapeFt, tapeRolls, mudLb, buckets, screwsLb, beadSticks,
    stats: [
      { label: "Wall area", value: `${fmt(wallArea)} sq ft` },
      { label: "Ceiling area", value: `${fmt(ceilingArea)} sq ft` },
      { label: "Area to cover", value: `${fmt(area)} sq ft` },
      { label: "Tape needed", value: `${fmt(tapeFt)} ft` },
      { label: "Mud needed", value: `${fmt(mudLb)} lb` },
    ],
    lines: [
      { priceKey: `drywall_sheet_${input.sheet}${board === "half" ? "" : "_" + board}`, name: `Drywall sheets ${input.sheet}${BOARD_LABEL[board]}`, qty: sheets, unit: "sheet" },
      { priceKey: "drywall_mud_bucket", name: "Joint compound", qty: buckets, unit: "bucket" },
      { priceKey: "drywall_tape_roll", name: "Joint tape", qty: tapeRolls, unit: "roll" },
      { priceKey: "drywall_screws_lb", name: "Drywall screws", qty: screwsLb, unit: "lb" },
      ...(beadSticks > 0 ? [{ priceKey: "drywall_corner_bead", name: "Corner bead", qty: beadSticks, unit: "stick" }] : []),
    ],
  };
}
