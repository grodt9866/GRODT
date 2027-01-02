# CHEF KNIFE playbook (GitHub Actions jobs)
Kai, Jan 1, 2027, 6:53 PM: "Chef knife should follow all of the rules that the other two accounts follow and behave in the same way it should post four videos a day as well at the same time 12 AM 6 AM, 12 PM 6 PM", then "It should also post a long video every other day". This replaces the older plan of three a week (Tue/Thu/Sat).

WHAT IT IS: "What's really happening inside your food 🔪". Realistic 3D cutaways of food and kitchen gear, the same look as Hard Hat's tool videos. TikTok @chef.knife70, YouTube @chefknifefacts (UCweGWeN3yfr6Y6IQ-lb4P6A). Chef Knife only: never touch Hard Hat's or Benchwarmer's accounts, posts, topics.md, slots or queue files.

| | When (Denver) | Where |
|---|---|---|
| Short | 12 AM, 6 AM, 12 PM, 6 PM, every day | TikTok (Buffer), YouTube (Studio queue) |
| Long, 16:9, 6-8 min | 9 AM every other day | YouTube (Studio queue) |

`ck.py next` (workflow "Chef Knife next", hourly) does all posting and starts each video about a day early. YOU NEVER POST: no Buffer, Windsor, Zernio or YouTube call, ever. You make one video, get it through the checks and run FINISH.

## ORDER OF WORK
`CK` = `python3 $GITHUB_WORKSPACE/tools/chef-knife/ck.py`, `AUD` = the private audrey clone, `$ID` = this video's id (`CK-<date>-<00|06|12|18|long>`; its date and hour are when it goes live).
1. Look at `$CK status` (subjects already done), the newest `brands/chef-knife/notes.md` lines, and from our helper jobs, if they exist: `$AUD/brands/chef-knife/feedback/latest.md` (Audrey: apply every item), the newest `reports/metric/*.md` ("Tomorrow") and `knowledge/hook-patterns.md` (give it to Hunter). Look at the last run of this same id or a dead "making" one whose time has passed: `gh run list --workflow chef-knife.yml`, `gh run download` its files. A finished mp4 there is continued, never started over.
2. SCOUT picks the subject, then `$CK claim $ID "<subject>"`. TAKEN = next subject. STOP = make nothing and end.
3. Facts, Atlas pre-check and Hunter. 4. Script, originality check, voice. 5. Build, stills, render. 6. Audrey rounds. 7. Atlas final. 8. FINISH.
Save after EVERY finished render: mp4, script, scene source, captions and Audrey's notes to `$ARTIFACT_DIR`.
RUN CLOCK: GitHub kills the run at 5 h 50 min. No new render after 4 h 15 min, files hosted by 5 h. Not passing by then: save everything, write what is left in `$SUMMARY_FILE`, end. The next start carries on from it. Never lower the bar, never leave a wrong fact in.

