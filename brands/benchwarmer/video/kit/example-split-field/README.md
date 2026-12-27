# Split field: the stat video look (Kai, Dec 26, 2026)
Kai sent a prove.it.football Reel: "I would like you to try to use this animation style". This is our version of that idea.
- `../splitfield.js` engine (field, crowd, players, ribbons on the grass, rings, dots, stat cards, tags, captions, watermark). Plain canvas, everything a function of time.
- `main.js` one video's scenes. Copy it, keep the helpers (`play`, `halves`, `CAPS`), write new scenes. `play('hand'|'keep', secondsAfterSnap, TEAM, {win, rush, qn, rn})` moves all 22-ish players.
- `script.json` lines + `pauses` (0.14-0.22 s keeps it fast), `cues.json` sound, `post.json` the post this example became.

Make one:
1. Get the numbers from nflverse play-by-play (`nflverse-data` releases on GitHub) with a short script; write the exact filter down and keep the count behind every percent. Show scope and weeks on screen.
2. Voice each line (Edward, speed 1.05), `python3 ../../voice.py script.json --raw .`, then set scene and caption times from lines.json.
3. `python3 ../splitfield_build.py main.js lines.json page.html`; stills: `node splitfield_render.mjs $PWD/page.html snap st 0 1.5 ...`; full: two halves in parallel, `... video a.mp4 0 17` and `... video b.mp4 17 34`, then concat with -c copy (about 1 minute). Copy splitfield_render.mjs next to node_modules first.
4. `python3 ../mix.py cues.json vo.wav mix_raw.wav`, then loudnorm I=-14.5 TP=-3 and mux.

What Audrey taught us on the first one:
- Logo on every frame. Number, bar and caption agree at all times (one value, done in 0.25 s).
- The side being talked about is lit and wider; the other gets `dim()`, never see-through players.
- Contact has to read: the runner stays in front of the tackler, is hit, and reacts (falls, bounces, stars). No ghosting through people.
- The WHY gets its own picture. Tags never cover the player they are about. Tag a stopped play with its share ("31% STOPPED").
- Keep our stat-card shape, colors and helmets; change at least one layout element per video so it never reads as the other page.
