"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SPECS, type Field, type RawInputs } from "@/calculators/specs";
import { priceLines } from "@/lib/calc";
import {
  DEFAULT_PACE, DEFAULT_PROFILE, DETAILS, JOB_DEFAULTS, JOB_QUESTIONS, MATERIALS, TRADE_LABEL, TRADE_ORDER,
  estimate, schedule, scopeText, type Pace, type Profile, type TradeState,
} from "@/lib/estimator";
import { DEFAULT_BID, jobsRepo, newId, type CalculatorId, type Job } from "@/lib/jobs";
import { EXAMPLE_PRICES } from "@/lib/prices";
import { useStored } from "@/lib/storage";
import { usePrices } from "@/lib/usePrices";
import { pluralUnit } from "@/lib/units";
import {
  Button, Card, Footer, Label, NumberField, Page, Pill, Section, Segmented, SelectField, TabBar, TextField, Toggle, TopBar, money, useToast,
} from "@/components/ui";
import { CALC_ICONS, Camera, Check, Close, Info, Reset } from "@/components/icons";
import { Thumb } from "@/components/pm/kit";

interface Draft {
  id: string;
  name: string; client: string; address: string;
  job: Record<string, string>;
  trades: CalculatorId[];
  states: Partial<Record<CalculatorId, TradeState>>;
  photos: { fileId: string; name: string; mime: string; size: number; caption: string }[];
  start: string;
  notes: string;
  contract?: { id: string; url: string; due: string };
}
const today = () => new Date().toISOString().slice(0, 10);
const fresh = (): Draft => ({ id: newId(), name: "", client: "", address: "", job: { ...JOB_DEFAULTS }, trades: [], states: {}, photos: [], start: today(), notes: "" });
const pm = () => import("@/lib/pm/store").then((m) => m.pm);
const shortDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: ReactNode }) {
  return (
    <Card>
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-hat font-bold text-black">{n}</span>
        <div><h2 className="display text-[22px] leading-tight">{title}</h2>{sub && <p className="text-sm text-mute">{sub}</p>}</div>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </Card>
  );
}

/** One calculator's own fields (the measurements). */
function FieldsFor({ trade, raw, onChange }: { trade: CalculatorId; raw: RawInputs; onChange: (r: RawInputs) => void }) {
  const spec = SPECS[trade];
  const all = { ...spec.defaults, ...raw };
  const set = (k: string, v: string | number | boolean) => onChange({ ...raw, [k]: v });
  const adv = new Set(spec.advanced ?? []);
  const render = (f: Field) => {
    if (f.showIf && !f.showIf(all)) return null;
    const full = f.type === "segmented" || f.type === "select" || (f.type === "number" && f.full) || f.label.length > 22;
    const v = all[f.key];
    const node = f.type === "number" ? <NumberField label={f.label} unit={f.unit} hint={f.hint} stepper={f.stepper} step={f.step} value={String(v ?? "")} onChange={(x) => set(f.key, x)} />
      : f.type === "toggle" ? <Toggle label={f.label} value={Boolean(v)} onChange={(x) => set(f.key, x)} />
      : f.type === "segmented" ? <Segmented label={f.label} options={f.options} value={v as string | number} onChange={(x) => set(f.key, x)} />
      : <SelectField label={f.label} options={f.options} value={v as string | number} onChange={(x) => set(f.key, x)} />;
    return <div key={f.key} className={full ? "col-span-2" : ""}>{node}</div>;
  };
  const main = spec.fields.filter((f) => !adv.has(f.key));
  const more = spec.fields.filter((f) => adv.has(f.key));
  return (
    <>
      <div className="grid grid-cols-2 gap-3">{main.map(render)}</div>
      {more.length > 0 && (
        <details className="rounded-xl border border-line px-3 py-2">
          <summary className="cursor-pointer py-1 text-sm font-semibold text-mute">More measurements and options</summary>
          <div className="mt-2 grid grid-cols-2 gap-3 pb-1">{more.map(render)}</div>
        </details>
      )}
    </>
  );
}

