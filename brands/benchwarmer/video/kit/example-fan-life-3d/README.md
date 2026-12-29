PEOPLE AND ISLANDS RETIRED Dec 29, 2026: use `../cast/` for the look (Kai's pick). This folder stays for captions, voice timing and the mix.
# Fan Life, 3D toy life-path (Kai, Dec 26, 2026: "Just change the style of the ... Cowboys video")
The look for every Fan Life. "Cowboys Fan" v4, Audrey all 8s, 50.4 s. One floating toy island per age; the fan hops to the next one and is older when he lands. Blue sky for hope, gray sky and rain for each loss.
Setup: `npm i three esbuild puppeteer-core` (package.json "type":"module"); `bash mk.sh` -> out.html; `node render.mjs $PWD/out.html s snap 0 1.7 ...`; mix with `../mix.py cues.json vo.wav mix_raw.wav`; `bash full.sh`.
To make another team: new script + voice -> timing.json; then change TS (island start times), TT (date + age), AGE (which body, size, flag wear), team colors (NAVY, SIL, DAL, GB...), the set pieces per island and SH (camera shots). caps.js holds the captions: check that no caption lasts under 0.3 s.
Rules learned:
- One clear sight gag per age that reads with the sound off. Change the gags for each team; don't reuse the 13-win tower, the 48 footballs or the "OUT" blocks.
- Faces toward the camera on the key beat, ball in the right player's hand.
- Scores rise from the ground and stay uncovered 0.7 s or more: no flag, ball or fan in front.
- Smooth toy plastic on an orange and navy brick base. No pixel grid, no grass-over-dirt blocks (looked like Minecraft).
- The flag is the one object he keeps: new, worn, taped. Never fingers.
- Avoid records that change this week (say "eliminated before Christmas", not "5-9").
- Voice: speed 1.08, gaps 0.14-0.24 s. If "Follow for more." drifts high, voice it in one clip with the line before it.
