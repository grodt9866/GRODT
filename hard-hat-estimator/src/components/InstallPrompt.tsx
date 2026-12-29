"use client";
import { useEffect, useState } from "react";
import { useJobs } from "@/lib/jobs";
import { useStored } from "@/lib/storage";
import { Close, Copy, Download, Share } from "./icons";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * Two nudges that keep people's jobs safe:
 * - inside Instagram/TikTok/Facebook's in-app browser: "open in your real browser" (in-app storage gets wiped);
 * - after the first saved job: "add to home screen" (Android prompt, or iPhone Share → Add to Home Screen steps).
 */
export default function InstallPrompt() {
  const { jobs, loaded } = useJobs();
  // A dismiss hides the card for 14 days, not forever.
  const [dismissedAt, setDismissedAt, ready] = useStored<number | boolean>("install-dismissed", false);
  const dismissed = typeof dismissedAt === "number" && Date.now() - dismissedAt < 14 * 864e5;
  const setDismissed = () => setDismissedAt(Date.now());
  const [bip, setBip] = useState<BIPEvent | null>(null);
  const [env, setEnv] = useState<{ standalone: boolean; ios: boolean; inApp: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setEnv({
      standalone: matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true,
      ios: /iPhone|iPad|iPod/.test(ua),
      inApp: /Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview/i.test(ua),
    });
    const onBip = (e: Event) => { e.preventDefault(); setBip(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", onBip);
    return () => window.removeEventListener("beforeinstallprompt", onBip);
  }, []);

  if (!env || !ready || !loaded || env.standalone) return null;
  const card = "relative rounded-2xl border border-hat bg-hat/10 p-4 pr-12";
  const close = (
    <button aria-label="Dismiss" onClick={() => setDismissed()} className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full text-mute active:bg-surface-2">
      <Close className="h-5 w-5" />
    </button>
  );

  if (env.inApp) {
    return (
      <div className={card}>
        <p className="font-bold">Open this in {env.ios ? "Safari" : "Chrome"} to keep your jobs</p>
        <p className="mt-1 text-sm text-mute">This in-app browser can wipe saved jobs. Tap ••• and choose “Open in {env.ios ? "external browser" : "Chrome"}”, or copy the link.</p>
        <button className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-hat px-4 font-semibold text-black active:bg-hat-dark"
          onClick={() => navigator.clipboard?.writeText(location.href).then(() => setCopied(true))}>
          <Copy className="h-4 w-4" />{copied ? "Link copied" : "Copy link"}
        </button>
      </div>
    );
  }

  if (dismissed || jobs.length === 0 || (!bip && !env.ios)) return null;
  return (
    <div className={card}>
      {close}
      <p className="font-bold">Put Hard Hat Estimator on your home screen</p>
      {bip ? (
        <>
          <p className="mt-1 text-sm text-mute">Opens like an app and works with no signal.</p>
          <button className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-hat px-4 font-semibold text-black active:bg-hat-dark"
            onClick={async () => { await bip.prompt(); await bip.userChoice; setBip(null); setDismissed(); }}>
            <Download className="h-4 w-4" />Install app
          </button>
        </>
      ) : (
        <p className="mt-1 text-sm text-mute">Tap <Share className="inline h-4 w-4 align-[-2px]" aria-label="Share" /> in Safari, then <b>Add to Home Screen</b>. It opens like an app and works with no signal. The home-screen app keeps its own copy of your data, so use <b>My Jobs → Back up</b> here, then <b>Restore</b> in the app to bring your jobs across.</p>
      )}
    </div>
  );
}
