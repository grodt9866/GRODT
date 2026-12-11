# Shared projects (Supabase) — setup

**Status (2026-12-11): connected.** Project `bhtumevcystbxiksgmzi` (us-west-2). Migration applied, sign-in URLs set,
build settings in `.github/workflows/deploy-estimator.yml`. Still to do: an email sender (step 5), which also unlocks the sign-in code in the email (step 4).

The app works without this: projects stay on each device. Connecting Supabase turns
on sign-in, sharing a project with a team, server-checked roles, live sync and cloud files.
Until the two GitHub variables below are set, the live site shows none of it.

## What runs where

| Piece | Where | Notes |
|---|---|---|
| Sign-in | Supabase Auth, email code / link | No passwords. |
| Data | Postgres tables `pm_*` | Row-level security on, **no policies**: nothing is readable or writable directly. |
| Rules | `pm_*` database functions | Every read and write checks the caller's role with `pm_can()`, the same table as `src/lib/pm/permissions.ts` (a test compares all 1,188 combinations). |
| Money | `pm_pull` / `pm_get_job` | RFI cost impact and the estimate are removed for superintendents, subs and field workers, and they can't change them. |
| Files | Storage bucket `pm-files` (private, 100 MB/file) | Path starts with the project id; only its members can read or add. |
| Live updates | Realtime broadcast `pm:<project>` | Carries no data, just "something changed"; each device then pulls what it's allowed to see. |

## One-time setup

1. **Create the project** at supabase.com (free plan is fine to start). Any region near your users.
2. **Run the migration**: SQL editor → paste `supabase/migrations/20261211000000_projects.sql` → Run.
   (Or with the CLI: `supabase link --project-ref <ref>` then `supabase db push`.)
3. **Auth → URL configuration**
   - Site URL: `https://grodt9866.github.io/GRODT/`
   - Redirect URLs: `https://grodt9866.github.io/GRODT/**`
4. **Auth → Email templates → Magic link**: add the code so people can type it on the same phone:
   `<p>Your sign-in code: <b>{{ .Token }}</b></p>` (keep the link too).
5. **Auth → SMTP**: Supabase's built-in email only sends to your own team's addresses and a few per hour.
   Before inviting real crews, connect an email sender (e.g. the brand Gmail with an app password,
   or a service like Resend). **This is another outside service: owner's call.**
6. **GitHub → repository Settings → Secrets and variables → Actions → Variables** (variables, not secrets — both are public):
   - `SUPABASE_URL` = Project URL (`https://<ref>.supabase.co`)
   - `SUPABASE_ANON_KEY` = the publishable / anon key
7. Re-run the "Deploy Hard Hat Estimator" workflow. The Overview page of every project now shows **Team access**.

## Using it

- Owner opens a project → Overview → **Sign in** → **Share this project**. The project, its files and the estimate go up.
- Team page → add the person with their **email** and **role** → **Invite** (shares a link). They sign in with that email and the project appears.
- Change a role: edit the person, then **Invite again**. Remove access: **Remove**.
- Everyone keeps working offline; changes sync on open, a moment after each change, when back online, when someone else saves, and every minute.
- Two people edit the same thing at once: the first save wins, the other person is told, and their version stays in the record's history.

## Testing the database locally

```bash
psql "$PG" -f supabase/tests/local-auth-stub.sql -f supabase/migrations/20261211000000_projects.sql
PM_TEST_PG="$PG" npx vitest run supabase/tests
```

## Local pros marketplace (the Pros tab)

Migration `supabase/migrations/20261211010000_subs.sql` (applied to the live project on 2026-12-11).

- A business signs in on **Pros → List business** and makes one listing (photos, trades, city, availability, contact). New listings wait for review.
- **Admins** review them at `/pros/admin/`: approve, reject with a note, hide, see reports, hide reviews. Only emails in `public.sub_admins` are admins. The brand Gmail is the first admin. To add another, run in the Supabase SQL editor:
  `insert into public.sub_admins values (lower('someone@example.com'));`
- Signed-in people can leave one review per listing and report listings. Reviews aren't tied to real jobs (the page says so).
- Photos go to the public `sub-photos` bucket (5 MB max, JPEG/PNG/WebP). The app shrinks them to 1600 px first. People can only add or delete files in their own folder.
- Edits to an approved listing go live right away. A hidden listing stays hidden until an admin shows it.

## Known limits

- RFI / submittal / punch numbers are given on each device: two people creating one offline at the same moment can get the same number.
- Removing someone's access stops their syncing; anything already on their device stays there.
- Deleting a job on one device doesn't delete the shared project in the cloud.
