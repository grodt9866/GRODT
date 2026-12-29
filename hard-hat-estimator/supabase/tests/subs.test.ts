/**
 * The local-subs marketplace functions, run as real users on a local Postgres.
 * Skipped unless PM_TEST_PG is set (see cloud.test.ts).
 */
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const CONN = process.env.PM_TEST_PG;
const run = (sql: string) => execFileSync("psql", [CONN!, "-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const id = (n: number) => `5${n}000000-0000-0000-0000-${String(Date.now()).slice(-12).padStart(12, "0")}`;
const U = { sub: id(1), admin: id(2), client: id(3), other: id(4) };
const EMAIL = { sub: `ace-${Date.now()}@example.com`, admin: `boss-${Date.now()}@example.com`, client: "client@example.com", other: "o@example.com" };
type Who = keyof typeof U | "anon";

function as(who: Who, sql: string): string {
  const setup = who === "anon" ? "set local role anon; set local request.jwt.claims = '{\"role\":\"anon\"}';"
    : `set local role authenticated; set local request.jwt.claims = '${JSON.stringify({ sub: U[who], email: EMAIL[who], role: "authenticated" })}';`;
  return run(`begin; ${setup} ${sql}; commit;`);
}
function fails(who: Who, sql: string): string {
  try { as(who, sql); } catch (e) { return String((e as { stderr?: string }).stderr ?? e); }
  return "";
}
const j = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
const json = (s: string) => JSON.parse(s || "null");

const LISTING = {
  business: "Ace Drywall", contact: "Sam", trades: ["Drywall", "Painting"], city: "Denver", state: "co", zip: "80202-1234",
  phone: "303-555-0100", email: "sam@ace.example", about: "Hang, tape, finish.", availability: "now", crew: 4, years: 12,
  insured: true, license: "D-123", photos: [`${U.sub}/mxijbvzm-psikmj.jpg`], rate: "$2.10/sq ft",
};

describe.skipIf(!CONN)("local subs marketplace (Supabase migration on local Postgres)", () => {
  it("makes one pending listing per account that the public can't see yet", () => {
    expect(fails("anon", `select public.sub_save(${j(LISTING)})`)).toMatch(/permission denied|Sign in/);
    expect(fails("sub", `select public.sub_save(${j({ ...LISTING, trades: [] })})`)).toMatch(/at least one trade/);
    expect(fails("sub", `select public.sub_save(${j({ ...LISTING, phone: "", email: "" })})`)).toMatch(/phone number or email/);
    expect(fails("sub", `select public.sub_save(${j({ ...LISTING, photos: [`${U.other}/x.jpg`] })})`)).toMatch(/Bad photo/);
    const saved = json(as("sub", `select public.sub_save(${j(LISTING)})`));
    expect(saved).toMatchObject({ status: "pending", state: "CO", zip: "80202", business: "Ace Drywall" });
    // Photo paths (a 36-character user id + file name) come back whole.
    expect(saved.photos).toEqual(LISTING.photos);
    // Saving again updates the same listing.
    const again = json(as("sub", `select public.sub_save(${j({ ...LISTING, crew: 5 })})`));
    expect(again.id).toBe(saved.id);
    expect(again.crew).toBe(5);
    expect(json(as("anon", "select public.sub_browse()")).some((l: { id: string }) => l.id === saved.id)).toBe(false);
    expect(as("anon", `select public.sub_get('${saved.id}')`)).toBe("");
    expect(json(as("sub", `select public.sub_get('${saved.id}')`))).toMatchObject({ mine: true, status: "pending" });
  });

  it("lets only admins approve, and then shows it publicly without private fields", () => {
    const mine = json(as("sub", "select public.sub_mine()"));
    expect(fails("sub", `select public.sub_admin_set('${mine.id}', 'approved', '')`)).toMatch(/Admins only/);
    expect(fails("client", "select public.sub_admin_list()")).toMatch(/Admins only/);
    run(`insert into public.sub_admins values ('${EMAIL.admin}') on conflict do nothing`);
    const queue = json(as("admin", "select public.sub_admin_list()"));
    expect(queue.find((l: { id: string }) => l.id === mine.id)).toMatchObject({ status: "pending", accountEmail: EMAIL.sub });
    as("admin", `select public.sub_admin_set('${mine.id}', 'approved', '')`);
    const pub = json(as("anon", "select public.sub_browse()")).find((l: { id: string }) => l.id === mine.id);
    expect(pub).toMatchObject({ business: "Ace Drywall", reviews: 0, rating: null });
    expect(pub).not.toHaveProperty("accountEmail");
    expect(pub).not.toHaveProperty("status");
    // Editing an approved listing keeps it live.
    as("sub", `select public.sub_save(${j({ ...LISTING, availability: "booked" })})`);
    expect(json(as("anon", `select public.sub_get('${mine.id}')`))).toMatchObject({ availability: "booked", status: null });
  });

  it("takes one review per person, never from the business itself", () => {
    const { id: L } = json(as("sub", "select public.sub_mine()"));
    expect(fails("anon", `select public.sub_review('${L}', 5, 'great', 'Kim')`)).toMatch(/permission denied|Sign in/);
    expect(fails("sub", `select public.sub_review('${L}', 5, 'we rule', 'Sam')`)).toMatch(/own business/);
    expect(fails("client", `select public.sub_review('${L}', 6, 'x', 'Kim')`)).toMatch(/1 to 5/);
    as("client", `select public.sub_review('${L}', 4, 'Clean work', 'Kim R.')`);
    as("client", `select public.sub_review('${L}', 5, 'Clean work, on time', 'Kim R.')`);
    as("other", `select public.sub_review('${L}', 3, 'OK', 'Pat')`);
    const got = json(as("anon", `select public.sub_get('${L}')`));
    expect(got).toMatchObject({ reviews: 2, rating: 4 });
    expect(got.reviewList[0]).not.toHaveProperty("author", expect.any(String));
    // An admin hides one; the public count and average follow.
    as("admin", `select public.sub_admin_review('${L}', '${U.other}', true)`);
    expect(json(as("anon", `select public.sub_get('${L}')`))).toMatchObject({ reviews: 1, rating: 5 });
  });

  it("takes reports, hides listings, and blocks direct table access", () => {
    const { id: L } = json(as("sub", "select public.sub_mine()"));
    as("client", `select public.sub_report('${L}', 'Wrong phone number')`);
    expect(json(as("admin", "select public.sub_admin_list()")).find((l: { id: string }) => l.id === L).reports[0].reason).toBe("Wrong phone number");
    as("admin", `select public.sub_admin_set('${L}', 'hidden', 'Phone number did not work')`);
    expect(as("anon", `select public.sub_get('${L}')`)).toBe("");
    expect(json(as("sub", "select public.sub_mine()"))).toMatchObject({ status: "hidden", adminNote: "Phone number did not work" });
    // Editing a hidden listing doesn't sneak it back out.
    as("sub", `select public.sub_save(${j(LISTING)})`);
    expect(json(as("sub", "select public.sub_mine()")).status).toBe("hidden");
    expect(fails("client", "select * from public.sub_listings")).toMatch(/permission denied/);
    expect(fails("anon", "select * from public.sub_reviews")).toMatch(/permission denied/);
    expect(fails("anon", "select public.sub_admin_list()")).toMatch(/permission denied/);
  });

  it("lets a business delete its listing and everything with it", () => {
    const { id: L } = json(as("sub", "select public.sub_mine()"));
    as("sub", "select public.sub_delete()");
    expect(as("sub", "select public.sub_mine()")).toBe("");
    expect(run(`select count(*) from public.sub_reviews where listing = '${L}'`)).toBe("0");
    run(`delete from public.sub_admins where email = '${EMAIL.admin}'`);
  });
});
