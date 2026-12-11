"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Briefcase, Building, Check, Clipboard, ChevronDown, ChevronLeft, Close, Grid, Info, Minus, Plus, Tag, Users } from "./icons";
import { tabsFor, useProfile, type TabId } from "@/lib/profile";

/* ---------- Layout ---------- */

export function TopBar({ title, back = "/", action }: { title: string; back?: string | null; action?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-ink/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="flex h-14 items-center gap-1 px-2">
        {back !== null ? (
          <Link href={back} aria-label="Back" className="flex h-11 w-11 items-center justify-center rounded-full text-fg active:bg-surface-2">
            <ChevronLeft className="h-6 w-6" />
          </Link>
        ) : <span className="w-2" />}
        <h1 className="flex-1 truncate text-[22px] leading-none">{title}</h1>
        {action}
      </div>
    </header>
  );
}

export function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full text-mute active:bg-surface-2 active:text-fg">
      {children}
    </button>
  );
}

export function Page({ children, bottom = "tabs" }: { children: ReactNode; bottom?: "tabs" | "bar" | "none" }) {
  const pad = bottom === "none" ? "pb-6" : "pb-[calc(7rem+env(safe-area-inset-bottom))]";
  return <main id="main" tabIndex={-1} className={`flex flex-col gap-4 px-4 pt-4 outline-none ${pad}`}>{children}</main>;
}

export function Card({ children, className = "", flush = false, id }: { children: ReactNode; className?: string; flush?: boolean; id?: string }) {
  return <section id={id} className={`scroll-mt-20 rounded-2xl border border-line bg-surface ${flush ? "" : "p-4"} ${className}`}>{children}</section>;
}

export function Label({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">{children}</h2>
      {right}
    </div>
  );
}

/** A card that folds to one line (title + summary), so long screens stay scannable. */
export function Section({ title, summary, defaultOpen = false, id, children }: {
  title: string; summary?: ReactNode; defaultOpen?: boolean; id?: string; children: ReactNode;
}) {
  // Track open state so React never snaps a section shut that the user (or a jump link) opened.
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);
  return (
    <details id={id} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="group scroll-mt-20 rounded-2xl border border-line bg-surface">
      <summary className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-4 py-3">
        <h2 className="flex-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">{title}</h2>
        {summary !== undefined && <span className="tnum text-sm font-semibold text-fg">{summary}</span>}
        <ChevronDown className="h-5 w-5 shrink-0 text-subtle transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

/** Kept for older imports. */
export const SectionTitle = Label;

const TABS: Record<TabId, { href: string; label: string; icon: typeof Grid }> = {
  estimate: { href: "/", label: "Estimate", icon: Grid },
  jobs: { href: "/jobs", label: "Jobs", icon: Briefcase },
  leads: { href: "/leads", label: "Leads", icon: Building },
  bids: { href: "/bids", label: "Bids", icon: Clipboard },
  pros: { href: "/pros", label: "Pros", icon: Users },
  prices: { href: "/prices", label: "Prices", icon: Tag },
};

export function TabBar() {
  const path = usePathname().replace(/\/$/, "") || "/";
  // Tabs follow the role picked at setup; until it loads, the default set (same as the static HTML).
  const { profile } = useProfile();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {tabsFor(profile?.role).map((t) => TABS[t]).map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? "text-hat-ink" : "text-subtle active:text-fg"}`}>
              <Icon className="h-6 w-6" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Sticky action bar at the bottom of a working screen (total + main action). */
export function BottomBar({ label, value, sub, children }: { label: string; value: string; sub?: string; children: ReactNode }) {
  // Announce the total once typing settles, not on every keystroke.
  const [spoken, setSpoken] = useState(value);
  useEffect(() => { const t = setTimeout(() => setSpoken(value), 900); return () => clearTimeout(t); }, [value]);
  return (
    <div className="hazard-top fixed inset-x-0 bottom-0 z-30 bg-[#0E0E0E] pb-[env(safe-area-inset-bottom)] text-white">
      <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold uppercase tracking-[0.06em] text-[#C6C2B8]">{label}</div>
          <div className="display tnum truncate text-[28px] leading-tight text-hat" aria-hidden>{value}</div>
          {sub && <div className="tnum truncate text-xs text-[#C6C2B8]">{sub}</div>}
          <span role="status" className="sr-only">{`${label}: ${spoken}`}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Controls ---------- */

export function Button({
  children, onClick, variant = "primary", className = "", type = "button", disabled, size = "lg",
}: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger"; className?: string;
  type?: "button" | "submit"; disabled?: boolean; size?: "md" | "lg";
}) {
  const styles = {
    primary: "bg-hat text-black active:bg-hat-dark",
    secondary: "border border-line bg-surface-2 text-fg active:bg-line",
    ghost: "text-mute active:bg-surface-2",
    danger: "text-bad active:bg-bad/10",
  }[variant];
  const h = size === "lg" ? "h-14 px-5 text-base" : "h-11 px-4 text-[15px]";
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-40 [&>svg]:shrink-0 ${h} ${styles} ${className}`}>
      {children}
    </button>
  );
}

