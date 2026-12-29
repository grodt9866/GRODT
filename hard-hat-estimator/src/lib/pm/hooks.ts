"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { readJSON, writeJSON } from "../storage";
import { can as canDo, type Action } from "./permissions";
import { blank } from "./logic";
import { pm, subscribe } from "./store";
import type { Activity, Member, PMRecord, RecordOf, RecordType, Role } from "./types";
import { ORG } from "./types";
import { cloudState } from "../cloud/sync";

export interface ProjectData {
  loaded: boolean;
  error: string;
  records: PMRecord[];
  activity: Activity[];
  of: <T extends RecordType>(t: T) => RecordOf<T>[];
  byId: (id?: string) => PMRecord | undefined;
  reload: () => void;
}

/** Everything in one project, kept fresh when anything is saved (here or in another tab). */
export function useProject(projectId: string): ProjectData {
  const [state, setState] = useState<{ loaded: boolean; error: string; records: PMRecord[]; activity: Activity[] }>({ loaded: false, error: "", records: [], activity: [] });
  const reload = useCallback(() => {
    if (!projectId) return;
    Promise.all([pm.all(projectId), pm.activity(projectId)])
      .then(([records, activity]) => setState({ loaded: true, error: "", records, activity }))
      .catch((e) => setState((s) => ({ ...s, loaded: true, error: e instanceof Error ? e.message : "This browser can't open the project database." })));
  }, [projectId]);
  useEffect(() => {
    reload();
    return subscribe((p) => { if (p === projectId || p === ORG) reload(); });
  }, [projectId, reload]);
  return useMemo(() => {
    const index = new Map(state.records.map((r) => [r.id, r]));
    return {
      ...state, reload,
      of: <T extends RecordType>(t: T) => state.records.filter((r) => r.type === t) as RecordOf<T>[],
      byId: (id?: string) => (id ? index.get(id) : undefined),
    };
  }, [state, reload]);
}

/**
 * Who is using this device on this project. No accounts in v1: the person picks
 * themselves from the team. The first time a project opens, its owner is added.
 */
export function useMe(projectId: string, data: ProjectData, ownerName: string) {
  const key = `pm-me:${projectId}`;
  const [meId, setMeId] = useState<string>("");
  // A shared project: the signed-in person's role and record come from the cloud, not this device.
  const [shared, setShared] = useState<{ role: Role; memberId: string } | null>(null);
  useEffect(() => {
    setMeId(readJSON<string>(key, ""));
    const read = () => { const c = cloudState(projectId); setShared(c ? { role: c.role, memberId: c.memberId } : null); };
    read();
    const on = (e: Event) => { if ((e as CustomEvent).detail === `cloud:${projectId}`) read(); };
    window.addEventListener("hh-storage", on);
    return () => window.removeEventListener("hh-storage", on);
  }, [key, projectId]);
  const members = data.of("member");
  const me = members.find((m) => m.id === (shared ? shared.memberId : meId));

  useEffect(() => {
    if (!data.loaded || data.error || members.length || cloudState(projectId)) return;
    // Brand-new project: the person who opened it runs it.
    let cancelled = false;
    pm.save({ ...blank("member"), projectId, type: "member", name: ownerName || "Me", role: "owner" }, ownerName || "Me")
      .then((m) => { if (!cancelled) { writeJSON(key, m.id); setMeId(m.id); } })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [data.loaded, data.error, members.length, projectId, ownerName, key]);

  const role: Role = shared ? shared.role : me?.role ?? (members.length ? "field" : "owner");
  const name = me?.name ?? (ownerName || "Me");
  return {
    me: me as Member | undefined, name, role, shared: Boolean(shared),
    setMe: (id: string) => { writeJSON(key, id); setMeId(id); },
    /** May I do this? `rec` decides "own" grants (made by me or assigned to me). */
    can: (action: Action, type?: RecordType, rec?: PMRecord) => canDo(role, action, type, Boolean(rec && isMine(rec, me, name))),
  };
}

export function isMine(r: PMRecord, me: Member | undefined, name: string): boolean {
  if (r.createdBy === name) return true;
  if (!me) return false;
  const a = r as { assigneeId?: string; companyId?: string };
  return a.assigneeId === me.id || (r.type !== "member" && Boolean(me.companyId) && a.companyId === me.companyId);
}
