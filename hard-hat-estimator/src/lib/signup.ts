/**
 * Email sign-ups (Pro waitlist, new-lead alerts) through Buttondown, and the
 * site's analytics and search verification. Every value is public (it ends up
 * in the page anyway), so it's set by repo variables at build time; empty
 * means "not set up yet" and the app falls back to Instagram DM / feeds.
 */
import { BASE_PATH } from "./brand";

export const SIGNUP = {
  /** Buttondown username (buttondown.com/<username>). Empty = no email forms yet. */
  buttondownUser: process.env.NEXT_PUBLIC_BUTTONDOWN_USER || "",
  /**
   * "1" once Buttondown's Tagging & segmentation add-on is on. Without tags the
   * waitlist and lead alerts would share one undivided list, so the alerts form
   * only appears with tags on (feeds work either way).
   */
  tagging: process.env.NEXT_PUBLIC_BUTTONDOWN_TAGS === "1",
};

export const ANALYTICS = {
  /** Cloudflare Web Analytics site token (cookieless). Empty = no analytics. */
  cloudflareToken: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN || "",
  /** Google Search Console HTML-tag verification code (the content="…" value only). */
  googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
};

/** Tag names. scripts/alerts-core.mjs and scripts/send-lead-alerts.mjs use the same ones. */
export const WAITLIST_TAG = "pro-waitlist";
export const ALERT_TAG = "lead-alerts";
export const cityTag = (city: string) => `city-${city}`;
export const tradeTag = (trade: string) => `trade-${trade}`;

export const buttondownAction = (user: string) => `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(user)}`;

/** Tags for a lead-alert sign-up: the alerts tag, the city, and each chosen trade. */
export function alertTags(city: string, trades: string[]): string[] {
  return [ALERT_TAG, cityTag(city), ...[...new Set(trades)].map(tradeTag)];
}

/** A plausible email address: enough to catch typos before leaving the app; Buttondown checks the rest. */
export const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Public Atom feed of new jobs for a city, or one trade in it. Matches feedName() in scripts/alerts-core.mjs. */
export const feedPath = (city: string, trade?: string) => `${BASE_PATH}/data/leads/feeds/${trade ? `${city}-${trade}` : city}.xml`;

/** Trades the Open jobs lists tag, in the app's words. Same as TRADE_LABEL in scripts/alerts-core.mjs. */
export const LEAD_TRADES = { drywall: "Drywall & interiors", paint: "Paint", concrete: "Concrete", roofing: "Roofing", facade: "Facade & masonry" } as const;
export type LeadTrade = keyof typeof LEAD_TRADES;
