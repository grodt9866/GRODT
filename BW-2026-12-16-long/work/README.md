BW-2026-12-16-long v7 work files (Brock Purdy, FROM BIRTH TO THE NFL, 16:9, 10:19).
Rebuild: flac -> wav (ffmpeg -i x.flac x.wav) into vo7/, python3 build.py (scene.html + vo7/timing.json + script_draft.json -> out.html),
render: W=1920 H=1080 node render16.mjs out.html frames range <a> <z> 30 (4 chunks in parallel ~9 min),
music: python3 $GITHUB_WORKSPACE/brands/benchwarmer/video/kit/mix.py cues<k>.json vo7/vo.wav mix<k>.wav (k=0,1,2), python3 xfade.py -> mix_raw.wav,
mux: ffmpeg -framerate 30 -i frames/f%05d.jpg -i mix_raw.wav -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -af loudnorm=I=-14.5:TP=-3:LRA=7 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
Script edits: mkscript.py -> script_draft.json; voice new lines with Speko Edward (no instructions), save as vo7/raw_<index>.wav, then voice.py script.json --raw vo7, align.py in vo7.
