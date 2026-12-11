"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Label, Modal, Pill, TextField } from "@/components/ui";
import { Problems, fmtTime } from "@/components/pm/kit";
import { cloud, cloudEnabled } from "@/lib/cloud/api";
import { useCloudProject, useSession } from "@/lib/cloud/useCloud";
import { ROLES, type Member } from "@/lib/pm/types";
import { useJobs } from "@/lib/jobs";

const roleLabel = (r: string) => ROLES.find((x) => x.value === r)?.label ?? r;

/** Email → 6-digit code (or the link in the email) → signed in. */
export function SignInSheet({ open, onClose, why }: { open: boolean; onClose: () => void; why?: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const act = async (f: () => Promise<void>) => { setBusy(true); setErr(""); try { await f(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); } };
  return (
    <Modal open={open} onClose={onClose} title="Sign in">
      <div className="flex flex-col gap-3">
        {why && <p className="text-sm text-mute">{why}</p>}
        {!sent ? (
          <>
            <TextField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@company.com" hint="No password: we email you a sign-in code." />
            <Button disabled={busy || !/^\S+@\S+\.\S+$/.test(email)} onClick={() => act(async () => { await cloud.sendCode(email.trim()); setSent(true); })}>{busy ? "Sending…" : "Email me a code"}</Button>
          </>
        ) : (
          <>
            <p className="text-sm">We emailed <b>{email}</b>. Type the code from the email, or open its link on this device.</p>
            <TextField label="Code" value={code} onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 10))} placeholder="123456" />
            <Button disabled={busy || code.length < 6} onClick={() => act(async () => { await cloud.verifyCode(email.trim(), code); onClose(); })}>{busy ? "Checking…" : "Sign in"}</Button>
            <Button variant="ghost" size="md" onClick={() => { setSent(false); setCode(""); }}>Use a different email</Button>
          </>
        )}
        <Problems list={err ? [err] : []} />
      </div>
    </Modal>
  );
}

