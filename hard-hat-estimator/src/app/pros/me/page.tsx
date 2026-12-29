"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OPEN_TO, TRADES } from "@/lib/directory";
import { CLOUD_URL, cloudEnabled, cloud } from "@/lib/cloud/api";
import { useSession } from "@/lib/cloud/useCloud";
import { EMPTY_DRAFT, draftProblems, photoUrl, type ListingDraft } from "@/lib/subs";
import { Button, Card, Footer, Label, Modal, NumberField, Page, Segmented, TabBar, TextField, Toggle, TopBar, useToast } from "@/components/ui";
import { Camera, ChevronRight, Close, Info, Trash } from "@/components/icons";
import { SignInSheet } from "@/components/cloud/CloudPanels";
import type { MyListing } from "@/lib/cloud/subsApi";

const api = () => import("@/lib/cloud/subsApi").then((m) => m.subsApi);
const MAX_PHOTOS = 8;
const num = (n: number) => (n ? String(n) : "");
const toInt = (v: string, max: number) => Math.min(max, Math.max(0, Math.round(parseFloat(v) || 0)));

function Chips({ options, value, onChange, label }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <fieldset>
      <legend className="mb-1.5 block text-[13px] font-medium text-mute">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
              className={`h-10 rounded-full border px-3.5 text-sm font-semibold ${on ? "border-hat bg-hat text-black" : "border-line bg-surface text-mute"}`}>{o}</button>
          );
        })}
      </div>
    </fieldset>
  );
}

const STATUS: Record<MyListing["status"], { title: string; text: string; tone: string }> = {
  pending: { title: "Waiting for review", text: "We check every new listing before it goes live, usually within a day. You can keep editing meanwhile.", tone: "border-hat/50 bg-hat/10" },
  approved: { title: "Live in the directory", text: "People near you can find you now. Changes show up right away.", tone: "border-good/40 bg-good/10" },
  rejected: { title: "Not approved", text: "Fix what's noted below and save again to send it back for review.", tone: "border-bad/40 bg-bad/10" },
  hidden: { title: "Hidden", text: "This listing was taken out of the directory. Message us if you think that's a mistake.", tone: "border-bad/40 bg-bad/10" },
};

