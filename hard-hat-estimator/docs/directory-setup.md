# Local Pros directory: setup (about 10 minutes, free, your Google account)

Listings come from a Google Form → Google Sheet. Only rows you approve are shown.

## 1. Create the Google Form
forms.google.com → Blank form. Title: **Get listed: Hard Hat Estimator local pros**.
Add these questions **with these titles** (the app matches on the words in bold):

| # | Question title | Type | Required |
|---|---|---|---|
| 1 | **Business name** | Short answer | ✅ |
| 2 | **Your name** | Short answer | ✅ |
| 3 | **Trades** | Checkboxes: Drywall, Painting, Concrete, Framing, Roofing, General contractor, Electrical, Plumbing, HVAC, Flooring, Tile, Landscaping, Handyman, Other | ✅ |
| 4 | **City** | Short answer | ✅ |
| 5 | **State** (2 letters, e.g. CO) | Short answer | ✅ |
| 6 | **ZIP code** | Short answer | ✅ |
| 7 | **Phone** | Short answer | ✅ |
| 8 | **Email** | Short answer | |
| 9 | **Instagram or website** (e.g. @yourshop or yourshop.com) | Short answer | |
| 10 | **License number** (if your state requires one) | Short answer | |
| 11 | **Open to** | Checkboxes: Homeowner jobs, Subcontract work, Hiring subs, Referrals, Crew/tool sharing | ✅ |
| 12 | **About your business** (1–2 sentences) | Paragraph | |
| 13 | Consent: "I agree that the business details above will be shown publicly in Hard Hat Estimator once approved, and I can ask to be removed at any time." | Checkbox | ✅ |

Settings → Responses: leave "Collect email addresses" **off**.

## 2. Link it to a Sheet and add the approval columns
Form → **Responses** → **Link to Sheets** → Create a new spreadsheet.
In the sheet's response tab (usually **Form Responses 1**), type these headers in the next two empty columns:
- **O1:** `Approved`  (type `Yes` on a row to show that business in the app)
- **P1:** `Featured`  (optional, `Yes` pins it to the top; a future paid perk)

## 3. Add the public "Directory" tab (approved rows only)
Add a new tab named **Directory** and put this in **A1**:

```
=QUERY('Form Responses 1'!A:P, "select * where O = 'Yes'", 1)
```

## 4. Publish only the Directory tab
File → Share → **Publish to web** → choose the **Directory** tab (not "Entire document") →
format **Comma-separated values (.csv)** → Publish → copy the link.
(Unapproved applications stay private because only this tab is published.)

## 5. Send Claude the two links
- The CSV link from step 4 → `NEXT_PUBLIC_DIRECTORY_CSV_URL`
- The form's share link (Send → link icon) → `NEXT_PUBLIC_DIRECTORY_APPLY_URL`

They go in `.github/workflows/deploy-estimator.yml` (build `env`) or as defaults in `src/lib/brand.ts` → `DIRECTORY`.
New approvals show up in the app within about 5 minutes (Google refreshes published sheets on its own schedule).

## Moderating
- To remove someone: clear their `Approved` cell.
- "Report a listing" in the app opens an Instagram DM to @hardhat9956.
