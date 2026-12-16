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

**ON HOLD + KAI'S OWN FOOTAGE (Kai, Dec 16, 2026).** The scheduled task is paused: TikTok's quality check flagged the photo-only video as low quality (still images, product never shown in use). Kai will pick new products and film real hands-on clips himself. When it comes back on, build shop videos from HIS clips, not seller photos: "feel free to cut them up into different orders and use them as many times as possible." Reuse every clip across as many videos as you can, in different orders. To keep TikTok from treating a video as a repost, change at least the hook clip, the clip order and the on-screen text each time, and the music where you can. Never post two cuts of the same product within 48 h. Keep a list of which clips each video used in `log.json` (`clips` field).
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
- **SHOWCASE PRODUCTS ONLY (Kai, Dec 15, 2026: "if it finds a product and the product is not already added to the showcase, just use one that already is"):** only promote a product that is already in Kai's TikTok Shop showcase. Never add products to the showcase. Never research new products: pick only from the products already listed there (step 1).
- **PRODUCT LINK REQUIRED (Kai, Dec 15, 2026: "the shop video shouldn't post unless it has a product link"):** the product must be tagged/linked on the post in TikTok Studio before scheduling. Confirm the product shows on the post (screenshot of the product tag). If it can't be added or doesn't show, DON'T post: save it as a draft and notify Kai.
- **Accounts:** never buy anything, never request samples, never message sellers.

## Steps
1. **Pick the product: ONLY from Kai's showcase (Kai, Dec 15, 2026: "Only make shop videos of products listed").** Don't research or pick new products at all. In Kai's Chrome, open his TikTok Shop showcase (or TikTok Studio → Add link → Products → showcase list) and choose from the products listed there: not promoted in the last 7 days (`log.json`), passing the photo gate in step 3, fitting the season, never a big brand that bans AI content (e.g. SharkNinja). If every listed product was used in the last 7 days, take the one used longest ago. If none is usable, make no video and notify Kai with why. Never add a product to the showcase.
2. **Get the real photos and specs.**
   - In Kai's Chrome, open the product's TikTok Shop page. Read the title, price and specs from the page text.
   - Get the full-size image URLs from the page with javascript_tool (largest `img` src values on the gallery).
   - Bring each image in through Canva: `upload-asset-from-url`, then `create-design` with the asset, then `export-design` as PNG at width 1600. Download the export link with curl.
   - Pick the cleanest photo of the product alone for the cutout. A "what's in the box" photo with the cables separate is ideal; show the body alone so nothing floats.
3. **START AT AN 8 (Kai, Dec 15, 2026: "Don't start the video at a three and keep revising. Start it at an eight and start revising.").** Every shop video so far (HIEHA v1–v4, NOCO A/B) scored 3–6, and Audrey failed them for the SAME things every time. Those mistakes are now banned up front, so v1 is built to an 8, and revisions only polish:
   - **Product pick gate (step 1).** Only pick a product whose listing has a clean photo of the product alone (plain white or plain background, nothing cropped, clamps/cables attached or neatly beside it) AND at least 3 photos without heavy baked-in seller text. If it doesn't, pick the next showcase product. Never use a photo where the seller's headline would sit under our caption.
   - **No pasted AI scenes.** Don't composite the cutout onto `scenes/` (truck bed, garage, fireplace): "floats / halo / matte edge / no contact shadow / wrong light" was the top fail in all six reviews. Use a clean studio set instead: flat brand-colour background or a soft gradient, the product sitting on a drawn floor line with a real soft contact shadow under it, lit the same way as the photo. Never put a battery or charger next to fire or heat.
   - **No letterboxed stills over blur.** Each body shot is full-bleed (cropped to 9:16) or the photo on a clean card. Crop or cover the seller's own text so only OUR caption shows: one caption per shot, 7 words max, never over the product.
   - **Show how it works without faking the product.** Since we have no real footage, the middle shows the job in the kit's flat 2D style (e.g. a drawn battery with arrows showing clamps red-to-red, black-to-ground, a "STARTS" check) next to the real product photo. Never draw or AI-generate the product itself; the drawn part is clearly a diagram.
   - **Clean edit.** Hard cuts only (no blur-whips or crossfades over text). The "#ad · I earn a commission if you buy" badge stays fixed, readable (at least 40 px tall at 1080 wide) and never under a transition. Max 3 text lines on any frame. The last frame matches the first so it loops. CTA from the middle on, not only the last 2 s. Audio: true peak under -1 dBTP, music bed from the start.
   - **Stills gate before rendering.** Before the full render, make stills at 0 s, every beat and the end, and run them through ONE quick Audrey check (fresh agent, mode quick, stills + the listing photos + this checklist). If she would score it under 8 on the stills, fix the plan or switch product BEFORE rendering. Only render once the stills reach 8.
   **Build the video.** ONE video for the 6 PM slot, 5–7 beats in about 11 s: hook (the problem + the product on the studio set), 2–3 spec shots, the how-it-works diagram, payoff with price and CTA. Copy `example-config.json` and run `python3 motion.py config.json` (extend motion.py for the studio set, shadow, cards and diagram if it can't do them yet; commit those changes so the next run has them). Look at stills from the actual render at 0 s, every cut and the end, and fix anything floating, clipped or covered.
4. **Audrey.** Clone grodt9866/audrey (add_repo, push access) and follow its "Running a review" steps.
   - Use one fresh reviewer agent, type short, mode quick, with the real listing photos as ground truth (rules 21–23).
   - Record the review, then commit and push.
   - Under 8: up to 3 revision rounds on her top fixes, re-reviewing after each. If a fix needs a different format (not just polish), rebuild that part rather than patching it. If v1 scores under 7, the checklist above was missed: say which item in the notification.
   - Never fake product motion with AI video of the product.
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
