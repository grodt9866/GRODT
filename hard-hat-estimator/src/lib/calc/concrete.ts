import { ceilToStep, ceilUp, fmt, n, roundTo } from "./util";
import type { CalcResult, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

export type BuyAs = "bags" | "readymix";
export type BagSize = "80" | "60";

export interface ConcreteInput {
  length: number;
  width: number;
  thicknessIn: number;
  holes: number;
  holeDiaIn: number;
  holeDepthIn: number;
  wastePct: number;
  buyAs: BuyAs;
  bagSize: BagSize;
}

export const CONCRETE_DEFAULT_INPUT: ConcreteInput = {
  length: 10, width: 10, thicknessIn: 4, holes: 4, holeDiaIn: 10, holeDepthIn: 36, wastePct: 10, buyAs: "bags", bagSize: "80",
};

export const CONCRETE_RULES: RuleDef[] = [
  { key: "yield80", label: "Yield of one 80 lb bag", unit: "cu ft", value: 0.6, source: "Quikrete product data sheet" },
  { key: "yield60", label: "Yield of one 60 lb bag", unit: "cu ft", value: 0.45, source: "Quikrete product data sheet" },
  { key: "readyMixStep", label: "Ready-mix ordered in steps of", unit: "cu yd", value: 0.25, source: "Typical supplier minimum increment — ask your plant" },
];

export interface ConcreteResult extends CalcResult {
  slabFt3: number;
  holesFt3: number;
  totalFt3: number;
  yd3: number;
  bags: number;
  readyMixYd3: number;
}

export function calcConcrete(input: ConcreteInput, rules: Rules = ruleDefaults(CONCRETE_RULES)): ConcreteResult {
  const slabFt3 = (n(input.length) * n(input.width) * n(input.thicknessIn)) / 12;
  const holesFt3 = n(input.holes) * Math.PI * (n(input.holeDiaIn) / 24) ** 2 * (n(input.holeDepthIn) / 12);
  const totalFt3 = (slabFt3 + holesFt3) * (1 + n(input.wastePct) / 100);
  const yd3 = totalFt3 / 27;
  const yieldFt3 = input.bagSize === "60" ? n(rules.yield60) : n(rules.yield80);
  const bags = yieldFt3 ? ceilUp(totalFt3 / yieldFt3) : 0;
  const readyMixYd3 = ceilToStep(yd3, n(rules.readyMixStep) || 0.25);

  const line =
    input.buyAs === "readymix"
      ? { priceKey: "concrete_readymix_yd", name: "Ready-mix concrete", qty: readyMixYd3, unit: "cu yd",
          ...(readyMixYd3 > 0 && readyMixYd3 < 1 ? { note: "Under 1 cu yd: most plants add a short-load fee. Ask yours." } : {}) }
      : { priceKey: `concrete_bag_${input.bagSize}`, name: `Concrete mix ${input.bagSize} lb bags`, qty: bags, unit: "bag" };

  return {
    slabFt3, holesFt3, totalFt3, yd3, bags, readyMixYd3,
    stats: [
      { label: "Slab volume", value: `${fmt(slabFt3, 2)} cu ft` },
      { label: "Post holes volume", value: `${fmt(holesFt3, 2)} cu ft` },
      { label: "Total with waste", value: `${fmt(roundTo(totalFt3, 2), 2)} cu ft` },
      { label: "Total in yards", value: `${fmt(yd3, 2)} cu yd` },
      input.buyAs === "readymix"
        ? { label: `Or in ${input.bagSize} lb bags`, value: `${bags} bags` }
        : { label: "Or ready-mix", value: `${fmt(readyMixYd3, 2)} cu yd` },
    ],
    lines: [line],
  };
}
