/** Shared types for every calculator. Pure data — no React, no browser APIs. */

/** One editable "rule of thumb" constant, with where it comes from. */
export interface RuleDef {
  key: string;
  label: string;
  unit: string;
  value: number;
  source: string;
}

export type Rules = Record<string, number>;

/** A line on the "what to buy" list. `priceKey` links to the Prices screen. */
export interface MaterialLine {
  priceKey: string;
  name: string;
  qty: number;
  unit: string;
  note?: string;
  /** Set when the quantity was changed by hand on a job: what the calculator worked out. */
  calcQty?: number;
}

export interface Stat {
  label: string;
  value: string;
}

export interface CalcResult {
  lines: MaterialLine[];
  stats: Stat[];
}

export function ruleDefaults(defs: RuleDef[]): Rules {
  return Object.fromEntries(defs.map((d) => [d.key, d.value]));
}
