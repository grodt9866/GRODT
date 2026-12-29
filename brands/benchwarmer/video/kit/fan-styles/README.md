# Fan character styles (Kai, Dec 29, 2026: "The animations of the people aren't bad but they could be better. Give me some new examples"). KAI HAS NOT PICKED ONE YET
Six looks of the same fan in a stadium, all in the daily engine: smooth, clay, bobble, felt, comic (main.js, style table ST) and paper (paper.html). Don't use any of them in a post until Kai picks; until then the current look stays.
Setup: `npm i three esbuild puppeteer-core` (package.json type module); `npx esbuild main.js --bundle --outfile=out.js`; `node render.mjs <style> snap 0.4 1.15 3.3` for stills, `node render.mjs <style> all` for frames; `bash comp.sh` for the labelled reel.
Speed on 2 cores at 720x1280, per frame: paper 0.2 s, comic 0.4 s, clay 0.5 s, smooth and bobble 0.6 s, felt 1.9 s.
Why he acts better than the blocks: bending arms and legs, squash and stretch, brows, lids, eye direction, a beat of shock before the sadness.
Standing rules from Kai, same day: the people always wear jerseys (team colors, stripes, number, city name), and a stadium is a good setting. No real team or league logos (belongs to the NFL and its teams).
