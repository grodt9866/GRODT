"use client";
/**
 * "Pro" plan structure. v1 has no accounts or payments, so ENFORCE_PRO is false
 * and everyone gets every feature. In v2: sign-in + Stripe subscription sets
 * `plan`, flip ENFORCE_PRO to true, and the gates below start working.
 */
import { useStored } from "./storage";

export const ENFORCE_PRO = false;

export type Plan = "free" | "pro";
export type Feature = "saveJobs" | "pdfQuotes";

const PRO_FEATURES: Feature[] = ["saveJobs", "pdfQuotes"];

export function canUse(feature: Feature, plan: Plan): boolean {
  if (!ENFORCE_PRO) return true;
  return plan === "pro" || !PRO_FEATURES.includes(feature);
}

export function usePlan() {
  // v2: replace with the signed-in user's subscription status from the server.
  const [plan] = useStored<Plan>("plan", "free");
  return { plan, can: (f: Feature) => canUse(f, plan) };
}