/** Overview card: share the project with the team and see sync status. */
export function ProjectCloudCard({ job, me, canManage }: { job: { id: string; name: string; client: string; address: string }; me?: Member; canManage: boolean }) {
  const c = useCloudProject(job.id);
  const [signIn, setSignIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!c.enabled) return null;
  const status = c.state?.lastSync ? `Synced ${fmtTime(c.state.lastSync)}` : "Not synced yet";
  return (
    <Card>
      <Label right={c.linked && <Pill tone={c.error ? "neutral" : "good"}>{c.syncing ? "Syncing…" : c.error ? "Not synced" : "Shared"}</Pill>}>Team access</Label>
      {!c.ready ? <p className="text-sm text-mute">Checking sign-in…</p>
        : !c.email ? (
          <>
            <p className="text-sm text-mute">{c.linked ? "Sign in to keep this shared project in sync." : "Sign in to share this project with your crew, subs and office: everyone sees the same drawings, RFIs and logs, and each person gets only what their role allows."}</p>
            <div className="mt-3"><Button size="md" onClick={() => setSignIn(true)}>Sign in</Button></div>
          </>
        ) : c.linked ? (
          <>
            <p className="text-sm">{status} · signed in as {c.email} ({roleLabel(c.state!.role)})</p>
            {c.error && <p className="mt-1 text-sm text-bad">{c.error}</p>}
            {c.state?.problems?.length ? <ul className="mt-2 list-disc pl-5 text-xs text-mute">{c.state.problems.slice(0, 5).map((p) => <li key={p}>{p}</li>)}</ul> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="md" variant="secondary" disabled={c.syncing} onClick={c.syncNow}>Sync now</Button>
              <Link href={`/project?id=${job.id}&s=team`} className="inline-flex h-11 items-center rounded-xl px-4 text-[15px] font-semibold text-mute active:bg-surface-2">Who has access</Link>
            </div>
          </>
        ) : canManage ? (
          <>
            <p className="text-sm text-mute">Put this project in the cloud so the people you invite can open it on their phones. It keeps working offline and syncs when there&apos;s signal.</p>
            <div className="mt-3"><Button size="md" disabled={busy || !me} onClick={async () => {
              setBusy(true); setErr("");
              try { await c.share(job, me!.id); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
            }}>{busy ? "Sharing…" : "Share this project"}</Button></div>
            {!me && <p className="mt-2 text-xs text-subtle">Pick yourself on the Team page first.</p>}
            <Problems list={err ? [err] : []} />
          </>
        ) : <p className="text-sm text-mute">Only an owner, admin or project manager can share this project.</p>}
      <SignInSheet open={signIn} onClose={() => setSignIn(false)} />
    </Card>
  );
}

/** Team page: who can sign in to this project, and invites. */
export function TeamAccess({ projectId, members, canManage }: { projectId: string; members: Member[]; canManage: boolean }) {
  const c = useCloudProject(projectId);
  const [team, setTeam] = useState<Awaited<ReturnType<typeof cloud.team>> | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(() => { cloud.team(projectId).then(setTeam).catch((e) => setErr(e.message)); }, [projectId]);
  useEffect(() => { if (c.linked && c.email && canManage) load(); }, [c.linked, c.email, canManage, load]);
  if (!c.enabled || !c.linked || !c.email || !canManage) return null;
  const access = (m: Member) => {
    const e = m.email.trim().toLowerCase();
    if (team?.members.some((x) => x.memberId === m.id || (e && x.email === e))) return "signed-in";
    if (team?.invites.some((x) => x.memberId === m.id || (e && x.email === e))) return "invited";
    return "";
  };
  const invite = async (m: Member) => {
    setErr("");
    try {
      await cloud.invite(projectId, m.email, m.role, m.id, m.companyId);
      load();
      const url = `${window.location.origin}${window.location.pathname}?id=${projectId}`;
      const text = `You're on "${document.title.split(" | ")[0]}" in Hard Hat Estimator as ${roleLabel(m.role)}. Sign in with ${m.email} here: ${url}`;
      if (navigator.share) await navigator.share({ title: "Join the project", text }).catch(() => undefined);
      else window.location.href = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Join the project")}&body=${encodeURIComponent(text)}`;
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  };
  return (
    <Card>
      <Label>Sign-in access</Label>
      <p className="mb-2 text-xs text-subtle">People sign in with the email on their card here. Their role decides what they see and change, checked by the server.</p>
      <ul className="divide-y divide-line">
        {members.map((m) => {
          const a = access(m);
          return (
            <li key={m.id} className="flex items-center gap-2 py-2.5 text-sm">
              <span className="min-w-0 flex-1 truncate"><b>{m.name}</b> <span className="text-subtle">{m.email || "no email"} · {roleLabel(m.role)}</span></span>
              {a === "signed-in" ? <Pill tone="good">Has access</Pill>
                : !m.email ? <span className="text-xs text-subtle">Add an email</span>
                : <Button size="md" variant={a === "invited" ? "ghost" : "secondary"} onClick={() => invite(m)}>{a === "invited" ? "Invite again" : "Invite"}</Button>}
              {a && m.email && <Button size="md" variant="danger" onClick={async () => { if (!confirm(`Remove ${m.name}'s access to this project?`)) return; try { await cloud.removeAccess(projectId, m.email); load(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } }}>Remove</Button>}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-subtle">Changed someone&apos;s role? Tap Invite again to update their access.</p>
      <Problems list={err ? [err] : []} />
    </Card>
  );
}

/** Jobs page: projects other people shared with me that aren't on this device yet, plus sign in / out. */
export function SharedWithMe() {
  const { email, ready } = useSession();
  const { jobs } = useJobs();
  const [list, setList] = useState<Awaited<ReturnType<typeof cloud.myProjects>>>([]);
  const [signIn, setSignIn] = useState(false);
  useEffect(() => {
    if (!email) { setList([]); return; }
    const load = () => cloud.myProjects().then(setList).catch(() => setList([]));
    load();
    window.addEventListener("hh-cloud-joined", load);
    return () => window.removeEventListener("hh-cloud-joined", load);
  }, [email]);
  if (!cloudEnabled || !ready) return null;
  const notHere = list.filter((p) => !jobs.some((j) => j.id === p.id));
  return (
    <Card>
      <Label right={email ? <button type="button" className="text-sm font-semibold text-mute underline" onClick={() => cloud.signOut()}>Sign out</button> : undefined}>Shared projects</Label>
      {!email ? (
        <div className="flex items-center gap-3"><p className="flex-1 text-sm text-mute">Invited to a project? Sign in to open it.</p><Button size="md" variant="secondary" onClick={() => setSignIn(true)}>Sign in</Button></div>
      ) : notHere.length ? (
        <ul className="divide-y divide-line">{notHere.map((p) => (
          <li key={p.id}><Link href={`/project?id=${p.id}`} className="flex items-center gap-2 py-2.5 text-sm"><span className="flex-1 truncate font-semibold">{p.name}</span><span className="text-xs text-subtle">{roleLabel(p.role)}</span></Link></li>
        ))}</ul>
      ) : <p className="text-sm text-mute">Signed in as {email}. Projects shared with you show up here.</p>}
      <SignInSheet open={signIn} onClose={() => setSignIn(false)} />
    </Card>
  );
}

