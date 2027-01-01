# REDO: adjustable wrench backup Short (run of Jan 1, 2027, https://github.com/grodt9866/GRODT/actions/runs/53064067334)
Topic: how an adjustable wrench holds its size (worm screw in the moving jaw's rack; flat thread self-locks). Not listed yet: at 4:15 of the run two labels were still unreadable on the final render and Audrey's round-3 CONFUSING notes were partly open.

## Where it stands
- Audrey, 3 rounds (raw, never rounded): v1 5/5/6/5, v2 7/6/6/5, v3 7/6/5/5 (niche/engagement/polish/human). v4 was rendered (clipping + slab fixes) but not reviewed.
- Atlas: pre-check REVISION REQUIRED (all 6 fixes applied), FINAL CHECK on v3 APPROVED (0 material issues). Re-check only lines that change below.
- Hunter #1 hook (11/15): "Your thumb opens this adjustable wrench. A weight can't."
- Voice: Speko Edward, 12 clips, tag + speed 1.05 (EDWARD'S DELIVERY); raw clips are not committed, so re-voice (about $0.05). script.json has the clean lines and pauses (pauses[8]=.9, [9]=.8 give beats before the joke and the safety line). Pitch 128-156 Hz; line 4 needed "So..." to get under 160.
- Music: "Groove Grove" (incompetech), mix.py (bed at -22 dB, synthetic clicks/clanks; knots KN map voice time to the animation time, keep them in step with main.js warp()). First 15 s quiet-10% = -19 dB (passes).
- Build: copy this folder to /home/claude/saw/three (rend.mjs path), `npm i three esbuild puppeteer-core`; script.json, words.json, lines.json go one folder up in /home/claude/saw. `node rend.mjs fr range A B 1` with 4 workers ≈ 28 frames/min, 1608 frames ≈ 55 min. Output length 53.6 s (OPENER.DURATION).

## Already fixed (in this source)
- Whole wrench (handle steep at BASE=10°) + nut on a bolt through a 4x4 post + kettlebell on an S-hook in frame 0; title ADJUSTABLE WRENCH from 0 s; "WEIGHT CAN'T OPEN IT", "JAW DOESN'T MOVE", "WEIGHT PULLS".
- Chrome darkens with camera distance (seek) so wide and close shots match.
- Handle root no longer pokes into the worm window (was clipping the worm's end coil in the cutaway, about 42 s).
- Kettlebell base is round (was a square slab).
- Cover lifts off slowly (19.6-21.6 s). WHEEL tag on the roll-the-wheel shot (9.1-11 s), with nut, jaws and wheel in one frame.
- Last fixes, checked on stills only (NOT yet on a render): "MOTION EXAGGERATED" is a centred pill at y 176-244 (it was clipped at the right edge over the PUSH arrow); the "JAW SLIDES OPEN? RETIRE IT" pill moved to y 1180 so the red OPENING arrow no longer crosses it.

## Next fixes, in order
1. Full render; check the two label fixes above at 33 s and 45.5 s on the render.
2. Audrey r3 CONFUSING, 22-40 s (jargon run): rewrite line 8 "The thread's so flat, friction wins. So a good wrench holds its size." as "That thread's so flat, a push can't spin it. So a good wrench holds its size." and the joke as "It's a screw that only takes orders from your thumb." (drop "Basically"). Re-voice lines 8 and 9 only, rerun voice.py, words.py, caps.py; move the KN knots in main.js and mix.py if the line starts move. Send the new line 8 to Atlas (it said to avoid an absolute "can't"; "a push can't spin it" on a good wrench needs its OK, else use "a push won't spin it").
3. Audrey r3 CONFUSING, 44-47 s: the worn jaw looks like the good one. Cut to a closer shot of the head (like the 8.95 s shot) with the jaw visibly sliding open and a red GAP bracket, instead of the wide shot.
4. Audrey r3 CONFUSING, 8.9-13 s: if she still can't find the wheel, add a 1 s push-in from the whole wrench to the wheel before "So roll this wheel".
5. Then Audrey round 4 (up to 4 rounds per video per run) and the Atlas final check on the changed lines, then host, list, log (playbooks/backup.md steps 4-7). TikTok caption is tiktok_caption.txt (Atlas approved it with v3).
