# THE CAST: the look for every person in a Benchwarmer video (Kai, Dec 29, 2026: picked "the first one", smooth cartoon)
Use this for every Team Slander from Dec 29, 2026, and for the players in any other new scene. The block people in `../example-fan-life-3d/` are RETIRED (its story rules, caption timing and mix steps still hold).
- `people.js`: `person(scene, {a,b,c, city, num, age, hat, hair, beard, skin, seed})` and `.act(t, {pose, from, u, x, z, ry, jump, walk, sit, look, shock, sob, mouth, hand})`. Ages: baby kid teen adult dad old player (helmet). Hats: beanie none helmet. Poses: stand pray cheer freeze headhold slump shrug crossed point hold carry throw facepalm.
- `stadium.js`: `stadium(scene, colors)` with `.board(line1, line2, color)` and `.update(t, 'tense'|'joy'|'sad', rain 0-1)`.
- `main.js`: an example scene; `out.html` the page. Copy the FOLDER, then write your own beats in `seek(t)`. Captions, watermark, end card, voice and mix: same as `../example-fan-life-3d/` (mk.sh, caps.js, css.txt, full.sh).
Setup: `npm i three esbuild puppeteer-core` (package.json `"type":"module"`); `npx esbuild main.js --bundle --minify --outfile=b.js`; `node render.mjs $PWD/out.html s snap 0.4 1.2`. About 0.6-0.8 s a frame at 1080x1920 with five people: render in 2-4 parallel ranges.

KAI'S RULES
1. Faces: two dots and one simple mouth, nothing else ("I don't want the faces to be so detailed keep it minimalist").
2. Everyone wears a jersey: real team colors, stripes, number, city name. No real logos, on shirts, helmets, boards or anywhere.
3. A stadium is the home setting. Change what happens in it: the board, rain, set pieces, who is there. Other places are fine when the story needs one.
4. Never fingers: mitten hands only.
ACTING: the body tells the joke. Joy first, then FREEZE for about 0.4 s, then the collapse. Offset each person by 0.05 s so they don't move as one. The fan is the same person all video: same skin, same number; only age, size and hair change. (TEAM SLANDER since Dec 30, 2026: he does NOT age, one adult all video.)
KEEP READABLE: no dark beards (they hide the mouth), skin no darker than #7a4a2e so the dots show, 1-3 people per shot, one big fan on the key beat, board text clear of heads and captions.
