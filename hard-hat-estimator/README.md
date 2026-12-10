# Hard Hat Estimator

Mobile-first construction material estimator and bid builder — the app version of the
**Hard Hat Facts Estimating Kit**. Made by Hard Hat Facts · @hardhat9956.

Next.js (App Router, static export) · TypeScript · Tailwind CSS · installable PWA · works offline.
v1 has no backend: jobs, prices, rules and business info are saved in the browser (localStorage).

## Run it

```bash
npm install
npm run dev        # development: http://localhost:3000
npm test           # calculator unit tests (Vitest)
npm run build      # production build -> out/ (+ offline service worker)
npm start          # serve the production build at http://localhost:3000
```

The service worker (offline mode) is only active in the production build (`npm run build && npm start`).

To try it on your phone on the same Wi-Fi: `npm run build && npm start`, then open
`http://<your-computer's-IP>:3000`. Note: "Add to Home Screen" with full offline support
needs HTTPS, i.e. a real deployment (any static host can serve `out/`).

## Going live (free, GitHub Pages)

`.github/workflows/deploy-estimator.yml` builds and publishes the app to
**https://grodt9866.github.io/GRODT/** on every push to `main` that touches this folder.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

## Making money / promotion (all in `src/lib/brand.ts`)

- **Amazon affiliate**: every calculator has "Tools for this job" using tag `hardhat0a-20`
  (same links + disclosure as the Gear We Use page). Edit `TOOLS` to change products.
- **Video links**: `VIDEOS` per calculator — add each new video's URL as it goes live.
- **Pre-filled links for videos**: `/drywall/?l=12&w=12&h=8`, `/roofing/?l=44&w=30&pitch=6`,
  `/concrete/?l=10&w=10&t=4`, `/paint/?l=14&w=12&h=8&doors=1&windows=2`, `/framing/?wall=48&walls=4&oc=16`.
- **Share image**: story-size estimate card with the follow line → free advertising.
- **Pro**: price + `checkoutUrl` in `PRO`. Empty checkout = "DM PRO on Instagram" early access.
  Set `freeDuringLaunch: false` and `ENFORCE_PRO = true` (src/lib/pro.ts) once payments exist.

## Local Pros directory

The **Pros** tab lists approved local contractors (for homeowners hiring and contractors networking).
Data comes from a Google Form → Sheet you approve; see **docs/directory-setup.md**.
Until it's set up, the tab shows "The directory opens soon — DM LIST ME on Instagram".

## Plans and takeoff

The **Plans** screen is a plan room for each job: upload a PDF plan set (one sheet per page, sheet number
and title read from the title block, grouped by discipline) or photos of plans. Uploading a newer set makes
matching sheet numbers a new revision and keeps the old ones in history. Open a sheet to set its scale
(the printed scale, or a dimension you know), measure lengths, areas and counts, then send them to a
calculator as a pre-filled link, or download a CSV or a marked-up copy. Everything stays in the browser:
sheet details and takeoffs in localStorage (`plans`), the files in IndexedDB (`hh-plans`). PDFs are read
with pdf.js; `scripts/copy-pdfjs.mjs` copies its fonts and decoders into `public/pdfjs/` before dev and build.

## Where things are

| Path | What |
| --- | --- |
| `src/lib/calc/` | **Pure calculation modules** (drywall, paint, concrete, framing, roofing, bid, pricing) + `calc.test.ts` |
| `src/calculators/specs.ts` | Form fields for each calculator, wired to the calc modules |
| `src/components/Calculator.tsx` | Shared calculator screen (inputs, what to buy, rules of thumb, save to job) |
| `src/lib/prices.ts` | Price list + EXAMPLE prices |
| `src/lib/storage.ts`, `jobs.ts`, `business.ts` | Browser storage — the only code that knows data lives in localStorage |
| `src/lib/pro.ts` | Pro plan flag (`ENFORCE_PRO`) gating saved jobs and PDF quotes |
| `src/lib/quote.ts`, `pdf.ts` | Job totals + one-page PDF quote (quote #, deposit, signature lines) / share sheet |
| `src/lib/takeoff.ts`, `sheets.ts` | **Pure** takeoff math (scale, lengths, areas, calculator links) and plan-room rules (sheet numbers, disciplines, revisions) + tests |
| `src/lib/plans.ts`, `planRender.ts`, `planUpload.ts` | Plan storage (IndexedDB files, localStorage sheets) and reading PDFs/photos |
| `src/lib/backup.ts` | Download / restore a JSON backup of everything stored on the device |
| `src/components/ui.tsx`, `icons.tsx` | Design system: top bar, tab bar, sticky action bar, fields, sheets, icons |
| `scripts/build-sw.mjs` | Generates the offline service worker after each build |
| `scripts/make-icons.mjs` | Regenerates app icons (uses Playwright) |

## Adding accounts and payments (v2)

1. Replace the bodies of `jobsRepo` / `useStored` with API calls (screens don't change).
2. Set the plan in `usePlan()` from the signed-in user's Stripe subscription.
3. Flip `ENFORCE_PRO` to `true` in `src/lib/pro.ts` — `ProGate` then appears for free users.
4. Drop `output: "export"` in `next.config.ts` if you add server routes (e.g. Stripe webhooks).
