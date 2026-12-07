import { ceilUp, fmt, n, roundTo } from "./util";
import type { CalcResult, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

/** Below 4/12, shingle makers call for two layers of underlayment (low-slope application). */
export const LOW_SLOPE_BELOW = 4;

/** Pitch (area / rake) factors for 2/12 … 12/12 — IKO estimating guide. */
export const PITCH_FACTORS: Record<number, number> = {
  2: 1.014, 3: 1.031, 4: 1.054, 5: 1.083, 6: 1.118, 7: 1.157, 8: 1.202, 9: 1.25, 10: 1.302, 11: 1.356, 12: 1.414,
};
/** Hip / valley factors for 2/12 … 12/12 — IKO estimating guide. */
export const HIP_FACTORS: Record<number, number> = {
  2: 1.424, 3: 1.436, 4: 1.452, 5: 1.474, 6: 1.5, 7: 1.524, 8: 1.564, 9: 1.6, 10: 1.642, 11: 1.684, 12: 1.732,
};
export const PITCHES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export interface RoofingInput {
  length: number;
  width: number;
  pitch: number;
  eaves: number;
  rakes: number;
  ridges: number;
  hips: number;
  wastePct: number;
  /** Valley length (flat), ft. Optional. */
  valleys?: number;
  /** Optional lines, off unless asked for. */
  iceWater?: boolean;
  nails?: boolean;
  /** Optional counts / lengths; 0 leaves the line out. */
  pipeBoots?: number;
  vents?: number;
  stepFlashingFt?: number;
  /** Optional tear-off: old shingle layers to strip (0 = new roof deck, no tear-off). */
  tearOffLayers?: number;
  /** Optional: sheets of roof decking to replace. */
  deckingSheets?: number;
  /** Optional: feet of ridge vent (shingle-over), sold in 4 ft pieces. */
  ridgeVentFt?: number;
  /** Optional: open-valley metal along the valleys, 10 ft pieces. */
  valleyMetal?: boolean;
  /** Optional: roof area in squares from a measurement report; replaces the footprint × pitch area when > 0. */
  measuredSquares?: number;
  /** Optional: tubes of roof sealant to buy (flashing, nail heads, ridge ends). */
  sealantTubes?: number;
  /** Optional: roof sections (1–6). Sections 2+ add area; 0 pitch means same as the main roof. Edges stay as entered. */
  sections?: number;
  s2l?: number; s2w?: number; s2p?: number; s3l?: number; s3w?: number; s3p?: number; s4l?: number; s4w?: number; s4p?: number;
  s5l?: number; s5w?: number; s5p?: number; s6l?: number; s6w?: number; s6p?: number;
}

const clampPitch = (p: number, fallback: number) => (n(p) ? Math.min(12, Math.max(2, Math.round(n(p)))) : fallback);

/** Footprint sections as [length, width, pitch], main roof first. */
export function roofSections(input: RoofingInput, mainPitch: number): [number, number, number][] {
  const count = Math.min(6, Math.max(1, Math.round(n(input.sections) || 1)));
  const rec = input as unknown as Record<string, number>;
  const out: [number, number, number][] = [[n(input.length), n(input.width), mainPitch]];
  for (let i = 2; i <= count; i++) out.push([n(rec[`s${i}l`]), n(rec[`s${i}w`]), clampPitch(rec[`s${i}p`], mainPitch)]);
  return out;
}

export const ROOFING_DEFAULT_INPUT: RoofingInput = {
  length: 44, width: 30, pitch: 6, eaves: 88, rakes: 60, ridges: 44, hips: 0, wastePct: 10, valleys: 0, iceWater: false, nails: false, pipeBoots: 0, vents: 0, stepFlashingFt: 0, tearOffLayers: 0, deckingSheets: 0, ridgeVentFt: 0, valleyMetal: false, sections: 1, sealantTubes: 0, measuredSquares: 0,
};

export const ROOFING_RULES: RuleDef[] = [
  { key: "bundlesPerSquare", label: "Shingle bundles per square", unit: "bundles", value: 3, source: "GAF / IKO 3-tab & architectural shingles — check your wrapper" },
  { key: "starterFtPerBundle", label: "Starter strip per bundle", unit: "ft", value: 120, source: "GAF / IKO starter product data — check your wrapper" },
  { key: "ridgeFtPerBundle", label: "Ridge cap per bundle", unit: "ft", value: 20, source: "GAF / IKO hip & ridge product data — check your wrapper" },
  { key: "squaresPerRoll", label: "Underlayment per roll", unit: "squares", value: 10, source: "Typical synthetic underlayment roll — check your label" },
  { key: "dripEdgePieceFt", label: "Drip edge piece length", unit: "ft", value: 10, source: "Standard 10 ft piece" },
  { key: "dripEdgeOverlap", label: "Drip edge overlap/waste factor", unit: "×", value: 1.1, source: "Allows for laps and cuts" },
  { key: "iceWaterWidthFt", label: "Ice & water shield width (eaves and valleys)", unit: "ft", value: 3, source: "One roll width; cold-climate codes often want 24 in past the wall, so check yours (only used when switched on)" },
  { key: "iceWaterSqFtPerRoll", label: "Ice & water shield per roll", unit: "sq ft", value: 200, source: "Typical 3 ft × 66.7 ft roll — check your label (only used when switched on)" },
  { key: "nailsLbPerSquare", label: "Roofing nails per square", unit: "lb", value: 2.5, source: "About 4 nails per shingle, 1¼ in; more in high-wind zones — check your wrapper (only used when switched on)" },
];

export interface RoofingResult extends CalcResult {
  pitchFactor: number;
  hipFactor: number;
  roofArea: number;
  squares: number;
  squaresWithWaste: number;
  bundles: number;
  starterLength: number;
  starterBundles: number;
  ridgeLength: number;
  ridgeBundles: number;
  underlaymentRolls: number;
  dripEdgePieces: number;
  iceWaterRolls: number;
  nailsLb: number;
}

export function calcRoofing(input: RoofingInput, rules: Rules = ruleDefaults(ROOFING_RULES)): RoofingResult {
  const pitch = Math.min(12, Math.max(2, Math.round(n(input.pitch) || 4)));
  const pitchFactor = PITCH_FACTORS[pitch];
  const hipFactor = HIP_FACTORS[pitch];

  const sections = roofSections(input, pitch);
  const measured = n(input.measuredSquares) > 0 ? n(input.measuredSquares) * 100 : 0;
  const roofArea = measured || sections.reduce((s, [l, w, p]) => s + l * w * PITCH_FACTORS[p], 0);
  const squares = roofArea / 100;
  const squaresWithWaste = squares * (1 + n(input.wastePct) / 100);
  const bundles = ceilUp(squaresWithWaste * n(rules.bundlesPerSquare));

  const starterLength = n(input.eaves) + n(input.rakes) * pitchFactor;
  const starterBundles = n(rules.starterFtPerBundle) ? ceilUp(starterLength / rules.starterFtPerBundle) : 0;
  const ridgeLength = n(input.ridges) + n(input.hips) * hipFactor;
  const ridgeBundles = n(rules.ridgeFtPerBundle) ? ceilUp(ridgeLength / rules.ridgeFtPerBundle) : 0;
  const lowSlope = pitch < LOW_SLOPE_BELOW;
  const underlaymentLayers = lowSlope ? 2 : 1;
  const underlaymentRolls = n(rules.squaresPerRoll) ? ceilUp((squaresWithWaste * underlaymentLayers) / rules.squaresPerRoll) : 0;
  const dripEdgePieces = n(rules.dripEdgePieceFt) ? ceilUp((starterLength * n(rules.dripEdgeOverlap)) / rules.dripEdgePieceFt) : 0;
  const valleyLength = n(input.valleys) * hipFactor;
  const iceWaterArea = (n(input.eaves) + valleyLength) * n(rules.iceWaterWidthFt ?? 3);
  const iceWaterRolls = input.iceWater && n(rules.iceWaterSqFtPerRoll ?? 200) ? ceilUp(iceWaterArea / (rules.iceWaterSqFtPerRoll ?? 200)) : 0;
  const nailsLb = input.nails ? ceilUp(squaresWithWaste * n(rules.nailsLbPerSquare ?? 2.5)) : 0;

  return {
    pitchFactor, hipFactor, roofArea, squares, squaresWithWaste, bundles, starterLength, starterBundles,
    ridgeLength, ridgeBundles, underlaymentRolls, dripEdgePieces, iceWaterRolls, nailsLb,
    stats: [
      // Say so when the pitch entered isn't the one the math used (tables cover 2/12 to 12/12 in whole steps).
      ...(n(input.pitch) !== pitch ? [{ label: "Pitch used", value: !n(input.pitch) ? `${pitch}/12 (no pitch entered)` : n(input.pitch) < 2 ? `${pitch}/12 (below 2/12 needs a membrane roof, not shingles)` : `${pitch}/12 (rounded from ${fmt(n(input.pitch), 1)}/12)` }] : []),
      { label: `Pitch factor (${pitch}/12)`, value: `${pitchFactor}` },
      ...(sections.length > 1 ? [{ label: "Roof sections", value: `${sections.length}` }] : []),
      { label: measured ? "Roof area (measured)" : "Roof area", value: `${fmt(roofArea)} sq ft` },
      { label: "Squares", value: `${fmt(roundTo(squares, 1), 1)}` },
      { label: "Squares with waste", value: `${fmt(squaresWithWaste, 2)}` },
      { label: "Starter / drip edge length", value: `${fmt(starterLength, 1)} ft` },
      { label: "Ridge + hip length", value: `${fmt(ridgeLength, 1)} ft` },
      ...(valleyLength > 0 ? [{ label: "Valley length", value: `${fmt(valleyLength, 1)} ft` }] : []),
    ],
    lines: [
      { priceKey: "roof_shingle_bundle", name: "Shingle bundles", qty: bundles, unit: "bundle" },
      { priceKey: "roof_starter_bundle", name: "Starter strip bundles", qty: starterBundles, unit: "bundle" },
      { priceKey: "roof_ridge_bundle", name: "Ridge cap bundles", qty: ridgeBundles, unit: "bundle" },
      {
        priceKey: "roof_underlayment_roll", name: "Underlayment rolls", qty: underlaymentRolls, unit: "roll",
        ...(lowSlope ? { note: "Low slope: two layers (half-lapped). Shingles aren't allowed under 2/12." } : {}),
      },
      { priceKey: "roof_drip_edge_piece", name: "Drip edge (10 ft pieces)", qty: dripEdgePieces, unit: "piece" },
      ...(input.iceWater ? [{ priceKey: "roof_ice_water_roll", name: "Ice & water shield (eaves + valleys)", qty: iceWaterRolls, unit: "roll" }] : []),
      ...(input.nails ? [{ priceKey: "roof_nails_lb", name: "Roofing nails", qty: nailsLb, unit: "lb" }] : []),
      ...(n(input.pipeBoots) > 0 ? [{ priceKey: "roof_pipe_boot", name: "Pipe boots", qty: Math.ceil(n(input.pipeBoots)), unit: "ea" }] : []),
      ...(n(input.vents) > 0 ? [{ priceKey: "roof_vent", name: "Roof vents", qty: Math.ceil(n(input.vents)), unit: "ea" }] : []),
      // Step flashing: 8 in pieces laid one per shingle course (5 in exposure), measured along the slope.
      ...(n(input.ridgeVentFt) > 0 ? [{ priceKey: "roof_ridge_vent", name: "Ridge vent (4 ft pieces)", qty: ceilUp(n(input.ridgeVentFt) / 4), unit: "piece" }] : []),
      ...(input.valleyMetal && valleyLength > 0 ? [{ priceKey: "roof_valley_metal", name: "Valley metal (10 ft pieces)", qty: ceilUp((valleyLength * 1.1) / 10), unit: "piece", note: "Includes laps between pieces." }] : []),
      ...(n(input.sealantTubes) > 0 ? [{ priceKey: "roof_sealant_tube", name: "Roof sealant", qty: Math.ceil(n(input.sealantTubes)), unit: "tube" }] : []),
      // Tear-off is priced per square per layer (disposal / dumpster); measured on the real roof area, no waste.
      ...(n(input.tearOffLayers) > 0 ? [{ priceKey: "roof_tearoff_square", name: `Tear-off and disposal (${Math.ceil(n(input.tearOffLayers))} layer${Math.ceil(n(input.tearOffLayers)) === 1 ? "" : "s"})`, qty: ceilUp(squares * Math.ceil(n(input.tearOffLayers))), unit: "square" }] : []),
      ...(n(input.deckingSheets) > 0 ? [{ priceKey: "roof_decking_sheet", name: "Roof decking (4×8 sheets)", qty: Math.ceil(n(input.deckingSheets)), unit: "sheet" }] : []),
      ...(n(input.stepFlashingFt) > 0 ? [{ priceKey: "roof_step_flashing", name: "Step flashing (8 in pieces)", qty: ceilUp((n(input.stepFlashingFt) * pitchFactor * 12) / 5), unit: "piece" }] : []),
    ],
  };
}
