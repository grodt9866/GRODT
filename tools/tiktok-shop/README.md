---
name: tiktok-shop-autopilot
description: Every evening, make TWO 8-second AI product videos in Google Flow for Hard Hat Facts and schedule them in TikTok Studio for tomorrow at 6 AM and 6 PM with the product linked.
---
# TikTok Shop autopilot: two AI product videos a day (Hard Hat Facts, TikTok hardhat258)

Kai, Dec 17, 2026, after seeing the M18 battery sample: "That's perfect make two of those a day for the products in my showcase or find a better product related to our niche they will now replace the carousels". He had already said "let's take the risk" on AI-made product clips, and picked Google Flow over Canva and Symphony. This replaces the photo-motion format (README-old-photo-videos.md, history only) and the daily carousels.

TikTok day (America/Denver): 12:00 AM Short, **6:00 AM shop video A**, 12:00 PM Short, **6:00 PM shop video B** (Kai, Dec 20, 2026: "Make the shop videos at 6 AM and 6 PM"; until then A was at 12 PM). One run each evening makes BOTH videos for TOMORROW. Do the whole job; don't hand steps back to Kai.

**One-time move (do this first on the next run that reaches Chrome, then delete this paragraph and commit).** 12:00 PM is now a regular Short, so no shop video may stay scheduled there from Dec 21, 2026 on. In TikTok Studio → Posts, check what is really scheduled; log.json may be out of date.
- Dec 21, 12 PM: if the duplicate pencil video is still scheduled, remove it (that video already posted on Dec 20).
- Dec 23, 12 PM (SEESE blower): move it to the first free 6:00 AM slot that keeps rule 7's 72 hours from its last post (Dec 24 if the blower posted on Dec 20 at 12 PM). Edit the time; if Studio can't, save it as a draft or re-upload the same file, with the product tag and AI setting checked again.
- Any other shop video at 12 PM: same treatment. Never delete a published post. Update the log.json dates and slots.

## Rules that are never bent
1. **Account safety beats sales.** Before anything, read `department/data/shop-violations.json` in grodt9866/audrey. Any unresolved violation in the last 14 days: make and post nothing, tell Kai once, stop.
2. **No product link, no post.** The product must be tagged and visible on the post before scheduling.
3. **The product must match the seller's real photo** in shape, color, label, parts and size, in every frame. Anything off is redone or dropped, never posted. Never show a side of the product the listing photos don't show: AI invents it (the first battery take invented a garbled fuel gauge when the hand turned it).
4. **Labels.** On screen the whole time: "#ad · I earn a commission if you buy" and "AI-generated video" (finish.py adds both). TikTok's AI-generated content setting ON.
5. **Claims** only from the listing. Price as "Under $X" (re-read the price that evening). No fake urgency, testimonials, "I use this", performance results, before/after, health or safety claims. Never show the AI product doing a job or giving a result; show it held, set down, or carried.
6. **Gate:** Audrey 8+ AND TikTok's content check "No issues found". Otherwise save as a TikTok draft and tell Kai. At most 2 rounds per video.
7. **Not the same video twice.** TikTok removes templated, repetitive content. Across the last 14 videos in log.json change the scene, the motion, the hook and the caption wording. Same product at most once in 72 hours; the two videos of a day are different products.
8. Never buy anything (Flow credits or upgrades included), request samples, message sellers, or delete a published post.
9. Any NEW terms, rights or permission dialog (Google or TikTok): don't accept it. Stop and tell Kai what it says. (Kai accepted Flow's privacy notice and its image-rights notice for the battery photo on Dec 17, 2026.)
10. **Real motion, every video** (Kai, Dec 18, 2026: "Resume and make sure the video has enough real motion"; TikTok flagged "Still Frame Content" on Dec 15, -4 points). Something in the scene must really move from the first second to the last: the gloved hand and product, plus snow, dust, steam or the background. A push-in, pan or shake over a still picture does NOT count, and neither do captions. Each raw clip must pass `flow/motion_check.py` (step 2.5) AND look alive when you watch the frames. A fail is never scheduled: redo it within the 2 rounds, else save it as a draft and tell Kai. Never loop, freeze, slow down or pad a clip to fill time.
11. **The standard format** (Kai, Dec 18, 2026, after the boots v4 sample: "Using that format, continue with the shop videos like scheduled"). Every shop video: a gloved hand carries the real product and never stops moving; 3 captions (problem hook, listing facts, "Under $X / Tap the link below"); a moving close-up of the part the caption names from 2.4 to 4.8 s; cuts on the beat; original music from `flow/music.py` plus the clip's job-site sound. `finish.py` builds it from the plan. Rule 7 still applies: new scene, motion, hook, wording and music seed every time.
12. **No voice on shop videos**, AI or recorded. News reports say TikTok Shop's May 2026 rules ban AI voices and prerecorded narration in shoppable videos, not only LIVEs (TikTok's own page not checked). Never add Edward here, and never post the boots "VOICE PREVIEW" file.

