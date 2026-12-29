"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { contactLinks, type Pro } from "@/lib/directory";
import { CLOUD_URL, cloudEnabled } from "@/lib/cloud/api";
import { useSession } from "@/lib/cloud/useCloud";
import { useJobs } from "@/lib/jobs";
import { availabilityLabel, isListing, listingToPro } from "@/lib/subs";
import { useDirectory } from "@/lib/useDirectory";
import { Button, Footer, Modal, Page, Pill, TabBar, TextField, TopBar, useToast } from "@/components/ui";
import { Briefcase, Check, ChevronRight, Globe, Info, Mail, Message, Phone, Pin, Share, Shield, Star, Trash, Users } from "@/components/icons";
import { SignInSheet } from "@/components/cloud/CloudPanels";
import { Cover, Rating, SaveHeart, placeOf } from "@/components/pros/kit";
import type { ListingDetail, Review } from "@/lib/cloud/subsApi";

const api = () => import("@/lib/cloud/subsApi").then((m) => m.subsApi);
const monthYear = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "long", year: "numeric" });

function Stars({ value, onPick, size = "h-5 w-5" }: { value: number; onPick?: (n: number) => void; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" role={onPick ? "radiogroup" : undefined} aria-label={onPick ? "Stars" : `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => onPick ? (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => onPick(n)}
          className="flex h-11 w-11 items-center justify-center rounded-full active:bg-surface-2">
          <Star className={`h-7 w-7 ${n <= value ? "fill-hat text-hat" : "text-subtle"}`} />
        </button>
      ) : <Star key={n} className={`${size} ${n <= value ? "fill-current" : "text-subtle"}`} />)}
    </span>
  );
}

