"use client";
import { useEffect, useMemo, useState } from "react";
import { BASE_PATH, BRAND, DIRECTORY } from "@/lib/brand";
import {
  areaFromAddress, bidRequestSubject, requestTitle, bidRequestText, compareBids, EMPTY_REQUEST, mailHref, mapsSearchUrl, smsHref, stateFromArea, telHref,
  type BidRequest, type ReceivedBid,
} from "@/lib/bids";
import { boardFor } from "@/lib/stateBoards";
import { CALC_TRADE, TRADES, findPros } from "@/lib/directory";
import { useDirectory } from "@/lib/useDirectory";
import { readJSON } from "@/lib/storage";
import { jobsRepo, newId, type Job } from "@/lib/jobs";
import type { BusinessInfo } from "@/lib/business";
import type { QuoteMaterial } from "@/lib/quote";
import { bidRequestFileName, downloadBlob, makeBidRequestPdf, sharePdf } from "@/lib/pdf";
import { Button, Modal, Section, NumberField, Pill, SelectField, TextField, Toggle, money } from "./ui";
import { Check, Copy, Download, External, Mail, Message, Phone, Plus, Search, Share, Shield, Trash } from "./icons";

const sub = "mb-2 mt-5 text-[13px] font-semibold text-fg first:mt-0";
const chip = "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-sm font-semibold active:bg-line";

function appUrl() {
  if (BRAND.siteUrl) return BRAND.siteUrl + "/";
  return typeof window === "undefined" ? "" : `${window.location.origin}${BASE_PATH}/`;
}

