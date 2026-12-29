import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { blank } from "../pm/logic";
import { pm } from "../pm/store";
import type { RecordOf } from "../pm/types";
import type { CloudApi, CloudRow, PullResult, PushResult } from "./api";
import { cloudState, newCloudState, setCloudState, syncProject } from "./sync";

/** An in-memory stand-in for the database functions (same version rules as pm_push). */
function fakeServer() {
  let seq = 0;
  const rows = new Map<string, CloudRow & { seq: number }>();
  const activity: { id: string; seq: number }[] = [];
  const files = new Map<string, Blob>();
  const forbidden = new Set<string>();
  const api: CloudApi = {
    async pull(_p, since): Promise<PullResult> {
      return {
        role: "owner", memberId: "m1", companyId: "", cursor: seq,
        records: [...rows.values()].filter((r) => r.seq > since).sort((a, b) => a.seq - b.seq).map((r) => { const c = structuredClone(r) as Partial<typeof r>; delete c.seq; return c as CloudRow; }),
        activity: activity.filter((a) => a.seq > since) as never,
      };
    },
    async push(_p, list): Promise<PushResult> {
      const out: PushResult = { accepted: [], refused: [] };
      for (const r of list) {
        const old = rows.get(r.id);
        if (forbidden.has(r.id)) { out.refused.push({ id: r.id, reason: "forbidden", version: old?.version ?? null }); continue; }
        if (old && r.version <= old.version) { out.refused.push({ id: r.id, reason: "stale", version: old.version }); continue; }
        rows.set(r.id, { ...structuredClone(r), data: r.deleted ? old?.data ?? {} : structuredClone(r.data), deleted: Boolean(r.deleted), seq: ++seq });
        out.accepted.push({ id: r.id, version: r.version });
      }
      return out;
    },
    async log(_p, list) { for (const a of list as { id: string }[]) activity.push({ ...a, seq: ++seq }); return list.length; },
    async upload(_p, id, blob) { files.set(id, blob); },
    async download(_p, id) { return files.get(id) ?? null; },
    async getJob() { return null; },
    async setJob() { /* not used */ },
  };
  /** Another person's save, straight into the cloud. */
  const otherSaves = (id: string, patch: Record<string, unknown>) => {
    const r = rows.get(id)!;
    rows.set(id, { ...r, version: r.version + 1, data: { ...r.data, ...patch, version: r.version + 1 }, seq: ++seq });
  };
  return { api, rows, files, activity, forbidden, otherSaves };
}

let P = "";
let n = 0;
beforeEach(() => { P = `cloud-${++n}`; setCloudState(P, newCloudState("owner", "m1")); });
const task = (title: string) => pm.save({ ...blank("task"), projectId: P, type: "task", title }, "Dana");

describe("cloud sync", () => {
  it("pushes new records, their files and activity, then stays quiet", async () => {
    const s = fakeServer();
    const f = await pm.putFile(P, new Blob(["pdf"], { type: "application/pdf" }), "A-101.pdf");
    await pm.save({ ...blank("drawing"), projectId: P, type: "drawing", sheet: "A-101", title: "Plan", revisions: [{ id: "r", rev: "0", issuedAt: "2026-12-11", note: "", by: "Dana", fileId: f.id, name: f.name, mime: f.mime, size: f.size }] }, "Dana");
    await task("Order windows");
    const first = await syncProject(P, s.api, { job: false });
    expect(first.pushed).toBe(2);
    expect(s.files.has(f.id)).toBe(true);
    expect(s.activity.length).toBe(2);
    const again = await syncProject(P, s.api, { job: false });
    expect([again.pushed, again.pulled]).toEqual([0, 0]);
    expect(cloudState(P)?.lastSync).toBeTruthy();
  });

  it("pulls other people's changes and deletions", async () => {
    const s = fakeServer();
    const t = await task("Order windows");
    await syncProject(P, s.api, { job: false });
    s.otherSaves(t.id, { status: "done" });
    const r = await syncProject(P, s.api, { job: false });
    expect(r.pulled).toBe(1);
    expect((await pm.get<"task">(t.id))?.status).toBe("done");

    s.rows.set(t.id, { ...s.rows.get(t.id)!, deleted: true, version: 3, seq: 999 });
    await syncProject(P, s.api, { job: false });
    expect(await pm.get(t.id)).toBeUndefined();
  });

  it("sends deletions made on this device", async () => {
    const s = fakeServer();
    const t = await task("Temp");
    await syncProject(P, s.api, { job: false });
    await pm.remove(t.id, "Dana", P);
    await syncProject(P, s.api, { job: false });
    expect(s.rows.get(t.id)?.deleted).toBe(true);
  });

  it("when two people edit at once, the cloud copy wins and the local one goes to history", async () => {
    const s = fakeServer();
    const t = await task("Frame walls");
    await syncProject(P, s.api, { job: false });
    s.otherSaves(t.id, { title: "Frame walls (theirs)" });
    await pm.save({ ...(await pm.get<"task">(t.id))!, title: "Frame walls (mine)" }, "Dana");
    const r = await syncProject(P, s.api, { job: false });
    expect((await pm.get<"task">(t.id))?.title).toBe("Frame walls (theirs)");
    expect(r.problems.join(" ")).toMatch(/someone/);
    expect((await pm.history(t.id)).map((h) => (h as RecordOf<"task">).title)).toContain("Frame walls (mine)");
  });

  it("a refused change is reported once and the shared copy comes back", async () => {
    const s = fakeServer();
    const t = await task("Pour footing");
    await syncProject(P, s.api, { job: false });
    s.forbidden.add(t.id);
    await pm.save({ ...(await pm.get<"task">(t.id))!, title: "Changed without permission" }, "Dana");
    const r = await syncProject(P, s.api, { job: false });
    expect(r.problems[0]).toMatch(/your role/);
    expect((await pm.get<"task">(t.id))?.title).toBe("Pour footing");
    expect((await syncProject(P, s.api, { job: false })).problems).toEqual([]);
  });

  it("fetches a shared file this device doesn't have", async () => {
    const s = fakeServer();
    const { setFileFallback } = await import("../pm/store");
    s.files.set("remote-file", new Blob(["sheet"], { type: "application/pdf" }));
    setFileFallback(async (p, id) => { const b = await s.api.download(p, id); return b ? { name: "S-201.pdf", blob: b } : null; });
    const f = await pm.getFile("remote-file", P);
    expect(await f?.blob.text()).toBe("sheet");
    setFileFallback(null);
    expect(await pm.hasFile("remote-file")).toBe(true);
  });
});
