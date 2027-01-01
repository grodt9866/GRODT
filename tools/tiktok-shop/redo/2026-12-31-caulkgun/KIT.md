## UPDATE Dec 31, 9:20 PM (read first)
- Take 1 cut FAILED Audrey 5.65 (accuracy PASS): caulk painted ahead of the nozzle at 5.2-6.3 s, the crack ahead vanished, trigger frozen. Clip banned.
- **Take 2 ready: `new2.json`** (id siligun-baseboard-bead-2, same passed still3.jpg 7.3): bead only behind the tip, joint ahead stays open and unchanged, no 'fill the crack'. Passes prompts.py on a copy; refresh "stock" (showcase read) before running it for real.
- **Voice ready: `voice_v10.wav`** "Open gap... at the baseboard? / Sili Gun... no rod out the back. / Under forty-six dollars, tap the link below." voice.py CUTs 2.33 4.98 with --quiet-bed, then `-af volume=-1.5dB,alimiter=limit=0.8` to keep peaks under -1 dB. Checked: 2.49 words/s, largest word gap 0.60 s, every word heard right.
- Captions unchanged (plan.json). Price $45.89 listing, free shipping (Dec 31 9 PM): 'Under $46' holds.
- Watch the new clip at 8 fps: nothing ahead of the tip, crack ahead stays, bead never shrinks.

## UPDATE, Dec 30 9:24 AM run (read first)
- **Use `still3.jpg` now** (not still.jpg). Two free Flow edits of the passed still (newest version of "Worker applying caulk to baseboard" in project "Dec 29 - 09:56"): straight 45-degree nozzle, black plunger disc inside the tube's back end, an open cracked grey joint AHEAD of the nozzle (the problem in second 1) with a short fresh bead behind it, fingers on the trigger. Fresh Audrey: **7.3 raw, accuracy PASS**, no lettering. preflight still GO (`a3.json`, `still3.jpg.still-ok.json`). `still2.jpg` (in between) scored 7.0 PASS: not used.
- Audrey's notes on still3 to fix in the cut, free: the crack reads thin at phone size (caption carries it, "OPEN GAP AT THE / BASEBOARD?"); the bead is a bit too perfect; the front tube section is slightly short vs the seller photo (watch it in the clip, compare frames to seller_photo.jpg); faint unreadable smudge on the glove back.
- `new.json` now names still3.jpg and the motion prompt says the crack is visible 0-3 s and the bead fills it. `prompts.py start` passed on a copy of prompts.json (nothing opened): run it for real right before generating.
- **New narration `voice2.wav`** (SELL IT: problem, fix, price): "Open gap at the baseboard? / The Sili Gun... no rod out the back. / Under forty-six dollars. Tap the link below." 7.59 s, parts 0-1.46, 1.94-4.08, 4.44-7.17 (CUT1 about 1.7, CUT2 about 4.25), 18 words. Not transcribed yet (no synthesis_id): transcribe the finished mix and check every word. Captions: OPEN GAP AT THE / BASEBOARD? ; NO ROD OUT / THE BACK ; UNDER $46 / TAP THE LINK BELOW. Re-read the price ($45.89 on Dec 30 7:15 AM) before using it.
- Inspiration done (log.json): Gus91's paid SILIGUN video opens on an old long gun with its rod beside the compact one, then the demo. Nothing copied.

# SILIGUN caulking gun kit (made Dec 30, 7:15-7:35 AM, free work, no credits)

Ready for the second 24 credits tonight (after the Mighty Bar take 2 in `redo/2026-12-30-mightybar/KIT.md`), for the next empty slot (Thu Dec 31 6 PM if the bar fills 6 AM).

- Product: ID 1729669027988280020, $45.89, free shipping, no crossed-out price (read 7:15 AM Dec 30; re-read before voicing). Seller check PASS (log.json "sellers").
- Listing facts usable: compact, patented, NO push rod sticking out of the back, fits tight spaces, anti-drip, 12:1 thrust ratio, standard 10 oz plastic tubes and 310 ml sausage packs (not paper or aluminium), lightweight ABS, built-in hook.
- Seller photo: `seller_photo.jpg` (product alone, logo side). The SILIGUN badge is on BOTH sides, so the picture is taken from behind and above (badge turned away, `small_print: hidden`).
- Passed still: `still.jpg` (Flow project "Dec 29 - 09:56", "Worker applying caulk to baseboard", newest version). Audrey 7.3 raw, accuracy PASS, no lettering at full zoom. preflight still GO.
  - Free upgrade if time allows BEFORE the credits (new picture = new reviewer): Audrey's notes: the nozzle tip and bead fuse into an "L" with a glossy capped end (make a straight nozzle with a 45-degree cut tip and the bead coming out of the opening, matte, thin start); the tube's back end is an empty pipe (add the plunger disc just inside); trigger at rest. She expects about 8.0 with the nozzle fix.
- `new.json`: prompt-book entry, passes `prompts.py` checks (colour lock, fit). Run `prompts.py start new.json` for real just before generating (after closing the Mighty Bar take 2).
- Narration ready: `voice_edward.wav` (Edward, speed 1.0, synthesis 47e339e2-3e91-48e8-b58c-1feb7a94bea3): "Caulking gun hitting the wall? / The Sili Gun has no rod out the back. / Under forty-six dollars... tap the link below." Parts 0-1.55, 2.18-4.22, 4.82-7.42 (part 3 is 2.6 s, tight for the last beat: trim its inner pause if voice.py says too long). Speko's transcript hears "Cocking gun" and "silly gun": captions carry the right words. Check words a second (limit 2.6) on the finished mix.
- Captions: CAULK GUN HITTING / THE WALL? ; NO ROD OUT / THE BACK ; UNDER $46 / TAP THE LINK BELOW.
- Script tool: Symphony not signed in (Dec 30). Inspiration: not looked at yet for this product (do it watch-only before the cut, log it).
