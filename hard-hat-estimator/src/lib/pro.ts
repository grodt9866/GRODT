"use client";
/**
 * "Pro" plan structure. v1 has no accounts or payments, so ENFORCE_PRO is false
 * and everyone gets every feature. In v2: sign-in + Stripe subscription sets
 * `plan`, flip ENFORCE_PRO to true, and the gates below start working.
 */
import { useStored } from "./storage";

export const ENFORCE_PRO = false;

export type Plan = "free" | "pro";
/**
 * Owner decision (docs/owner-decisions.md): free covers every calculator, DIY jobs,
 * up to FREE_JOB_LIMIT contractor jobs, quote PDFs (with the "Made with" footer) and
 * every export. Pro covers running the business and getting paid.
 */
export type Feature = "unlimitedJobs" | "brandedQuotes" | "changeOrders" | "paymentSchedule" | "laborSubs" | "priceImport" | "openJobs";

const PRO_FEATURES: Feature[] = ["unlimitedJobs", "brandedQuotes", "changeOrders", "paymentSchedule", "laborSubs", "priceImport", "openJobs"];

/** Contractor (non-DIY) jobs a free plan can keep at once. */
export const FREE_JOB_LIMIT = 3;

export function canUse(feature: Feature, plan: Plan): boolean {
  if (!ENFORCE_PRO) return true;
  return plan === "pro" || !PRO_FEATURES.includes(feature);
}

export function usePlan() {
  // v2: replace with the signed-in user's subscription status from the server.
  const [plan] = useStored<Plan>("plan", "free");
  return {
    plan,
    can: (f: Feature) => canUse(f, plan),
    /** Whether another contractor job can be created, given how many there are now. */
    canAddJob: (contractorJobs: number) => canUse("unlimitedJobs", plan) || contractorJobs < FREE_JOB_LIMIT,
  };
}
