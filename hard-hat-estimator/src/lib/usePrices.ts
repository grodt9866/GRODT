"use client";
import { EXAMPLE_PRICES } from "./prices";
import { useStored } from "./storage";
import type { PriceBook } from "./calc/pricing";

/** User prices, falling back to example prices for anything not entered. */
export function usePrices() {
  const [custom, setCustom, loaded] = useStored<PriceBook>("prices", {});
  const prices: PriceBook = { ...EXAMPLE_PRICES, ...custom };
  const usingExamples = Object.keys(EXAMPLE_PRICES).some((k) => custom[k] === undefined);
  return { prices, custom, setCustom, usingExamples, loaded };
}