## 1. Pick two products
- In Kai's Chrome, TikTok Studio → upload page → Add link → Products shows his showcase (name, ID, price, stock). It needs an uploaded video first: use a 5-second blank clip, pick nothing, then Discard it.
- Score showcase products on commission per sale (price x rate), demand, season, stock and how well one listing photo shows the product. Use the best two that rule 7 allows.
- **A better product:** on Sundays, or when fewer than two showcase products qualify, do up to 6 searches for a better-selling tool or job-site product (skill tiktok-shop-product-research if listed). Use one only if it beats the weakest showcase pick and passes every check below. It must be in the showcase to be linked: add it there (one a week at most) and tell Kai which and why.
- **Seller check, every product, once (save it in log.json "sellers"):** seller rating, reviews and sales; whether the listing bans AI content; and whether the price is believable. A name-brand item far below normal retail from an unknown seller may be counterfeit: skip it. The M18 5.0 Ah battery (ID 1729603657941553760, $79.99, about $169 at Zoro) has NOT passed this check yet.

## 2. Make each clip in Google Flow (flow.google.com, signed in as kaioesterle19@gmail.com)
**Account (Kai, Dec 17, 2026):** Google AI Plus is on kaioesterle19@gmail.com, NOT the Hard Hat account kaibuisness19@gmail.com, which is Chrome's default. Open https://flow.google.com/u/1/ and confirm kaioesterle19@gmail.com in Flow's account menu before generating; if it's another account, switch with https://accounts.google.com/AccountChooser?continue=https://flow.google.com. If it's signed out, don't type a password: tell Kai. Kai accepted Flow's privacy notice and its image-upload notice on this account on Dec 17, 2026. TikTok stays hardhat258.
**Dec 20, 2026: the 200 monthly Plus credits are used up (10 left, reset Jan 17, 8:12 PM). Until then only the 50 daily credits are available: no Omni redos; read the balance first.** Free credits: 50 a day, no rollover. Stills are free (about 20 a day). An 8 s 720p Omni Flash clip costs 24; Veo 3.1 Lite costs about 10. So: first take of each video on Omni 8 s 720p; any redo on Veo 3.1 Lite. Read the credit cost on screen before every generate. Kai agreed on Dec 17, 2026 to pay for Google AI Plus ($4.99 a month: 200 extra monthly credits and 1080p upscaling). If the account shows Plus is active, redos may use Omni from those monthly credits: at most 24 extra a day and 48 a week, so they last the month. Aim for two posted videos every day. If Plus isn't active, use only the 50 daily credits. Never subscribe, upgrade or buy a top-up yourself. Out of credits: make one video, not two, and say so. Free video can be unavailable about 7-10 AM Denver.
1. **Photo:** get the listing's cleanest product-alone photo. Image URLs on the page end in `resize-jpeg:300:300.jpeg`; change it to `1600:1600` and curl it (that host works from the shell).
2. **Still first:** Create Image, 9:16, add the photo as the reference. There is no file input until the add button is clicked: override `HTMLInputElement.prototype.click` so a file input is appended to the page instead of opening the Mac's picker, click "Add a reference", then use file_upload on that input.
   Prompt: casual vertical phone photo, a worker's point of view, one gloved hand holding this exact product, true to size (give its inches), same angle as the photo, label facing the camera and not covered, a specific job-site scene, natural light, phone grain, no other text or logos, no face.
   Pick the still whose product matches; redo stills freely, they cost nothing.