export default function GetBids({ job, scope, materials, business, yourEstimate, onToast }: {
  job: Job; scope: string; materials: QuoteMaterial[]; business: BusinessInfo; yourEstimate: number; onToast: (m: string) => void;
}) {
  const defaults: BidRequest = {
    ...EMPTY_REQUEST,
    trade: CALC_TRADE[job.items[0]?.calculator ?? ""] ?? "",
    area: areaFromAddress(job.address) || readJSON<string>("pros-where", ""),
  };
  const req: BidRequest = { ...defaults, ...job.bidRequest };
  // Store only what the user changed, so trade/area keep following the job until they're set.
  const save = (patch: Partial<BidRequest>) => jobsRepo.save({ ...job, bidRequest: { ...job.bidRequest, ...patch } });
  const bids = useMemo(() => job.bidsIn ?? [], [job.bidsIn]);
  // Keep sub-cost lines in step with received bids: drop a line when its bid is un-accepted or deleted,
  // and follow the amount when a bid is edited.
  const saveBids = (next: ReceivedBid[]) => {
    const byId = new Map(next.map((b) => [`bid-${b.id}`, b]));
    const lines = (job.bid?.lines ?? []).flatMap((l) => {
      if (!l.id.startsWith("bid-")) return [l];
      const b = byId.get(l.id);
      return b && b.accepted && b.amount > 0 ? [{ ...l, amount: b.amount }] : [];
    });
    jobsRepo.save({ ...job, bidsIn: next, bid: { ...job.bid, lines } });
  };

  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<ReceivedBid | null>(null);
  const { pros } = useDirectory();

  const text = bidRequestText(req, {
    scope, materials, business, appUrl: appUrl(), applyUrl: DIRECTORY.applyUrl,
  });
  const subject = bidRequestSubject(req);
  // "Ask for a bid" on a pro's page opens this job with that pro pinned first.
  const [bidTo, setBidTo] = useState("");
  useEffect(() => { setBidTo(new URLSearchParams(window.location.search).get("bidTo") ?? ""); }, []);
  const picked = pros.find((p) => p.id === bidTo);
  const listed = [...(picked ? [picked] : []), ...findPros(pros, { trade: req.trade, where: req.area }).near.filter((p) => p.id !== bidTo)].slice(0, 8);
  const board = boardFor(stateFromArea(req.area));
  const cmp = compareBids(bids, yourEstimate);

  const pdf = () => makeBidRequestPdf({ job, title: requestTitle(req), business, trade: req.trade, area: req.area, due: req.due, scope, notes: req.notes, materials: req.includeQuantities ? materials : [] });
  const onShare = async () => {
    setBusy(true);
    try {
      const r = await sharePdf(await pdf(), bidRequestFileName(job, requestTitle(req)), subject, text);
      if (r === "downloaded") onToast("PDF downloaded");
    } finally { setBusy(false); }
  };
  const onCopy = async () => {
    try { await navigator.clipboard.writeText(text); onToast("Bid request copied"); } catch { onToast("Couldn't copy"); }
  };
  const markSent = (id: string) => { if (!req.sentTo.includes(id)) save({ sentTo: [...req.sentTo, id] }); };

  return (
    <Section id="bids" title="Get bids from contractors" summary={bids.length ? `${bids.length} ${bids.length === 1 ? "bid" : "bids"}` : undefined}
      defaultOpen>
      <p className="mb-4 text-sm text-mute">Sub out part of this job or get competing prices. Bidders see the scope and quantities — never your prices.</p>

      <div className="flex flex-col gap-3">
        <TextField label="Project name bidders see" value={req.title} onChange={(v) => save({ title: v })} placeholder={requestTitle({ ...req, title: "" })} />
        <SelectField label="Trade" value={req.trade} onChange={(v) => save({ trade: v })}
          options={[{ value: "", label: "Any trade" }, ...TRADES.map((t) => ({ value: t, label: t }))]} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Area shown" value={req.area} onChange={(v) => save({ area: v })} placeholder="City, ST or ZIP" />
          <TextField label="Bid deadline" type="date" value={req.due} onChange={(v) => save({ due: v })} />
        </div>
        <TextField label="Notes for bidders (optional)" multiline value={req.notes} onChange={(v) => save({ notes: v })}
          placeholder="Access, schedule, labor only or with materials" hint="Leave out your client's name, address and phone." />
        <Toggle label="Show quantities to bidders" value={req.includeQuantities} onChange={(v) => save({ includeQuantities: v })} />
      </div>

      <h3 className={sub + " mt-5"}>Send to any contractor</h3>
      <div className="grid grid-cols-3 gap-2">
        <Button size="md" onClick={onShare} disabled={busy} className="col-span-3"><Share className="h-5 w-5" />Send bid request</Button>
        <button className={chip} onClick={onCopy}><Copy className="h-4 w-4" />Copy</button>
        <button className={chip} disabled={busy} onClick={async () => { setBusy(true); try { downloadBlob(await pdf(), bidRequestFileName(job, requestTitle(req))); } finally { setBusy(false); } }}>
          <Download className="h-4 w-4" />PDF</button>
        <p className="col-span-3 text-xs leading-relaxed text-subtle">Bidders get the project name, area, scope, notes{req.includeQuantities ? ", quantities" : ""} and your business name, phone and email — never your client&apos;s name, street address or your prices.</p>
        <details className="contents">
          <summary className={chip + " cursor-pointer list-none"}>Preview</summary>
          <pre className="col-span-3 mt-1 whitespace-pre-wrap rounded-xl border border-line bg-ink p-3 font-[inherit] text-[13px] leading-relaxed text-mute">{text}</pre>
        </details>
      </div>

      <h3 className={sub}>Listed pros {req.area ? `near ${req.area}` : ""}</h3>
      {listed.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-3 text-sm text-mute">
          No {req.trade ? req.trade.toLowerCase() + " " : ""}pros listed {req.area ? "near " + req.area : "yet"}. Send the request to anyone above — it includes a link for them to get listed.
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {listed.map((p) => {
            const sent = req.sentTo.includes(p.id);
            return (
              <li key={p.id} className="flex items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 truncate text-sm font-semibold">{p.business}{sent && <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-good"><Check className="h-3.5 w-3.5" />Sent</span>}</div>
                  <div className="truncate text-xs text-subtle">{[p.city, p.state].filter(Boolean).join(", ")}{p.license ? ` · Lic. ${p.license}` : ""}</div>
                </div>
                {p.phone && <a className={chip} href={smsHref(p.phone, text)} onClick={() => markSent(p.id)} aria-label={`Text ${p.business}`}><Message className="h-4 w-4" /></a>}
                {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) && <a className={chip} href={mailHref(p.email, subject, text)} onClick={() => markSent(p.id)} aria-label={`Email ${p.business}`}><Mail className="h-4 w-4" /></a>}
              </li>
            );
          })}
        </ul>
      )}

      <h3 className={sub}>Find more contractors</h3>
      <div className="flex flex-col gap-2">
        <a className={chip + " justify-start"} href={mapsSearchUrl(req.trade, req.area)} target="_blank" rel="noopener">
          <Search className="h-4 w-4 text-hat-ink" /><span className="flex-1 text-left">{req.trade || "Contractors"} near {req.area || "you"} on Google Maps</span><External className="h-4 w-4 text-subtle" />
        </a>
        {board?.license && (
          <a className={chip + " justify-start"} href={board.license} target="_blank" rel="noopener">
            <Shield className="h-4 w-4 text-hat-ink" /><span className="flex-1 text-left">Check a license · {board.name}</span><External className="h-4 w-4 text-subtle" />
          </a>
        )}
        {board?.licenseNote && <p className="px-1 text-xs leading-relaxed text-subtle">{board.licenseNote}</p>}
      </div>

      <h3 className={sub}>Bids received</h3>
      {bids.length > 1 && (
        <div className="mb-3 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-ink text-center">
          {([["Low", cmp.low], ["Average", cmp.avg], ["High", cmp.high]] as const).map(([k, v]) => (
            <div key={k} className="py-2.5"><div className="text-xs font-semibold uppercase tracking-[0.08em] text-subtle">{k}</div><div className="tnum font-semibold">{money(v)}</div></div>
          ))}
        </div>
      )}
      {bids.length === 0 && <p className="mb-3 text-sm text-mute">When bids come back by text or email, log them here to compare price, timing and license side by side.</p>}
      <ul className="flex flex-col gap-2">
        {cmp.sorted.map((b) => {
          const tel = telHref(b.phone);
          return (
            <li key={b.id} className={`rounded-xl border p-3 ${b.accepted ? "border-hat bg-hat/5" : "border-line"}`}>
              <div className="flex items-start justify-between gap-3">
                <button className="min-w-0 text-left" onClick={() => setEditing(b)}>
                  <div className="truncate font-semibold">{b.from || "Unnamed bidder"}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {b.accepted && <Pill tone="hat">Accepted</Pill>}
                    {cmp.lowId === b.id && <Pill tone="good">Lowest</Pill>}
                    {b.days > 0 && <Pill>{b.days} {b.days === 1 ? "day" : "days"}</Pill>}
                    {b.start && <Pill>Starts {b.start}</Pill>}
                    <Pill>{b.license ? `Lic. ${b.license}` : "License not provided"}</Pill>
                    <Pill>{b.insured ? "Insured" : "Insurance not provided"}</Pill>
                  </div>
                </button>
                <div className="shrink-0 text-right">
                  <div className="display tnum text-[22px] leading-none">{b.amount > 0 ? money(b.amount) : "—"}</div>
                </div>
              </div>
              {b.notes && <p className="mt-2 text-[13px] text-mute">{b.notes}</p>}
              {b.accepted && b.amount > 0 && (() => {
                const inBid = (job.bid.lines ?? []).some((l) => l.id === `bid-${b.id}`);
                return (
                  <button disabled={inBid} className={chip + " mt-2.5 w-full disabled:opacity-60"}
                    onClick={() => { jobsRepo.save({ ...job, bid: { ...job.bid, lines: [...(job.bid.lines ?? []), { id: `bid-${b.id}`, name: `${b.from}${req.trade ? ` (${req.trade.toLowerCase()})` : ""}`, amount: b.amount, kind: "sub" }] } }); onToast("Added. If this sub replaces your own labor or materials, lower those so they aren't counted twice."); }}>
                    <Plus className="h-4 w-4" />{inBid ? "In your bid as a sub cost" : "Add to my bid as a sub cost"}
                  </button>
                );
              })()}
              <div className="mt-2.5 flex gap-2">
                {tel && <a className={chip + " flex-1"} href={tel}><Phone className="h-4 w-4" />Call</a>}
                {tel && <a className={chip + " flex-1"} href={smsHref(b.phone, "")}><Message className="h-4 w-4" />Text</a>}
                <button className={chip + " flex-1"} onClick={() => saveBids(bids.map((x) => ({ ...x, accepted: x.id === b.id ? !b.accepted : false })))}>
                  <Check className="h-4 w-4" />{b.accepted ? "Undo" : "Accept"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <Button variant="secondary" size="md" className="mt-3 w-full"
        onClick={() => setEditing({ id: newId(), from: "", phone: "", email: "", amount: 0, days: 0, start: "", license: "", insured: false, notes: "", at: new Date().toISOString() })}>
        <Plus className="h-5 w-5" />Add a bid you received
      </Button>

      {editing && (
        <BidEditor bid={editing} isNew={!bids.some((b) => b.id === editing.id)} onClose={() => setEditing(null)}
          onSave={(b) => { saveBids(bids.some((x) => x.id === b.id) ? bids.map((x) => (x.id === b.id ? b : x)) : [...bids, b]); setEditing(null); }}
          onDelete={() => { saveBids(bids.filter((x) => x.id !== editing.id)); setEditing(null); }} />
      )}
    </Section>
  );
}

function BidEditor({ bid, isNew, onClose, onSave, onDelete }: {
  bid: ReceivedBid; isNew: boolean; onClose: () => void; onSave: (b: ReceivedBid) => void; onDelete: () => void;
}) {
  const [b, setB] = useState(bid);
  const [amount, setAmount] = useState(bid.amount ? String(bid.amount) : "");
  const [days, setDays] = useState(bid.days ? String(bid.days) : "");
  const [err, setErr] = useState("");
  const set = (patch: Partial<ReceivedBid>) => setB((x) => ({ ...x, ...patch }));
  return (
    <Modal open onClose={onClose} title={isNew ? "Add a bid you received" : "Edit bid"}>
      <div className="flex flex-col gap-3">
        <TextField label="From (business or name)" value={b.from} onChange={(v) => set({ from: v })} />
        <NumberField label="Bid amount" prefix="$" value={amount} onChange={setAmount} />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Working days" unit="days" value={days} onChange={setDays} />
          <TextField label="Can start" value={b.start} onChange={(v) => set({ start: v })} placeholder="e.g. Jan 6" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Phone" type="tel" value={b.phone} onChange={(v) => set({ phone: v })} />
          <TextField label="License #" value={b.license} onChange={(v) => set({ license: v })} />
        </div>
        <TextField label="Email" type="email" value={b.email} onChange={(v) => set({ email: v })} />
        <Toggle label="Showed proof of insurance" value={b.insured} onChange={(v) => set({ insured: v })} />
        <TextField label="Notes" multiline value={b.notes} onChange={(v) => set({ notes: v })} placeholder="What's included or excluded…" />
        {err && <p className="text-sm font-semibold text-bad" role="alert">{err}</p>}
        <Button onClick={() => {
          const amt = parseFloat(amount);
          if (!b.from.trim()) return setErr("Add who the bid is from.");
          if (!Number.isFinite(amt) || amt <= 0 || amt > 1e8) return setErr("Enter the bid amount in dollars.");
          onSave({ ...b, from: b.from.trim(), amount: Math.round(amt * 100) / 100, days: Math.min(999, Math.max(0, Math.round(parseFloat(days) || 0))) });
        }}>
          <Check className="h-5 w-5" />Save bid
        </Button>
        {!isNew && <Button variant="danger" size="md" onClick={() => confirm("Delete this bid?") && onDelete()}><Trash className="h-4 w-4" />Delete bid</Button>}
      </div>
    </Modal>
  );
}
