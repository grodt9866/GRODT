# CK-2027-01-02-12 handoff (run ended 09:40Z Jan 2; claim still "making")
Subject: Why chocolate chip cookies spread flat, and how to bake them thick (family: baking). Claimed; hook from Hunter, Atlas FINAL = APPROVED on the current script, labels and texts (texts/meta_draft.json).
NOT PASSED: Audrey never reached 8s. Round scores (niche/engagement/polish/human): R1 8/7/6/6, R2 8/7/6/6, R3 7/6/6/6 (YouTube cut 6/6/6/5), R4 7/6/6/6 on main.mp4 (this folder).
## Files
- main.mp4 = latest TikTok version (35.0 s, -14.5 LUFS, Easy Lemon). yt.mp4 = YouTube cut from round 3 (37.2 s, over the 35 s / 95-word cap and 80% the same as main: dropped; the next run should rebuild it or send main to YouTube).
- scene/: ck.js (+ tbase.js tover.js from mech3d/ck-steak-gray, rend.mjs). Build in /home/claude/saw/three: `npm i three esbuild puppeteer-core`, `npx esbuild ck.js --bundle --format=iife --outfile=ck.bundle.js`, `PAGE=ck CAPS=ck.caps.json node rend.mjs <dir> range 0 1050 1` (4 workers, about 30 min). YT cut: PAGE=ckyt CAPS=ckyt.caps.json frames 0-194 and 990-1115, middle = main frames -63.
- Anton font: ~/.fonts/Anton-Regular.ttf (google/fonts ofl/anton) + fc-cache, or all text falls back.
- audio/: Edward clips raw_0..4 (main), yt_0/yt_4 (YT), vo.wav (gaps .45/.4/.4/.4), words.json; mix.py <music gain .16> makes mix.wav (music about 22.5 dB under voice), then volume +1.4 dB + alimiter for -14.5 LUFS. Music el.mp3 = Easy Lemon, insp.mp3 = Inspired (incompetech).
- faster-whisper's av decode is broken on the runner: words.py feeds samples directly.
## What still holds it back (Audrey R4, do these first)
1. 13.3-19.7 s oven beat: the oven reads as empty during "extra minutes after the beep". Keep the chilled tray visible in frame during the preheat (small, on the counter, not covering the cavity), or re-time it.
2. 18.1-19 s: parchment not visible, tray tint reads wrong. Cream parchment clearly different from a steel tray, with a small label.
3. 30.9-35 s payoff: the two end cookies look flat and "painterly" (Lathe cookie with s=1 and heavy bump). Give the chilled cookie clear height and the puddle a thin edge, same toon style as 3.2 s; lift and enlarge FOLLOW FOR MORE; fill the empty bottom third.
4. Dough balls read as pale bread rolls: smaller, bumpier, more chips (cookie() nc), warmer dough colour; find the stray red specks at 18.6 s.
5. Lower caption repeats the pill text in places; hook line is a bit long.
Earlier rounds also asked for a 3/4 camera on more shots so it doesn't look templated.
