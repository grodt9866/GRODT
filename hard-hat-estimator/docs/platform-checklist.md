# Unified construction platform: implementation checklist

Status key: **Done** = works end to end and is tested. **Partial** = works, with the limit named. **Planned** = not built.
**Needs outside service/hardware** = can't be honestly finished without a backend, a third-party API or a device.

Last updated: 2026-12-13 (Estimator tab added; System 1 and the subs marketplace shipped).

## Phase 1 audit (what already existed)

| Area | What was there | Kept / reused |
|---|---|---|
| Project record | `Job` in localStorage (`src/lib/jobs.ts`, `jobsRepo`): name, client, address, status | Yes: a job **is** the project. The workspace hangs off its id. |
| Prices | **Updated 2026-12-13**: search bar, collapsible categories, sizes and grades grouped with a picker, your own sizes and materials (add, edit, delete) usable from a job's "From my price list". | Yes |
| Estimating | **Estimator tab** (2026-12-13): one guided estimate across trades with job and trade dropdowns, material grades, suggested prices, photos and a day-by-day timeline from the crew's own pace; saves a job with items, timeline, photos and tasks. Plus the original 5 calculators (drywall, paint, concrete, framing, roofing), extra materials, prices, sample prices | Yes, unchanged |
| Bid / financial | Labor, subs, allowances, overhead, markup, rounding, deposit, payment steps, price lock on send | Yes, unchanged |
| Change orders | Numbered, priced, on the job and the quote PDF | Yes: RFIs now create change orders here |
| Quotes | Branded PDF, share | Yes |
| Invoices | **Added 2026-12-13**: Invoice tab on every job. Numbered (INV-1001…), prefilled from the quote's deposit / progress / final rows and change orders, editable lines, terms (receipt, Net 7/15/30), branded PDF to share or download, record payments, paid / part paid / overdue status, contract summary; job marked Paid when fully billed and paid. On-device only (no online card payments). | New |
| Subcontractor bidding | Bid requests, received bids, accept | Yes |
| Directory / leads | Local Pros, Open jobs (21 cities, Colorado first: Denver, Boulder, Aspen) + who's pulling permits (Denver, Boulder) + Colorado subcontractor directory (2,665 licensed companies: specialty, phone, base city) | Yes |
| Open public contracts | **Added 2026-12-13**: Bids tab lists open construction solicitations, Colorado first: Denver (bids, estimates, bid tabulations), CDOT Go Sheet (advertised + coming soon statewide), Boulder County and Grand Junction, plus NYC (City Record) and LA (RAMP LA), refreshed daily by `scripts/fetch-bids.mjs`. Suggested bid = agency estimate, else the middle of similar awards in that city (last 18 months), adjusted for the user's overhead and markup. "Price it" opens the Estimator; the saved job shows as "Your bid". Qualification lists get no price. More cities need sources with due dates and links; federal (SAM.gov) needs an API key signup (owner approval). | New |
| Users / roles | None (no accounts, by owner decision for v1) | New role model added (see below) |
| Backend | None: static GitHub Pages PWA | Not added (needs owner approval) |

## System 1: Project management

