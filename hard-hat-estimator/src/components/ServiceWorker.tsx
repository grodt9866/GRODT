"use client";
import { useEffect } from "react";

/** Registers the offline service worker in production builds only. */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    const register = () => navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch((e) => console.warn("SW registration failed", e));
    // Let the first screen finish loading before caching the rest for offline.
    if (document.readyState === "complete") setTimeout(register, 1500);
    else window.addEventListener("load", () => setTimeout(register, 1500), { once: true });
  }, []);
  return null;
}
