"use client";
import Link from "next/link";
import { AMAZON_DISCLOSURE, BRAND, TOOLS, VIDEOS, amazonSearchUrl } from "@/lib/brand";
import type { CalculatorId } from "@/lib/jobs";
import { Card, Label } from "./ui";
import { ChevronRight } from "./icons";

/** The yellow hard hat from the Hard Hat Facts "Gear We Use" page. */
export function BrandHat({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 96" aria-hidden="true">
      <ellipse cx="60" cy="84" rx="56" ry="8" fill="#111" opacity=".25" />
      <path d="M14 76 Q14 28 60 24 Q106 28 106 76 Z" fill="#111" />
      <path d="M18 74 Q20 32 60 28 Q100 32 102 74 Z" fill="#ffd23f" />
      <path d="M52 28 Q60 22 68 28 L66 72 L54 72 Z" fill="#e0a400" />
      <path d="M30 44 Q40 34 52 32" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7" />
      <rect x="4" y="72" width="112" height="12" rx="6" fill="#111" />
      <rect x="8" y="73" width="104" height="8" rx="4" fill="#e0a400" />
    </svg>
  );
}

export function HandlePill({ className = "" }: { className?: string }) {
  return (
    <a href={BRAND.socials.instagram} target="_blank" rel="noopener"
      className={`inline-block rounded-full bg-[#111] px-3 py-1.5 text-[15px] font-extrabold text-hat no-underline ${className}`}>
      {BRAND.handle}
    </a>
  );
}

/** Affiliate tools for this trade — same Amazon links and disclosure as the Gear page. */
export function ToolsCard({ id, materials = [] }: { id: CalculatorId; materials?: string[] }) {
  // Search terms for the shopping list: drop sizes in brackets, e.g. "Drywall (10 ft pieces)".
  const shop = [...new Set(materials.map((m) => m.replace(/\s*\(.*?\)\s*/g, " ").trim()).filter(Boolean))];
  return (
    <Card flush>
      <div className="px-4 pt-4">
        <Label right={<span className="rounded-md bg-hat px-2 py-0.5 text-xs font-extrabold text-black">Gear we use</span>}>Tools for this job</Label>
        <p className="-mt-1 pb-3 text-[13px] text-mute">Affiliate links: we earn from qualifying Amazon purchases.</p>
      </div>
      {shop.length > 0 && (
        <div className="border-t border-line px-4 py-3">
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-mute">Shop this list</div>
          <div className="flex flex-wrap gap-2">
            {shop.map((m) => (
              <a key={m} href={amazonSearchUrl(m)} target="_blank" rel="nofollow sponsored noopener"
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface-2 px-3 text-[13px] font-semibold active:bg-ink">
                {m} ›
              </a>
            ))}
          </div>
        </div>
      )}
      <ul className="border-t border-line">
        {TOOLS[id].map((t) => (
          <li key={t.name} className="border-b border-line last:border-b-0">
            <a href={amazonSearchUrl(t.query)} target="_blank" rel="nofollow sponsored noopener"
              className="flex min-h-14 items-center gap-3 px-4 py-2.5 active:bg-surface-2">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{t.name}</span>
                <span className="block text-[13px] text-mute">{t.why}</span>
              </span>
              <span className="shrink-0 rounded-full border border-fg/25 px-3 py-1.5 text-[13px] font-bold text-fg">Amazon ›</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="border-t border-line px-4 py-3 text-[13px] text-mute">
        {AMAZON_DISCLOSURE} Buying through these links costs you nothing extra and helps keep the videos coming.
      </p>
    </Card>
  );
}

export function VideosCard({ id }: { id: CalculatorId }) {
  const vids = VIDEOS[id].length ? VIDEOS[id] : [{ title: "More job-site tips on our YouTube", url: BRAND.socials.youtube }];
  return (
    <Card flush>
      <div className="px-4 pt-4"><Label>Watch how</Label></div>
      <ul className="border-t border-line">
        {vids.map((v) => (
          <li key={v.url} className="border-b border-line last:border-b-0">
            <a href={v.url} target="_blank" rel="noopener" className="flex min-h-14 items-center gap-3 px-4 py-2.5 active:bg-surface-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-hat text-black">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
              </span>
              <span className="flex-1 font-semibold">{v.title}</span>
              <ChevronRight className="h-4 w-4 text-subtle" />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function BrandFooter() {
  const link = "inline-flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-bold active:bg-surface-2";
  return (
    <footer className="px-2 py-8 text-center">
      <p className="text-sm font-semibold">{BRAND.followLine}</p>
      <div className="mt-3 flex justify-center gap-2">
        <a className={link} href={BRAND.socials.instagram} target="_blank" rel="noopener">Instagram</a>
        <a className={link} href={BRAND.socials.tiktok} target="_blank" rel="noopener">TikTok</a>
        <a className={link} href={BRAND.socials.youtube} target="_blank" rel="noopener">YouTube</a>
      </div>
      <p className="mt-4 text-xs text-subtle">
        Made by Hard Hat Facts · <Link href="/bids/" className="underline underline-offset-2">Public bids by state</Link> · <Link href="/leads/" className="underline underline-offset-2">Open jobs in NYC</Link> · <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
      </p>
    </footer>
  );
}