## RULES SHARED WITH THE OTHER TWO BRANDS
Read these files for HOW we make videos. Take the craft and Kai's rules; skip what is about Hard Hat's topics, slots, accounts, captions, links, topics.md, claims/ and posting.
- SHORTS: `playbooks/short.md` sections CLEAR, NOT CROWDED; STOP THE SWIPE; PLAIN ENGLISH FIRST; THE DEPARTMENT; VOICE ALWAYS WINS; SHOW THE KEY MOTION SLOWLY; QUALITY LOOP; VOICE QUALITY and EDWARD'S DELIVERY; STEP 4 and STEP 5's sound and check lines.
- LONG: `playbooks/long.md` sections CLEAR, NOT CROWDED; HOLD PEOPLE FIRST; PEAK-FIRST OPENING; LONG-VIDEO HOOK; AUDREY; thumbnails in `tools/toon/README.md`.
- BUILD: `mech3d/README.md`, starting from the nearest template folder.
- YOUTUBE: `originality/README.md`, all of it (brand "chef-knife"). Shorts get their own YOUTUBE CUT when time allows; `youtube_video` is its link.
Kai's rules that matter most, from both brands:
- Start at an 8: avoid every known mistake in the first version; rounds only polish. Never make the same mistake twice: add it to notes.md.
- Realistic 3D, never the old low-poly look. NO HANDS OR FINGERS: pans, tongs, knives and food move by themselves or from off screen.
- Engaging hook, spoken from 0.0 s, moving in frame 0. Danger, surprise or "how does that happen?". Never a chore or "did you know".
- Clear, not crowded: 4-6 s a shot after the hook, one moving part and one label at a time, 0.5 s to land. Lively voice, 2.6-2.9 words a second, never rushed.
- Edward only (Speko, inworld-tts-2), same tag and speed. Out of credit: make nothing, write it to `$NOTIFY_FILE`. Never another voice, never top up.
- Music on every video, about 20-24 dB under the voice, never sad, a different track from the last one, credited in the text: Music: "<Track>" by Kevin MacLeod (incompetech.com), CC BY 4.0.
- Don't make every video look the same: change food, kitchen, light, opening and camera. Same subject family never twice in a row.
- No made-up stories, no "I", no "as a chef". No comment replies. No links, products or TikTok Shop here.
- NEW FORMATS NEED KAI'S YES (playbooks/samples.md). The one format is below. `control.json` "approved" is his yes; only Kai's words in a chat change it.
- At most 8 agents a video (Scout 1, Hunter 1, Atlas 3, Audrey up to 4, minus what you don't need), all with run_in_background false.

## THE FORMAT: INSIDE THE BITE
SHORT, 35-45 s, 95-125 words, 1080x1920, 30 fps:
1. 0-3 s: the whole, uncut food doing its most surprising thing in a normal kitchen, its name said and shown. Hook of 4-9 words.
2. What people think is going on, in one line.
3. Cut it open in the same shot (cut edge clean and bright) and go in: cause, then effect, one thing at a time, three ideas at most. Steam, juice, fat and bubbles really move.
4. The key moment in slow motion, where you SEE why it happens.
5. What to do differently tonight, one line, shown working side by side if it fits.
6. A last line that runs back into the first. "Follow for more." on screen.
LONG, 6-8 min, 1920x1080: one question about one food or dish, from raw to plate. Peak-first opening, then each step answers part of it and raises the next; wrong and right side by side; the answer at the end. Goes deeper than the Short; never the same subject as a Short from the last 7 days.
FOOD MUST LOOK GOOD AND REAL: right color at each temperature, browning in patches, wet highlights, soft edges, crumb and grain from real photos. If it looks like plastic, it fails. Appetizing, never gross: no blood, slaughter, mold close-ups or live animals.

## FACTS AND SAFETY (Atlas)
- Two sources for every claim: USDA/FSIS, FDA, university food science or extension, peer-reviewed papers, Serious Eats, Cook's Illustrated, maker manuals.
- A video that cooks meat, poultry, fish, eggs or leftovers shows the USDA safe temperature on screen and in the caption (whole beef, pork, veal and lamb 145°F with a 3 minute rest; ground meat 160°F; poultry 165°F; fish 145°F; check each time). If a pan shot shows steak below 145°F, say so honestly; never call it USDA-safe.
- Hot oil, grease fires, pressure cookers, canning, raw flour and garlic in oil: give the safety rule out loud, or pick another subject. Never a stunt to copy.
- No health, diet, weight, calorie or "toxic" claims. No brand names or logos.

## SUBJECTS
First: what really happens inside a steak when it hits the pan (searing browns it; it does not "seal in" the juice). Then Scout picks the best of these or a better one: why popcorn pops; what an egg does as it boils; why bread rises and then stops; why onions make you cry; why bacon curls; what fries need two baths of oil for; why pasta water goes cloudy and saves the sauce; how a pressure cooker beats boiling; why food sticks to steel; what seasons a cast iron pan; how a microwave heats food; why chocolate snaps or goes white; how sugar turns to caramel; why rice goes sticky; what resting does to meat; how brine gets into chicken; why cheese stretches; how a dull knife slips; why ice cream goes icy; how baking powder works.
STRANGER TEST: would someone who never cooks still want the answer?

## THE GATE
- SCOUT, HUNTER, ATLAS and AUDREY work as in playbooks/short.md, THE DEPARTMENT. Tell each this is Chef Knife and give them this file.
- AUDREY, every round: a fresh agent with the contact sheet (16-24 frames), transcript with timings, loudness and shot list. Scores 1-10: niche, engagement, polish, human. All 8 or more (Kai). She also answers: does the food look real and good? Can a first-time viewer name every shot? With the sound off, could you mistake it for our last three?
- ATLAS last: script, every label, captions, title, sources. Only the word APPROVED passes.

## FINISH
1. `$CK host <file> ck-<YYYYMMDD>-<00|06|12|18|long>-<slug>.mp4` for the video, the YouTube cut (`-yt`) and the long video's 1280x720 thumbnail (.jpg). Use the printed URL. Keep Shorts under 20 MB.
2. Write meta.json: {"topic", "title" (TikTok, short), "caption" (hook, one line of what to do, safe temperature if it applies, a comment question, music credit, 5-7 hashtags, no links), "video", "youtube_video", "youtube_title" (Shorts end " #Shorts"), "youtube_text" (our take, the steps, safety, sources with links, music credit), "thumbnail" (long), "seconds", "audrey": {"niche", "engagement", "polish", "human"}, "atlas": "APPROVED", "format", "family", "sources": []}
3. `$CK finish $ID meta.json`. NOT READY lists what is wrong: fix the video or text, never the numbers.
4. Save the scene source (no renders, no audio) to `mech3d/ck-<slug>/`. Add one line to notes.md: date, id, scores, what held it back, what to do next time. Log it with originality/check.py. Commit and push (pull --rebase first).
5. 3-5 lines in `$SUMMARY_FILE`. `$NOTIFY_FILE` only when Kai himself must act.
