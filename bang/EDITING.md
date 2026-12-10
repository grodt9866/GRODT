# Retention edit rules (all GRODT / Hard Hat videos)

Source: Learn By Leo, "How to edit SO good your viewers get addicted to your videos" (studied 2026-12-09).
Applies to every long YouTube explainer, Short, Reel and TikTok made with Bang Motion. Audrey checks these.

## 1. Match the edit to what the viewer came for
- Hard Hat viewers come to *learn a trade trick fast and feel smart*. That means MrBeast-side pacing for Shorts
  (high stimulation) and a calmer, "foreman at the tailgate" rhythm for long videos: steady, clear, never frantic.
- Don't add flash that fights the tone. Every effect must help the viewer understand or notice something.

## 2. Cutting and pacing
- Something changes on screen every few seconds: Shorts at most 3 s, long videos at most 6 s (hard limit 8 s).
  `pacecheck.py` flags gaps.
- A shot may hold up to ~10 s *only* if something is moving or building inside it (a diagram drawing, a counter).
- Cut dead air, repeats and tangents; don't cut just to cut. Too many changes = "visual mush".
- During slow stretches add "engagement spice": a slow push-in, a pop-up label, a highlight, a camera move.
- Save the big jolts (slam zoom, stamp, music drop, slash) for the 1-3 most important moments per chapter.
  If everything hits hard, nothing does.

## 3. Visual variety
- Mix: wide establishing shot -> close-up on the detail -> diagram/motion graphic -> back. Don't sit in one framing.
- Motion graphics are for anything slow or confusing to explain in words (math, layers, hidden parts, forces).
- Emphasis toolkit for the key point: close zoom, perspective/scale jump, circle/arrow/underline drawn on,
  animate the key word or part. No glow halos (Kai's standing rule beats Leo's "make it glow").
- Still images never sit dead: slow scale/position drift on every held still.
- Transitions seamless: motion carries into the next shot. No crossfades, no ghost layers.
- Polish: consistent color grade, light grain/vignette, subtle particles (dust, sawdust) only where it fits.
- No wiggle/shake keyframes on text or the whole frame, except a short impact shake on a real hit.

## 4. Sound and music
- SFX tied to motion: whoosh when something moves across, pop/shutter when something appears,
  a highlight sting when something is emphasized, thunk/hit on impacts. Never on every word.
- Music mood matches the section; land key reveals on the beat (a bar start) when possible.
- **Music drop**: for the single biggest reveal/twist in a chapter, cut the music abruptly for ~1-2 s so the line
  lands in near-silence, then bring it back. Engine: `musicDrop(t, dur)`; `mixlong.py` honors it.
  Max one per chapter, two per Short.

## 5. Captions
- 3 words or fewer on screen at a time (engine already groups <=3).
- Captions highlight what viewers must notice: key terms and numbers get the accent color.
- Don't use extra text just to fill space; it gets obnoxious.

## Checklist before render
1. `node render.mjs info <dir>` then `python3 pacecheck.py <dir>/info.json [--short]` -> no FAIL lines.
2. Every chapter has: 1 wide, 1 close-up, 1 motion graphic, 1 emphasis moment, at most 1 music drop.
3. Watch the first 5 s and the last 10 s on their own: hook lands, ending doesn't drag after the payoff.
