# ck-popcorn: CK-2027-01-02-18 "Why popcorn pops, and how to pop it on the stove without burning it"

State (Jan 2, 2027, run 53284252806): v10 (34.4 s) + YouTube cut (40.6 s) rendered, Atlas APPROVED the texts in meta.json,
Audrey round 4 (v9) = niche 8, engagement 7, polish 7, human 7. NOT READY. The mp4s, voice WAVs (vo4.wav = final voice track,
ya/yb = YouTube opening/ending lines) and mixes are in that run's artifact `CK-2027-01-02-18-53284252806`: start from them.

Build (in /home/claude/saw/three, after `cp -r mech3d/chef-knife-samples/cartoon/* .`, this folder's files, `npm i three esbuild puppeteer-core`,
Anton font in ~/.fonts, Groove Grove mp3 in /home/claude/saw/mus):
- `bash mk.sh` then `PAGE=pshort node rend2.mjs /home/claude/fr range K 1032 3` (three workers K=0,1,2, ~35 min on 4 cores).
- YouTube opening/ending: build pcy.bundle.js the same way (cat part1+part2 > pcy.js), `PAGE=pyta ... range 0 132 1`, `PAGE=pytb ... range 0 207 1`;
  the cut = opening + main frames 81..958 + ending, audio `python3 ytmix.py` (needs /tmp/v.npy, /tmp/s.npy from `python3 mix.py .15`).
- mix.py reads vo4.wav from /home/claude/saw; words.txt = word timings of that track (whisper; "low" = "slow").

What Audrey still wants (round 4): the lid must read as a lid while it lowers (13.6-15.1 s); end the kernel macro on one kernel
popping next to one that stays whole, so "never popped" is answered; pots sit high with an empty grey lower third (scale up ~15 %,
centre lower, bigger end card); the set still reads as the steak series (try a warm wall or a wooden counter in view);
NO WATER at full opacity before the cup. Optional voice line: "slow ones lag behind" -> "the slow ones take longer".
