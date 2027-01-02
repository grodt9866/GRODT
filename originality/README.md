# DIFFERENT EVERY VIDEO, WITH A REAL TAKE (YOUTUBE ONLY, both brands, Shorts and long)
Kai, Dec 30, 2026, on real variation and a real human angle so the channels don't look mass produced: "Okay, let's apply those to our YouTube videos then." Goal: pass YouTube's monetization review.

WHY. YouTube won't monetize a channel whose videos feel "interchangeable", or AI videos on templates "without adding the creator's original, authentic insights or perspective" (support.google.com/youtube/answer/1311392). Reviewers look at the main theme, most viewed and newest videos, titles, thumbnails, descriptions and the About section. A series, and the same intro or outro, are allowed when the substance really differs. A new topic in the same mould is not enough.

This wins over "fixed order" and "same pattern" lines in the playbooks for the things listed below only. Kai's rules on look, voice, facts, safety, locked formats and slots, hooks he picked and posting times don't change. A whole NEW format or structure still needs his yes on a sample (playbooks/samples.md).

## 0. YOUTUBE ONLY: SHORTS GET THEIR OWN YOUTUBE CUT
Kai, Dec 30, 2026: "Also make the shorts the same way. This is all specifically for YouTube monetization. So don't apply it to TikTok or Instagram." Long videos are only on YouTube, so they follow this file from the start. For a Short:
1. Make the TikTok/Instagram version exactly as the playbook says, as if this file didn't exist, and post or schedule it first. Never change it for anything here.
2. Then make the YOUTUBE CUT from the same scenes, topic and checked facts. Change: the opening (first 3-5 s: another kind of opening, shot and first line), the take, the "picture this" scene if it fits (Hard Hat), the music, the title and the description; drop or reorder a beat where the story still works. Re-voice and re-render only what changed. No TikTok or Instagram wording in it.
3. Section 3's check runs on the cut's plan. If "setting" is the only FAIL left, pass it: the scenes are shared.
4. One Audrey look and one Atlas check of the changed lines, no long loop. Every normal rule on facts, safety, voice level and score still holds: the cut may not score lower than the version it came from.
5. Host it as its own file (Hard Hat: `ship.sh` with the slug ending `-yt`; Benchwarmer: `<ID>/yt.mp4`, never a new `v<N>`) and put THAT URL, title and text in the `tools/yt-studio/queue/` file. One queue file per Short: never both versions on YouTube.
6. OUT OF TIME (under 45 min left in the run) or the cut breaks: queue the original version for YouTube, as before, and say so in the summary. TikTok and Instagram never wait for the cut.

## 1. CHANGE THE SHAPE, NOT ONLY THE TOPIC
Before writing, read the last 5 lines for this brand and kind in `originality/log.jsonl`. Then:
- OPENING, never the same kind twice in a row: `danger`, `surprise`, `how-does-it`, `wrong-then-right`, `freeze-before`, `argument` (a claim people fight about). Hard Hat long videos keep peak-first: change what kind of moment the peak is and how the first line is built.
- SETTING, never the same twice in a row: another room, weather, time of day, build or stadium, and another first camera angle.
- BEATS: let the subject set how many steps or facts there are and how long each gets. Not three equal ones every time. Put the biggest turn in a different place from last time.
- WORDS: no sentence, joke shape, transition or comment line from the last 5. Kai's required closing lines stay.
- MUSIC: a different track from the last video.
- STYLE (Kai, Dec 31, 2026: YouTube videos "can't be mass produced and need more style"): every YouTube video gets ONE clear visual style a viewer would notice with the sound off, and it may not be one of the last 3 for this brand and kind. Pick the one that suits the subject, carry it through the whole video, and write it in the plan's `style` with the word below first:
  - `night`: dark scene, one work light or flashlight leading the eye
  - `weather`: rain, snow, wind or storm light that is part of the story
  - `golden`: low warm sun, long shadows
  - `macro`: extreme close-ups, shallow focus, tiny parts filling the frame
  - `one-take`: one flowing camera move, no cuts
  - `first-person`: seen from the eyes of whoever is doing it
  - `side-by-side`: wrong and right (or two players, two teams) running at the same time
  - `time-lapse`: days, seasons or years racing by
  - `slow-motion`: the key moment stretched and studied like lab footage
  Match camera, light, on-screen text and sound to it. Labels must stay readable and facts visible. Still realistic 3D for Hard Hat and the toon look for Benchwarmer: these are ways to shoot it, not new formats, so no sample is needed. Another look (blueprint, paper, pixel...) is a new format and needs his yes.
  SHORTS: the YOUTUBE CUT gets the style, never the TikTok or Instagram version. Plan it before rendering so the cut reuses the scenes: new light, weather, camera path or speed on the same build. Re-render the opening and the key moment at least. Short on time: section 0 item 6 still wins.
- TITLE AND DESCRIPTION: a different title pattern from the last video where the title rules leave room. The first two description lines are written fresh for this video and include the take. Links, credits and safety lines can repeat.