3. **Animate** that still: 9:16, 8 s, 720p (the setting falls back to 360p each time).
   Prompt: handheld phone video; the product stays flat to the camera the whole time, no turning, tilting or rotation; the hand keeps moving gently the whole clip, start to end (pick ONE: small weight bob, carrying it at a walk, lifting it into view, setting it down and keeping the hand on it), AND something moves in the background (snow or sawdust drifting, breath steam, a swaying tarp); an optional slow push-in on top, never as the only motion; the scene never freezes; product rigid and unchanged; one continuous shot; no added text, people or speech; quiet job-site sound.
4. Download 720p. It lands in the Mac's Downloads folder; stage it from there. If the folder isn't connected, ask for it once.
5. **Check frames:** at least 2 a second, plus a zoomed crop of the product, next to the listing photo. Apply rule 3.
   **Motion (rule 10):** `python3 tools/tiktok-shop/flow/motion_check.py clip.mp4` on the raw clip, before finish.py (needs opencv-python-headless and numpy). It must print PASS. If it fails, redo with bigger hand and background movement in the prompt. Checked on Dec 18, 2026: fails frozen and zoomed-photo test clips, passes the three real Flow clips tried (both battery clips, the boots). Never loosen its limits yourself; if it fails a clip that clearly moves, save the clip as a draft and tell Kai the numbers.

   **Brand marks:** zoom in on every logo and label across the whole clip. Flow's still can be right while the video garbles small lettering (boots sample, Dec 18: "nortiv 8" on the heel; Audrey capped it at 6). Fix it or redo it before Audrey sees it.
   **Background:** keep it plain and open. A truck behind the product slowly growing out from behind it looked like AI. One unbroken framing also scored low: cut to a closer crop of the part the caption names (the toe while it says "steel toe"), then back.

## 3. Finish
`python3 tools/tiktok-shop/flow/finish.py clip.mp4 out.mp4 plan.json` (copy flow/example-plan.json and keep `"format":"boots"`; needs numpy and scipy). Set three beats of two short lines each: hook (a problem tool people know), listing facts, "Under $X / Tap the link below". Set `closeup` x,y to the centre of the part beat 2 names (0-1 of the frame) and check it is in view, clear of the text, at 2.5, 3.6 and 4.7 s. Use a `seed` not yet in log.json. Output must be under 3.8 MB for the Chrome upload.
Audrey: one fresh reviewer agent, type short, mode quick, with the listing photo. Fix her top notes once.

## 4. Schedule in TikTok Studio
1. tiktok.com/tiktokstudio/upload, file_upload on the hidden input. Confirm the account is hardhat258.
2. Sounds: the file already has its own original music, so add no TikTok sound on top. If TikTok flags the audio, save the video as a draft and tell Kai.
3. Caption: hook, what it is, "Under $X. Price may change.", "AI-generated video.", `#ad #commissionearned` and 3 topic hashtags. Never "link in bio".
4. Add link → Products → the exact product ID → Add. Screenshot the tag.
5. Show more → AI-generated content ON. Wait for the content check.
6. Schedule for tomorrow 6:00 AM (A) or 6:00 PM (B), America/Denver, and confirm it shows in Posts. Then close your tabs.

## 5. Log and report
Append to log.json "videos": {date it goes live, slot "6AM" or "6PM", product, product_id, price, listing_claims, scene, motion, motion_check (its last line), hook, music_seed, audrey, check, result}. Commit to main ending "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" and push. Never log to the Obsidian vault.
Both scheduled: one line, no notification. Anything else: one short message plus a push notification with the product, the reason and the next step.

## Usage
Kai's other jobs share his weekly limit. One run a day, one Audrey agent per round, no other agents.
