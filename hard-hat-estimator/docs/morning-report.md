# Morning report: overnight review loop (Dec 7, 2026)

The loop ran from 1:45 a.m. to about 6:40 a.m. Denver time, rounds 1 through 17. Each round, 20 independent reviewer agents (homeowner, roofer, drywall sub, estimator, GC, small business owner, accessibility, security, privacy, SEO, math checker, QA and others) scored 10 factors from 1 to 10 from screenshots and the code. I fixed their top problems, tested and shipped after every round. Full details per round are in review-log.md.

Round 17 had 15 reviewers: the other 5 stopped when the session hit its usage limit, which also ended the loop a little after the 6 a.m. finish.

## Scores by round (average of all reviewers)

| Factor | R1 | R2 | R3 | R4 | R5 | R6 | R8 | R10 | R12 | R14 | R15 | R16 | R17 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Visual polish | 7.0 | 7.3 | 7.3 | 7.7 | 7.8 | 7.8 | 7.9 | 7.9 | 7.8 | 7.8 | 7.8 | 8.0 | 8.0 |
| Ease of use | 6.7 | 7.1 | 6.8 | 7.2 | 7.5 | 7.5 | 7.7 | 7.5 | 7.4 | 7.5 | 7.5 | 7.6 | 7.6 |
| Trust | 6.2 | 6.5 | 6.6 | 7.1 | 7.2 | 7.3 | 7.5 | 7.5 | 7.3 | 7.5 | 7.5 | 7.5 | 7.7 |
| Accuracy | 6.5 | 6.7 | 6.7 | 7.0 | 7.2 | 7.4 | 7.3 | 7.4 | 7.3 | 7.2 | 7.4 | 7.5 | 7.4 |
| Speed | 7.9 | 8.0 | 8.0 | 8.0 | 8.0 | 8.1 | 8.0 | 8.1 | 8.1 | 8.0 | 8.1 | 8.1 | 8.0 |
| Accessibility | 6.0 | 6.1 | 6.2 | 6.7 | 7.1 | 7.2 | 7.2 | 7.4 | 7.3 | 7.2 | 7.2 | 7.2 | 7.2 |
| Mobile feel | 7.2 | 7.7 | 7.8 | 7.7 | 7.8 | 7.8 | 8.1 | 8.0 | 8.0 | 8.0 | 8.0 | 8.0 | 7.9 |
| Brand fit | 8.4 | 8.7 | 8.7 | 8.7 | 8.6 | 8.6 | 8.8 | 8.8 | 8.8 | 8.7 | 8.8 | 8.9 | 8.9 |
| Money potential | 5.7 | 5.8 | 5.7 | 5.9 | 6.0 | 6.2 | 6.3 | 6.2 | 6.3 | 6.2 | 6.5 | 6.3 | 6.4 |
| Bugs | 6.2 | 6.6 | 6.9 | 7.2 | 7.5 | 7.7 | 7.9 | 7.8 | 7.8 | 7.8 | 7.9 | 7.8 | 7.9 |

Every factor went up from round 1. The biggest gains were in accessibility (+1.2), trust (+1.5), bugs (+1.7) and accuracy (+0.9). No factor reached 10.

## What changed overnight (highlights)

- **Jobs and getting paid:** change orders with their own PDF; payment schedules (deposit plus steps) on the quote; "How to pay" block on quotes; a Paid status; follow-up reminder on quotes sent 3+ days ago; copy a job as a new one.
- **Pricing a job:** crew labor lines (hours × rate); subcontractor lines at cost (no markup); quantities editable by hand on a job; drywall-only jobs show price per sq ft and per sheet.
- **Calculators:** multiple rooms with their own heights (drywall and paint); roofing tear-off, decking, ridge vent, valley metal, sealant, extra roof sections with their own pitch, and measured squares; optional inputs grouped under "More options".
- **Do-it-yourself users:** "I'm doing it myself / Bidding for a client" switch on jobs; "Copy shopping list" on every calculator; a home screen line for DIYers.
- **Prices:** adjust all sample prices by a % for your area; price list CSV download and import; download a job's materials as CSV for your supplier.
- **Reach:** a public bids page for every US state, in the sitemap.
- **Safety:** backup reminder after 14 days; the browser is asked to keep the app's data; backups check every new field.

## What is still below 10, and why

- **Money potential (6.4):** reviewers want an email list for Pro, online e-signing and payment by clients, and links to specific products. Each needs an outside service or your decision.
- **Accuracy (7.4) and trust (7.7):** reviewers want local supplier prices, takeoff from plans or photos, drywall finish levels and setting compound, and quote start date/duration/exclusions. Live prices and plan takeoff need a backend. Finish levels and mud figures need a sourced figure from an approved source, and I didn't add rule-of-thumb numbers on my own.
- **Accessibility (7.2):** stuck since round 6. The remaining notes are small ones (dense screens, long forms) without a single big fix.
- **Ease of use (7.6):** reviewers still find a lot on the job page for a first-time user. Fewer options would help most, which is a product decision.

## What needs you

1. **TikTok link:** brand.ts points to @hardhat258, not @hardhat9956. Which is right?
2. **Privacy page:** needs a contact email and the operator's name.
3. **Approval for outside services** (none were signed up for): an email waitlist for Pro (Formspree or Buttondown, for example) and privacy-friendly analytics.
4. **Search Console:** submit https://grodt9866.github.io/GRODT/sitemap.xml. robots.txt under /GRODT/ is ignored, so this is how Google finds the state pages.
5. **Free vs Pro:** decide which features stay free and which become Pro.
6. **New sources:** a tile/flooring calculator and drywall finish levels need sources beyond USG, Quikrete, IKO and GAF. OK to add more?
