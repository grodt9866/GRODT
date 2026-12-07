# Review log

Each round, 20 independent reviewer agents (different points of view, given screenshots and code, not my opinion) score 10 factors from 1 to 10. A 10 means "nothing left to improve from my point of view".

## Round 1 (after shipping Bids)

| Factor | Average | Lowest | Highest |
|---|---|---|---|
| Visual polish | 7.0 | 7 | 8 |
| Ease of use | 6.7 | 6 | 7 |
| Trust | 6.2 | 5 | 8 |
| Accuracy | 6.5 | 5 | 8 |
| Speed | 7.9 | 6 | 9 |
| Accessibility | 6.0 | 5 | 7 |
| Mobile feel | 7.2 | 7 | 8 |
| Brand fit | 8.4 | 8 | 9 |
| Money potential | 5.7 | 4 | 7 |
| Bugs | 6.2 | 4 | 8 |

Reviewers: ux, follower, homeowner, brand, copy, competitor, monetization, estimator, roofer, smallbiz, pwa, seo, gc, a11y, drywallsub, privacy, perf, security, math, qa.

Note: several reviewers flagged "Materials $0.00" on the sample job. That came from the review test data (price keys the app doesn't have), not from the real Save to job flow, but it exposed a real gap: a material with no price silently counted as $0. Fixed below.

### Fixed after round 1

- **Accuracy and trust:** a material with no price now shows "No price" plus a warning on the job instead of $0. Bid totals are rounded to cents at every step, so the quote rows always add up. Units read correctly ("2 boxes", "1.75 cu yd", not "boxs" or "cu yds").
- **Bugs:** the state is read from the ZIP at the end of an address (not a 5-digit street number). Junk like "Main St" or "near me" is no longer read as a state. Bid-request defaults no longer freeze into the job. A bid needs a name and an amount. A job deleted in another tab can no longer come back.
- **Security:** directory emails can no longer inject mailto headers. Restore accepts only known data in the right shape (never the plan or caches), checks size and confirms first. Prefill links accept only plain numbers up to 100,000. The directory download is size-capped.
- **Privacy:** bid requests show a "project name bidders see" (never the job or client name), and the card lists exactly what bidders get. New Privacy page, linked in the footer. "Delete all data on this device" button. The backup card shows the last backup date and asks the browser to keep the data.
- **Accessibility:** light-mode grey text darkened to 4.5:1 or better. Clear focus rings everywhere. Good, bad and danger colours have light and dark versions. Dialogs close with Escape, trap focus and return it. Minimum 11-12px text. 44px tap targets on chips. Reduced-motion covers all animations. Heading order fixed.
- **Ease of use:** the job screen folds into sections (Job details, Bid builder, Client quote, Get bids), each with a one-line summary. The shorter home hero fits all five calculators on the first screen. Clearer copy ("Add a bid you received", "Bid deadline", "Show quantities to bidders", one "List your business" action). Prices: one "adjust all sample prices by %" control and a highlight on rows you have set.
- **Speed and offline:** pages open from cache after 3 seconds on a weak signal. One failed file no longer stops offline install. The previous version is kept during updates. Old .woff and non-Latin fonts are skipped (precache went from 101 to 83 files). The service worker registers after the page loads.
- **Money and growth:** Pro page rewritten (free during launch, no card needed, plus a clear founder-price offer). "Tools for this job" is now on the job screen. Amazon buttons are quieter (outlined). An install prompt appears after the first saved job, and in Instagram/TikTok in-app browsers the app offers to open in the real browser. Share images and quote PDFs link back to the app. Each calculator has its own search title, description, canonical URL and preview image, and there is a sitemap.

## Round 2

| Factor | Average | Lowest | Highest |
|---|---|---|---|
| Visual polish | 7.3 | 7 | 8 |
| Ease of use | 7.1 | 6 | 8 |
| Trust | 6.5 | 5 | 8 |
| Accuracy | 6.7 | 5 | 8 |
| Speed | 8.0 | 7 | 9 |
| Accessibility | 6.1 | 5 | 7 |
| Mobile feel | 7.7 | 7 | 9 |
| Brand fit | 8.7 | 7 | 9 |
| Money potential | 5.8 | 4 | 7 |
| Bugs | 6.6 | 4 | 8 |

Same 20 points of view, fresh reviewers. Small gains everywhere. The most-cited gaps: the job page is long and the tools list interrupts the bid; a sent quote could change when prices changed; inputs had no limits; "sample prices" weren't obvious; the share and SEO set-up; keyboard and screen-reader gaps.

### Fixed after round 2

- **Trust and accuracy:** a quote locks its prices when it's sent (PDF or share), so later price edits don't change a sent bid, with a "Use current prices" button to unlock. Sending a quote built on sample or missing prices asks first. The deposit can't be over 100%, percent fields stop at 100 (markup at 1000), nothing goes negative, and huge typos are capped instead of becoming Infinity. The misleading "vs your cost" line on received bids is gone, and adding a sub's bid reminds you to lower your own labor or materials so they aren't counted twice. The client materials/labor split explains that overhead and profit are spread across both.
- **Roofing:** 2/12 and 3/12 pitches, with two layers of underlayment below 4/12 and a note on the line. Concrete warns about short-load fees under 1 cu yd. Notes now show under each line in "What to buy".
- **Ease of use:** "Tools for this job" moved to the bottom of the job. Your last jobs show at the top of home. My Jobs no longer looks like a sixth calculator, and the calculator icons are solid yellow. One name everywhere: "sample prices", with a clear "Set my prices" button. Prices keep what you type (no more wiping on a half-typed number), say why Raise/Lower is off, and reject negative prices.
- **Accessibility:** Yes/No and other choice buttons work with arrow keys (one Tab stop each). Toasts are always-present live regions and stay longer for long messages. Bottom-bar totals are announced. Skip-to-content link. Trade filters say which is selected. Number fields read their unit.
- **SEO:** every page has its own title, description, absolute canonical, and full share preview (no more lost image or type on calculator pages). My Jobs and Prices are noindex. Structured data for the app and the brand.
- **Security and privacy:** backups are checked field by field (a hand-edited file can't crash the job screen), and the logo is size-capped. Referrer is limited for outside links. The bid notes field warns to leave out client details. Privacy page adds hosting, removal time and under-13 sections, and softer, accurate wording.
- **Money:** Pro button now says exactly what happens ("DM us to lock $6.99/mo", no payment now, we message you before paid plans start).

## Round 3 (20 reviewers, scores 1–10)

20
| Visual polish | 7.3 | 7 | 8 |
| Ease of use | 6.8 | 6 | 8 |
| Trust | 6.6 | 5 | 8 |
| Accuracy | 6.7 | 5 | 8 |
| Speed | 8.0 | 7 | 8 |
| Accessibility | 6.2 | 6 | 8 |
| Mobile feel | 7.8 | 7 | 9 |
| Brand fit | 8.7 | 7 | 9 |
| Money potential | 5.7 | 5 | 7 |
| Bugs | 6.9 | 5 | 8 |

### Fixed after round 3
- Job page split into tabs (Materials · Price · Quote · Get bids) with a sticky tab bar, arrow keys and "Next" buttons, so the page is no longer one long scroll.
- Data safety: saving into a deleted job now warns instead of silently doing nothing; edits merge onto the latest saved job; restoring a backup keeps the good jobs and reports how many were skipped.
- Price lock falls back to live prices for anything added after the quote went out; the Quote tab says when prices are locked.
- Links: directory URLs with a "user@host" part are rejected; text links need a real phone number.
- Amazon affiliate disclosure moved to the top of the tools card.
- Install card comes back 14 days after a dismiss instead of never.
- Clearer copy: "Your ZIP or city", "Find subs & referrals", and a note that sales tax applies to materials only.
- Toasts stay up at least 6 seconds; button icons no longer shrink to a dot on narrow screens.
- PDF logo: JPEG logos are embedded as JPEG.

## Round 4 (20 reviewers, scores 1–10)

| Factor | Round 2 | Round 3 | Round 4 | Low (R4) |
|---|---|---|---|---|
| Visual polish | 7.3 | 7.3 | 7.7 | 7 |
| Ease of use | 7.1 | 6.8 | 7.2 | 6 |
| Trust | 6.5 | 6.6 | 7.1 | 6 |
| Accuracy | 6.7 | 6.7 | 7.0 | 5 |
| Speed | 8.0 | 8.0 | 8.0 | 8 |
| Accessibility | 6.1 | 6.2 | 6.7 | 6 |
| Mobile feel | 7.7 | 7.8 | 7.7 | 7 |
| Brand fit | 8.7 | 8.7 | 8.7 | 7 |
| Money potential | 5.8 | 5.7 | 5.9 | 4 |
| Bugs | 6.6 | 6.9 | 7.2 | 6 |

### Fixed after round 4
- **Job tabs:** links to a tab (like #quote) now switch tabs even while the page is open; Home/End keys work; "Next" buttons are the main yellow action and sit above the affiliate tools list.
- **PDF quote:** long scopes and material lists flow onto extra pages (with page numbers) instead of being cut off at 9 scope lines and 12 materials.
- **Sample-price warning:** only counts the materials in this calculator or job, so setting your own trade's prices clears it.
- **Backup restore:** checks every received bid, bid request, stat and date, so a damaged file can't crash the job screen.
- **Roofing:** says when the pitch used differs from the one entered (rounded, or below 2/12, which needs a membrane roof).
- **Drywall:** optional corner bead (outside corners; off unless entered) with its own price.
- **Hints:** waste, openings, roof edges, plates, overhead, markup and sales tax explain themselves; hints are read out by screen readers. Plain-language markup vs margin note.
- **Readability:** darker secondary text (6:1+ contrast), no text under 12 px, stronger dark-mode borders; selected choices show a check mark.
- **Safety:** rules of thumb ignore 0 or negative values; Reset asks first; remove buttons name the item; the directory never caches an HTML error page.
- **Privacy page:** no selling or sharing, backup and PDF files aren't encrypted, senders can't recall what they send, the Google Form, an affiliate section, and kids' data.
- **Offline:** precache downloads fresh copies after a deploy and skips store screenshots and the share image.
- **Math:** bid round-up uses whole cents.

## Round 5 (20 reviewers, scores 1–10)

| Factor | Round 2 | Round 3 | Round 4 | Round 5 | Low (R5) |
|---|---|---|---|---|---|
| Visual polish | 7.3 | 7.3 | 7.7 | 7.8 | 7 |
| Ease of use | 7.1 | 6.8 | 7.2 | 7.5 | 7 |
| Trust | 6.5 | 6.6 | 7.1 | 7.2 | 6 |
| Accuracy | 6.7 | 6.7 | 7.0 | 7.2 | 6 |
| Speed | 8.0 | 8.0 | 8.0 | 8.0 | 7 |
| Accessibility | 6.1 | 6.2 | 6.7 | 7.1 | 6 |
| Mobile feel | 7.7 | 7.8 | 7.7 | 7.8 | 7 |
| Brand fit | 8.7 | 8.7 | 8.7 | 8.6 | 6 |
| Money potential | 5.8 | 5.7 | 5.9 | 6.0 | 5 |
| Bugs | 6.6 | 6.9 | 7.2 | 7.5 | 5 |

### Fixed after round 5
- **Bugs (QA):**
  - A restored job with no bid settings can't crash My Jobs.
  - A $0 quote can't be sent.
  - Un-accepting, editing or deleting a received bid now removes or updates its sub-cost line.
  - Percent fields show the clamped value after you leave them.
  - Bid-request PDFs flow onto extra pages instead of cutting the notes and materials.
- **Sticky bars:** focused fields scroll clear of the top tabs and the bottom total bar. The total is announced once typing settles, not on every keystroke.
- **Drywall:** optional board type (regular 1/2", 5/8" Type X, moisture-resistant), each with its own price; "Include ceiling?".
- **Roofing:**
  - Optional pipe boots, roof vents and step flashing, each left out at 0.
  - The note says when no pitch was entered.
- **Framing:** studs are laid out wall by wall, so every wall gets its end stud.
- **Job page:**
  - The Materials tab explains what the bid price adds on top of materials, with a note for DIYers.
  - The Quote tab prompts you to add a business name before sending.
  - Bid chips read "not provided".
- **SEO:** the home share preview uses the keyword title and its own URL.
- **Privacy:** the short version notes that Amazon may set its own cookies.

## Round 6

| Factor | Round 2 | Round 3 | Round 4 | Round 5 | Round 6 | Low (R6) |
|---|---|---|---|---|---|---|
| Visual polish | 7.3 | 7.3 | 7.7 | 7.8 | 7.8 | 7 |
| Ease of use | 7.1 | 6.8 | 7.2 | 7.5 | 7.5 | 7 |
| Trust | 6.5 | 6.6 | 7.1 | 7.2 | 7.3 | 6 |
| Accuracy | 6.7 | 6.7 | 7.0 | 7.2 | 7.4 | 6 |
| Speed | 8.0 | 8.0 | 8.0 | 8.0 | 8.1 | 7 |
| Accessibility | 6.1 | 6.2 | 6.7 | 7.1 | 7.2 | 7 |
| Mobile feel | 7.7 | 7.8 | 7.7 | 7.8 | 7.8 | 7 |
| Brand fit | 8.7 | 8.7 | 8.7 | 8.6 | 8.6 | 7 |
| Money potential | 5.8 | 5.7 | 5.9 | 6.0 | 6.2 | 5 |
| Bugs | 6.6 | 6.9 | 7.2 | 7.5 | 7.7 | 5 |


**Fixes shipped:** hand-entered extra materials on the job (taxed, on the quote and PDF); per-calculator FAQ with FAQPage data; black brand bar with a hazard stripe; sending a quote marks a draft job as Sent; new **Paid** status; quote send re-checks materials added after prices were locked (sample or missing prices warn again, new items join the lock); iPhone install note now says the home-screen app keeps its own data and explains Back up → Restore.

## Round 7

| Factor | R6 | R7 |
|---|---|---|
| visual_polish | 7.8 | 7.8 |
| ease_of_use | 7.5 | 7.5 |
| trust_professionalism | 7.3 | 7.3 |
| accuracy | 7.4 | 7.3 |
| speed | 8.1 | 8.1 |
| accessibility | 7.2 | 7.2 |
| mobile_feel | 7.8 | 8.0 |
| brand_fit | 8.6 | 8.7 |
| money_potential | 6.2 | 6.2 |
| bugs | 7.7 | 7.8 |

**Fixes shipped:** optional roofing tear-off and disposal (per square per layer, no waste) and decking-sheet replacement lines, both off by default with new price keys; calculator page titles now read "Drywall calculator" and so on; the job's bid bar shows the materials subtotal under the bid price so the jump from materials to bid makes sense.

**Deferred (bigger features):** multi-room / multi-section takeoff, payment milestones, change orders, e-signature, regional price presets, framing headers and sheathing, email waitlist (needs an outside service and owner approval).

## Round 8

| Factor | R7 | R8 |
|---|---|---|
| visual_polish | 7.8 | 7.9 |
| ease_of_use | 7.5 | 7.7 |
| trust_professionalism | 7.3 | 7.5 |
| accuracy | 7.3 | 7.3 |
| speed | 8.1 | 8.0 |
| accessibility | 7.2 | 7.2 |
| mobile_feel | 8.0 | 8.1 |
| brand_fit | 8.7 | 8.8 |
| money_potential | 6.2 | 6.3 |
| bugs | 7.8 | 7.9 |

**Fixes shipped:** drywall takes up to 6 rooms (shared wall height and ceiling choice) for one board count; backup reminder on the home screen when you have jobs and no backup in 14 days (snooze for a week); the bid bar says "Sample prices" while sample prices are in use; Send quote asks once to add a business name when none is set.

## Round 9

| Factor | R8 | R9 |
|---|---|---|
| visual_polish | 7.9 | 7.9 |
| ease_of_use | 7.7 | 7.6 |
| trust_professionalism | 7.5 | 7.5 |
| accuracy | 7.3 | 7.5 |
| speed | 8.0 | 8.0 |
| accessibility | 7.2 | 7.3 |
| mobile_feel | 8.1 | 8.0 |
| brand_fit | 8.8 | 8.8 |
| money_potential | 6.3 | 6.3 |
| bugs | 7.9 | 7.9 |

**Fixes shipped:** change orders on sent jobs (numbered, add or credit, running contract total, one-page signable PDF; checked on restore); optional roofing ridge vent (4 ft pieces) and valley metal (10 ft pieces with laps) lines, off by default with new price keys.

## Round 10

| Factor | R9 | R10 |
|---|---|---|
| visual_polish | 7.9 | 7.9 |
| ease_of_use | 7.6 | 7.5 |
| trust_professionalism | 7.5 | 7.5 |
| accuracy | 7.5 | 7.4 |
| speed | 8.0 | 8.1 |
| accessibility | 7.3 | 7.4 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.8 | 8.8 |
| money_potential | 6.3 | 6.2 |
| bugs | 7.9 | 7.8 |

**Fixes shipped:** payment milestones (progress payments between deposit and final, on the Price tab, quote preview and PDF; rows sum to the bid to the cent); Copy as a new job (fresh draft, no lock, change orders or received bids); Shop this list Amazon search links built from the calculator's materials; fixed a bug where Raise/Lower sample prices turned samples into "your" prices and hid the sample warnings (now a separate sample multiplier, with Reset, included in backups); roofing takes up to 6 sections, each with its own pitch.

## Round 11

| Factor | R10 | R11 |
|---|---|---|
| visual_polish | 7.9 | 7.8 |
| ease_of_use | 7.5 | 7.5 |
| trust_professionalism | 7.5 | 7.7 |
| accuracy | 7.4 | 7.3 |
| speed | 8.1 | 8.1 |
| accessibility | 7.4 | 7.3 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.8 | 8.8 |
| money_potential | 6.2 | 6.5 |
| bugs | 7.8 | 8.0 |

**Fixes shipped:** a static page per state for public bid boards (/bids/<state>/, in the sitemap, linked from Bids, left out of the offline cache); separate ceiling sheet size in drywall; extra crew or trade labor lines (hours × rate, added to labor); optional waste on drywall mud, tape and screws (off by default); the browser is asked to keep this site's storage when the first job is created; Pro page copy now matches what's actually in each tier.

**Held back:** drywall finish level (L5 skim coat) needs a sourced mud-per-sq-ft figure before it can go in.

## Round 12

| Factor | R11 | R12 |
|---|---|---|
| visual_polish | 7.8 | 7.8 |
| ease_of_use | 7.5 | 7.4 |
| trust_professionalism | 7.7 | 7.3 |
| accuracy | 7.3 | 7.3 |
| speed | 8.1 | 8.1 |
| accessibility | 7.3 | 7.3 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.8 | 8.8 |
| money_potential | 6.5 | 6.3 |
| bugs | 8.0 | 7.8 |

**Fixes shipped:** paint takes up to 6 rooms; every extra room in drywall and paint can have its own wall height; "How clients pay you" in the business profile, printed as a How to pay block on quotes and change orders; supplier-ready materials CSV download on the job (merged lines, your prices, formula-safe).

**Needs the owner:** robots.txt under /GRODT/ is ignored by crawlers on a github.io project site, so submit the sitemap (https://grodt9866.github.io/GRODT/sitemap.xml) in Google Search Console, or move to a custom domain.

## Round 13

| Factor | R12 | R13 |
|---|---|---|
| visual_polish | 7.8 | 7.8 |
| ease_of_use | 7.4 | 7.5 |
| trust_professionalism | 7.3 | 7.4 |
| accuracy | 7.3 | 7.4 |
| speed | 8.1 | 8.1 |
| accessibility | 7.3 | 7.3 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.8 | 8.7 |
| money_potential | 6.3 | 6.2 |
| bugs | 7.8 | 7.8 |

**Fixes shipped:** subcontractor and allowance lines can pass through at cost (no overhead or markup); a job can switch to a DIY view that shows materials + tax instead of a bid price; fixed a price-lock bug where a material sent with no price stayed at $0 after you priced it (now $0 lock entries never override a real price); drywall notes the third strip needed on walls over 8 ft.

**Held back:** a tile/flooring calculator needs sources beyond the four the owner approved for credit (USG, Quikrete, IKO, GAF).

## Round 14

| Factor | R13 | R14 |
|---|---|---|
| visual_polish | 7.8 | 7.8 |
| ease_of_use | 7.5 | 7.5 |
| trust_professionalism | 7.4 | 7.5 |
| accuracy | 7.4 | 7.2 |
| speed | 8.1 | 8.0 |
| accessibility | 7.3 | 7.2 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.7 | 8.7 |
| money_potential | 6.2 | 6.2 |
| bugs | 7.8 | 7.8 |

**Fixes shipped:** prices download and import as CSV (matches by id or item name; blank prices keep the sample); fixed change orders using the live bid as the "original quote" (the bid on the last quote sent is now stored, and a note shows when today's bid differs); business name and phone can be typed right on the Quote tab; roofing takes measured squares from a report; optional roof sealant line.

## Round 15

| Factor | R14 | R15 |
|---|---|---|
| visual_polish | 7.8 | 7.8 |
| ease_of_use | 7.5 | 7.5 |
| trust_professionalism | 7.5 | 7.5 |
| accuracy | 7.2 | 7.4 |
| speed | 8.0 | 8.1 |
| accessibility | 7.2 | 7.2 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.7 | 8.8 |
| money_potential | 6.2 | 6.5 |
| bugs | 7.8 | 7.9 |

**Fixes shipped:** optional calculator inputs grouped under "More options" (opens itself and shows "in use" when any is set); material quantities on a job can be edited by hand (marked edited, blank resets to the calculator's number); extra wall area for closets and soffits in drywall and paint; tool picks for every trade in a job, not just the first; footer link to public bids by state.

## Round 16

| Factor | R15 | R16 |
|---|---|---|
| visual_polish | 7.8 | 8.0 |
| ease_of_use | 7.5 | 7.6 |
| trust_professionalism | 7.5 | 7.5 |
| accuracy | 7.4 | 7.5 |
| speed | 8.1 | 8.1 |
| accessibility | 7.2 | 7.2 |
| mobile_feel | 8.0 | 8.0 |
| brand_fit | 8.8 | 8.9 |
| money_potential | 6.5 | 6.3 |
| bugs | 7.9 | 7.8 |
**Fixes shipped:** "Copy shopping list" button on every calculator (checklist with prices and total); home line for do-it-yourselfers; a clear "I'm doing it myself / Bidding for a client" switch at the top of a job's Materials (DIY hides the price-the-job step); drywall-only jobs show hung-and-finished price per sq ft and per sheet on the Price tab.

**Not done (needs owner or backend):** plan/photo takeoff, local supplier prices, Pro waitlist capture, specific affiliate product links.

## Round 17 (15 of 20 reviewers; 5 stopped at the usage limit)

| Factor | R16 | R17 (15 of 20) |
|---|---|---|
| visual_polish | 8.0 | 8.0 |
| ease_of_use | 7.6 | 7.6 |
| trust_professionalism | 7.5 | 7.7 |
| accuracy | 7.5 | 7.4 |
| speed | 8.1 | 8.0 |
| accessibility | 7.2 | 7.2 |
| mobile_feel | 8.0 | 7.9 |
| brand_fit | 8.9 | 8.9 |
| money_potential | 6.3 | 6.4 |
| bugs | 7.8 | 7.9 |
**Fixes shipped:** drywall "Big openings to subtract" moved out of More options onto the main form; My Jobs shows "Sent N days ago · time to follow up" on quotes sent 3+ days ago.

**Not done:** quote start date/duration/exclusions fields, drywall setting compound/primer/trim lines and finish levels (need a sourced figure), and the backend items listed in morning-report.md.
