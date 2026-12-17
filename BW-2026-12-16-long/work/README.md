BW-2026-12-16-long v10 work files (Brock Purdy, FROM BIRTH TO THE NFL, 16:9, 10:24). vo10 = vo9 raws (vo8 + vo9/raw_28) with old raw_13 deleted (renumber down) and new raw_16/19/60 in vo10/. Mux adds alimiter=limit=0.63 after loudnorm.
Rebuild v8: flac -> wav (ffmpeg -i x.flac x.wav) into vo8/, python3 build.py (scene.html + vo10/timing.json + script_draft.json -> out.html),
render: W=1920 H=1080 node render16.mjs out.html frames range <a> <z> 30 (4 chunks in parallel ~9 min),
music: node beats.mjs out.html > beats8.json (cues/chapters), python3 kit/mix.py cues<k>.json vo10/vo.wav mix<k>.wav (k=0,1,2), python3 xfade.py -> mix_raw.wav,
mux: ffmpeg -framerate 30 -i frames/f%05d.jpg -i mix_raw.wav -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -af loudnorm=I=-14.5:TP=-3:LRA=7 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
Captions need Inter (apt fonts-inter; scene loads /usr/share/fonts/opentype/inter/Inter-ExtraBold.otf).
Script edits: mkscript.py -> script_draft.json; voice new lines with Speko Edward (no instructions), save as vo8/raw_<index>.wav, then voice.py script.json --raw vo8, align.py in vo8.
v8 changes vs v7: see revision8.json (answers Audrey r5 = review_v7.json).
v9 changes vs v8: see revision9.json (answers Audrey r6 = review_v8.json).
v10 changes vs v9: see revision10.json (answers Audrey r7 = review_v9.json).
