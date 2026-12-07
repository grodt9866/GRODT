"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";

export function TopBar({ title, back = "/" }: { title: string; back?: string | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ink/95 backdrop-blur pt-[env(safe-area-inset-top)] no-print">
      <div className="hazard h-1.5" />
      <div className="flex items-center gap-2 px-3 py-2">
        {back !== null && (
          <Link href={back} aria-label="Back" className="flex h-12 w-12 items-center justify-center rounded-xl text-3xl text-hat active:bg-panel">
            ‹
          </Link>
        )}
        <h1 className="truncate text-3xl leading-none text-white">{title}</h1>
      </div>
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-panel p-4 ${className}`}>{children}</section>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-xl text-hat">{children}</h2>;
}

export function Button({
  children, onClick, variant = "primary", className = "", type = "button", disabled,
}: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger"; className?: string;
  type?: "button" | "submit"; disabled?: boolean;
}) {
  const styles = {
    primary: "bg-hat text-black active:bg-hat-dark",
    ghost: "border-2 border-line text-white active:bg-line",
    danger: "border-2 border-red-700 text-red-400 active:bg-red-950",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`display min-h-14 rounded-xl px-5 text-xl tracking-wide disabled:opacity-40 ${styles} ${className}`}>
      {children}
    </button>
  );
}

/** Numeric field that keeps what the user types (so "1." or "" work) and reports numbers. */
export function NumberField({
  label, value, onChange, unit, step = 1, stepper = false, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void; unit?: string; step?: number; stepper?: boolean; placeholder?: string;
}) {
  const bump = (d: number) => {
    const cur = parseFloat(value) || 0;
    const next = Math.max(0, Math.round((cur + d) * 1000) / 1000);
    onChange(String(next));
  };
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-mute">{label}</span>
      <div className="flex items-stretch overflow-hidden rounded-xl border-2 border-line bg-ink focus-within:border-hat">
        {stepper && (
          <button type="button" aria-label={`Less ${label}`} onClick={() => bump(-step)} className="w-12 shrink-0 text-2xl font-bold text-hat active:bg-line">−</button>
        )}
        <input
          type="number" inputMode="decimal" min={0} step="any" value={value} placeholder={placeholder ?? "0"}
          onChange={(e) => onChange(e.target.value)} onFocus={(e) => e.target.select()}
          className={`h-14 w-full min-w-0 bg-transparent px-3 text-xl font-semibold text-white outline-none ${stepper ? "text-center" : ""}`}
        />
        {unit && !stepper && <span className="flex items-center whitespace-nowrap pr-3 text-sm text-mute">{unit}</span>}
        {stepper && (
          <button type="button" aria-label={`More ${label}`} onClick={() => bump(step)} className="w-12 shrink-0 text-2xl font-bold text-hat active:bg-line">+</button>
        )}
      </div>
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder, multiline }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean;
}) {
  const cls = "w-full rounded-xl border-2 border-line bg-ink px-3 text-lg text-white outline-none focus:border-hat";
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-mute">{label}</span>
      {multiline ? (
        <textarea value={value} placeholder={placeholder} rows={4} onChange={(e) => onChange(e.target.value)} className={`${cls} py-3`} />
      ) : (
        <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${cls} h-14`} />
      )}
    </label>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="block">
      <span className="mb-1 block text-sm font-medium text-mute">{label}</span>
      <div className="grid h-14 grid-cols-2 overflow-hidden rounded-xl border-2 border-line">
        {[true, false].map((v) => (
          <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
            className={`text-lg font-bold ${value === v ? "bg-hat text-black" : "bg-ink text-mute"}`}>
            {v ? "Yes" : "No"}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div className="block">
      <span className="mb-1 block text-sm font-medium text-mute">{label}</span>
      <div className="flex h-14 overflow-hidden rounded-xl border-2 border-line">
        {options.map((o) => (
          <button key={String(o.value)} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
            className={`flex-1 text-base font-bold ${value === o.value ? "bg-hat text-black" : "bg-ink text-mute"}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SelectField<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-mute">{label}</span>
      <select value={String(value)}
        onChange={(e) => onChange(options.find((o) => String(o.value) === e.target.value)!.value)}
        className="h-14 w-full rounded-xl border-2 border-line bg-ink px-3 text-xl font-semibold text-white outline-none focus:border-hat">
        {options.map((o) => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Disclaimer() {
  return (
    <p className="rounded-xl border border-line px-3 py-3 text-sm text-mute">
      <strong className="text-white">Estimates for planning only.</strong> Check plans, local code and manufacturer
      instructions before ordering or building.
    </p>
  );
}

export function ExampleBanner() {
  return (
    <Link href="/prices" className="block rounded-xl bg-hat px-3 py-2 text-sm font-bold text-black">
      Example prices — enter your supplier&apos;s. ›
    </Link>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onClose}>
      <div className="max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border-t-4 border-hat bg-panel p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl text-hat">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="h-12 w-12 text-3xl text-mute">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function useToast(): [ReactNode, (msg: string) => void] {
  const [msg, setMsg] = useState("");
  const show = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2500);
  };
  const node = msg ? (
    <div className="fixed inset-x-0 bottom-6 z-[60] mx-auto w-fit max-w-[90vw] rounded-full bg-hat px-5 py-3 font-bold text-black shadow-lg" role="status">
      {msg}
    </div>
  ) : null;
  return [node, show];
}

export const money = (x: number) =>
  x.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function Footer() {
  return (
    <footer className="mt-auto px-4 pb-6 pt-8 text-center text-sm text-mute no-print">
      Made by <span className="font-bold text-white">Hard Hat Facts</span> · <span className="text-hat">@hardhat9956</span>
    </footer>
  );
}
