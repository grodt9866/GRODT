# Overnight plan (Dec 7, 2026, 1:45–6:00 a.m. Mountain)

Owner's goal: a very professional, money-making app that fits the Hard Hat Facts brand. Owner said:
"Do whatever you think will have the best results and whatever will create the best app."

## Rules for every round (never break)
- Never sign up for, pay for or deploy to any NEW outside service. GitHub Pages deploy (push to main) is already approved.
- No real brand logos. USG, Quikrete, IKO, GAF named only in Rules of thumb.
- No backend, no accounts: data stays in the browser.
- Calculator math must keep reproducing the spec examples (calc.test.ts). Never weaken or skip a test.
- Ship only when `npx tsc --noEmit`, `npm run lint`, `npm test` and `NEXT_PUBLIC_BASE_PATH=/GRODT npm run build` all pass.
  Then push branch `claude/hard-hat-estimator-app-55qm46` and fast-forward main (`git push origin HEAD:main`).
- Stop starting new work at 5:45 a.m. Mountain; final deploy and report by 6:00.

## Step 1: finish the Bids feature (approved by owner, option A)
1. `src/lib/bids.ts` (pure, tested in `bids.test.ts`):
   - types BidRequest {trade, area, due, notes, includeQuantities, sentTo: string[]} and ReceivedBid {id, from, phone, email, amount, days, start, license, insured, notes, at, accepted?}
   - `stateFromZip(zip)` via ZIP3 ranges; `stateFromArea("City, ST" | ZIP)`; `areaFromAddress(address)` (ZIP or "City, ST", never the street)
   - `bidRequestText(job, req, materials, business, siteUrl, applyUrl)` short SMS-friendly text: trade, area, scope, quantities (optional), due date, what to include (price, start, duration, license #, insurance), reply-to, then "Sent with Hard Hat Estimator" + get-listed link
   - `compareBids(bids, yourCost)` -> sorted, low, high, avg, vs-estimate
   - `smsHref(phone, body)` (`sms:NUM?&body=`), `mailHref(email, subject, body)`, `mapsSearchUrl(trade, area)`
2. `Job` gets optional `bidRequest` and `bidsIn` (jobs.ts). Backups include them automatically.
3. `src/lib/stateBoards.ts`: 50 states + DC + federal SAM.gov: official bid portal (+ optional DOT/construction board) and contractor license lookup.
   Research output (if it survived) is at /tmp/claude-0/s/296182914201/scratchpad/state-bids.json; otherwise re-research official .gov links only.
4. Job view (`src/app/jobs/view/page.tsx`): "Get bids" card (id="bids"): trade, area, due date, notes, include quantities;
   "Send to listed pros" (matching pros from the directory, Text/Email each, mark as sent); "Send to anyone" (share sheet + Copy, with a
   "Request for Bid" PDF, no prices); "Find more contractors" (Google Maps search, state license lookup); "Bids received" (add, compare, lowest flag,
   vs your estimate, accept, call/text).
5. New `/bids` page + "Bids" tab (5 tabs): hero "Find work. Get bids.", get bids on a job (pick a job / new job), public bid boards by state
   (default from ZIP), SAM.gov, plus a "search {city} bid opportunities" link for cities, counties and school districts. Home gets a Bids row.
6. Move `useDirectory` from pros/page.tsx into `src/lib/useDirectory.ts` for reuse.

## Step 2: review loop (repeat until 5:45 a.m.)
Each round: build, screenshot every screen (390x844, light + dark) with Playwright, then spawn 20 independent reviewer agents with
different points of view (homeowner, drywall sub, roofer, GC, estimator, small-business owner, Instagram follower who's new to the app,
UX designer, accessibility auditor, performance engineer, security reviewer, SEO/marketing, conversion/monetization, brand designer,
copy editor, PWA/offline tester, QA tester hunting bugs, data-accuracy checker for calculator math, privacy reviewer, competitor-app power user).
Give them the screenshots and code paths, not my opinion. Each scores 1–10 on: visual polish, ease of use, trust/professionalism, accuracy,
speed, accessibility, mobile feel, brand fit, money-making potential, bugs. Log scores per round in `docs/review-log.md`.
Fix the most-cited issues first, re-test, ship, next round.
