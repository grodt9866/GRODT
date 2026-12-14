# Owner decisions: Hard Hat Estimator

**Status:** decided by Claude at Kai's request, reviewed by Audrey (6.0/10 on the draft), and changed where she disagreed. Audrey's changes: privacy contact gets a brand Gmail too; Cloudflare Web Analytics only (GoatCounter's free plan is for non-commercial use); yearly Pro is $99, not $79; all exports stay free; follow-up reminders move to "coming with accounts"; founder price also covers people who already sent "PRO" by DM. The sections below are the final version.

Kai asked Claude to make the six open decisions on what makes the most sense and is most profitable. Context: a free static web app (GitHub Pages, no backend, no accounts) that funnels from the Hard Hat Facts social accounts (@hardhat9956 on Instagram). Pro is priced at $6.99/mo or $49/yr but every feature is free during launch, and "Pro" interest is collected by Instagram DM only. The quote PDF already carries "Made with Hard Hat Estimator · free from @hardhat9956".

## 1. TikTok handle
**Decision:** keep the app's TikTok link at @hardhat258. The posting log shows every TikTok video live at tiktok.com/@hardhat258, so that is the real account; @hardhat9956 is the Instagram handle. Nothing to change.

## 2. Privacy contact
**Decision:** name the operator "Hard Hat Facts", no personal email or legal name published. Kai creates a free brand Gmail at the same time as the waitlist account, and it becomes the privacy contact; Instagram DM to @hardhat9956 stays as the backup (and is the contact until the Gmail exists).

## 3. Waitlist and analytics
**Decision:** yes to both, free tiers only, no cookies so no consent banner:
- **Pro waitlist:** an email form on the Pro page and after a quote is sent, posting to Buttondown's free plan. The Instagram DM stays as a second option. An email list is the asset that turns into paying users at launch; DMs can't be counted or re-contacted.
- **Analytics:** Cloudflare Web Analytics (free, cookieless) to learn which calculators and pages bring people in. Not GoatCounter: its free hosted plan is for non-commercial sites. The privacy page, which says there are no analytics today, changes in the same commit.
- Kai has to create the two accounts (about 10 minutes); Claude wires them in. Claude can't sign up on his behalf.

## 4. Search Console
**Decision:** do it. It's free and is how Google finds the 50 state bid pages. Needs Kai's Google login: add the URL-prefix property https://grodt9866.github.io/GRODT/, verify with the HTML-tag method (Claude adds the tag), then submit sitemap.xml.

## 5. Free vs Pro
**Decision:** a generous free tier to keep the social funnel growing, with Pro built around running the business and getting paid.

Free forever:
- All calculators, shopping lists, copy list, your own prices, regional price adjust
- Do-it-yourself jobs (materials cost only)
- Up to 3 saved contractor jobs at a time
- Quote PDFs with the "Made with Hard Hat Estimator" footer
- Every download: quote PDFs, materials CSV, price list CSV
- State bid boards, Local Pros directory, share images and links

Pro ($9.99/mo or $99/yr; anyone who joins the waitlist or sent "PRO" by DM before launch keeps $6.99/mo or $49/yr for life):
- Unlimited saved jobs, copy a job
- Quotes with your logo and no footer
- Change orders, payment schedules, how-to-pay block
- Crew labor and subs at cost
- Price list import from a spreadsheet
- Coming with accounts: cloud backup across devices, follow-up reminders, client e-sign and online payment

Pro stays free until accounts and payments exist (v2). The split is written into src/lib/pro.ts (ENFORCE_PRO stays false) and the Pro page now shows it, so it can be switched on later. Comparables Audrey checked: Joist Pro about $17/mo, Invoice2go Professional $9.99/mo, Jobber Core $39/mo, Contractor Quote $9.99/mo or $79.99/yr.

## 6. New sources (tile/flooring, drywall finish levels)
**Decision:** yes. Allow more manufacturer and trade-association sources, credited by name only in Rules of thumb, no logos (same rule as today). Build a tile and flooring calculator next, since flooring is a common DIY project and a new search entry point, and add drywall finish levels once a named source gives the figures. No figure goes in without a named source; the tile waste factor's source is named first.

## 7. Next phase: order and scope (Dec 2026)
**Decision:** quality over speed, one project at a time, in this order: (1) layout and navigation, planned with accounts in mind; (2) legal, from a 20-item compliance list (terms, privacy rewrite, refunds, storage/cookies, consents, accessibility, business details, data deletion and so on); (3) accounts; (4) taxes. Outreach to the listed subcontractors waits until all of it is done.
- **Business:** run by the owner under his own name for now; he plans to form Hard Hat Facts LLC in Colorado first, and the legal pages will name the LLC. Contact email and mailing address to come.
- **Taxes means both:** (a) in the app for contractors: a sales tax line on quotes and invoices at the local rate, and tracking what they pay each sub plus W-9 collection so 1099s are easy at year end; (b) for the owner: what to register for and collect on Pro subscriptions, ready before Pro starts charging. Pro stays free, so no payment setup yet.
