"use client";
/**
 * The cloud backend (Supabase). Turned on by NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY at build time; without them the app stays
 * device-only and none of this loads. Both values are public by design: access
 * is controlled by sign-in and the database functions in supabase/migrations.
 */
import type { SupabaseClient, Session } from "@supabase/supabase-js";

export const CLOUD_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const CLOUD_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const cloudEnabled = Boolean(CLOUD_URL && CLOUD_KEY);

let clientP: Promise<SupabaseClient> | null = null;
/** Loaded only when a cloud feature is used, so device-only pages stay small. */
export function supabase(): Promise<SupabaseClient> {
  if (!cloudEnabled) return Promise.reject(new Error("Shared projects aren't switched on in this build."));
  clientP ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(CLOUD_URL, CLOUD_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "hh:cloud-auth" } }));
  return clientP;
}

export interface CloudRow { id: string; type: string; version: number; deleted?: boolean; data: Record<string, unknown> }
export interface PullResult {
  role: string; memberId: string; companyId: string; cursor: number;
  records: CloudRow[];
  activity: { id: string; at: string; by: string; action: string; ref: { type: string; id: string }; title: string; changes: string[] }[];
}
export interface PushResult { accepted: { id: string; version: number }[]; refused: { id: string; reason: "stale" | "forbidden" | "invalid"; version: number | null }[] }

/** Everything the sync engine needs from a server (a fake one in tests). */
export interface CloudApi {
  pull(project: string, since: number): Promise<PullResult>;
  push(project: string, rows: CloudRow[]): Promise<PushResult>;
  log(project: string, rows: unknown[]): Promise<number>;
  upload(project: string, fileId: string, blob: Blob): Promise<void>;
  download(project: string, fileId: string): Promise<Blob | null>;
  getJob(project: string): Promise<Record<string, unknown> | null>;
  setJob(project: string, job: unknown): Promise<void>;
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const sb = await supabase();
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export const supabaseApi: CloudApi = {
  pull: (p, since) => rpc("pm_pull", { p_project: p, p_since: since }),
  push: (p, rows) => rpc("pm_push", { p_project: p, p_rows: rows }),
  log: (p, rows) => rpc("pm_log", { p_project: p, p_rows: rows }),
  async upload(p, fileId, blob) {
    const sb = await supabase();
    const { error } = await sb.storage.from("pm-files").upload(`${p}/${fileId}`, blob, { upsert: false, contentType: blob.type || "application/octet-stream" });
    // Already uploaded (e.g. a retry): fine.
    if (error && !/exists|duplicate/i.test(error.message)) throw new Error(error.message);
  },
  async download(p, fileId) {
    const sb = await supabase();
    const { data, error } = await sb.storage.from("pm-files").download(`${p}/${fileId}`);
    return error ? null : data;
  },
  getJob: (p) => rpc("pm_get_job", { p_project: p }),
  setJob: (p, job) => rpc("pm_set_job", { p_project: p, p_job: job }),
};

export const cloud = {
  shareProject: (id: string, name: string, client: string, address: string, memberId: string, job: unknown) =>
    rpc<void>("pm_share_project", { p_id: id, p_name: name, p_client: client, p_address: address, p_member_id: memberId, p_job: job }),
  myProjects: () => rpc<{ id: string; name: string; client: string; address: string; role: string; member_id: string; company_id: string; updated_at: string }[]>("pm_my_projects", {}),
  acceptInvites: () => rpc<number>("pm_accept_invites", {}),
  invite: (project: string, email: string, role: string, memberId: string, companyId: string) =>
    rpc<void>("pm_invite", { p_project: project, p_email: email, p_role: role, p_member_id: memberId, p_company_id: companyId }),
  team: (project: string) => rpc<{ members: { userId: string; email: string; memberId: string; role: string }[]; invites: { email: string; memberId: string; role: string }[] }>("pm_team", { p_project: project }),
  removeAccess: (project: string, email: string) => rpc<void>("pm_remove_access", { p_project: project, p_email: email }),

  /** Email a sign-in link and code. */
  async sendCode(email: string) {
    const sb = await supabase();
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.href } });
    if (error) throw new Error(/rate|seconds/i.test(error.message) ? "Too many emails just now. Wait a minute and try again." : error.message);
  },
  async verifyCode(email: string, token: string) {
    const sb = await supabase();
    const { error } = await sb.auth.verifyOtp({ email, token, type: "email" });
    if (error) throw new Error(/expired|invalid/i.test(error.message) ? "That code didn't work. Check it, or send a new one." : error.message);
  },
  async signOut() { (await supabase()).auth.signOut(); },
  async session(): Promise<Session | null> { return (await (await supabase()).auth.getSession()).data.session; },
};

/** A tiny "something changed" ping per project, so other people's screens pull right away. */
export async function listenForChanges(project: string, onChange: () => void): Promise<{ ping: () => void; stop: () => void }> {
  const sb = await supabase();
  const ch = sb.channel(`pm:${project}`, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "changed" }, () => onChange()).subscribe();
  return {
    ping: () => { ch.send({ type: "broadcast", event: "changed", payload: {} }).catch(() => undefined); },
    stop: () => { sb.removeChannel(ch); },
  };
}