## 2. ONE REAL TAKE IN EVERY VIDEO
At least one line only somebody with an opinion would say: which way is better and why, what's overrated, what people waste money on, what to check first. Someone must be able to disagree. "Do it right the first time" is not a take.
- It comes from the facts we checked, said as the channel's view. Atlas checks the facts under it.
- KAI'S OWN STORIES AND OPINIONS are in `originality/kai-notes.md`. Use one marked `unused` whenever it fits the topic, and build the video around it if it is strong. Keep his meaning, then mark it `used <date> <title>`.
- NEVER MAKE ONE UP. No "I saw this on a job", "last week on site", "a guy on my crew" or "20 years in the trade" unless it is in kai-notes.md. No note fits: give the take without a story.
- "PICTURE THIS" SCENE, Hard Hat only (Kai, Dec 30, 2026: he wants an expensive mistake that is "perfectly relevant to the video"; offered an openly imagined scene instead of a made-up "I saw", he said "yeah, that's much better"). When no kai-notes story fits, give the video one short imagined mistake, 1-2 lines, shown on screen while he says it. Model: "Picture a crew skipping the kick-out flashing, and two winters later there's rot behind the siding and a ten-grand repair bill."
  - It is the exact mistake THIS video fixes, at the step where it happens: a flashing video gets a flashing mistake, a roof video a roof mistake. If it would fit another video, rewrite it.
  - Plainly imagined: "picture", "imagine", "say you", "let's say". Never "I saw", "true story", "this happened" or "a guy I know".
  - The damage, the time it takes and any dollar figure must be realistic: Atlas checks them against a source, and with no source for the cost, leave the number out.
  - Not a new template: change the lead-in and where it lands from the last video. It can be the hook, a middle turn or the last warning. Skip it if it slows a short video down.
- Never name Keelty, a subcontractor, a client, an address or a coworker. Benchwarmer keeps its "he, never I" rule; its take is the argument or the slander line.

## 3. CHECK, THEN LOG
1. After the script, before voicing, save a plan as JSON with every field below and run `python3 -I originality/check.py check plan.json`:
   {"brand": "hardhat"|"benchwarmer", "kind": "short"|"long", "date": "YYYY-MM-DD", "title", "format", "opening", "setting", "style", "beats": <number>, "hook": <first spoken line>, "take": <the opinion line>, "music", "desc": <first two description lines>, "story": <kai-notes id or "">, "scene": <the imagined line or "">, "script": <full spoken text>}
2. Fix every FAIL and run it again. A FAIL about a made-up story must be fixed, always. For anything else, after two honest tries post on time anyway and say which FAIL is left in the summary: this check never empties a slot.
3. Tell Audrey the last 5 titles and hooks, and ask: "Side by side, could you mistake this for one of those with the words swapped?" Yes = fix the biggest thing they share.
4. Once it is uploaded or queued, run `python3 -I originality/check.py add plan.json` and commit `originality/log.jsonl` with the topics.md line (Benchwarmer: with the queue file).

## 4. YOUTUBE'S RULES: EVERY YOUTUBE VIDEO PASSES THIS BEFORE IT UPLOADS (both brands, Shorts and long)
Kai, Jan 1, 2027, 6:16 PM: "You tube videos also follow the rules of content creation and monetization". Read Jan 1, 2027 from YouTube Help: channel monetization policies (answer/1311392), AI disclosure (14328491), Shorts monetization (12504220), paid promotion (154235). One NO = fix it, or don't upload it to YouTube; the queue waits. This list beats "never leave a slot empty" on YouTube only.
1. **AI LABEL ON, ALWAYS.** Altered content / "AI use" = YES. YouTube only demands it for realistic scenes, but the voice is AI and the 3D looks real, so always say yes. YouTube says the label doesn't lower reach or earnings; hiding AI again and again can cost the videos or the Partner Program.
2. **NO WINDSOR UPLOADS TO YOUTUBE.** Its upload_video has no AI setting, so 40 of 96 public videos went out with no label (found Jan 1, 2027). Use the YouTube Studio queue (`tools/yt-studio/README.md`), which sets it.
3. **NOT TEMPLATED OR MASS-PRODUCED** (YouTube calls it inauthentic content): sections 1 and 2 above passed, check.py clean. A how-to that only repeats what every other how-to says also counts against us since July 2026: the video needs its own take, test or comparison.
4. **OUR OWN WORK.** No clips, photos, scripts or voices from other people or channels, even with permission; no video that is mostly someone else's. Music only from our licensed tracks, credited. No Short over 60 s with music that could be claimed.
5. **ONE COPY.** Never the same video twice on a channel, nor a second long video on the same player or job that isn't clearly different. Search the channel's own list first.
6. **TITLE AND THUMBNAIL ARE TRUE.** The video shows what they promise. No fake quote, injury, death, arrest or trade.
7. **NO UPSETTING BAIT.** No gore, suffering or fear just to hold people. Danger on a job site is fine when the point is how to avoid it.
8. **REAL PEOPLE (Benchwarmer):** true football facts only, clearly cartoon, never words they didn't say. Roast the play, not the person.
9. **THE NARRATOR IS NOT A HUMAN EXPERT.** Never "as a licensed electrician" or "I've been doing this 20 years". No medical, legal or money advice.
10. **LINKS:** the Amazon Associates line is there whenever an affiliate link is. Tick YouTube's paid promotion box only when a company paid for or supplied something. No TikTok Shop wording.
11. **ADVERTISER-SAFE:** no swearing, hate, sex, drugs or dangerous stunts to copy. Safety steps shown where the job needs them. Not made for kids.
12. **HONEST NUMBERS:** never buy or trade views, subs or comments.
Write "YT rules: 12/12" (or what failed) in the run summary. Recheck the four pages at the start of each quarter.
