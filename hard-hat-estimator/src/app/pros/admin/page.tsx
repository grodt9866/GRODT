"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CLOUD_URL, cloudEnabled } from "@/lib/cloud/api";
import { useSession } from "@/lib/cloud/useCloud";
import { availabilityLabel, photoUrl } from "@/lib/subs";
import { Button, Footer, Modal, Page, Pill, TabBar, TextField, TopBar, useToast } from "@/components/ui";
import { ChevronRight, Info } from "@/components/icons";
import { SignInSheet } from "@/components/cloud/CloudPanels";
import type { AdminListing, Status } from "@/lib/cloud/subsApi";

const api = () => import("@/lib/cloud/subsApi").then((m) => m.subsApi);
type Tab = "pending" | "reported" | "approved" | "other";
const TABS: { value: Tab; label: string }[] = [
  { value: "pending", label: "To review" }, { value: "reported", label: "Reported" }, { value: "approved", label: "Live" }, { value: "other", label: "Rejected / hidden" },
];
const inTab = (l: AdminListing, t: Tab) => t === "pending" ? l.status === "pending" : t === "reported" ? l.reports.length > 0
  : t === "approved" ? l.status === "approved" : l.status === "rejected" || l.status === "hidden";

/** Owner's review queue for marketplace listings. Only accounts in sub_admins get past the database check. */
export default function AdminPage() {
  const { email, ready } = useSession();
  const [signIn, setSignIn] = useState(false);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [list, setList] = useState<AdminListing[] | null>(null);
  const [tab, setTab] = useState<Tab>("pending");
  const [noting, setNoting] = useState<{ l: AdminListing; status: Status } | null>(null);
  const [note, setNote] = useState("");
  const [toast, show] = useToast();

  const [err, setErr] = useState("");
  const load = useCallback(() => {
    api().then((a) => a.adminList()).then((l) => { setList(l); setErr(""); }).catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, []);
  useEffect(() => {
    if (!email) { setAdmin(null); return; }
    api().then((a) => a.isAdmin()).then((yes) => { setAdmin(yes); if (yes) load(); }).catch(() => setAdmin(false));
  }, [email, load]);

  const setStatus = async (l: AdminListing, status: Status, n = "") => {
    try { await (await api()).adminSet(l.id, status, n); show(`${l.business}: ${status === "approved" ? "live" : status}`); load(); }
    catch (e) { show(e instanceof Error ? e.message : String(e)); }
  };

  const shown = (list ?? []).filter((l) => inTab(l, tab));
  return (
    <>
      <TopBar title="Review listings" back="/pros" />
      <Page>
        {!cloudEnabled ? <p className="text-sm text-mute">Not switched on in this build.</p>
          : !ready ? <p className="text-sm text-mute">Loading…</p>
          : !email ? (
            <div className="flex flex-col gap-3"><p className="text-sm text-mute">Sign in with an admin email to review listings.</p><Button onClick={() => setSignIn(true)}>Sign in</Button></div>
          ) : admin === false ? (
            <p className="flex gap-2 text-sm text-mute"><Info className="mt-0.5 h-4 w-4 shrink-0" />{email} isn&apos;t an admin. Admins are added in the Supabase SQL editor (see docs/cloud-setup.md).</p>
          ) : !list ? <p className="text-sm text-mute">{err || "Loading…"}</p> : (
            <div className="flex flex-col gap-4">
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
                {TABS.map((t) => {
                  const n = list.filter((l) => inTab(l, t.value)).length;
                  return <button key={t.value} aria-pressed={tab === t.value} onClick={() => setTab(t.value)}
                    className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${tab === t.value ? "border-fg bg-fg text-ink" : "border-line bg-surface text-mute"}`}>{t.label} ({n})</button>;
                })}
              </div>
              {shown.length === 0 && <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-mute">Nothing here.</p>}
              <ul className="flex flex-col gap-4">
                {shown.map((l) => (
                  <li key={l.id} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold">{l.business}</div>
                        <div className="text-sm text-mute">{[l.city, l.state].filter(Boolean).join(", ")} {l.zip} · {l.trades.join(", ")}</div>
                        <div className="text-xs text-subtle">Account: {l.accountEmail} · updated {new Date(l.updatedAt).toLocaleString()}</div>
                      </div>
                      <Pill tone={l.status === "approved" ? "good" : l.status === "pending" ? "hat" : "neutral"}>{l.status}</Pill>
                    </div>
                    {l.photos.length > 0 && (
                      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
                        {l.photos.map((p) => (
                          <a key={p} href={photoUrl(CLOUD_URL, p)} target="_blank" rel="noopener" className="shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photoUrl(CLOUD_URL, p)} alt="" className="h-24 w-24 rounded-lg object-cover" />
                          </a>
                        ))}
                      </div>
                    )}
                    <dl className="mt-3 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1 text-sm">
                      <dt className="text-subtle">Contact</dt><dd>{l.contact || "—"} · {l.phone || "no phone"} · {l.email || "no email"}</dd>
                      <dt className="text-subtle">Web</dt><dd className="break-all">{l.web || "—"}</dd>
                      <dt className="text-subtle">License</dt><dd>{l.license || "—"}{l.insured ? " · says insured" : ""}</dd>
                      <dt className="text-subtle">Availability</dt><dd>{availabilityLabel(l)}{l.rate ? ` · ${l.rate}` : ""}</dd>
                      <dt className="text-subtle">About</dt><dd className="whitespace-pre-line">{l.about || "—"}</dd>
                      {l.adminNote && <><dt className="text-subtle">Your note</dt><dd>{l.adminNote}</dd></>}
                    </dl>
                    {l.reports.length > 0 && (
                      <div className="mt-3 rounded-xl border border-bad/40 bg-bad/10 p-3 text-sm">
                        <div className="font-semibold">{l.reports.length} report{l.reports.length === 1 ? "" : "s"}</div>
                        <ul className="mt-1 list-disc pl-5">{l.reports.map((r, i) => <li key={i}>{r.reason}</li>)}</ul>
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {l.status !== "approved" && <Button size="md" onClick={() => setStatus(l, "approved")}>Approve</Button>}
                      {l.status === "pending" && <Button size="md" variant="secondary" onClick={() => { setNote(""); setNoting({ l, status: "rejected" }); }}>Reject…</Button>}
                      {l.status === "approved" && <Button size="md" variant="secondary" onClick={() => { setNote(""); setNoting({ l, status: "hidden" }); }}>Hide…</Button>}
                      <Link href={`/pros/view?id=l:${l.id}`} className="inline-flex h-11 items-center gap-1 px-2 text-sm font-semibold text-hat-ink">Open page<ChevronRight className="h-4 w-4" /></Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        <Footer />
      </Page>
      <TabBar />
      {toast}
      <SignInSheet open={signIn} onClose={() => setSignIn(false)} why="Admins: sign in to review listings." />
      <Modal open={Boolean(noting)} onClose={() => setNoting(null)} title={noting?.status === "rejected" ? "Reject listing" : "Hide listing"}>
        <div className="flex flex-col gap-3">
          <TextField label="Note to the business (they'll see it)" value={note} onChange={setNote} multiline placeholder="e.g. Photos aren't of your own work. Please upload job photos." />
          <Button onClick={async () => { if (noting) await setStatus(noting.l, noting.status, note); setNoting(null); }}>{noting?.status === "rejected" ? "Reject" : "Hide"}</Button>
        </div>
      </Modal>
    </>
  );
}