export default function EstimatorPage() {
  const router = useRouter();
  const [d, setD, loaded] = useStored<Draft>("estimator-draft", fresh());
  const [profileRaw, setProfile] = useStored<Profile>("estimator-profile", DEFAULT_PROFILE);
  const profile: Profile = { ...DEFAULT_PROFILE, ...profileRaw, pace: { ...DEFAULT_PACE, ...profileRaw.pace } };
  const { prices, custom } = usePrices();
  const [toast, show] = useToast();
  const [addTasks, setAddTasks] = useState(true);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const draft: Draft = { ...fresh(), ...d, id: d.id || newId() };
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...fresh(), ...x, ...patch }));
  const setTrade = (t: CalculatorId, patch: Partial<TradeState>) =>
    setD((x) => { const cur = x.states?.[t] ?? { raw: {}, details: {}, materials: {} }; return { ...x, states: { ...x.states, [t]: { ...cur, ...patch } } }; });

  // Opened from an open contract or a lead: /estimator?name=…&scope=…&trade=roofing
  useEffect(() => {
    if (!loaded) return;
    const q = new URLSearchParams(window.location.search);
    const name = q.get("name"); const trade = q.get("trade") as CalculatorId | null;
    if (!name && !trade) return;
    setD({ ...fresh(), name: (name ?? "").slice(0, 120), address: (q.get("area") ?? "").slice(0, 120), notes: (q.get("scope") ?? "").slice(0, 2000),
      trades: trade && TRADE_ORDER.includes(trade) ? [trade] : [],
      contract: q.get("contract") ? { id: q.get("contract")!.slice(0, 80), url: q.get("url") ?? "", due: q.get("due") ?? "" } : undefined });
    window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const isSample = (k: string) => k in EXAMPLE_PRICES && custom[k] === undefined;
  const est = useMemo(() => estimate(draft.trades, draft.states, draft.job, profile, prices, isSample),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify([draft.trades, draft.states, draft.job, profile, prices, custom])]);
  const plan = useMemo(() => schedule(est.trades.flatMap((t) => t.phases), draft.start || today(), profile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [est, draft.start, JSON.stringify(profile)]);

  const toggleTrade = (t: CalculatorId) => set({ trades: draft.trades.includes(t) ? draft.trades.filter((x) => x !== t) : [...draft.trades, t] });
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const store = await pm();
    const added: Draft["photos"] = [];
    for (const f of [...files].slice(0, 20)) {
      if (!f.type.startsWith("image/")) continue;
      const s = await store.putFile(draft.id, f, f.name);
      added.push({ fileId: s.id, name: s.name, mime: s.mime, size: s.size, caption: "" });
    }
    setD((x) => ({ ...x, photos: [...(x.photos ?? []), ...added] }));
    if (file.current) file.current.value = "";
  };
  const startOver = async () => {
    if (!confirm("Clear this estimate and start a new one?")) return;
    (await pm()).removeProject(draft.id).catch(() => undefined);
    setD(fresh());
    window.scrollTo({ top: 0 });
  };

  const save = async () => {
    setBusy(true);
    try {
      const now = new Date().toISOString();
      const scope = [scopeText(est, draft.job, draft.states), draft.notes.trim()].filter(Boolean).join("\n\n");
      const job: Job = {
        id: draft.id, name: draft.name.trim() || est.trades.map((t) => SPECS[t.trade].title).join(" + ") || "New estimate",
        client: draft.client.trim(), address: draft.address.trim(), scope, status: "draft", createdAt: now, updatedAt: now,
        items: est.trades.map((t) => ({ id: newId(), calculator: t.trade, title: t.title, inputs: t.inputs, lines: t.lines, stats: t.stats, addedAt: now })),
        bid: { ...DEFAULT_BID, laborHours: est.hours, laborRate: profile.laborRate, overheadPct: profile.overheadPct, markupPct: profile.markupPct, taxPct: profile.taxPct, roundTo: 10 },
        ...(draft.contract ? { contract: draft.contract } : {}),
        timeline: { start: plan.phases[0]?.start ?? draft.start, finish: plan.finish, phases: plan.phases.map((p) => ({ name: `${SPECS[p.trade].title}: ${p.name}`, start: p.start, end: p.end, days: p.days, wait: p.waitDays ? `${p.waitLabel} (${p.waitDays} day${p.waitDays === 1 ? "" : "s"})` : undefined })) },
      };
      if (jobsRepo.get(job.id)) job.id = newId();
      jobsRepo.save(job, true);
      const store = await pm();
      // Photos and the timeline go into the job's project workspace too.
      for (const ph of draft.photos) {
        let fileId = ph.fileId;
        if (job.id !== draft.id) { const f = await store.getFile(ph.fileId); if (f) fileId = (await store.putFile(job.id, f.blob, f.name)).id; }
        await store.save({ type: "photo", projectId: job.id, fileId, name: ph.name, mime: ph.mime, size: ph.size, caption: ph.caption || "Estimate photo", takenAt: today(), location: draft.address }, "Estimator");
      }
      if (addTasks) for (const p of plan.phases) {
        await store.save({ type: "task", projectId: job.id, title: `${SPECS[p.trade].title}: ${p.name}`, notes: [`${p.start === p.end ? shortDate(p.start) : `${shortDate(p.start)} – ${shortDate(p.end)}`} · about ${p.hours} worker-hours`, p.note, p.waitDays ? `Then wait ${p.waitDays} day${p.waitDays === 1 ? "" : "s"}: ${p.waitLabel}.` : ""].filter(Boolean).join("\n"), assigneeId: "", due: p.end, status: "todo" }, "Estimator");
      }
      setD(fresh());
      router.push(`/jobs/view?id=${job.id}`);
    } catch (e) { show(e instanceof Error ? e.message : String(e)); setBusy(false); }
  };

  const setPace = (k: keyof Pace, v: string) => setProfile({ ...profile, pace: { ...profile.pace, [k]: parseFloat(v) || 0 } });
  const setNum = (k: keyof Profile, v: string) => setProfile({ ...profile, [k]: parseFloat(v) || 0 });
  const perUnit = (k: string) => `${money(prices[k] ?? 0)}${isSample(k) ? " sample" : ""}`;
  const span = plan.phases.length ? Math.max(1, (Date.parse(plan.finish) - Date.parse(plan.phases[0].start)) / 86400000 + 1) : 1;

  return (
    <>
      <TopBar title="Estimator" back={null} action={draft.trades.length > 0 ? <button onClick={startOver} className="mr-1 flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-mute active:bg-surface-2"><Reset className="h-4 w-4" />New</button> : undefined} />
      <Page>
        <div data-wide className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
            <h2 className="display text-[30px] leading-none">One estimate, every trade.</h2>
            <p className="mt-2 font-semibold">Answer a few questions, add photos, pick materials. Get a price, a material list and a day-by-day timeline.</p>
            <div className="hazard absolute inset-x-0 bottom-0 h-3" />
          </section>

          <Step n={1} title="The job">
            <TextField label="Job name" value={draft.name} onChange={(v) => set({ name: v })} placeholder="e.g. Smith basement" />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Client (optional)" value={draft.client} onChange={(v) => set({ client: v })} />
              <TextField label="Address or area" value={draft.address} onChange={(v) => set({ address: v })} placeholder="City, ST" />
            </div>
            {JOB_QUESTIONS.map((q) => (
              <SelectField key={q.key} label={q.label} options={q.options} value={draft.job[q.key] ?? JOB_DEFAULTS[q.key]} onChange={(v) => set({ job: { ...draft.job, [q.key]: String(v) } })} />
            ))}
          </Step>

          <Step n={2} title="What's the work?" sub="Pick every trade on this job.">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {TRADE_ORDER.map((t) => {
                const Icon = CALC_ICONS[t]; const on = draft.trades.includes(t);
                return (
                  <button key={t} type="button" aria-pressed={on} onClick={() => toggleTrade(t)}
                    className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 text-left font-semibold ${on ? "border-hat bg-hat/15" : "border-line bg-surface"}`}>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${on ? "bg-hat text-black" : "bg-surface-2"}`}><Icon className="h-5 w-5" /></span>
                    <span className="flex-1">{TRADE_LABEL[t]}</span>{on && <Check className="h-5 w-5 text-hat-ink" />}
                  </button>
                );
              })}
            </div>
          </Step>

          {est.trades.map((te, i) => {
            const t = te.trade;
            const s = draft.states[t] ?? { raw: {}, details: {}, materials: {} };
            const priced = priceLines(te.lines.filter((l) => l.qty > 0), prices);
            return (
              <Step key={t} n={3 + i} title={SPECS[t].title} sub={te.title}>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {DETAILS[t].map((det) => (
                    <div key={det.key}>
                      <SelectField label={det.label} options={det.options} value={s.details[det.key] ?? det.default} onChange={(v) => setTrade(t, { details: { ...s.details, [det.key]: String(v) } })} />
                      {det.hint && <p className="mt-1 text-xs text-subtle">{det.hint}</p>}
                    </div>
                  ))}
                </div>
                <FieldsFor trade={t} raw={s.raw} onChange={(raw) => setTrade(t, { raw })} />
                {MATERIALS[t].map((m) => (
                  <SelectField key={m.key} label={m.label} value={s.materials[m.key] ?? m.default} onChange={(v) => setTrade(t, { materials: { ...s.materials, [m.key]: String(v) } })}
                    options={m.options.map((o) => {
                      const key = Object.values(o.swap ?? {})[0]?.priceKey ?? Object.keys(m.options.find((x) => x.swap)?.swap ?? {})[0];
                      return { value: o.value, label: key ? `${o.label} · ${perUnit(key)}` : o.label };
                    })} />
                ))}
                <div className="overflow-hidden rounded-xl border border-line">
                  <div className="flex items-center justify-between bg-surface-2 px-3 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-mute"><span>Materials</span><span>Suggested price</span></div>
                  <ul className="divide-y divide-line text-sm">
                    {priced.lines.map((l) => (
                      <li key={l.priceKey + l.name} className="flex items-center gap-2 px-3 py-2">
                        <span className="min-w-0 flex-1"><span className="font-semibold">{l.qty} {pluralUnit(l.unit, l.qty)}</span> {l.name}
                          <span className="block text-xs text-subtle">{money(l.unitPrice)} / {l.unit}{isSample(l.priceKey) ? " · sample price" : " · your price"}</span></span>
                        <span className="tnum font-semibold">{money(l.cost)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between border-t border-line px-3 py-2 text-sm"><span className="text-mute">Labor: about {te.hours} worker-hours</span><span className="tnum font-semibold">{money(priced.total)}</span></div>
                </div>
              </Step>
            );
          })}

          <Step n={3 + est.trades.length} title="Photos" sub="Before photos, problem spots, measurements. Saved with the job on this device.">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {draft.photos.map((p, i) => (
                <div key={p.fileId} className="relative aspect-square overflow-hidden rounded-xl">
                  <Thumb fileId={p.fileId} alt={p.caption || `Photo ${i + 1}`} className="h-full w-full" />
                  <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ photos: draft.photos.filter((x) => x.fileId !== p.fileId) })}
                    className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"><Close className="h-4 w-4" /></button>
                </div>
              ))}
              <button type="button" onClick={() => file.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-sm font-semibold text-mute active:bg-surface-2">
                <Camera className="h-6 w-6" />Add photos
              </button>
            </div>
            <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
            <TextField label="Notes for the quote (optional)" value={draft.notes} onChange={(v) => set({ notes: v })} multiline placeholder="Anything else: what's included, what's not, client requests." />
          </Step>

          <Section title="Your crew & rates" summary={`Crew of ${profile.crew} · ${money(profile.laborRate)}/hr · ${profile.overheadPct}% overhead · ${profile.markupPct}% markup`}>
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Crew size" value={String(profile.crew)} onChange={(v) => setNum("crew", v)} stepper />
              <NumberField label="Labor rate" prefix="$" unit="/hr" value={String(profile.laborRate)} onChange={(v) => setNum("laborRate", v)} />
              <NumberField label="Hours a day" value={String(profile.hoursPerDay)} onChange={(v) => setNum("hoursPerDay", v)} />
              <NumberField label="Sales tax on materials" unit="%" value={String(profile.taxPct)} onChange={(v) => setNum("taxPct", v)} />
              <NumberField label="Overhead" unit="%" value={String(profile.overheadPct)} onChange={(v) => setNum("overheadPct", v)} />
              <NumberField label="Markup (profit)" unit="%" value={String(profile.markupPct)} onChange={(v) => setNum("markupPct", v)} />
              <div className="col-span-2"><Toggle label="Work Saturdays?" value={profile.saturdays} onChange={(v) => setProfile({ ...profile, saturdays: v })} /></div>
            </div>
            <h3 className="mt-4 text-sm font-semibold">Your crew&apos;s pace</h3>
            <p className="mb-2 text-xs text-subtle">Starting guesses per worker, per hour. Every crew is different: set these to what yours really does and the hours, price and timeline follow.</p>
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Drywall hung" unit="sq ft/hr" value={String(profile.pace.drywallHang)} onChange={(v) => setPace("drywallHang", v)} />
              <NumberField label="Mud, per coat" unit="sq ft/hr" value={String(profile.pace.drywallFinish)} onChange={(v) => setPace("drywallFinish", v)} />
              <NumberField label="Paint, per coat" unit="sq ft/hr" value={String(profile.pace.paint)} onChange={(v) => setPace("paint", v)} />
              <NumberField label="Concrete prep & forms" unit="sq ft/hr" value={String(profile.pace.concretePrep)} onChange={(v) => setPace("concretePrep", v)} />
              <NumberField label="Concrete place & finish" unit="sq ft/hr" value={String(profile.pace.concretePlace)} onChange={(v) => setPace("concretePlace", v)} />
              <NumberField label="Wall framed" unit="ft/hr" value={String(profile.pace.framing)} onChange={(v) => setPace("framing", v)} />
              <NumberField label="Shingles installed" unit="squares/hr" step={0.1} value={String(profile.pace.roofing)} onChange={(v) => setPace("roofing", v)} />
              <NumberField label="Tear-off, per layer" unit="squares/hr" step={0.1} value={String(profile.pace.tearOff)} onChange={(v) => setPace("tearOff", v)} />
            </div>
            <button className="mt-3 text-sm font-semibold text-mute underline" onClick={() => setProfile(DEFAULT_PROFILE)}>Reset to starting values</button>
          </Section>

          {est.trades.length > 0 && (
            <Card>
              <Label right={<input type="date" aria-label="Start date" value={draft.start} onChange={(e) => set({ start: e.target.value || today() })} className="h-10 rounded-lg border border-line bg-ink px-2 text-sm" />}>Suggested timeline</Label>
              <p className="-mt-1 mb-3 text-sm text-mute">About <b>{plan.workDays} working day{plan.workDays === 1 ? "" : "s"}</b> for a crew of {profile.crew}, done by <b>{shortDate(plan.finish)}</b>{profile.saturdays ? "" : " (weekdays only)"}.</p>
              <ol className="flex flex-col gap-2.5">
                {plan.phases.map((p, i) => {
                  const left = ((Date.parse(p.start) - Date.parse(plan.phases[0].start)) / 86400000 / span) * 100;
                  const width = Math.max(2, (((Date.parse(p.end) - Date.parse(p.start)) / 86400000 + 1) / span) * 100);
                  return (
                    <li key={i}>
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span><span className="font-semibold">{p.name}</span> <span className="text-subtle">· {SPECS[p.trade].title}</span></span>
                        <span className="shrink-0 text-xs text-mute">{p.start === p.end ? shortDate(p.start) : `${shortDate(p.start)} – ${shortDate(p.end)}`} · {p.days} day{p.days === 1 ? "" : "s"}</span>
                      </div>
                      <div className="relative mt-1 h-2.5 rounded-full bg-surface-2"><div className="absolute inset-y-0 rounded-full bg-hat" style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }} /></div>
                      {p.waitDays ? <p className="mt-0.5 text-xs text-subtle">Then {p.waitDays} day{p.waitDays === 1 ? "" : "s"}: {(p.waitLabel ?? "").toLowerCase()}</p> : null}
                      {p.note && <p className="mt-0.5 text-xs text-subtle">{p.note}</p>}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 text-xs text-subtle">Based on your crew&apos;s pace above. Add time for inspections, deliveries and weather.</p>
            </Card>
          )}

          {est.trades.length > 0 ? (
            <Card>
              <Label right={est.samples ? <Pill tone="hat">Sample prices</Pill> : <Pill tone="good">Your prices</Pill>}>Suggested price</Label>
              <div className="display text-[44px] leading-none tnum">{money(est.bid.bid)}</div>
              <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
                <dt className="text-mute">Materials</dt><dd className="tnum text-right">{money(est.bid.materials)}</dd>
                <dt className="text-mute">Sales tax ({profile.taxPct}%)</dt><dd className="tnum text-right">{money(est.bid.tax)}</dd>
                <dt className="text-mute">Labor ({est.hours} hrs × {money(profile.laborRate)})</dt><dd className="tnum text-right">{money(est.bid.labor)}</dd>
                <dt className="text-mute">Overhead ({profile.overheadPct}%)</dt><dd className="tnum text-right">{money(est.bid.overhead)}</dd>
                <dt className="text-mute">Profit ({profile.markupPct}% markup)</dt><dd className="tnum text-right">{money(est.bid.profit)}</dd>
              </dl>
              {est.samples && <p className="mt-3 flex gap-2 rounded-xl bg-hat/10 p-3 text-sm"><Info className="mt-0.5 h-4 w-4 shrink-0" />Some materials use sample prices. Put in your supplier&apos;s prices on the Prices tab for a real number.</p>}
              <div className="mt-4"><Toggle label="Add the timeline to the job's task list?" value={addTasks} onChange={setAddTasks} /></div>
              <Button size="lg" className="mt-4 w-full" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save as job and make the quote"}</Button>
              <p className="mt-2 text-xs text-subtle">Opens the job: adjust anything, then send the quote. Photos{addTasks ? " and the timeline" : ""} go to the job&apos;s project.</p>
            </Card>
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-5 text-center text-sm text-mute">Pick the work in step 2 to see materials, a price and a timeline.</p>
          )}
          <Footer />
        </div>
      </Page>
      <TabBar />
      {toast}
    </>
  );
}
