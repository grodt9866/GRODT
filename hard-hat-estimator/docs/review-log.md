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
