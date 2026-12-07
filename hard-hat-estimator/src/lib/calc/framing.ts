import { ceilUp, fmt, n } from "./util";
import type { CalcResult, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

export interface FramingInput {
  wallLength: number;
  walls: number;
  spacing: 16 | 24;
  corners: number;
  tees: number;
  openings: number;
  platesPerWall: number;
  plateStockFt: number;
  wastePct: number;
}

export const FRAMING_DEFAULT_INPUT: FramingInput = {
  wallLength: 48, walls: 4, spacing: 16, corners: 2, tees: 1, openings: 2, platesPerWall: 3, plateStockFt: 16, wastePct: 10,
};

const RULE = "Common framing practice — check your plans";
export const FRAMING_RULES: RuleDef[] = [
  { key: "studsPerCorner", label: "Extra studs per outside corner", unit: "studs", value: 2, source: RULE },
  { key: "studsPerTee", label: "Extra studs per T-intersection", unit: "studs", value: 2, source: RULE },
  { key: "studsPerOpening", label: "Extra studs per opening (kings, jacks, cripples)", unit: "studs", value: 4, source: RULE },
];

export interface FramingResult extends CalcResult {
  baseStuds: number;
  extraStuds: number;
  studs: number;
  plateBoards: number;
  plateLf: number;
}

export function calcFraming(input: FramingInput, rules: Rules = ruleDefaults(FRAMING_RULES)): FramingResult {
  const len = n(input.wallLength);
  const spacing = n(input.spacing) || 16;
  const waste = n(input.wastePct) / 100;

  // Lay out each wall on its own (using the average wall length): every wall rounds up and gets an end stud.
  const walls = Math.max(1, Math.round(n(input.walls)));
  const baseStuds = len > 0 ? walls * (ceilUp(((len / walls) * 12) / spacing) + 1) : 0;
  const extraStuds =
    n(input.corners) * n(rules.studsPerCorner) + n(input.tees) * n(rules.studsPerTee) + n(input.openings) * n(rules.studsPerOpening);
  const studs = ceilUp((baseStuds + extraStuds) * (1 + waste));
  const plateLf = len * n(input.platesPerWall);
  const plateBoards = n(input.plateStockFt) ? ceilUp((plateLf * (1 + waste)) / input.plateStockFt) : 0;

  return {
    baseStuds, extraStuds, studs, plateBoards, plateLf,
    stats: [
      { label: "Layout studs (incl. wall ends)", value: `${baseStuds}` },
      { label: "Extra studs (corners, T's, openings)", value: `${fmt(extraStuds)}` },
      { label: "Plate length", value: `${fmt(plateLf)} ft` },
    ],
    lines: [
      { priceKey: "framing_stud", name: "Studs", qty: studs, unit: "stud" },
      { priceKey: "framing_plate_board", name: `Plate boards (${fmt(n(input.plateStockFt))} ft)`, qty: plateBoards, unit: "board" },
    ],
  };
}