export default function MyListingPage() {
  const { email, ready } = useSession();
  const [signIn, setSignIn] = useState(false);
  const [mine, setMine] = useState<MyListing | null | undefined>(undefined);
  const [d, setD] = useState<ListingDraft>(EMPTY_DRAFT);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [err, setErr] = useState("");
  const [tried, setTried] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, show] = useToast();
  const file = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<ListingDraft>) => setD((x) => ({ ...x, ...patch }));

  useEffect(() => {
    if (!email) { setMine(undefined); return; }
    api().then((a) => a.mine()).then((m) => {
      setMine(m);
      if (m) {
        // Only the fields the form edits (not id, status, rating…).
        const draft = Object.fromEntries(Object.keys(EMPTY_DRAFT).map((k) => [k, m[k as keyof ListingDraft] ?? EMPTY_DRAFT[k as keyof ListingDraft]])) as ListingDraft;
        setD(draft);
        setAgree(true);
      } else setD((x) => ({ ...x, email: x.email || email }));
    }).catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, [email]);

  const problems = draftProblems(d);
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = [...files].slice(0, MAX_PHOTOS - d.photos.length);
    setUploading(list.length); setErr("");
    const a = await api();
    for (const f of list) {
      try { const path = await a.uploadPhoto(f); setD((x) => ({ ...x, photos: [...x.photos, path] })); }
      catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
      setUploading((n) => n - 1);
    }
    if (file.current) file.current.value = "";
  };
  const save = async () => {
    setTried(true);
    if (problems.length || !agree) return;
    setBusy(true); setErr("");
    try {
      const a = await api();
      const before = mine?.photos ?? [];
      const saved = await a.save(d);
      // Photos taken off the listing are deleted from storage too.
      await a.removePhotos(before.filter((p) => !d.photos.includes(p))).catch(() => undefined);
      setMine(saved);
      show(saved.status === "approved" ? "Saved — your listing is updated" : "Saved — sent for review");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      const a = await api();
      await a.removePhotos([...new Set([...(mine?.photos ?? []), ...d.photos])]).catch(() => undefined);
      await a.remove();
      setMine(null); setD({ ...EMPTY_DRAFT, email }); setAgree(false); setConfirmDelete(false); show("Listing deleted");
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  if (!cloudEnabled) return (
    <><TopBar title="My listing" back="/pros" /><Page><p className="text-sm text-mute">Listings made in the app aren&apos;t switched on in this build. Use the form on the Pros page.</p></Page><TabBar /></>
  );

  return (
    <>
      <TopBar title="My listing" back="/pros" />
      <Page>
        {!ready ? <p className="text-center text-sm text-mute">Loading…</p> : !email ? (
          <div className="flex flex-col gap-4">
            <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
              <h2 className="display text-[30px] leading-none">Get found by local jobs.</h2>
              <p className="mt-2 font-semibold">List your business free: photos of your work, your trades, and whether you&apos;re taking jobs. Homeowners and GCs nearby can call, text or send you bid requests.</p>
              <div className="hazard absolute inset-x-0 bottom-0 h-3" />
            </section>
            <ul className="flex flex-col gap-2 text-sm">
              {["Free. No fees on jobs you get.", "Edit any time — flip to “Fully booked” when you're slammed.", "Reviews from people you've worked with.", "Every listing is checked by a person before it goes live."].map((t) => (
                <li key={t} className="flex gap-2"><span className="text-hat-ink">✓</span>{t}</li>
              ))}
            </ul>
            <Button size="lg" onClick={() => setSignIn(true)}>Sign in with email to start</Button>
            <p className="text-xs text-subtle">We email you a 6-digit code. No password.</p>
          </div>
        ) : mine === undefined && !err ? <p className="text-center text-sm text-mute">Loading your listing…</p> : (
          <div className="flex flex-col gap-4">
            {mine && (
              <div className={`rounded-2xl border p-4 ${STATUS[mine.status].tone}`}>
                <div className="font-bold">{STATUS[mine.status].title}</div>
                <p className="mt-1 text-sm">{STATUS[mine.status].text}</p>
                {mine.adminNote && <p className="mt-2 text-sm"><span className="font-semibold">Note from review:</span> {mine.adminNote}</p>}
                <Link href={`/pros/view?id=l:${mine.id}`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-2">See your page<ChevronRight className="h-4 w-4" /></Link>
              </div>
            )}

            <Card>
              <Label>Photos of your work</Label>
              <p className="-mt-1 mb-3 text-sm text-mute">The first photo is your cover. Finished jobs sell best: no people&apos;s faces or house numbers.</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {d.photos.map((path, i) => (
                  <div key={path} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl(CLOUD_URL, path)} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                    {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-bold text-white">Cover</span>}
                    <div className="absolute right-1 top-1 flex gap-1">
                      {i > 0 && <button type="button" aria-label="Make cover" onClick={() => set({ photos: [path, ...d.photos.filter((p) => p !== path)] })}
                        className="h-8 rounded-full bg-black/60 px-2 text-[11px] font-bold text-white">Set cover</button>}
                      <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ photos: d.photos.filter((p) => p !== path) })}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"><Close className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
                {Array.from({ length: uploading }, (_, i) => <div key={`u${i}`} className="flex aspect-square items-center justify-center rounded-xl bg-surface-2 text-xs text-mute">Uploading…</div>)}
                {d.photos.length + uploading < MAX_PHOTOS && (
                  <button type="button" onClick={() => file.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-sm font-semibold text-mute active:bg-surface-2">
                    <Camera className="h-6 w-6" />Add
                  </button>
                )}
              </div>
              <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
            </Card>

            <Card>
              <Label>Your business</Label>
              <div className="flex flex-col gap-3">
                <TextField label="Business name" value={d.business} onChange={(v) => set({ business: v })} placeholder="e.g. Ace Drywall LLC" />
                <TextField label="Your name" value={d.contact} onChange={(v) => set({ contact: v })} placeholder="Who answers the phone" />
                <Chips label="Trades" options={TRADES} value={d.trades} onChange={(v) => set({ trades: v.slice(0, 8) })} />
                <TextField label="About" value={d.about} onChange={(v) => set({ about: v.slice(0, 600) })} multiline placeholder="What you do best, the size of jobs you take, areas you cover." hint={`${d.about.length}/600`} />
              </div>
            </Card>

            <Card>
              <Label>Where you work</Label>
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-[1fr_5rem] gap-2">
                  <TextField label="City" value={d.city} onChange={(v) => set({ city: v })} placeholder="Denver" />
                  <TextField label="State" value={d.state} onChange={(v) => set({ state: v.toUpperCase().slice(0, 2) })} placeholder="CO" />
                </div>
                <TextField label="ZIP code" value={d.zip} onChange={(v) => set({ zip: v.replace(/\D/g, "").slice(0, 5) })} placeholder="80202" />
                <NumberField label="How far you'll travel" value={num(d.radius)} onChange={(v) => set({ radius: toInt(v, 500) })} unit="miles" />
              </div>
            </Card>

            <Card>
              <Label>Taking work?</Label>
              <div className="flex flex-col gap-3">
                <Segmented label="Availability" value={d.availability} onChange={(v) => set({ availability: v })}
                  options={[{ value: "now", label: "Available now" }, { value: "soon", label: "From a date" }, { value: "booked", label: "Fully booked" }]} />
                {d.availability === "soon" && (
                  <TextField label="Free from" type="date" value={d.availableFrom ?? ""} onChange={(v) => set({ availableFrom: v || null })} />
                )}
                <TextField label="Typical price (optional)" value={d.rate} onChange={(v) => set({ rate: v.slice(0, 40) })} placeholder="e.g. $55/hr, or $2.10/sq ft hang & finish" />
                <Chips label="Open to" options={OPEN_TO} value={d.openTo} onChange={(v) => set({ openTo: v })} />
              </div>
            </Card>

            <Card>
              <Label>Credentials</Label>
              <div className="flex flex-col gap-3">
                <TextField label="License number (if your state requires one)" value={d.license} onChange={(v) => set({ license: v })} />
                <Toggle label="I carry liability insurance" value={d.insured} onChange={(v) => set({ insured: v })} />
                <div className="grid grid-cols-2 gap-2">
                  <NumberField label="Crew size" value={num(d.crew)} onChange={(v) => set({ crew: toInt(v, 9999) })} />
                  <NumberField label="Years in business" value={num(d.years)} onChange={(v) => set({ years: toInt(v, 100) })} />
                </div>
              </div>
            </Card>

            <Card>
              <Label>How people reach you</Label>
              <div className="flex flex-col gap-3">
                <TextField label="Phone" type="tel" value={d.phone} onChange={(v) => set({ phone: v })} placeholder="303-555-0100" />
                <TextField label="Email" type="email" value={d.email} onChange={(v) => set({ email: v })} />
                <TextField label="Instagram or website" value={d.web} onChange={(v) => set({ web: v })} placeholder="@yourshop or yourshop.com" />
              </div>
            </Card>

            {!mine && (
              <label className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-hat)]" />
                <span>I&apos;m allowed to list this business, and I agree its details and photos will be shown publicly in Hard Hat Estimator once approved. I can edit or delete the listing any time.</span>
              </label>
            )}
            {tried && (problems.length > 0 || !agree) && (
              <ul className="flex flex-col gap-1 rounded-xl border border-bad/40 bg-bad/10 p-3 text-sm" role="alert">
                {[...problems, ...(!agree ? ["Tick the box to agree to the listing being public."] : [])].map((p) => <li key={p}>• {p}</li>)}
              </ul>
            )}
            {err && <p className="text-sm font-semibold text-bad" role="alert">{err}</p>}
            <Button size="lg" onClick={save} disabled={busy || uploading > 0}>{busy ? "Saving…" : mine ? "Save changes" : "Send for review"}</Button>

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-mute">
              <span>Signed in as {email}. <button className="font-semibold underline" onClick={() => cloud.signOut()}>Sign out</button></span>
              {mine && <button className="inline-flex items-center gap-1 font-semibold text-bad" onClick={() => setConfirmDelete(true)}><Trash className="h-4 w-4" />Delete listing</button>}
            </div>
            <p className="flex gap-2 text-xs text-subtle"><Info className="mt-0.5 h-4 w-4 shrink-0" />Your sign-in email stays private. Only what you type above is shown.</p>
          </div>
        )}
        <Footer />
      </Page>
      <TabBar />
      {toast}
      <SignInSheet open={signIn} onClose={() => setSignIn(false)} why="Sign in to make or edit your listing. We'll email you a code." />
      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete your listing?">
        <div className="flex flex-col gap-3">
          <p className="text-sm text-mute">Your listing, its photos and its reviews are deleted for good.</p>
          <Button variant="danger" onClick={remove} disabled={busy}><Trash className="h-5 w-5" />Delete listing</Button>
        </div>
      </Modal>
    </>
  );
}
