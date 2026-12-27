# BW-2026-12-27-long — Barry Sanders (v3 live as YouTube KbHYPS_svM4)
Rebuild: python3 mkscript.py && python3 mkmeta.py && python3 patch_scene.py (needs /tmp/bw/eli/scene.html from BW-2026-12-24-long/work) && python3 build.py (vo3/timing.json) -> out.html; W=1920 H=1080 node render16.mjs out.html fr range a z 30 (4 chunks); mix.py x3 cues + xfade.py; mux loudnorm I=-14.5 TP=-3 + alimiter 0.63.
Voice clips not stored (Speko Edward, inworld-tts-2, speed 1.0, delivery tag); raw_0 trimmed after "he's" for the false cut.
