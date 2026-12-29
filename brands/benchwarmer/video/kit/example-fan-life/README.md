# example-fan-life — "Cowboys Fan: A Life Story" (BW-2026-12-25-evening, v8)
RETIRED Dec 26, 2026: use `../example-fan-life-3d/` (Kai: change the style). Kept for the facts and age arithmetic only.

The first Fan Life Short. TikTok, scheduled 2026-12-26 00:00 MST. 56.4 s. Audrey r8 APPROVED, all 8s.

- `page.src.html` is a self-drawn 2D cartoon fan (he ages: cap → hoodie → stubble → beard → receding hairline). It also draws the rooms, the stands and the crib, and uses bwkit only for the play shots: Romo hold, Dez catch with the drawBands end-zone override, and the final-score boards.
- `tOld()` maps real time to the v1 scene timeline through the line starts in timing.json. If you re-voice, scenes do not need retiming.
- Build steps: `build.py` (injects timing), then `render.mjs`, then `mix.py cues.json vo.wav`, then mux with loudnorm I=-14.5.

**NO FINGERS (Kai, Dec 26, 2026):** the posted v8 used a foam finger and Dad held up three fingers. Kai didn't want that. This template now has a worn team pennant (`flag()`) and round hands. The posted audio still says "foam finger", so re-voice before reusing any line from it.

What worked with Audrey:
- Frame 0 is the headline "DAD: 3 RINGS. SON: 0." with trophies, plus 4 hook cuts in the first 2 s.
- Show final scores only. A count-up makes it look like the losing team led.
- Keep mirrored text readable.
- Show only one caption chunk on the payoff line.

Fix these next time (Audrey's deferred notes):
- The Romo hold drop doesn't read clearly.
- Keep the whole pennant inside the frame when it swings.
- "#1" reads upside down at ages 5-6.
- The age-27 shot holds about 4 s.
- The gray qualifier text on the card is too small.
