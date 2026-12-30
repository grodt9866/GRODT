# DIFFERENT EVERY VIDEO, WITH A REAL TAKE (YouTube, both brands, Shorts and long)
Kai, Dec 30, 2026, on real variation and a real human angle so the channels don't look mass produced: "Okay, let's apply those to our YouTube videos then." Goal: pass YouTube's monetization review.

WHY. YouTube won't monetize a channel whose videos feel "interchangeable", or AI videos on templates "without adding the creator's original, authentic insights or perspective" (support.google.com/youtube/answer/1311392). Reviewers look at the main theme, most viewed and newest videos, titles, thumbnails, descriptions and the About section. A series, and the same intro or outro, are allowed when the substance really differs. A new topic in the same mould is not enough.

This wins over "fixed order" and "same pattern" lines in the playbooks for the things listed below only. Kai's rules on look, voice, facts, safety, locked formats and slots, hooks he picked and posting times don't change. A whole NEW format or structure still needs his yes on a sample (playbooks/samples.md).

## 1. CHANGE THE SHAPE, NOT ONLY THE TOPIC
Before writing, read the last 5 lines for this brand and kind in `originality/log.jsonl`. Then:
- OPENING, never the same kind twice in a row: `danger`, `surprise`, `how-does-it`, `wrong-then-right`, `freeze-before`, `argument` (a claim people fight about). Hard Hat long videos keep peak-first: change what kind of moment the peak is and how the first line is built.
- SETTING, never the same twice in a row: another room, weather, time of day, build or stadium, and another first camera angle.
- BEATS: let the subject set how many steps or facts there are and how long each gets. Not three equal ones every time. Put the biggest turn in a different place from last time.
- WORDS: no sentence, joke shape, transition or comment line from the last 5. Kai's required closing lines stay.
- MUSIC: a different track from the last video.
- TITLE AND DESCRIPTION: a different title pattern from the last video where the title rules leave room. The first two description lines are written fresh for this video and include the take. Links, credits and safety lines can repeat.

## 2. ONE REAL TAKE IN EVERY VIDEO
At least one line only somebody with an opinion would say: which way is better and why, what's overrated, what people waste money on, what to check first. Someone must be able to disagree. "Do it right the first time" is not a take.
- It comes from the facts we checked, said as the channel's view. Atlas checks the facts under it.
- KAI'S OWN STORIES AND OPINIONS are in `originality/kai-notes.md`. Use one marked `unused` whenever it fits the topic, and build the video around it if it is strong. Keep his meaning, then mark it `used <date> <title>`.
- NEVER MAKE ONE UP. No "I saw this on a job", "last week on site", "a guy on my crew" or "20 years in the trade" unless it is in kai-notes.md. No note fits: give the take without a story.
- Never name Keelty, a subcontractor, a client, an address or a coworker. Benchwarmer keeps its "he, never I" rule; its take is the argument or the slander line.

## 3. CHECK, THEN LOG
1. After the script, before voicing, save a plan as JSON with every field below and run `python3 -I originality/check.py check plan.json`:
   {"brand": "hardhat"|"benchwarmer", "kind": "short"|"long", "date": "YYYY-MM-DD", "title", "format", "opening", "setting", "beats": <number>, "hook": <first spoken line>, "take": <the opinion line>, "music", "desc": <first two description lines>, "story": <kai-notes id or "">, "script": <full spoken text>}
2. Fix every FAIL and run it again. A FAIL about a made-up story must be fixed, always. For anything else, after two honest tries post on time anyway and say which FAIL is left in the summary: this check never empties a slot.
3. Tell Audrey the last 5 titles and hooks, and ask: "Side by side, could you mistake this for one of those with the words swapped?" Yes = fix the biggest thing they share.
4. Once it is uploaded or queued, run `python3 -I originality/check.py add plan.json` and commit `originality/log.jsonl` with the topics.md line (Benchwarmer: with the queue file).
