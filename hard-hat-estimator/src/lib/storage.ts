"use client";
/**
 * Browser storage for v1 (no backend). Everything goes through this file, so v2
 * can swap localStorage for an API + accounts without touching screens.
 */
import { useCallback, useEffect, useState } from "react";

const PREFIX = "hh:";

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

let askedPersist = false;

export function writeJSON<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("hh-storage", { detail: key }));
    // Ask the browser not to clear saved jobs under storage pressure (once).
    if (key === "jobs" && !askedPersist) { askedPersist = true; navigator.storage?.persist?.().catch(() => {}); }
  } catch (e) {
    console.warn("Could not save", key, e);
    alert("Couldn't save. This device's storage for the app may be full: back up your jobs, then delete old ones.");
  }
}

/**
 * useState that is saved in the browser. `loaded` is false during the first
 * render (static HTML) so screens can avoid flashing defaults.
 */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setValue(readJSON(key, fallback));
    setLoaded(true);
    const onChange = (e: Event) => {
      if ((e as CustomEvent).detail === key) setValue(readJSON(key, fallback));
    };
    window.addEventListener("hh-storage", onChange);
    return () => window.removeEventListener("hh-storage", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
        writeJSON(key, next);
        return next;
      });
    },
    [key],
  );

  return [value, set, loaded];
}