function ReviewForm({ id, mine, onDone }: { id: string; mine?: Review; onDone: () => void }) {
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [body, setBody] = useState(mine?.body ?? "");
  const [name, setName] = useState(mine?.name ?? "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true); setErr("");
    try { await (await api()).review(id, stars, body, name); onDone(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-3">
      <div><span className="mb-1 block text-[13px] font-medium text-mute">How did it go?</span><Stars value={stars} onPick={setStars} /></div>
      <TextField label="Your review" value={body} onChange={setBody} multiline placeholder="Quality, communication, cleanup, on time and on budget?" />
      <TextField label="Your name as shown" value={name} onChange={setName} placeholder="e.g. Kim R." />
      {err && <p className="text-sm font-semibold text-bad">{err}</p>}
      <Button onClick={send} disabled={busy || !stars || !name.trim()}>{mine ? "Update review" : "Post review"}</Button>
      <p className="text-xs text-subtle">Shown publicly with the name above. One review per person; post again to change it.</p>
    </div>
  );
}

export default function ProView() {
  const [id, setId] = useState("");
  useEffect(() => { setId(new URLSearchParams(window.location.search).get("id") ?? ""); }, []);
  const { pros, loaded } = useDirectory();
  const { email } = useSession();
  const { jobs } = useJobs();
  const [detail, setDetail] = useState<ListingDetail | null | undefined>(undefined);
  const [admin, setAdmin] = useState(false);
  const [signIn, setSignIn] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [askBid, setAskBid] = useState(false);
  const [toast, show] = useToast();

  const listing = isListing(id);
  const load = useCallback(() => {
    if (!listing || !cloudEnabled) return;
    api().then((a) => a.get(id.slice(2))).then(setDetail).catch(() => setDetail(null));
  }, [id, listing]);
  useEffect(load, [load, email]);
  useEffect(() => { if (email && cloudEnabled) api().then((a) => a.isAdmin()).then(setAdmin).catch(() => undefined); }, [email]);

  // Fresh from the cloud when we have it; otherwise the cached directory copy (works offline, and for sheet listings).
  const cached = pros.find((p) => p.id === id);
  const p: Pro | undefined = detail ? listingToPro(detail, CLOUD_URL) : cached;
  const waiting = !id || (listing && detail === undefined && !cached) || (!listing && !loaded);

  if (waiting) return (<><TopBar title="Pro" back="/pros" /><Page><p className="text-center text-sm text-mute">Loading…</p></Page><TabBar /></>);
  if (!p) return (
    <><TopBar title="Pro" back="/pros" /><Page>
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-8 text-center">
        <Users className="h-8 w-8 text-hat-ink" />
        <p className="mt-3 font-semibold">This listing isn&apos;t available.</p>
        <p className="mt-1 text-sm text-mute">It may have been removed, or it&apos;s still waiting for review.</p>
        <Link href="/pros" className="mt-4 font-semibold text-hat-ink underline underline-offset-2">Browse local pros</Link>
      </div></Page><TabBar /></>
  );

  const c = contactLinks(p);
  const reviews = detail?.reviewList ?? [];
  const mine = reviews.find((r) => r.mine);
  const avail = availabilityLabel(p);
  const facts: [typeof Shield, string][] = [
    ...(p.license ? [[Shield, `Licensed · ${p.license}`] as [typeof Shield, string]] : []),
    ...(p.insured ? [[Check, "Says they're insured"] as [typeof Shield, string]] : []),
    ...(p.crew ? [[Users, `Crew of ${p.crew}`] as [typeof Shield, string]] : []),
    ...(p.years ? [[Briefcase, `${p.years} year${p.years === 1 ? "" : "s"} in business`] as [typeof Shield, string]] : []),
    ...(p.radius ? [[Pin, `Works up to ${p.radius} miles from ${p.city || "base"}`] as [typeof Shield, string]] : []),
  ];
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: p.business, text: `${p.business} — ${p.trades.join(", ")} in ${placeOf(p)}`, url }); return; } catch { return; } }
    await navigator.clipboard?.writeText(url); show("Link copied");
  };
  const needSignIn = (why: string, then: () => void) => (email ? then() : setSignIn(why));
  const btn = "inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 text-sm font-semibold active:bg-line";
  const recentJobs = [...jobs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);

  return (
    <>
      <TopBar title="Local pro" back="/pros" action={<button onClick={share} aria-label="Share" className="mr-1 flex h-11 w-11 items-center justify-center rounded-full active:bg-surface-2"><Share className="h-5 w-5" /></button>} />
      <Page>
        <div data-wide className="mx-auto flex w-full max-w-4xl flex-col gap-5">
          {detail?.status && detail.status !== "approved" && (
            <p className="flex gap-2 rounded-xl border border-hat/40 bg-hat/10 p-3 text-sm"><Info className="mt-0.5 h-4 w-4 shrink-0" />
              {detail.status === "pending" ? "Waiting for review: only you and admins can see this page." : detail.status === "rejected" ? "Not approved: only you and admins can see it." : "Hidden from the directory."}
              {detail.mine && <Link href="/pros/me" className="ml-auto font-semibold underline">Edit</Link>}
            </p>
          )}
          <div className="relative">
            <Cover p={p} tall />
            <SaveHeart id={p.id} name={p.business} className="absolute right-3 top-3" />
          </div>

          <div>
            <h2 className="display text-[30px] leading-tight">{p.business}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-mute">
              <Rating p={p} big />
              <span className="inline-flex items-center gap-1"><Pin className="h-4 w-4" />{placeOf(p)}{p.zip ? ` ${p.zip}` : ""}</span>
              {p.since && <span>Listed since {monthYear(p.since)}</span>}
            </div>
            {(avail || p.rate) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {avail && <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${p.availability === "booked" ? "bg-surface-2 text-mute" : "bg-good/15 text-good"}`}>{avail}</span>}
                {p.rate && <span className="rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold">{p.rate}</span>}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {c.call && <a className={btn} href={c.call}><Phone className="h-4 w-4" />Call</a>}
            {c.text && <a className={btn} href={c.text}><Message className="h-4 w-4" />Text</a>}
            {c.email && <a className={btn} href={c.email}><Mail className="h-4 w-4" />Email</a>}
            {c.web && <a className={btn} href={c.web} target="_blank" rel="noopener nofollow ugc"><Globe className="h-4 w-4" />{c.webLabel}</a>}
          </div>
          <Button size="lg" onClick={() => setAskBid(true)}><Briefcase className="h-5 w-5" />Ask for a bid on a job</Button>

          <section className="border-t border-line pt-5">
            <h3 className="text-lg font-bold">About</h3>
            {p.contact && <p className="mt-1 text-sm text-mute">Contact: {p.contact}</p>}
            {p.about ? <p className="mt-2 whitespace-pre-line leading-relaxed">{p.about}</p> : <p className="mt-2 text-sm text-subtle">No description yet.</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">{p.trades.map((t) => <Pill key={t}>{t}</Pill>)}</div>
            {p.openTo.length > 0 && <p className="mt-3 text-sm text-mute">Open to: {p.openTo.join(" · ")}</p>}
            {facts.length > 0 && (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {facts.map(([Icon, text]) => <li key={text} className="flex items-center gap-3"><Icon className="h-5 w-5 shrink-0 text-hat-ink" /><span>{text}</span></li>)}
              </ul>
            )}
          </section>

          {listing && (
            <section className="border-t border-line pt-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  {p.reviews ? <><Star className="h-5 w-5 fill-current" />{(p.rating ?? 0).toFixed(1)} · {p.reviews} review{p.reviews === 1 ? "" : "s"}</> : "Reviews"}
                </h3>
                {cloudEnabled && !detail?.mine && detail?.status !== "pending" && (
                  <Button variant="secondary" size="md" onClick={() => needSignIn("Sign in to leave a review. We'll email you a code.", () => setReviewing(true))}>{mine ? "Edit your review" : "Write a review"}</Button>
                )}
              </div>
              {reviews.length === 0 ? <p className="mt-2 text-sm text-mute">No reviews yet. Worked with them? Be the first.</p> : (
                <ul className="mt-4 grid gap-5 sm:grid-cols-2">
                  {reviews.map((r, i) => (
                    <li key={i} className={r.hidden ? "opacity-50" : ""}>
                      <div className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 font-bold">{r.name.slice(0, 1).toUpperCase()}</span>
                        <div><div className="font-semibold leading-tight">{r.name}{r.mine && <span className="ml-1 text-xs text-subtle">(you)</span>}</div>
                          <div className="text-xs text-subtle">{monthYear(r.at)}</div></div>
                      </div>
                      <div className="mt-1.5"><Stars value={r.stars} size="h-3.5 w-3.5" /></div>
                      {r.body && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{r.body}</p>}
                      {r.mine && <button className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-mute underline" onClick={async () => { await (await api()).deleteReview(id.slice(2)); load(); show("Review deleted"); }}><Trash className="h-3.5 w-3.5" />Delete</button>}
                      {admin && r.author && <button className="mt-1 ml-3 text-xs font-semibold text-mute underline" onClick={async () => { await (await api()).adminReview(id.slice(2), r.author!, !r.hidden); load(); }}>{r.hidden ? "Show review" : "Hide review"}</button>}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-xs text-subtle">Reviews come from signed-in users. We don&apos;t check them against real jobs.</p>
            </section>
          )}

          <section className="flex flex-col gap-2 border-t border-line pt-5 text-sm">
            <p className="flex gap-2 text-subtle"><Info className="mt-0.5 h-4 w-4 shrink-0" />Licenses, insurance and work quality aren&apos;t verified. Check the license on your state&apos;s lookup, ask for proof of insurance, and get a written quote.</p>
            {listing && cloudEnabled && !detail?.mine && (
              <button className="self-start font-semibold text-mute underline" onClick={() => needSignIn("Sign in to report a listing.", () => setReporting(true))}>Report this listing</button>
            )}
            {admin && <Link href="/pros/admin" className="inline-flex items-center gap-1 self-start font-semibold text-hat-ink">Admin: review listings<ChevronRight className="h-4 w-4" /></Link>}
          </section>
          <Footer />
        </div>
      </Page>
      <TabBar />
      {toast}

      <Modal open={reviewing} onClose={() => setReviewing(false)} title={`Review ${p.business}`}>
        <ReviewForm id={id.slice(2)} mine={mine} onDone={() => { setReviewing(false); load(); show("Thanks — review posted"); }} />
      </Modal>
      <Modal open={reporting} onClose={() => setReporting(false)} title="Report this listing">
        <div className="flex flex-col gap-3">
          <TextField label="What's wrong?" value={reason} onChange={setReason} multiline placeholder="Wrong number, not a real business, unsafe work, fake reviews…" />
          <Button disabled={!reason.trim()} onClick={async () => {
            try { await (await api()).report(id.slice(2), reason); setReporting(false); setReason(""); show("Thanks — we'll take a look"); } catch (e) { show(e instanceof Error ? e.message : String(e)); }
          }}>Send report</Button>
        </div>
      </Modal>
      <Modal open={askBid} onClose={() => setAskBid(false)} title="Ask for a bid">
        <div className="flex flex-col gap-3">
          <p className="text-sm text-mute">Pick the job. Its bid request opens with {p.business} at the top, ready to text or email the scope (never the street address).</p>
          {recentJobs.length > 0 && (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
              {recentJobs.map((j) => (
                <li key={j.id}><Link href={`/jobs/view?id=${j.id}&bidTo=${encodeURIComponent(p.id)}#bids`} className="flex items-center gap-3 px-4 py-3 active:bg-surface-2">
                  <Briefcase className="h-5 w-5 shrink-0 text-hat-ink" /><span className="min-w-0 flex-1 truncate font-medium">{j.name}</span><ChevronRight className="h-4 w-4 text-subtle" />
                </Link></li>
              ))}
            </ul>
          )}
          <Link href="/jobs" className="block"><Button variant={recentJobs.length ? "secondary" : "primary"} className="w-full">{recentJobs.length ? "Another job" : "Go to Jobs to start one"}</Button></Link>
          <p className="text-xs text-subtle">Or just call or text them with the buttons above.</p>
        </div>
      </Modal>
      <SignInSheet open={Boolean(signIn)} onClose={() => setSignIn("")} why={signIn} />
    </>
  );
}
