/**
 * Runs the Supabase migration's functions as real signed-in users on a local
 * Postgres. Skipped unless PM_TEST_PG is set to a psql connection string
 * (e.g. "host=/var/tmp/hhpg port=5433 user=postgres dbname=hh") on a database
 * that has supabase/tests/local-auth-stub.sql and the migration applied.
 */
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { can, type Action } from "../../src/lib/pm/permissions";
import { ROLES, type RecordType } from "../../src/lib/pm/types";

const CONN = process.env.PM_TEST_PG;
const run = (sql: string) => execFileSync("psql", [CONN!, "-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const U = { owner: "11111111-1111-1111-1111-111111111111", sub: "22222222-2222-2222-2222-222222222222", field: "33333333-3333-3333-3333-333333333333", stranger: "44444444-4444-4444-4444-444444444444" };
const EMAIL = { owner: "dana@example.com", sub: "sam@acedrywall.example", field: "lee@example.com", stranger: "x@example.com" };
type Who = keyof typeof U;
/** Run SQL as a signed-in user (role `authenticated`, like an API call). */
function as(who: Who, sql: string): string {
  const claims = JSON.stringify({ sub: U[who], email: EMAIL[who], email_verified: true, role: "authenticated" }).replace(/'/g, "''");
  return run(`begin; set local role authenticated; set local request.jwt.claims = '${claims}'; ${sql}; commit;`).split("\n").filter(Boolean).pop() ?? "";
}
function fails(who: Who, sql: string): string {
  try { as(who, sql); } catch (e) { return String((e as { stderr?: string }).stderr ?? e); }
  return "";
}
const j = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
const P = `p-${Date.now()}`;
const push = (who: Who, rows: unknown[]) => JSON.parse(as(who, `select public.pm_push('${P}', ${j(rows)})`));
const pull = (who: Who, since = 0) => JSON.parse(as(who, `select public.pm_pull('${P}', ${since})`));

describe.skipIf(!CONN)("cloud database (Supabase migration on local Postgres)", () => {
  it("uses exactly the same permission table as the app", () => {
    const types: RecordType[] = ["member", "company", "drawing", "document", "rfi", "submittal", "task", "dailylog", "punch", "meeting", "photo"];
    const actions: Action[] = ["view", "create", "edit", "delete", "answer", "approve", "revise", "manageTeam", "viewMoney"];
    const rows: string[] = [];
    for (const r of ROLES) for (const a of actions) for (const t of types) for (const own of [false, true]) rows.push(`('${r.value}','${a}','${t}',${own},${can(r.value, a, t, own)})`);
    const mismatches = run(`select count(*) from (values ${rows.join(",")}) v(role, action, type, own, expected) where public.pm_can(role, action, type, own) <> expected`);
    expect(mismatches).toBe("0");
  });

  it("shares a project, invites people, and keeps strangers out", () => {
    as("owner", `select public.pm_share_project('${P}', 'Maple St', 'Lee', '12 Maple St', 'm-owner', ${j({ id: P, name: "Maple St", bid: { markupPct: 20 }, priceLock: { total: 50000 } })})`);
    expect(fails("stranger", `select public.pm_pull('${P}', 0)`)).toMatch(/not on this project/);
    expect(fails("sub", `select public.pm_invite('${P}', 'x@y.com', 'pm', 'm', '')`)).toMatch(/not on this project/);
    as("owner", `select public.pm_invite('${P}', '${EMAIL.sub.toUpperCase()}', 'sub', 'm-sub', 'c-ace')`);
    as("owner", `select public.pm_invite('${P}', '${EMAIL.field}', 'field', 'm-field', '')`);
    expect(as("sub", "select public.pm_accept_invites()")).toBe("1");
    expect(as("field", "select public.pm_accept_invites()")).toBe("1");
    expect(pull("sub").role).toBe("sub");
    expect(fails("sub", `select public.pm_invite('${P}', 'x@y.com', 'pm', 'm', '')`)).toMatch(/can't change the team/);
    expect(fails("owner", `select public.pm_remove_access('${P}', '${EMAIL.owner}')`)).toMatch(/at least one owner/);
  });

  it("blocks direct table access through the API", () => {
    expect(fails("owner", "select * from public.pm_records")).toMatch(/permission denied/);
    expect(fails("owner", "select * from public.pm_projects")).toMatch(/permission denied/);
  });

  it("hides money from roles that can't see it, and won't let them change it", () => {
    const rfi = { id: "rfi-1", type: "rfi", version: 1, data: { subject: "Header", question: "LVL?", costImpact: 1200, responses: [], assigneeId: "" } };
    expect(push("owner", [rfi]).accepted).toHaveLength(1);
    expect(pull("owner").records[0].data.costImpact).toBe(1200);
    expect(pull("sub").records[0].data).not.toHaveProperty("costImpact");
    const job = JSON.parse(as("sub", `select public.pm_get_job('${P}')`));
    expect(job).not.toHaveProperty("bid");
    expect(job.name).toBe("Maple St");
    expect(fails("sub", `select public.pm_set_job('${P}', '{}'::jsonb)`)).toMatch(/can't change the estimate/);

    const mine = { id: "rfi-2", type: "rfi", version: 1, data: { subject: "Board", question: "Green or cement?", costImpact: 999, responses: [] } };
    expect(push("sub", [mine]).accepted).toHaveLength(1);
    expect(pull("owner").records.find((r: { id: string }) => r.id === "rfi-2").data.costImpact).toBe(0);
  });

  it("applies the role rules to every change", () => {
    const r1 = pull("owner").records.find((r: { id: string }) => r.id === "rfi-1");
    expect(push("sub", [{ ...r1, version: 2, data: { ...r1.data, subject: "Edited by sub" } }]).refused[0].reason).toBe("forbidden");
    const r2 = pull("sub").records.find((r: { id: string }) => r.id === "rfi-2");
    expect(push("sub", [{ ...r2, version: 2, data: { ...r2.data, subject: "Board in bath" } }]).accepted).toHaveLength(1);
    const official = { ...r2, version: 3, data: { ...r2.data, subject: "Board in bath", responses: [{ id: "x", text: "Cement", official: true }] } };
    expect(push("sub", [official]).refused[0].reason).toBe("forbidden");
    expect(push("owner", [official]).accepted).toHaveLength(1);
    // Field workers don't see documents at all.
    push("owner", [{ id: "doc-1", type: "document", version: 1, data: { name: "Contract" } }]);
    expect(pull("field").records.map((r: { type: string }) => r.type)).not.toContain("document");
    expect(push("field", [{ id: "log-1", type: "dailylog", version: 1, data: { date: "2026-12-11" } }]).accepted).toHaveLength(1);
    expect(push("field", [{ id: "rfi-3", type: "rfi", version: 1, data: { subject: "x" } }]).refused[0].reason).toBe("forbidden");
  });

  it("refuses stale saves, accepts retries, keeps history and reads changes since a cursor", () => {
    const before = pull("owner");
    const r1 = before.records.find((r: { id: string }) => r.id === "rfi-1");
    const v2 = { ...r1, version: 2, data: { ...r1.data, status: "answered" } };
    expect(push("owner", [v2]).accepted).toHaveLength(1);
    expect(push("owner", [v2]).accepted).toHaveLength(1); // retry of the same save
    expect(push("owner", [{ ...r1, version: 2, data: { ...r1.data, status: "closed" } }]).refused[0]).toMatchObject({ reason: "stale", version: 2 });
    expect(run(`select count(*) from public.pm_history where project_id = '${P}' and id = 'rfi-1'`)).toBe("1");
    const later = pull("owner", before.cursor);
    expect(later.records.map((r: { id: string }) => r.id)).toEqual(["rfi-1"]);
    expect(push("owner", [{ ...v2, version: 3, deleted: true }]).accepted).toHaveLength(1);
    expect(pull("owner", later.cursor).records[0]).toMatchObject({ id: "rfi-1", deleted: true });
  });

  it("logs activity with the signed-in user", () => {
    as("sub", `select public.pm_log('${P}', ${j([{ id: "a1", at: "2026-12-11T10:00:00Z", by: "Sam", action: "created", ref: { type: "rfi", id: "rfi-2" }, title: "RFI 2", changes: [] }])})`);
    expect(pull("owner").activity.map((a: { id: string }) => a.id)).toContain("a1");
    expect(run(`select by_user from public.pm_activity where id = 'a1' and project_id = '${P}'`)).toBe(U.sub);
  });
});
