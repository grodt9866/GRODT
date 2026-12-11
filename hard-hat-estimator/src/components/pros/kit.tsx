"use client";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import type { Pro } from "@/lib/directory";
import { useStored } from "@/lib/storage";
import { availabilityLabel } from "@/lib/subs";
import { CALC_ICONS, Heart, Pin, Star, Users } from "@/components/icons";

/** Pros saved with the heart, on this device. */
export function useSaved() {
  const [saved, setSaved] = useStored<string[]>("pros-saved", []);
  const toggle = (id: string) => setSaved(saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]);
  return { saved, toggle, isSaved: (id: string) => saved.includes(id) };
}

export function SaveHeart({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { isSaved, toggle } = useSaved();
  const on = isSaved(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm active:scale-95 ${className}`}>
      <Heart className={`h-5 w-5 ${on ? "fill-[#ff4d5e] text-[#ff4d5e]" : ""}`} />
    </button>
  );
}

const TRADE_ICON: Record<string, (p: { className?: string }) => ReactNode> = {
  Drywall: CALC_ICONS.drywall, Painting: CALC_ICONS.paint, Concrete: CALC_ICONS.concrete, Framing: CALC_ICONS.framing, Roofing: CALC_ICONS.roofing,
};
export const tradeIcon = (t: string) => TRADE_ICON[t] ?? Users;

/** Photos as a swipeable strip with dots; a plain cover with the first trade's icon when there are none. */
export function Cover({ p, tall = false, rounded = "rounded-2xl" }: { p: Pro; tall?: boolean; rounded?: string }) {
  const photos = p.photos ?? [];
  const [at, setAt] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const ratio = tall ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[4/3]";
  if (!photos.length) {
    const Icon = tradeIcon(p.trades[0] ?? "");
    return (
      <div className={`relative ${ratio} ${rounded} overflow-hidden bg-hat text-[#111]`}>
        <div className="hazard absolute inset-x-0 bottom-0 h-3 opacity-90" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <Icon className="h-12 w-12 opacity-80" />
          <span className="display max-w-[85%] truncate text-2xl leading-none">{p.business}</span>
        </div>
      </div>
    );
  }
  const go = (i: number) => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior: "smooth" });
  return (
    <div className={`group relative ${ratio} ${rounded} overflow-hidden bg-surface-2`}>
      <div ref={strip} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {photos.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt={i === 0 ? `${p.business} work photo` : ""} loading="lazy" decoding="async"
            className="h-full w-full shrink-0 snap-center object-cover" />
        ))}
      </div>
      {photos.length > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
            {photos.map((src, i) => <span key={src} className={`h-1.5 w-1.5 rounded-full ${i === at ? "bg-white" : "bg-white/55"}`} />)}
          </div>
          {at > 0 && <button type="button" aria-label="Previous photo" onClick={(e) => { e.preventDefault(); go(at - 1); }}
            className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black shadow group-hover:flex">‹</button>}
          {at < photos.length - 1 && <button type="button" aria-label="Next photo" onClick={(e) => { e.preventDefault(); go(at + 1); }}
            className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black shadow group-hover:flex">›</button>}
        </>
      )}
    </div>
  );
}

export function Rating({ p, big = false }: { p: Pick<Pro, "rating" | "reviews" | "source">; big?: boolean }) {
  if (p.source !== "listing") return null;
  if (!p.reviews) return <span className={`${big ? "text-base" : "text-sm"} font-semibold`}>New</span>;
  return (
    <span className={`inline-flex items-center gap-1 ${big ? "text-base" : "text-sm"} font-semibold`}>
      <Star className="h-4 w-4 fill-current" />{(p.rating ?? 0).toFixed(1)}<span className="font-normal text-mute">({p.reviews})</span>
    </span>
  );
}

export function AvailBadge({ p }: { p: Pro }) {
  const label = availabilityLabel(p);
  if (!label) return null;
  const tone = p.availability === "booked" ? "bg-white text-[#555]" : "bg-white text-[#111]";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${tone}`}>{label}</span>;
}

export const placeOf = (p: Pick<Pro, "city" | "state">) => [p.city, p.state].filter(Boolean).join(", ");

/** One result in the browse grid. The whole card opens the profile. */
export function ListingCard({ p }: { p: Pro }) {
  const facts = [p.crew ? `Crew of ${p.crew}` : "", p.years ? `${p.years} yrs` : "", p.license ? "Licensed" : "", p.insured ? "Insured" : ""].filter(Boolean);
  return (
    <li className="relative">
      <Link href={`/pros/view?id=${encodeURIComponent(p.id)}`} className="block rounded-2xl outline-offset-4 active:opacity-90">
        <Cover p={p} />
        <div className="mt-2.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate font-bold">{p.business}</div>
            <div className="flex items-center gap-1 truncate text-sm text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{p.trades.slice(0, 2).join(" · ")}{p.trades.length > 2 ? ` +${p.trades.length - 2}` : ""} · {placeOf(p)}</div>
            {facts.length > 0 && <div className="truncate text-sm text-subtle">{facts.join(" · ")}</div>}
            {p.rate && <div className="mt-0.5 truncate text-sm"><span className="font-semibold">{p.rate}</span></div>}
          </div>
          <div className="shrink-0 pt-0.5"><Rating p={p} /></div>
        </div>
      </Link>
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
        <div className="flex flex-col items-start gap-1.5">
          {p.featured && <span className="rounded-full bg-hat px-2.5 py-1 text-xs font-extrabold text-black shadow-sm">FEATURED</span>}
          <AvailBadge p={p} />
        </div>
        <SaveHeart id={p.id} name={p.business} className="pointer-events-auto" />
      </div>
    </li>
  );
}
