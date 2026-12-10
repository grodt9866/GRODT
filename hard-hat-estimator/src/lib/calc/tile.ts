import { ceilUp, fmt, n } from "./util";
import type { CalcResult, MaterialLine, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

/**
 * Tile and plank flooring (laminate, vinyl plank, engineered wood).
 * Every default figure below has a named source, shown in Rules of thumb.
 */

export type FloorMaterial = "tile" | "plank";
export type TileLayout = "straight" | "diagonal" | "herringbone";
export type Trowel = "q14" | "q14x38" | "q12";

export const TILE_MAX_AREAS = 6;

export interface TileInput {
  material: FloorMaterial;
  /** How many areas (rooms, a shower wall, a backsplash): 1–6. */
  areas?: number;
  length: number;
  width: number;
  a2l?: number; a2w?: number; a3l?: number; a3w?: number; a4l?: number; a4w?: number;
  a5l?: number; a5w?: number; a6l?: number; a6w?: number;
  /** Measured sq ft added on top (closets, odd shapes). */
  extraArea?: number;
  /** Sq ft that gets no tile: tub, island, fixed cabinets. */
  subtract?: number;
  /** Tile size in inches. */
  tileL: number;
  tileW: number;
  /** Tile thickness in inches = grout joint depth. */
  tileT: number;
  /** Grout joint width in inches. */
  joint: number;
  layout: TileLayout;
  trowel: Trowel;
  /** Sq ft per box (0 = buy loose by the sq ft). */
  boxSqft: number;
  backer?: boolean;
  underlayment?: boolean;
  /** Waste %, filled from the layout's rule when left at the layout default. Blank/0 uses the rule. */
  wastePct?: number;
}

export const TILE_DEFAULT_INPUT: TileInput = {
  material: "tile", areas: 1, length: 10, width: 8, extraArea: 0, subtract: 0,
  tileL: 12, tileW: 24, tileT: 0.375, joint: 0.125, layout: "straight", trowel: "q14x38",
  boxSqft: 0, backer: false, underlayment: false, wastePct: 0,
};

const CLE = "Cle Tile and Fireclay Tile: order at least 15% extra";
const FIRECLAY_PATTERN = "Fireclay Tile: 20% for herringbone and other patterns";
const VERSABOND = "Custom Building Products VersaBond chart (low end)";
export const TILE_RULES: RuleDef[] = [
  { key: "wasteStraight", label: "Tile waste, straight lay", unit: "%", value: 15, source: CLE },
  { key: "wasteDiagonal", label: "Tile waste, diagonal", unit: "%", value: 20, source: "Fireclay Tile's pattern figure; Cle Tile says up to 25% for diagonal" },
  { key: "wasteHerringbone", label: "Tile waste, herringbone", unit: "%", value: 20, source: FIRECLAY_PATTERN },
  { key: "wastePlank", label: "Plank flooring waste", unit: "%", value: 10, source: "EGGER: 10%. Quick-Step: 5% plain rooms, 10% with many angles" },
  { key: "thinsetQ14", label: 'Thinset per 50 lb bag, 1/4×1/4" square notch', unit: "sq ft", value: 90, source: VERSABOND },
  { key: "thinsetQ14x38", label: 'Thinset per 50 lb bag, 1/4×3/8" square notch', unit: "sq ft", value: 60, source: VERSABOND },
  { key: "thinsetQ12", label: 'Thinset per 50 lb bag, 1/2×1/2" square notch', unit: "sq ft", value: 42, source: VERSABOND },
  { key: "groutLbPerCuIn", label: "Grout weight per cubic inch of joint", unit: "lb", value: 0.062, source: "Fitted to Custom Building Products' Polyblend Plus grout card" },
  { key: "groutSandedBagLb", label: "Sanded grout per bag", unit: "lb", value: 25, source: "Check your label" },
  { key: "groutUnsandedBagLb", label: "Unsanded grout per bag", unit: "lb", value: 10, source: "Check your label" },
  { key: "backerSheetSqft", label: "Cement backer board per sheet (3×5 ft)", unit: "sq ft", value: 15, source: "Check your label" },
  { key: "underlaymentRollSqft", label: "Underlayment per roll", unit: "sq ft", value: 100, source: "Check your label" },
];

export const TROWEL_RULE: Record<Trowel, string> = { q14: "thinsetQ14", q14x38: "thinsetQ14x38", q12: "thinsetQ12" };
export const TROWEL_LABEL: Record<Trowel, string> = { q14: '1/4×1/4" square', q14x38: '1/4×3/8" square', q12: '1/2×1/2" square' };
const LAYOUT_RULE: Record<TileLayout, string> = { straight: "wasteStraight", diagonal: "wasteDiagonal", herringbone: "wasteHerringbone" };

/** Floor or wall areas as [length, width] in feet, area 1 first. */
export function tileAreas(input: TileInput): [number, number][] {
  const count = Math.min(TILE_MAX_AREAS, Math.max(1, Math.round(n(input.areas) || 1)));
  const rec = input as unknown as Record<string, number>;
  const out: [number, number][] = [[n(input.length), n(input.width)]];
  for (let i = 2; i <= count; i++) out.push([n(rec[`a${i}l`]), n(rec[`a${i}w`])]);
  return out;
}

/**
 * Pounds of grout per sq ft of tile: the joint volume of one tile module
 * ((L + j)(W + j) − L·W) × depth, per sq ft, times the grout's weight.
 */
export function groutLbPerSqft(tileL: number, tileW: number, joint: number, depth: number, lbPerCuIn: number): number {
  const L = n(tileL), W = n(tileW), j = n(joint), t = n(depth);
  if (!L || !W || !j || !t) return 0;
  const cell = (L + j) * (W + j);
  return (144 * (cell - L * W) / cell) * t * n(lbPerCuIn);
}

/** Joints under 1/8" take unsanded grout; 1/8" and wider take sanded. */
export const isUnsanded = (joint: number) => n(joint) > 0 && n(joint) < 0.125 - 1e-9;

export interface TileResult extends CalcResult {
  area: number;
  wastePct: number;
  orderSqft: number;
  tiles: number;
  boxes: number;
  thinsetBags: number;
  groutLb: number;
  groutBags: number;
}

export function calcTile(input: TileInput, rules: Rules = ruleDefaults(TILE_RULES)): TileResult {
  const plank = input.material === "plank";
  const areas = tileAreas(input);
  const area = Math.max(0, areas.reduce((s, [l, w]) => s + l * w, 0) + n(input.extraArea) - n(input.subtract));
  const layout: TileLayout = input.layout in LAYOUT_RULE ? input.layout : "straight";
  const wastePct = n(input.wastePct) || n(plank ? rules.wastePlank : rules[LAYOUT_RULE[layout]]);
  const needed = area * (1 + wastePct / 100);

  const box = n(input.boxSqft);
  const boxes = box ? ceilUp(needed / box) : 0;
  const orderSqft = box ? Math.round(boxes * box * 100) / 100 : ceilUp(needed);
  const tileSqft = (n(input.tileL) * n(input.tileW)) / 144;
  const tiles = !plank && tileSqft ? ceilUp(needed / tileSqft) : 0;

  const lines: MaterialLine[] = [];
  const stats = [
    ...(areas.length > 1 ? [{ label: "Areas", value: `${areas.length}` }] : []),
    { label: "Area to cover", value: `${fmt(area, 1)} sq ft` },
    { label: "Waste added", value: `${fmt(wastePct)}%` },
    { label: "Area to order", value: `${fmt(orderSqft, 1)} sq ft` },
  ];

  let thinsetBags = 0, groutLb = 0, groutBags = 0;
  if (plank) {
    lines.push({ priceKey: "floor_plank_sqft", name: "Plank flooring", qty: orderSqft, unit: "sq ft",
      ...(box ? { note: `${boxes} ${boxes === 1 ? "box" : "boxes"} of ${+box.toFixed(2)} sq ft` } : { note: "Enter the sq ft per box to round up to full boxes." }) });
    if (input.underlayment && n(rules.underlaymentRollSqft)) {
      // Underlayment covers the floor once: no cutting waste on a roll laid edge to edge.
      lines.push({ priceKey: "floor_underlayment_roll", name: "Underlayment", qty: ceilUp(area / rules.underlaymentRollSqft), unit: "roll", note: "Skip if your planks have a pad attached." });
    }
  } else {
    lines.push({ priceKey: "tile_sqft", name: `Tile ${+n(input.tileL).toFixed(2)}×${+n(input.tileW).toFixed(2)} in`, qty: orderSqft, unit: "sq ft",
      note: box ? `${boxes} ${boxes === 1 ? "box" : "boxes"} of ${+box.toFixed(2)} sq ft, about ${tiles} tiles` : `About ${tiles} tiles. Enter the sq ft per box to round up to full boxes.` });
    const trowel: Trowel = input.trowel in TROWEL_RULE ? input.trowel : "q14x38";
    const cover = n(rules[TROWEL_RULE[trowel]]);
    // Thinset and grout go on the installed area only; the waste is tile that gets cut off.
    thinsetBags = cover ? ceilUp(area / cover) : 0;
    lines.push({ priceKey: "tile_thinset_bag", name: `Thinset mortar, ${TROWEL_LABEL[trowel]} notch`, qty: thinsetBags, unit: "bag",
      ...(Math.max(n(input.tileL), n(input.tileW)) >= 15 ? { note: "A side 15 in or longer makes it large-format tile (TCNA), which usually gets back-buttered too. That uses more thinset than this." } : {}) });
    groutLb = area * groutLbPerSqft(input.tileL, input.tileW, input.joint, input.tileT, rules.groutLbPerCuIn);
    const unsanded = isUnsanded(input.joint);
    const bagLb = n(unsanded ? rules.groutUnsandedBagLb : rules.groutSandedBagLb);
    groutBags = bagLb ? ceilUp(groutLb / bagLb) : 0;
    lines.push(unsanded
      ? { priceKey: "tile_grout_unsanded", name: "Unsanded grout", qty: groutBags, unit: "bag" }
      : { priceKey: "tile_grout_sanded", name: "Sanded grout", qty: groutBags, unit: "bag" });
    stats.push({ label: "Tiles", value: `${tiles}` }, { label: "Grout", value: `${fmt(groutLb, 1)} lb` });
    if (input.backer && n(rules.backerSheetSqft)) {
      lines.push({ priceKey: "tile_backer_sheet", name: "Cement backer board 3×5", qty: ceilUp(needed / rules.backerSheetSqft), unit: "sheet", note: `Includes the same ${fmt(wastePct)}% waste as the tile.` });
    }
  }

  return { area, wastePct, orderSqft, tiles, boxes, thinsetBags, groutLb, groutBags, stats, lines };
}
