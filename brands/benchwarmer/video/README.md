# Benchwarmer video toolkit (Bang-style: GSAP timeline + deterministic seek + frame render)
Benchwarmer only. Never writes to Hard Hat's `bang/`, `x3d/`, `topics.md` or the `media` ref.

Setup (once per machine): `pip install soundfile faster-whisper cairocffi praat-parselmouth`;
`npm i puppeteer-core gsap` in /home/claude/bw; fonts: ../assets/Anton-Regular.ttf into ~/.fonts.

1. Voice = EDWARD via Speko (playbook "Voice: EDWARD", credit check first): one `audio_synthesize` per entry of script.json `"lines"` (2-5 sentences each), with the tag, stressed words and speed from EDWARD'S DELIVERY in the playbook (script.json keeps the clean words), saved as raw_0.wav, raw_1.wav… in order, no "instructions" field, then `python3 voice.py script.json --raw .` → vo.wav + lines.json (natural pauses, pitch guard, Hard Hat's voice processing). If it prints PITCH DRIFT, re-voice only the listed lines with the same tag at speed 1.0 and rerun. The last line is always "Follow for more." (Kokoro mode `python3 voice.py script.json am_michael` is retired; don't use it.)
2. `ffmpeg -i vo.wav -ac 1 -ar 16000 vo16.wav && python3 words.py` → timing.json (word times from Whisper, script spelling)
3. Scene page: USE THE MOTION KIT (`kit/README.md`, Kai Dec 15, 2026: the old template made every video look the same). Legacy only: copy `example-hash-marks/scene_base.html` (brand layout: headline band, field/diagram area clipped above the caption band at 62-68% height, watermark top-left), write a new `tl.js` timeline keyed to `L[i]` line starts, join them (`/*TL*/`), `python3 build.py scene.html timing.json out.html`
4. Stills first: `node render.mjs $PWD/out.html snap snap 0 1 2 ...`; fix, then `node render.mjs $PWD/out.html frames range 0 D 30` (two halves in parallel)
5. `python3 kit/mix.py cues.json vo.wav mix_raw.wav` (per-video music bed + crowd + football SFX + drops; legacy `audio.py` retired) → loudnorm -14.5 LUFS, TP -3 → mux with ffmpeg
6. Evidence for Audrey: `python3 <audrey>/engine/audrey.py evidence v.mp4 ev/`
Library: commit finished videos as `<POST ID>/v<N>.mp4` on the `benchwarmer-media` branch (never `media`); public link via raw.githubusercontent.com.

GUESS THE PLAYER slideshows (6 PM): `carousel/guess_player.py` + `carousel/example-guess-player.json`.
Carousels: `carousel/carousel.html` + `carousel/build_carousel.py` (slides.json → out.html), then `node render.mjs $PWD/out.html png snap 0 1 2 …` gives one 1080x1920 JPEG per slide. Since Dec 20, 2026 slides.json always comes from `carousel/simple.py` (Kai: "make it more simple"); `carousel/example-simple.json` is the approved style.
