/** Biggest number any input can be; stops typos like 1e308 turning into Infinity. */
export const MAX_INPUT = 1e8;

/** Treat NaN / Infinity / negative inputs as 0 (and cap huge ones) so a half-typed form never breaks the math. */
export function n(x: unknown): number {
  const v = typeof x === "number" ? x : parseFloat(String(x ?? ""));
  return Number.isFinite(v) && v > 0 ? Math.min(v, MAX_INPUT) : 0;
}

/**
 * Round UP to a whole unit. A tiny tolerance stops floating-point noise
 * (e.g. 20.000000000004) from buying an extra unit.
 */
export function ceilUp(x: number): number {
  if (!Number.isFinite(x) || x <= 0) return 0;
  return Math.ceil(x - 1e-9);
}

/** Round UP to the nearest `step` (e.g. 0.25 yd for ready-mix). */
export function ceilToStep(x: number, step: number): number {
  if (step <= 0) return x;
  return Math.round(ceilUp(x / step) * step * 1e6) / 1e6;
}

export function roundTo(x: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round((x + Number.EPSILON) * f) / f;
}

export function fmt(x: number, decimals = 0): string {
  return roundTo(x, decimals).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
