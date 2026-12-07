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
  /** Optional: apply the waste % to mud, tape and screws too (off = the USG coverage figures as-is). */
  finishWaste?: boolean;
  /** Optional: a different sheet size for the ceiling ("same" or unset = the wall size). */
  ceilingSheet?: SheetSize | "same";
  /** Optional: how many rooms (1–6). Rooms 2+ share the wall height and ceiling choice. */
  rooms?: number;
  r2l?: number; r2w?: number; r3l?: number; r3w?: number; r4l?: number; r4w?: number;
  r5l?: number; r5w?: number; r6l?: number; r6w?: number;
}

export const MAX_ROOMS = 6;
/** Room sizes as [length, width], room 1 first. */
export function drywallRooms(input: DrywallInput): [number, number][] {
  const count = Math.min(MAX_ROOMS, Math.max(1, Math.round(n(input.rooms) || 1)));
  const rooms: [number, number][] = [[n(input.length), n(input.width)]];
  const rec = input as unknown as Record<string, unknown>;
  for (let i = 2; i <= count; i++) rooms.push([n(rec[`r${i}l`] as number), n(rec[`r${i}w`] as number)]);
  return rooms;
}

export const DRYWALL_DEFAULT_INPUT: DrywallInput = {
  length: 14, width: 12, height: 8, ceiling: true, sheet: "4x8", openings: 0, wastePct: 10, outsideCorners: 0, board: "half", rooms: 1, ceilingSheet: "same", finishWaste: false,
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
  const H = n(input.height);
  const waste = n(input.wastePct) / 100;
  const sheetSqft = SHEET_SQFT[input.sheet] ?? 32;
  const board: BoardType = input.board && input.board in BOARD_LABEL ? input.board : "half";

  const rooms = drywallRooms(input);
  const wallArea = rooms.reduce((s, [l, w]) => s + 2 * (l + w) * H, 0);
  const ceilingArea = input.ceiling ? rooms.reduce((s, [l, w]) => s + l * w, 0) : 0;
  const area = Math.max(0, wallArea + ceilingArea - n(input.openings));

  // A separate ceiling size splits the board count: openings come off the walls.
  const ceilSize = input.ceiling && input.ceilingSheet && input.ceilingSheet !== "same" && input.ceilingSheet !== input.sheet && input.ceilingSheet in SHEET_SQFT ? input.ceilingSheet : null;
  const wallBoardArea = ceilSize ? Math.max(0, wallArea - n(input.openings)) : area;
  const sheets = ceilUp((wallBoardArea * (1 + waste)) / sheetSqft);
  const ceilingSheets = ceilSize ? ceilUp((ceilingArea * (1 + waste)) / SHEET_SQFT[ceilSize]) : 0;
  const finishArea = input.finishWaste ? area * (1 + waste) : area;
  const tapeFt = (finishArea / 1000) * n(rules.tapeFtPer1000);
  const tapeRolls = n(rules.rollFt) ? ceilUp(tapeFt / rules.rollFt) : 0;
  const mudLb = (finishArea / 1000) * n(rules.mudLbPer1000);
  const buckets = n(rules.bucketLb) ? ceilUp(mudLb / rules.bucketLb) : 0;
  const screwsLb = ceilUp((finishArea / 1000) * n(rules.screwsLbPer1000));
  // One stick per corner per stick length of wall height (an 8 ft wall takes one 8 ft stick).
  const corners = n(input.outsideCorners);
  const beadSticks = corners && n(rules.beadStickFt ?? 8) ? corners * ceilUp(H / n(rules.beadStickFt ?? 8)) : 0;

  return {
    wallArea, ceilingArea, area, sheets: sheets + ceilingSheets, tapeFt, tapeRolls, mudLb, buckets, screwsLb, beadSticks,
    stats: [
      ...(rooms.length > 1 ? [{ label: "Rooms", value: `${rooms.length}` }] : []),
      { label: "Wall area", value: `${fmt(wallArea)} sq ft` },
      { label: "Ceiling area", value: `${fmt(ceilingArea)} sq ft` },
      { label: "Area to cover", value: `${fmt(area)} sq ft` },
      { label: "Tape needed", value: `${fmt(tapeFt)} ft` },
      { label: "Mud needed", value: `${fmt(mudLb)} lb` },
    ],
    lines: [
      { priceKey: `drywall_sheet_${input.sheet}${board === "half" ? "" : "_" + board}`, name: `Drywall sheets ${input.sheet}${BOARD_LABEL[board]}${ceilSize ? " (walls)" : ""}`, qty: sheets, unit: "sheet" },
      ...(ceilSize ? [{ priceKey: `drywall_sheet_${ceilSize}${board === "half" ? "" : "_" + board}`, name: `Drywall sheets ${ceilSize}${BOARD_LABEL[board]} (ceiling)`, qty: ceilingSheets, unit: "sheet" }] : []),
      { priceKey: "drywall_mud_bucket", name: "Joint compound", qty: buckets, unit: "bucket" },
      { priceKey: "drywall_tape_roll", name: "Joint tape", qty: tapeRolls, unit: "roll" },
      { priceKey: "drywall_screws_lb", name: "Drywall screws", qty: screwsLb, unit: "lb" },
      ...(beadSticks > 0 ? [{ priceKey: "drywall_corner_bead", name: "Corner bead", qty: beadSticks, unit: "stick" }] : []),
    ],
  };
}
