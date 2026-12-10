"use client";
import { useStored } from "./storage";

export interface BusinessInfo {
  name: string;
  phone: string;
  email: string;
  license: string;
  /** How clients pay (Zelle, check, Venmo…), printed on quotes. Optional. */
  payInfo?: string;
  /** Standard exclusions every new job starts with (one per line). */
  exclusions?: string;
  /** Small logo as a data URL (resized on upload). */
  logo: string;
}

export const EMPTY_BUSINESS: BusinessInfo = { name: "", phone: "", email: "", license: "", logo: "" };

export function useBusiness() {
  return useStored<BusinessInfo>("business", EMPTY_BUSINESS);
}
