"use client";
import { useEffect, useState } from "react";

/**
 * Registers the offline service worker (production builds only), shows "Update ready" when a new
 * version is waiting, and a small banner while the phone is offline.
 */
export default function ServiceWorker() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    // Reload only after the user tapped "Update" (the first install also changes the controller).
    const onChange = () => { if (sessionStorage.getItem("hh-sw-update") === "1") { sessionStorage.removeItem("hh-sw-update"); window.location.reload(); } };
    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` });
        const watch = (w: ServiceWorker | null) => {
          if (!w) return;
          const check = () => { if (w.state === "installed" && navigator.serviceWorker.controller) setWaiting(w); };
          check();
          w.addEventListener("statechange", check);
        };
        watch(reg.waiting);
        reg.addEventListener("updatefound", () => watch(reg.installing));
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
      } catch (e) {
        console.warn("SW registration failed", e);
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    // Let the first screen finish loading before caching the rest for offline.
    if (document.readyState === "complete") setTimeout(register, 1500);
    else window.addEventListener("load", () => setTimeout(register, 1500), { once: true });
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onChange);
  }, []);

  return (
    <>
      {offline && (
        <div role="status" className="fixed inset-x-0 top-[env(safe-area-inset-top)] z-[70] flex justify-center px-4 pt-2">
          <div className="rounded-full bg-fg px-4 py-1.5 text-xs font-semibold text-ink shadow-lg">Offline. Your jobs and calculators still work.</div>
        </div>
      )}
      {waiting && (
        <div className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-[65] flex justify-center px-4">
          <div role="status" className="flex items-center gap-3 rounded-2xl bg-fg py-2 pl-4 pr-2 text-sm font-semibold text-ink shadow-2xl">
            A new version is ready.
            <button type="button" className="h-10 rounded-xl bg-hat px-4 font-semibold text-black" onClick={() => { sessionStorage.setItem("hh-sw-update", "1"); waiting.postMessage({ type: "SKIP_WAITING" }); }}>Update</button>
          </div>
        </div>
      )}
    </>
  );
}
