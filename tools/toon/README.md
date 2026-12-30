# TOON KIT: simple 2D cartoon people for thumbnails (both brands)
Kai, Dec 30, 2026, with a screenshot of a cartoon history video: "Thumb nails have too much going on simplify them and make them just say how to -  and make the benchwarmer long videos just say the player name and a little animation image", then "Also use the same animation style". This WINS over every other thumbnail rule in both repos.

THE LOOK: round head, dot eyes, thick black outlines, black line arms with round mitts, soft shading, a dark top that fades into one quiet backdrop. Our own characters: never copy another channel's character, no logos, no real likeness, no fingers.

RULES
1. WORDS. Hard Hat: "HOW TO" + the job, 5 words or fewer ("HOW TO BUILD PORCH STEPS"). Benchwarmer long videos: the player's name, nothing else. No numbers, questions, chips, tags, arrows, circles, check marks, X marks, inset pictures or second line of text.
2. ONE CHARACTER, big. Hard Hat: the worker in the yellow hard hat on the right, the finished job on the left, built correctly. Benchwarmer: the player in team colors with his number, holding ONE thing from his story (ball, crutches, suitcase).
3. Each one is still its own drawing: new backdrop, pose, mood and prop. Never the last thumbnail with a new name.
4. Bottom-right corner stays clear of anything important (YouTube's time stamp). Words never cover the face. It must read at 320x180.
5. Look at the picture before committing: the build is right (walls lean into the dirt, flashing laps over shingles), the ball and props sit in the hand.

MAKE ONE: `npm i puppeteer-core` next to the kit, copy an entry in `specs-hardhat.mjs` or `specs-benchwarmer.mjs`, then `node thumb.mjs <specs>.mjs <outDir> [name]`. Save as thumbs/<date>.jpg (Hard Hat) or brands/benchwarmer/thumbs/<date>.jpg.
`person()` takes hat (helmet, hard, beanie, hair, bald), mood (smug, mad, happy, calm, sad, shock), hands L/R, inL/inR props, full body with `full` and `step`.

ANIMATION EXAMPLES (Kai, Dec 30, 2026: "Give me some examples of 2d animations we could use for benchwarmer using the bang motion engine"): `animations/anim.js` holds five: 1 Team Roast, 2 Play Breakdown, 3 Stat Race, 4 Player Story, 5 Name the Player. GSAP timeline + `window.OPENER.seek(t)`, 1080x1920. SAMPLES ONLY: no post uses this look until Kai picks one (samples/log.md); the cast kit stays the look for Benchwarmer videos until then.
To render: put anim.js, anim.html, toon.js, OpenSans-800.woff2, gsap.min.js (npm gsap) and cast/render.mjs in one folder, then `node render.mjs $PWD/anim.html fr range 0 31.2 30`.
