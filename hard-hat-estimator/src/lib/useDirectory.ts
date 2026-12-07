"use client";
import { useEffect, useMemo, useState } from "react";
import { DIRECTORY } from "./brand";
import { parseCSV, rowsToPros } from "./directory";
import { useStored } from "./storage";

/** Local pros from the published sheet, cached for offline use. */
type Cache = { at: string; csv: string };

export function useDirectory() {
  const [cache, setCache, loaded] = useStored<Cache | null>("directory-cache", null);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "offline">("idle");
  useEffect(() => {
    if (!DIRECTORY.csvUrl || !loaded) return;
    setStatus("loading");
    fetch(DIRECTORY.csvUrl, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((csv) => {
        if (csv.length > 500_000) throw new Error("directory too large");
        // A Google sign-in or error page comes back as HTML: keep the last good list instead of caching it.
        if (/^\s*</.test(csv)) throw new Error("not a CSV");
        setCache({ at: new Date().toISOString(), csv }); setStatus("ok"); })
      .catch(() => setStatus("offline"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  const pros = useMemo(() => (cache ? rowsToPros(parseCSV(cache.csv)) : []), [cache]);
  return { pros, status, cachedAt: cache?.at, loaded };
}