const fieldBox = "field-focus flex items-stretch overflow-hidden rounded-xl border border-line bg-ink transition";

function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[13px] font-medium text-mute">{children}</span>;
}

/** Numeric field that keeps what the user types (so "1." or "" work). */
export function NumberField({
  label, value, onChange, unit, prefix, step = 1, stepper = false, placeholder, compact = false, hideLabel = false, onBlur, hint,
}: {
  label: string; value: string; onChange: (v: string) => void; unit?: string; prefix?: string; step?: number;
  stepper?: boolean; placeholder?: string; compact?: boolean; hideLabel?: boolean; onBlur?: () => void; hint?: string;
}) {
  const hintId = useId();
  const bump = (d: number) => onChange(String(Math.max(0, Math.round(((parseFloat(value) || 0) + d) * 1000) / 1000)));
  const input = (
    <div className={`${fieldBox} ${compact ? "h-11" : "h-14"}`}>
      {stepper && (
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => bump(-step)}
          className="flex w-12 shrink-0 items-center justify-center border-r border-line text-mute active:bg-surface-2 active:text-fg">
          <Minus className="h-5 w-5" />
        </button>
      )}
      {prefix && <span className="flex items-center pl-3 text-subtle">{prefix}</span>}
      <input
        type="number" inputMode="decimal" min={0} step="any" value={value} placeholder={placeholder ?? "0"}
        aria-label={unit && !label.includes(unit) ? `${label} (${unit})` : label} onChange={(e) => onChange(e.target.value)} onFocus={(e) => e.target.select()}
        onBlur={onBlur} aria-describedby={hint ? hintId : undefined}
        className={`tnum w-full min-w-0 bg-transparent font-semibold text-fg outline-none placeholder:font-normal placeholder:text-subtle
          ${compact ? "px-2 text-base" : "px-3 text-lg"} ${stepper ? "text-center" : ""} ${prefix ? "pl-1" : ""}`}
      />
      {unit && !stepper && <span className="flex items-center whitespace-nowrap pr-3 text-[13px] text-subtle">{unit}</span>}
      {stepper && (
        <button type="button" aria-label={`Increase ${label}`} onClick={() => bump(step)}
          className="flex w-12 shrink-0 items-center justify-center border-l border-line text-mute active:bg-surface-2 active:text-fg">
          <Plus className="h-5 w-5" />
        </button>
      )}
    </div>
  );
  const hintEl = hint && <span id={hintId} className="mt-1.5 block text-xs text-subtle">{hint}</span>;
  if (hideLabel) return <>{input}{hintEl}</>;
  return <label className="block"><FieldLabel>{label}</FieldLabel>{input}{hintEl}</label>;
}

