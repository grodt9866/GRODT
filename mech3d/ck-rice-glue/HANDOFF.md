# CK-2027-01-03-00 handoff (run 53273870686, ended at the 4h15 render cutoff without FINISH)
Subject (claimed): Why rice turns mushy and sticky, and how to cook it fluffy. Family: grains.
BEST FILES: v5.mp4 (TikTok, 34.6 s) and v5_yt.mp4 (YouTube cut, 34.5 s) = v4 + fixes for Audrey R4 items 1 and 4 and the lid/label overlap. Not yet seen by Audrey.
Audrey (all 4 rounds used): R1 7/6/5/5 (YT 7/6/4/5), R2 8/6/6/6, R3 8/6/6/6 (YT 8/6/5/6), R4 8/7/7/7 (YT same) on v4. Needs all 8+.
Atlas: pre-check REVISION REQUIRED (all applied); FINAL APPROVED (script, labels, caption, YouTube text in meta_draft.json). Only the caveat wording changed afterwards ("SKIP THIS STEP", approved as text).
Originality check.py: OK (plan.json). Not yet logged with `add` (do that at FINISH).
LEFT TO DO (Audrey R4, most important first):
1. Rice still reads as scribble/shredded coconut: outlines only on grain edges, few interior lines, warm highlights (0.5, 5.6, 24.5, 29, 31.5 s); sieve rice whiter (7.8 s).
2. Glue vs fluffy bowls too alike: glue = smooth wet-shiny dome, no grain tips; fluffy = loose grains + steam; bigger bowls in the end frame, no dead space above, fork clear of the FOLLOW pill (30.2-34.6 s).
3. Macro 2-5 s: darker/cooler background, specks as flat powder, glossy outlined paste bridge (label timing already fixed in v5).
4. Salt shaker idle before salt falls (13.5 s); next time change camera/vessel vs last three (3rd cut-open vessel in a row).
Then: an Audrey look at the new render (a fresh agent; this run used all 8 agent runs), FINISH per playbook (host with ck.py, meta.json from meta_draft.json + scores, ck finish, mech3d/ck-rice-glue, notes.md line, originality add).
BUILD: /home/claude/saw/three (npm i three esbuild puppeteer-core; Anton font in ~/.fonts), rice.js -> rice.bundle.js, PAGE=rice node rend.mjs fr range A B 1 (3 workers ~27 frames/min, full 1038 frames ~40 min). YouTube: PAGE=rice_yta (84 frames) / rice_ytb (141) + main frames 60-145 and 194-917 (see asm in summary). Audio: asm.py (vo.wav from raw/), mix.py / mix_yt.py, norm.sh.
