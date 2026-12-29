# Bang Motion engine (Hard Hat Facts)

Long-form + clip engine built on the Bang Motion approach (GSAP timeline, deterministic seek, frame-by-frame render).
One HTML page renders both 16:9 (YouTube) and 9:16 (`?v=1`, Reels/TikTok/Shorts) from the same timeline.

Pipeline (first used for "How many bundles of shingles", 2026-12-02):
1. Script per chapter -> Speko Inworld "Edward" (one call per chapter, tag and speed per EDWARD'S DELIVERY in playbooks/) -> raw_K.wav
2. `prep.py`: trim pauses to 0.24 s, join chapters with 2.4 s gaps, Whisper word timings -> timing.json
3. `align.py`: align script text to Whisper times (captions use script words, numbers as digits) -> timing2.json
4. `engine.html`: per-chapter scenes; anchors use T(chapter, "spoken phrase"); `build.py` injects timings -> out.html
5. `render.mjs info` dumps SFX cues; `pacecheck.py info.json [--short]` must pass (see EDITING.md); `mixlong.py` + `norm.sh` make the music bed, SFX and -14 LUFS mix
6. `render.mjs range` renders JPEG frames (2 processes ~6 fps on 2 cores); ffmpeg muxes with the mix
7. Clips: `clips.py` ranges -> `clipjob.sh` (vertical, banner, end card, CLIPSTART hides earlier boards)
8. Host with `x3d/ship.sh` (long / eve), schedule via Metricool
Needs: node + puppeteer-core + gsap (npm), Chrome, ffmpeg, faster-whisper, num2words.

Every video follows the retention edit rules in `EDITING.md` (pacing, variety, emphasis, SFX, music drops via `musicDrop(t,dur)`, 3-word captions).
