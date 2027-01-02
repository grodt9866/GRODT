# CK-2027-01-02-12 cookies spread flat (finished Jan 2, 2027, run 53279768101)
Subject: Why chocolate chip cookies spread flat, and how to bake them thick (family: baking). Audrey R12 9/8/8/8 on main (TikTok, 35.0 s, music "Inspired"); YouTube cut 34.45 s (slow-mo opening, take line, music "Easy Lemon"). Atlas APPROVED.
## Build
In /home/claude/saw/three: `npm i three esbuild puppeteer-core`, Anton font in ~/.fonts, `npx esbuild ck.js --bundle --format=iife --outfile=ck.bundle.js`, `PAGE=ck CAPS=ck.caps.json node rend.mjs fr range 0 1050 1` (split in 4 ranges, one node each; a worker can time out on start: check its log).
YouTube cut: `PAGE=ckyt CAPS=ckyt.caps.json` frames 0-185 and 920-1033 only; the middle is main frames (T 186-302 = main T-54, T 303-919 = main T+4; T 186-187 use main 134 and T 303-305 use main 310 so no TikTok caption/label leaks at the joins).
Audio: Edward clips raw_0..4, yt_0, yt_4 (artifacts of runs 53259298405 and 53279768101); vo.wav, `python3 mix.py .16` then `volume=1.4dB,alimiter=limit=0.8` = -14.6 LUFS; ytvo.py + ytmix.py the same for the cut.
