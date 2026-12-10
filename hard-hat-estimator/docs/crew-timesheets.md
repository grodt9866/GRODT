# Crew timesheets and pay

**Where:** the **Crew** tab (`/crew`) for the contractor, and `/timesheet` for each worker.

## The workflow (v1, no accounts)

1. **Crew → Crew → Add employee or sub**: name, W-2 or 1099, pay rate, optional Venmo / Cash App / Zelle.
2. **Send invite link**: texts the worker a link to `/timesheet/#join=…`. The hash (never sent to a server) holds their worker id, name, your business name and your open jobs, so their days come back tied to the right person and job.
3. The worker logs each day on their phone: start/end + break (or total hours), job, what they worked on, what got done, notes, photos and videos. Subs can add a flat amount.
4. **Send to boss** packs the unsent days (with photos and videos) into one timecard file and opens the phone's share sheet (text, email, AirDrop).
5. Contractor taps **+ Timecard** and opens the file. Days land as *Waiting*. Approve, mark *Needs fix*, or edit.
6. **Pay** tab: hours (regular / OT / double time), gross pay, labor cost, owed vs paid, per person and per job. **Pay $X** records the payment (method, check #, date) and marks those days paid; Venmo and Cash App get a link that opens the app with the amount filled in. Payroll CSV and daily-logs CSV for the books.
7. Each job's **Price** tab shows approved crew hours and cost against the bid's labor, the latest daily logs, and the crew's real cost per hour with a button to use it as the bid's labor rate.

No phone? **Log time** on the Timecards tab lets a foreman (or the worker on a shared tablet) fill in days on the contractor's device.

## Pay rules

- Overtime is counted per worker per workweek, in the order hours were worked, so the job that caused the overtime carries it.
- Federal (FLSA): over 40 hrs/week at 1.5x. California (Labor Code 510): over 8/day 1.5x, over 12/day 2x, weekly 40 without double counting, 7th consecutive day rules. Or straight time.
- Subs: straight time + flat amounts, no overtime, no burden.
- Labor cost = gross × (1 + employer burden %) for employees. Default 7.65% (employer Social Security + Medicare); contractors should add workers' comp, unemployment and insurance.
- Pay is **gross**. The app does not withhold taxes or move money.

## Code

| Path | What |
| --- | --- |
| `src/lib/crew/types.ts` | Data model (Worker, TimeEntry, Payment, CrewSettings) |
| `src/lib/crew/pay.ts` | Pure hours / overtime / pay / job-cost math (`pay.test.ts`) |
| `src/lib/crew/store.ts` | localStorage repos and hooks (swap for an API in v2) |
| `src/lib/crew/media.ts` | Photos and videos in IndexedDB (swap for cloud storage in v2) |
| `src/lib/crew/transfer.ts`, `share.ts` | Invite link, timecard file, import/merge rules (`transfer.test.ts`) |
| `src/lib/crew/payout.ts` | Quick-pay links, payroll and daily-log CSVs |
| `src/app/crew/`, `src/app/timesheet/` | Contractor and worker screens |
| `src/components/crew/` | Entry editor, daily log view, job labor section |

Backups include workers, timecards, payments and pay rules; photos and videos stay on the device.

## v2 with accounts

Each worker signs in on their phone; `entriesRepo` / `workersRepo` / `paymentsRepo` call the API, `media.ts` uploads to storage, and the invite link + timecard file steps go away (records already carry stable ids and `updatedAt` for merging). Contractor notes on *Needs fix* then reach the worker. Real payouts and tax withholding need a payroll / payments provider.
