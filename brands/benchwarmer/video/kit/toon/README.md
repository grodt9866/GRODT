# THE TOON LOOK: every Benchwarmer video from Dec 31, 2026 (TikTok, Shorts and long)
Kai, Dec 30, 2026, after watching five 2D examples: "I don't like the play breakdown but apply those to the tik toks too for benchwarmer leave the ones for hardhat the same", then "let's make the backgrounds better" and "the back[grounds] should change depending on the scene". Replaces the 3D CAST for new videos. Hard Hat's videos never use it.

FILES: `toon.js` (people: `person()`), `bg.js` (places: `BG.*`), `scenes.js` (four worked films and the player), `film.html?f=roast|race|story|name|name2` (name2 = the build-up model), `cues-*.json` (music and sound for `../mix.py`).

RULES
1. A NEW PLACE FOR EVERY SCENE. The background always shows where that beat happens (that team's stadium in its colors, that city, his street, the couch, the locker room, the tunnel). Never two scenes in a row in the same place, never one stadium for a whole video. A place may come back once, changed (day to night, joy to rain).
2. Places in bg.js: stadium (night or day, crowd in team colors, `post`), city (seattle, sf, chicago, dallas), street, locker, tunnel, storm, combine, trophy (empty case), office, home (day or `dark`). Add new ones the same way: base, A and B (crowd halves), mid (ground), fg (in front of people). Layers behind people are softly blurred and the crowd is dimmed, so the people stand out. Add at least one new place a week.
3. PEOPLE: round head, dot eyes, thick outline, line arms, round mitts. Never fingers, never a real logo or likeness. Jersey, team colors and number on every fan and player.
4. Something moves in every frame: crowd bobbing, camera easing in on each cut, the body acting out the joke. One big idea per scene. Nothing stands behind a face (no goalpost through the head).
5. WORDS: 2-4 word captions at y 372, the key word yellow, timed to Edward's words. One big number or board under it at most.
6. Voice, music, sound check, "he" and slander rules: unchanged, see the playbook.

STAT PLAYS (`stats.js`; Kai, Dec 30, 2026: "fine tune any animations for like interceptions, or like making an animation for a different stat is going to be important"). **SAMPLE SENT DEC 30, WAITING FOR HIS YES: use none of them in a post until samples/log.md says keep.** Reel: `film.html?f=stats`, sound `cues-stats.json`.
- `STAT.int` one interception, `picks` 2-5 in a game (o.n), `fumble`, `sack`, `td` (o.n for several), `rush` and `pass` yards (o.v), `drop`, `kick` (needs BG.stadium post:1, postx:1022). Shot: `[start, ()=>BG..., t=>STAT.int(t,{us:{...looks},them:{...looks}})]`; lengths are in the comments.
- Once approved: a scene about a stat ACTS THAT STAT OUT with its own play. Never a ball landing on a head, two men standing still, or one play for two different stats. The number is the real, sourced one.
- A stat with no play yet (blocked punt, missed tackle, penalty yards): build one the same way, wind-up, contact with a short freeze, reaction, and send it to Kai first. No injuries: nobody knocked out or X-eyed.

FORMATS: Team Roast = TEAM SLANDER, Stat Race, Player Story, Name the Player. See LOCKED in the playbook.
RENDER: copy the folder out of the repo, `npm i puppeteer-core gsap`, copy gsap.min.js in, package.json {"type":"module"}, `node render.mjs "$PWD/film.html?f=name" fr range 0 13.3 30` (about 6 frames a second per process, run 2). W=1920 H=1080 for long videos needs the same scenes laid out for a 1920x1080 board: keep people 45-60% of the height, captions at the bottom.
