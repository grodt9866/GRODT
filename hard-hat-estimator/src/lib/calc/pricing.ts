import type { MaterialLine } from "./types";
import { n } from "./util";

export type PriceBook = Record<string, number>;

export interface PricedLine extends MaterialLine {
  unitPrice: number;
  cost: number;
}

export function priceLines(lines: MaterialLine[], prices: PriceBook): { lines: PricedLine[]; total: number } {
  const priced = lines.map((l) => {
    const unitPrice = n(prices[l.priceKey]);
    return { ...l, unitPrice, cost: Math.round(l.qty * unitPrice * 100) / 100 };
  });
  return { lines: priced, total: Math.round(priced.reduce((s, l) => s + l.cost, 0) * 100) / 100 };
}
