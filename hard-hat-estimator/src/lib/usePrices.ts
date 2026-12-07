"use client";
import { EXAMPLE_PRICES } from "./prices";
import { useStored } from "./storage";
import type { PriceBook } from "./calc/pricing";

/** Sample prices moved up or down by a factor (1 = as shipped), rounded to cents. They stay samples. */
export function scaledSamples(factor: number): PriceBook {
  const f = Number.isFinite(factor) && factor > 0 ? factor : 1;
  return Object.fromEntries(Object.entries(EXAMPLE_PRICES).map(([k, v]) => [k, Math.round(v * f * 100) / 100]));
}

/** User prices, falling back to (optionally scaled) sample prices for anything not entered. */
export function usePrices() {
  const [custom, setCustom, loaded] = useStored<PriceBook>("prices", {});
  const [sampleFactor, setSampleFactor] = useStored<number>("sample-adjust", 1);
  const samples = scaledSamples(sampleFactor);
  const prices: PriceBook = { ...samples, ...custom };
  const usingExamples = Object.keys(EXAMPLE_PRICES).some((k) => custom[k] === undefined);
  /** True when any of these price keys still uses a sample price (only the materials in play count). */
  const samplesFor = (keys: Iterable<string>) => [...keys].some((k) => k in EXAMPLE_PRICES && custom[k] === undefined);
  return { prices, samples, custom, setCustom, sampleFactor, setSampleFactor, usingExamples, samplesFor, loaded };
}
