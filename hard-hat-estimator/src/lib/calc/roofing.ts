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
}

export const ROOFING_DEFAULT_INPUT: RoofingInput = {
  length: 44, width: 30, pitch: 6, eaves: 88, rakes: 60, ridges: 44, hips: 0, wastePct: 10,
};

export const ROOFING_RULES: RuleDef[] = [
  { key: "bundlesPerSquare", label: "Shingle bundles per square", unit: "bundles", value: 3, source: "GAF / IKO 3-tab & architectural shingles — check your wrapper" },
  { key: "starterFtPerBundle", label: "Starter strip per bundle", unit: "ft", value: 120, source: "GAF / IKO starter product data — check your wrapper" },
  { key: "ridgeFtPerBundle", label: "Ridge cap per bundle", unit: "ft", value: 20, source: "GAF / IKO hip & ridge product data — check your wrapper" },
  { key: "squaresPerRoll", label: "Underlayment per roll", unit: "squares", value: 10, source: "Typical synthetic underlayment roll — check your label" },
  { key: "dripEdgePieceFt", label: "Drip edge piece length", unit: "ft", value: 10, source: "Standard 10 ft piece" },
  { key: "dripEdgeOverlap", label: "Drip edge overlap/waste factor", unit: "×", value: 1.1, source: "Allows for laps and cuts" },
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
}

export function calcRoofing(input: RoofingInput, rules: Rules = ruleDefaults(ROOFING_RULES)): RoofingResult {
  const pitch = Math.min(12, Math.max(2, Math.round(n(input.pitch) || 4)));
  const pitchFactor = PITCH_FACTORS[pitch];
  const hipFactor = HIP_FACTORS[pitch];

  const roofArea = n(input.length) * n(input.width) * pitchFactor;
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

  return {
    pitchFactor, hipFactor, roofArea, squares, squaresWithWaste, bundles, starterLength, starterBundles,
    ridgeLength, ridgeBundles, underlaymentRolls, dripEdgePieces,
    stats: [
      { label: `Pitch factor (${pitch}/12)`, value: `${pitchFactor}` },
      { label: "Roof area", value: `${fmt(roofArea)} sq ft` },
      { label: "Squares", value: `${fmt(roundTo(squares, 1), 1)}` },
      { label: "Squares with waste", value: `${fmt(squaresWithWaste, 2)}` },
      { label: "Starter / drip edge length", value: `${fmt(starterLength, 1)} ft` },
      { label: "Ridge + hip length", value: `${fmt(ridgeLength, 1)} ft` },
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
    ],
  };
}
