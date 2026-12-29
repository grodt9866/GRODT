"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { readJSON, writeJSON } from "../storage";
import { pm, setFileFallback, subscribe } from "../pm/store";
import { cloud, cloudEnabled, listenForChanges, supabase, supabaseApi } from "./api";
import { cloudState, newCloudState, setCloudState, syncProject, type CloudState } from "./sync";

if (cloudEnabled) setFileFallback(async (p, id) => {
  if (!cloudState(p)) return null;
  const blob = await supabaseApi.download(p, id);
  return blob ? { name: id, blob } : null;
});

/** The signed-in person (email), or "" — and whether we've checked yet. */
export function useSession() {
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(!cloudEnabled);
  useEffect(() => {
    if (!cloudEnabled) return;
    let unsub = () => {};
    let live = true;
    supabase().then((sb) => {
      sb.auth.getSession().then(({ data }) => { if (live) { setEmail(data.session?.user.email ?? ""); setReady(true); } });
      const { data } = sb.auth.onAuthStateChange((event, s) => {
        setEmail(s?.user.email ?? "");
        // Just signed in: join any projects this email was invited to.
        if (event === "SIGNED_IN") cloud.acceptInvites().then((n) => { if (n) window.dispatchEvent(new CustomEvent("hh-cloud-joined")); }).catch(() => undefined);
      });
      unsub = () => data.subscription.unsubscribe();
    }).catch(() => setReady(true));
    return () => { live = false; unsub(); };
  }, []);
  return { email, ready };
}

/** Sync state for one project, kept up to date automatically while it's open. */
export function useCloudProject(projectId: string) {
  const { email, ready } = useSession();
  const [state, setState] = useState<CloudState | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const ping = useRef<() => void>(() => undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setState(cloudState(projectId));
    const on = (e: Event) => { if ((e as CustomEvent).detail === `cloud:${projectId}`) setState(cloudState(projectId)); };
    window.addEventListener("hh-storage", on);
    return () => window.removeEventListener("hh-storage", on);
  }, [projectId]);

  const linked = Boolean(state);
  const syncNow = useCallback(async () => {
    if (!cloudEnabled || !email || !cloudState(projectId)) return;
    if (!navigator.onLine) { setError("Offline: changes are saved here and will sync when you're back online."); return; }
    setSyncing(true);
    try {
      const r = await syncProject(projectId, supabaseApi);
      setError("");
      if (r.pushed) ping.current();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/not on this project/i.test(msg) ? "You no longer have access to this shared project." : `Couldn't sync: ${msg}`);
    } finally { setSyncing(false); setState(cloudState(projectId)); }
  }, [projectId, email]);

  // Sync when opened, a moment after any change, when back online, when someone else saves, and every minute.
  useEffect(() => {
    if (!linked || !email) return;
    const soon = () => { clearTimeout(timer.current); timer.current = setTimeout(syncNow, 1500); };
    syncNow();
    const unsub = subscribe((p) => { if (p === projectId || p === "_org") soon(); });
    const onStore = (e: Event) => { if ((e as CustomEvent).detail === "jobs") soon(); };
    window.addEventListener("hh-storage", onStore);
    window.addEventListener("online", soon);
    const every = setInterval(syncNow, 60_000);
    let stop = () => {};
    listenForChanges(projectId, soon).then((l) => { ping.current = l.ping; stop = l.stop; }).catch(() => undefined);
    return () => { unsub(); clearInterval(every); clearTimeout(timer.current); window.removeEventListener("hh-storage", onStore); window.removeEventListener("online", soon); stop(); };
  }, [linked, email, projectId, syncNow]);

  /** Put this device's project in the cloud, with the person sharing it as owner. */
  const share = useCallback(async (job: { id: string; name: string; client: string; address: string }, memberId: string) => {
    await cloud.shareProject(job.id, job.name, job.client, job.address, memberId, job);
    setCloudState(projectId, newCloudState("owner", memberId));
    await syncNow();
  }, [projectId, syncNow]);

  /** Stop syncing on this device (the shared copy stays for everyone else). */
  const unlink = useCallback(() => { setCloudState(projectId, null); }, [projectId]);

  return { enabled: cloudEnabled, ready, email, state, linked, syncing, error, syncNow, share, unlink };
}

/** Open a project someone shared with me on this device for the first time. */
export async function joinShared(projectId: string): Promise<boolean> {
  // Right after signing in the invite may not be accepted yet: do it first.
  await cloud.acceptInvites().catch(() => 0);
  const mine = (await cloud.myProjects()).find((p) => p.id === projectId);
  if (!mine) return false;
  if (!cloudState(projectId)) setCloudState(projectId, newCloudState(mine.role as CloudState["role"], mine.member_id, mine.company_id));
  const jobs = readJSON<{ id: string }[]>("jobs", []);
  if (!jobs.some((j) => j.id === projectId)) {
    const now = new Date().toISOString();
    writeJSON("jobs", [{ id: projectId, name: mine.name, client: mine.client, address: mine.address, scope: "", status: "won", createdAt: now, updatedAt: "", items: [],
      bid: { taxPct: 0, laborHours: 0, laborRate: 0, equipment: 0, dumpster: 0, permits: 0, misc: 0, overheadPct: 0, markupPct: 0, depositPct: 0 } }, ...jobs]);
  }
  await syncProject(projectId, supabaseApi);
  await pm.all(projectId);
  return true;
}
