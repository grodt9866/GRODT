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

THE LOOK (Kai said "Fix it" to the first version, whose layout scored 7 for sitting too close to the page he sent; this one is Audrey-approved, all 8+):
- Sunny stadium, slanted split, captions on OUR JUMBOTRON (`board`), numbers PAINTED ON THE GRASS (`turf`), and THE BENCH: subs 00 and 8 1/2 in the foreground reacting to every play (`bench(t,[mood,mood],lookDirection)`: watch, head, cheer, no, laugh, phone). The bench duo is the series' running joke: keep them in every stat video and give them one new bit each time.
- Never go back to the dark night field with captions top left and stat cards under them: that is the other page's layout.

MISTAKES ALREADY MADE. Check every one on stills BEFORE Audrey (Kai, Dec 26, 2026: "You need to stop making the same mistakes twice"):
1. The good play must look good and the bad play bad with the sound off: the winner visibly crosses the line (the QB leaps the pile, `qbY`/`qbZ`), the loser gets flattened. The tag lands on that frame, and he stays in view after.
2. Nobody passes through anybody: the runner is in front of the tackler, is hit, and reacts.
3. Nothing covers a number, name or face: bench arms, tags, stamps, the split line. Look at the frame where the bench cheers (they are tallest then).
4. Caption, painted number, strip and tally always agree. No empty strip, no text on text in the strip, no half-cut words at the split.
5. Push a side back with `dim()`, never see-through players. Bench jerseys never match the team being shown.
6. Logo on every frame (it lives on the board). Counts readable on a phone.
7. SOUND: `python3 ../check_audio.py final.mp4 script.json vo.wav cues.json` must print SOUND OK. The first mix had music only 4 dB under Edward; mix.py now holds it at 10 dB for every Benchwarmer video.
8. "Wrong play" is an opinion hook: never write "proof" in the caption, and own the fair pushback (sneaks are often the shortest ones).