| Feature | Status | Notes |
|---|---|---|
| Shared project database | **Done** | IndexedDB `hh-pm`: records, history, activity, files. One repository (`src/lib/pm/store.ts`) so a server can replace it. |
| Project creation / workspace | **Done** | Every job has a workspace at `/project?id=…`, linked from the job screen. |
| Project dashboard | **Done** | Open RFIs, submittals, punch, overdue, contract (quote + change orders), last daily log, my items, recent activity. |
| Drawing management + revisions | **Done** | Sheets by number and discipline; every revision kept with file, date, note, who; duplicate sheet numbers refused. |
| Documents + approvals | **Done** | Folders, versions, send for approval, approve / reject with notes; a new version resets approval. |
| RFIs | **Done** | Numbered; linked to drawing **and revision**; flags when the drawing has been revised since; ball in court, due, official answers, cost and schedule impact. |
| Submittals | **Done** | Numbered; spec section, company, reviewer, resubmissions, review decisions (approved / as noted / revise / rejected). |
| Daily logs | **Done** | One per date; crews with workers and hours (man-hours), work, delays, safety, photos; copy yesterday's crews. |
| Punch list | **Done** | Numbered; location, drawing, assignee, photos, open → ready to check → closed. |
| Change orders | **Done** | Existing feature; an RFI with a cost impact makes one in one tap. |
| Meeting minutes | **Done** | Attendees, items with owner and date; an item becomes a linked task. |
| Tasks | **Done** | Assignee, due, status, link back to where it came from. |
| Contractor / sub management | **Done** | Company directory shared across projects (type, trade, contact, license, insurance expiry with an expired warning); people per project with role and company. |
| Photo documentation | **Done** | Camera or library; gallery; attached to logs and punch items. |
| Activity history / audit trail | **Done** | Every create, edit, delete, revision, answer and approval with who, when and what changed. Every record keeps its earlier versions. |
| Comments on any record | **Done** | |
| Cross-links | **Done** | "Linked to this" on every record (e.g. RFIs and punch items on a drawing). |
| Project file export / import | **Done** | Records + files + activity in one file; move a project to another device. |
| Role-based permissions | **Done (shared projects)** / Partial (device-only) | Shared projects: sign-in, and the server checks every change against the role (`pm_can`, tested on Postgres against the app's table). Device-only projects: role picked per device ("I am"), not security. **Goes live once Supabase is connected** (docs/cloud-setup.md). |
| Project communication | **Partial** | Comments, RFI / submittal responses and answers sync between people on a shared project; "send to" by email or share sheet. Not yet: push / email notifications, chat. |
| Real-time collaboration | **Built, waiting on Supabase project** | Two-way sync, offline first, live "changed" pings, conflict handling (first save wins, the other is kept in history). Tested end to end with two browsers against the real SQL. |
| Secure document storage | **Built, waiting on Supabase project** | Private storage bucket, members only; files download on demand and are cached on the device. Device-only projects never upload. |
| Main backup includes projects | **Planned** | The app-wide backup covers jobs, prices and settings; projects use their own project file for now. |

## Local subs marketplace (added on request, 2026-12-11)

| Feature | Status | Notes |
|---|---|---|
| Browse local subs by city/ZIP and trade, Airbnb-style cards | **Done** | Photos, rating, availability, saved (heart, on this device), filters: available now, licensed, insured, top rated. Merges the existing Google Sheet listings. |
| Self-serve listings with photos | **Done** | Sign in, one listing per account, admin approval queue at /pros/admin. |
| Reviews and reports | **Done** | One review per signed-in person; not verified against real jobs. Admins can hide reviews. |
| Ask a pro for a bid | **Done** | Opens a job's bid request with that pro pinned first. |
| Who's pulling permits in town | **Done** | Contractors named on recently issued permits, from the cities' open data (only cities whose feeds name contractors). Not listings; labeled as such. |
| Distance search (miles) | Planned | Today "near" means same ZIP, ZIP region, city or state; no geocoding. |
| In-app messaging | Planned | Contact is by call, text, email or the bid-request text. |

## Systems 2–6

| System | Status | What exists today |
|---|---|---|
| 2. Estimating & financial spreadsheets | **Partial** | Calculators, prices, bid, labor, subs, markup, change orders, payment steps. Not yet: general spreadsheet engine with formulas, Excel import/export (.xlsx), charts, budgets vs actuals, purchase orders, cost codes, inventory. |
| 3. Scheduling (Gantt) | **Planned** | — |
| 4. Advanced scheduling (CPM, baselines, leveling) | **Planned** | — |
| 5. BIM (IFC viewing, elements, clash) | **Planned** | Will need a geometry/IFC engine (e.g. web-ifc, open source) added as a dependency. |
| 6. Survey & site layout | **Planned** | File-based (CSV/LandXML points) first. GNSS / total-station links **need hardware + vendor SDKs**. |

## Waiting on the owner

- Supabase approved (2026-12-11). Needs: the Supabase project created by the owner, then the steps in docs/cloud-setup.md.
- An email sender (SMTP) for sign-in emails to people outside the Supabase team: owner's call.
