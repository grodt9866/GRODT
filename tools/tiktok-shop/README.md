---
name: tiktok-shop-autopilot
description: Every night, pick one safe TikTok Shop product for Hard Hat Facts and make ONE motion video about it from the seller's real photos (6 PM deal video, same day), with music, Audrey 8+ and TikTok's check, scheduled with the product tagged.
---

# TikTok Shop autopilot (Hard Hat Facts, TikTok hardhat258)

Kai asked on Dec 14, 2026 for a skill that finds TikTok Shop products and makes the videos itself. His TikTok day (Kai, Dec 15, 2026: "one carousel a day, one TikTok shop a day, two videos a day" and "make the shop video every day at 6 p.m."):
- **12:00 AM:** a Short (yesterday's noon Short).
- **6:00 AM:** a Short (yesterday's evening Short).
- **12:00 PM:** the product carousel. The morning carousel job reads the NEWEST product in `log.json` (yesterday's 6 PM product).
- **6:00 PM:** ONE TikTok Shop deal video. This task.
(There is no second shop video.)

This task runs every afternoon (about 2:30 PM) on Kai's Mac and schedules ONE video in TikTok Studio for 6:00 PM the same day. Do the whole job. Never hand steps back. If a step can't be done, try the workaround listed, then notify him.

Everything lives in the public repo grodt9866/GRODT under `tools/tiktok-shop/`:
- `motion.py`: the renderer.
- `example-config.json`: an example video.
- `scenes/`: backgrounds of a truck bed, a garage and a fireplace room.
- `log.json`: every product and video, so nothing repeats.

## Kai's rules (these are never bent)
- **Safety first.** Avoiding a TikTok Shop violation outranks every sale.
- **One product a day, ONE video.** Never more than 3 shoppable posts a day while under 5,000 followers.
- **No product gets promoted twice within 7 days** (check `log.json`).
- **The product must match the seller's real photos in every frame.** The motion renderer only moves the real photo, so this holds as long as you never feed AI product images into it. AI backgrounds are fine. Turn on the AI-generated content label.
- **Claims:** only what the listing states, with the price as "under $X". No fake urgency, no "ACT FAST", no testimonials, no health or before/after claims.
- **On screen:** "#ad · I earn a commission if you buy" from the first frame, and an honest CTA: "tap the link below 👇". Never say "link in bio".
- **Music:** every video gets a track from TikTok's Commercial Music Library, added in TikTok Studio before posting. Trending pop songs aren't allowed on shop videos.
- **Gate:** post only if Audrey scores it 8+ AND TikTok's content check says "No issues found". Otherwise save it as a TikTok draft and send Kai one short message plus a push notification with the score and the top fix. Never post below 8.
- **Slot:** the deal video at 6:00 PM America/Denver the same day, scheduled in TikTok Studio. Never post at another time: TikTok's other slots are 12:00 AM and 6:00 AM (Shorts) and 12:00 PM (carousel), and posts must stay 5+ hours apart. If it can't be ready by 6:00 PM, post it as soon as it passes the gate but not after 7:00 PM; otherwise save it as a draft and notify Kai.
- **SHOWCASE PRODUCTS ONLY (Kai, Dec 15, 2026: "if it finds a product and the product is not already added to the showcase, just use one that already is"):** only promote a product that is already in Kai's TikTok Shop showcase. Never add products to the showcase. If the researched pick isn't there, use a product that already is (one not promoted in the last 7 days; if every showcase product was used in the last 7 days, the one used longest ago).
- **PRODUCT LINK REQUIRED (Kai, Dec 15, 2026: "the shop video shouldn't post unless it has a product link"):** the product must be tagged/linked on the post in TikTok Studio before scheduling. Confirm the product shows on the post (screenshot of the product tag). If it can't be added or doesn't show, DON'T post: save it as a draft and notify Kai.
- **Accounts:** never buy anything, never request samples, never message sellers.

## Steps
1. **Pick the product.** Use the `tiktok-shop-product-research` skill if it's listed; otherwise do its steps: current best-seller data (web search), score candidates, pick one.
   - Pick from Automotive, Tools & Hardware, Home Improvement or Outdoor, and something that fits the season.
   - Skip big brands that ban AI content (e.g. SharkNinja).
   - It must be in TikTok Studio's product picker: Add link → Products, with commission shown. Check that in Kai's Chrome (step 4) before building.
2. **Get the real photos and specs.**
   - In Kai's Chrome, open the product's TikTok Shop page. Read the title, price and specs from the page text.
   - Get the full-size image URLs from the page with javascript_tool (largest `img` src values on the gallery).
   - Bring each image in through Canva: `upload-asset-from-url`, then `create-design` with the asset, then `export-design` as PNG at width 1600. Download the export link with curl.
   - Pick the cleanest photo of the product alone for the cutout. A "what's in the box" photo with the cables separate is ideal; show the body alone so nothing floats.
3. **Build two videos from the same photos.**
   - **A (12 AM), the deal:** hook on the problem, then specs, then the price and CTA.
   - **B (6 AM), a different angle:** for example "3 things this does besides X", "what's in the box", or a quick how-to of the job it solves. Use different scenes, a different hook and a different photo order, so it doesn't feel like a repost. Same rules and same product link.
   - Copy `example-config.json`. Keep 5–7 beats in about 11 s:
     1. A hook scene: problem + deal, with the product on `scenes/` art.
     2. 2–4 listing photos, one spec each. Use `zoom` 1.0–1.1 when the photo has baked-in text; set `pan` false when the product sits at the edge.
     3. A payoff scene with sweep + CTA.
   - Run `python3 motion.py config.json`.
   - Look at stills from the actual render at 0 s, every cut, and the end. Fix anything floating, clipped, cut off, or with text covering the product.
4. **Audrey.** Clone grodt9866/audrey (add_repo, push access) and follow its "Running a review" steps.
   - Use one fresh reviewer agent, type short, mode quick, with the real listing photos as ground truth (rules 21–23).
   - Record the review, then commit and push.
   - If the score is under 8, make up to 2 revision rounds on her top fixes that the code can do (composite edges, text load, beat order). Re-review after each.
   - Real product motion is the usual ceiling. Never fake it with AI video of the product.
5. **TikTok Studio, in Kai's Chrome via Claude in Chrome.** Load the chrome-browser skill first.
   1. Make a copy under 3.8 MB in /home/claude (`-b:v 2200k`).
   2. Open a new tab at tiktok.com/tiktokstudio/upload. Use `file_upload` on the hidden file input; never click "Select video".
   3. Add a Commercial Music Library sound in the editor ("Sounds" / "Edit video"). Keep it under the SFX, so the music sits low.
   4. Caption: hook + what it is + "under $X" + "Price may change." + `#ad #commissionearned` + 3 topic hashtags.
   5. Add link → Products → pick the product (check that the price matches) → name ≤30 characters → Add.
   6. Show more → turn on AI-generated content.
   7. Wait for Content check lite.
   8. If the gate passes, schedule for the slot (or post). Otherwise Save draft.
   9. Confirm it shows in Posts or Drafts, then close your tab.
   - If TikTok isn't signed in, use chrome_form_request. If a saved password was filled, reload in a fresh tab.
   - If Chrome or the Mac can't be reached, notify Kai once: "Open Chrome on your Mac and I'll retry". Then end.
6. **Log.** Append one entry per video, `{date (the Denver date it goes live), slot ("6PM"), product, product_id, price, listing_claims, audrey, check, result}`, to `tools/tiktok-shop/log.json`. Commit to main with a message ending "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" and push. Never log to the Obsidian vault.
7. **Report.** On a post, one short line with no notification. On a draft or failure, one short message plus a push notification.

## Usage
Kai's other posting tasks share his weekly Claude limit and come first. Keep each run lean:
- At most 8 searches.
- One reviewer agent per round.
- No other subagents.
- Independent calls go in one message.


## Change Kai, Dec 15, 2026
One shop video a day at 6:00 PM (was two, at 12:00 AM and 6:00 AM). Where an older step above still mentions video B, the 12 AM / 6 AM slots or "two videos", ignore it: make only the deal video (A) for 6:00 PM today, only for a product already in the showcase, and never post it without the product link.