export function TextField({ label, value, onChange, placeholder, multiline, type = "text", hint }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; type?: string; hint?: string;
}) {
  const hintId = useId();
  const described = hint ? hintId : undefined;
  const cls = "w-full rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none transition placeholder:text-subtle focus:shadow-[0_0_0_3px_var(--hh-focus)] focus:border-transparent";
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      {multiline ? (
        <textarea aria-describedby={described} value={value} placeholder={placeholder} rows={5} onChange={(e) => onChange(e.target.value)} className={`${cls} py-3 leading-relaxed`} />
      ) : (
        <input aria-describedby={described} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${cls} h-12`} />
      )}
      {hint && <span id={hintId} className="mt-1.5 block text-xs text-subtle">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string | number | boolean>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex h-14 gap-1 rounded-xl border border-line bg-ink p-1">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button key={String(o.value)} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} onClick={() => onChange(o.value)}
              onKeyDown={(e) => {
                const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const i = options.findIndex((x) => x.value === value);
                const next = options[(i + step + options.length) % options.length];
                onChange(next.value);
                const sib = (e.currentTarget.parentElement?.children[options.indexOf(next)] as HTMLElement | undefined);
                sib?.focus();
              }}
              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg text-[15px] font-semibold transition-colors ${on ? "bg-hat text-black" : "text-mute active:bg-surface-2"}`}>
              {on && <Check className="h-4 w-4 shrink-0" aria-hidden />}{o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return <Segmented label={label} value={value} onChange={onChange} options={[{ value: true, label: "Yes" }, { value: false, label: "No" }]} />;
}

export function SelectField<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <div className={`${fieldBox} relative h-14`}>
        <select value={String(value)}
          onChange={(e) => onChange(options.find((o) => String(o.value) === e.target.value)!.value)}
          className="w-full appearance-none bg-transparent px-3 text-lg font-semibold text-fg outline-none">
          {options.map((o) => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
      </div>
    </label>
  );
}

/* ---------- Feedback ---------- */

export function Disclaimer() {
  return (
    <p className="flex gap-2.5 px-1 text-xs leading-relaxed text-subtle">
      <Info className="mt-px h-4 w-4 shrink-0" />
      <span><span className="font-semibold text-mute">Estimates for planning only.</span> Check plans, local code and manufacturer
        instructions before ordering or building.</span>
    </p>
  );
}

export function ExampleBanner() {
  return (
    <Link href="/prices" className="flex items-center gap-3 rounded-xl border-l-4 border-hat bg-hat/10 px-3 py-2.5 text-sm active:bg-hat/20">
      <Info className="h-5 w-5 shrink-0 text-hat-ink" />
      <span className="flex-1"><span className="block font-semibold text-fg">Sample prices, not your store&apos;s</span>
        <span className="block text-xs text-mute">Totals are a ballpark until you add yours.</span></span>
      <span className="flex h-9 shrink-0 items-center rounded-lg bg-hat px-3 font-semibold text-black">Set my prices</span>
    </Link>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "hat" | "good" }) {
  const t = { neutral: "bg-surface-2 text-mute", hat: "bg-hat/15 text-hat-ink", good: "bg-good/12 text-good" }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${t}`}>{children}</span>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // Callers pass a new onClose each render; keep the effect tied to `open` only so typing never loses focus.
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && ref.current) {
        // Keep keyboard focus inside the dialog.
        const f = ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Hide the page behind from screen readers and taps while the dialog is open.
    const app = document.getElementById("app");
    app?.setAttribute("inert", "");
    return () => {
      document.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow;
      app?.removeAttribute("inert"); before?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div ref={ref} tabIndex={-1} className="animate-sheet max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-line bg-surface px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2 outline-none sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line sm:hidden" />
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <IconButton label="Close" onClick={onClose}><Close className="h-5 w-5" /></IconButton>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function useToast(): [ReactNode, (msg: string) => void] {
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), Math.max(6000, m.length * 70));
  };
  // The live region is always in the page so screen readers announce each new message.
  const node = (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4">
      {msg && (
        <div className="animate-sheet flex max-w-[90vw] items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-black shadow-2xl">
          <Check className="h-4 w-4 shrink-0 text-emerald-600" />{msg}
        </div>
      )}
    </div>
  );
  return [node, show];
}

export const money = (x: number) =>
  x.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export { BrandFooter as Footer } from "./brand";
