"use client";
import { useEffect, useMemo, useState } from "react";
import { DIRECTORY } from "./brand";
import { parseCSV, rowsToPros } from "./directory";
import { useStored } from "./storage";
import { CLOUD_URL, cloudEnabled } from "./cloud/api";
import { listingToPro, type CloudListing } from "./subs";

/** Local pros from the published sheet plus approved marketplace listings, cached for offline use. */
type Cache = { at: string; csv: string };
type MarketCache = { at: string; listings: CloudListing[] };
type Status = "idle" | "loading" | "ok" | "offline";

export function useDirectory() {
  const [cache, setCache, loaded] = useStored<Cache | null>("directory-cache", null);
  const [market, setMarket, marketLoaded] = useStored<MarketCache | null>("market-cache", null);
  const [sheetStatus, setSheetStatus] = useState<Status>("idle");
  const [marketStatus, setMarketStatus] = useState<Status>("idle");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!DIRECTORY.csvUrl || !loaded) return;
    setSheetStatus("loading");
    fetch(DIRECTORY.csvUrl, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((csv) => {
        if (csv.length > 500_000) throw new Error("directory too large");
        // A Google sign-in or error page comes back as HTML: keep the last good list instead of caching it.
        if (/^\s*</.test(csv)) throw new Error("not a CSV");
        setCache({ at: new Date().toISOString(), csv }); setSheetStatus("ok"); })
      .catch(() => setSheetStatus("offline"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  useEffect(() => {
    if (!cloudEnabled || !marketLoaded) return;
    setMarketStatus("loading");
    import("./cloud/subsApi").then(({ subsApi }) => subsApi.browse())
      .then((listings) => { setMarket({ at: new Date().toISOString(), listings: Array.isArray(listings) ? listings : [] }); setMarketStatus("ok"); })
      .catch(() => setMarketStatus("offline"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketLoaded, tick]);

  const pros = useMemo(() => [
    ...(market ? market.listings.map((l) => listingToPro(l, CLOUD_URL)) : []),
    ...(cache ? rowsToPros(parseCSV(cache.csv)) : []),
  ], [cache, market]);

  const statuses = [DIRECTORY.csvUrl ? sheetStatus : null, cloudEnabled ? marketStatus : null].filter(Boolean) as Status[];
  const status: Status = statuses.includes("loading") ? "loading" : statuses.length && statuses.every((s) => s === "offline") ? "offline" : statuses.includes("ok") ? "ok" : "idle";
  const cachedAt = [cache?.at, market?.at].filter(Boolean).sort()[0];
  return { pros, status, cachedAt, loaded: loaded && marketLoaded, reload: () => setTick((t) => t + 1) };
}
