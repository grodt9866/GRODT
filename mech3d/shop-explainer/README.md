# shop-explainer: 3D "how it works" TikTok Shop videos (Kai, Jan 1, 2027: "The mighty bar video passed make the 6am and 6pm videos just like that")
The format for BOTH shop slots, 6 AM and 6 PM. Model of the real product in Three.js, no Google Flow, no credits. Finished examples: `mighty-bar/` (55.9 s, Kai posted it himself Jan 1, 12:27 PM), `hammer/` (46 s), `siligun/` (31.9 s, product was sold out Jan 1).

## Make one (about 1.5-2 hours, most of it rendering)
1. Product: next in the rotation (tools/tiktok-shop/README.md). Read stock and price on the showcase row and the listing page.
2. Photos: open the listing in Kai's Chrome, read the image ids, curl them at `~tplv-fhlh96nyum-resize-jpeg:1600:1600.jpeg` (works from the shell). Look at every one at full size. Write down: outline, parts, colors, text, what moves and to which positions.
3. Model by TRACING: take outline points off the cleanest side photo in pixels, one scale for everything (hammer: 53.3 px = 1 unit), and use that same photo as the texture on the front (fill the white background with the nearest product color first, or white edges show). Only show moving positions the seller shows. Compare the model side by side with the photo before building scenes.
4. Script, about 120-150 words in 4 clips: (1) the everyday problem, a normal tool failing at it in the first 3 s; (2) this one does it, and the one part that makes it work; (3) the why, in plain words, close-up on the part; (4) 2-4 more uses from the listing, specs, "Tap the link below." Only listing claims. No price on screen when showcase and listing prices differ. Never "I earn a commission".
5. Voice: Speko, inworld `inworld-tts-2`, voice Edward, speed 1.05, starting with "[speak in a low, relaxed, conversational voice, like a foreman showing a buddy something on the job]". `asr.py` gives word times; every label and move is timed to its word.
6. Look: workshop background, real wood and steel, one idea per shot, a new shot every 1.5-3 s, camera always moving, big red/green/yellow tags at y 540, captions at y 1500, "#ad · AI-generated video" at y 318 the whole time. Tags never cover the part that is moving.
7. Sound: real music track about 23 dB UNDER the voice (Kai on the first try: "I don't like the music", "To loud"), small real-sounding effects on each contact, loudnorm -14 LUFS. Transcribe the final mix: every word must be there. Kevin MacLeod tracks (incompetech.com, CC BY 4.0) need the credit line in the caption.
8. `bash bld.sh` must print BUILD OK (an old bundle was used silently once). Stills first (`node rend.mjs s snap 0.1 1.5 ...`), fix everything, then `FAST=1 node rend.mjs fr range 0 N 1 & node rend.mjs fr range 0 N 1`. Delete only changed frames to redo them.
9. Check: motion_check.py PASS, Audrey 7+ with product accuracy PASS, then TikTok's own checks at upload.
Files expect /home/claude/saw/three with `npm i three esbuild puppeteer-core`; asset paths are `mb/`, `ham/`, `sili/` there (mighty-bar -> mb, hammer -> ham, siligun -> sili). hammer/mk.sh joins its parts into main.js.

## Mistakes already made, don't repeat
Guessed product details (fixed by tracing); metal that looked like concrete; parts passing through each other (solve the contact, don't eyeball it); a box that looked like a plank; the board or a label hiding the moving part; one-word captions.
