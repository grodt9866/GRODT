# Benchwarmer motion kit (Dec 15, 2026) — the default for every Benchwarmer video
Kai, Dec 15, 2026: "All the videos for Benchwarmer look the same. Use Bang Motion to animate what's going on.
Use everything you've learned from Hard Hat to make the videos better."
The old `example-hash-marks/` page (flat top-down field in a box, dots, same layout every time) is retired as the style reference.

**STAT VIDEOS since Dec 26, 2026 use the split-field look: `example-split-field/README.md`** (Kai sent a Reel as the style to try). The 3D camera kit below stays for everything else.

What the kit gives you (`bwkit.js`, `base.html`):
- A real 3D broadcast camera over a full-bleed night stadium (`BW.cam`: cx,cy,cz position, tx,ty,tz target, f zoom, shake).
  Shots: sideline low cam, all-22 behind the offense, chase cam on a runner, top-down coach cam, high stadium orbit.
- Illustrated players (original design, team colors + numbers, no logos, no photos, no real likenesses) that run, reach, fall,
  with name tags; `BW.player(id,num,team,keys)` with keys [[playSeconds,x,y],...] in yards.
- The ball: carried (`BW.carriers`), thrown or deflected on real arcs with a shadow, tumbling, dashed flight trail.
- Broadcast overlays: scorebug (teams, score, down & distance, clock), line-of-scrimmage and first-down bands,
  case-file cards (history), TOUCHDOWN-style stamps, yard counter, rule cards (✗/✓), vote cards for the debate ending.
- World marks: chalk arrows and rings drawn on the field. FX: flash on hits, impact shake, VHS rewind, sepia for history, film grain, vignette.
- `S.p` = the play clock. Tween it for real-time, slow-mo, freeze and rewind. Characters do the play; the camera tells the story.
- `mix.py`: original music bed that changes per video (bpm, key, seed → 3 drum/chord variants), NO crowd ambience and NO crowd roar (Kai, Dec 15, 2026: "remove the fuzzy audio": the noise-based crowd bed hissed),
  clean football SFX (hit, whistle, rewind, stamp, tick, pop, whoosh), music drops, ducking.

Rules (Hard Hat lessons, EDITING.md, Audrey's feedback):
1. Peak first: frame 0–1.5 s shows the payoff moving (the catch, the hit, the result) with the headline stating it.
2. Stage the actual play. Every line points at something moving on screen; no talking over a still diagram.
3. (Not GUESS THE PLAY: that series uses ONE TV sideline camera, see the playbook.) A camera change every ≤3 s; a hold up to ~6 s only if something moves inside it. Big jolts (flash, shake, stamp, music drop) on 1–3 moments only.
4. FOLLOWER TEST (playbook, Dec 24, 2026) decides Short length (15–20 s), frame 0 and the four looks to rotate. FRESHNESS (sameness rule): no two posts in a row with the same look. Rotate the opening shot (sideline / all-22 / coach cam / chase),
   the look (`BW.LOOKS.night|day|film`), the music seed/bpm/key, and the graphic type (case file, scorebug story, tale of the tape, rule cards).
   Check the last 3 posts in `E list` before choosing.
5. Captions hand-chunked per line (`BW.captions(TIMING,el,{line:[2,3,2]})`), 2–4 words, never ending on a/the/to.
6. End: debate (two vote cards) → "Follow for more." over the end card.
7. Copyright: no real NFL game clips (Kai asked Dec 15; the NFL owns all game footage and Content ID claims or strikes it), no player photos, logos, broadcast footage or screenshots from Instagram or the web. Names + numbers + team colors on our own drawings only.

Make one:
1. Voice per ../README.md (Edward). `script.json` may carry `"lines": [...]` = one Speko clip per entry (several short sentences can share a clip).
2. `python3 ../voice.py script.json --raw .`, then whisper words → timing.json (../README.md step 2).
3. Write `tl.js` (copy `example-immaculate/tl.js`: players, ball, overlays, then the timeline keyed to `L[i]` and `BW.wordT(TIMING,line,'word')`).
   `python3 -c "b=open('kit/base.html').read();open('scene.html','w').write(b.replace('/*TL*/',open('tl.js').read()))"`, then `python3 ../build.py scene.html timing.json out.html`.
4. Stills first (`node render.mjs $PWD/out.html snap snap 0 1.4 ...`), look at every key moment, fix, then the full range render (two halves in parallel).
5. Write cues.json (see the top of mix.py; example in example-immaculate/) → `python3 kit/mix.py cues.json vo.wav mix_raw.wav` → mux with
   `-c:v libx264 -crf 24 -af loudnorm=I=-14.5:TP=-3:LRA=7` (crf 24: the film grain makes crf 18 files ~90 MB).
