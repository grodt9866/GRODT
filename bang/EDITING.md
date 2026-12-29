# Retention edit rules (all GRODT / Hard Hat videos)

Sources studied 2026-12-09: Learn By Leo "How to edit SO good your viewers get addicted to your videos";
Mario Joos (MrBeast's former retention strategist) via Vidpros; MrBeast's "How to Succeed in MrBeast Production";
Vox motion-design breakdown (PremiumBeat).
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

## 6. Pace by information, not by cuts (Mario Joos)
- Pacing = how fast *new useful information* arrives, not how fast you cut. Fast cuts with nothing new don't help.
- A new fact, step, number or reveal at least every 10-15 s. If a stretch only restates, cut it.
- Every beat must move toward the payoff ("progressive"). Never stack two non-progressive beats (jokes, asides, recaps).
- One joke or comment-bait line per chapter, not several in a row.
- Always show *why* it matters and cause -> effect (the leak, the rot, the callback), not just *what* to do.
- Context cues so viewers know where they are: chapter cards, step counters ("Tip 2 of 3"), progress checklist.
- Write narration *to the picture*: after the storyboard is set, tweak script lines so they point at what's on screen.

## 7. Structure for long videos (MrBeast manual)
- First 30 s proves the title and thumbnail: show the promised result/mistake on screen right away, no warm-up.
- First real value inside 15 s; give a taste of the payoff early without giving it all away.
- Re-engagement beats near 3:00 and 6:00 (and every ~3 min after): the most surprising fact, a costly
  failure shown, or a "but here's what most people miss" turn, with a big jolt (stamp/slam/music drop).
- Put a visual surprise in the first 30 s (something collapses, leaks, snaps, drops into frame).
- Don't drag the ending: once the payoff lands, "Now you know how to..." + link line, then out.

## 8. Vox-style motion polish (use sparingly, keep the 2D look)
- Graphic boards can animate "on twos" (stepped, ~12 fps feel) for a hand-made, not-AI look; camera stays smooth.
- Transitions: carry the camera move through the cut with a short blur peak at the edit point (whip/track), not a crossfade.
- Labels and lower thirds reveal in uneven steps (a few frames skipped), text a few frames after its backing shape.
- Behind any static image or photo, a slow textured background (paper/concrete/plywood grain) keeps the shot alive.
- Optional lens feel: faint edge blur + tiny color fringe at the frame edges only. Never on text.

## 9. Shorts loop
- Write the ending first. The last frame flows back into the first (same framing, the hook problem visible again),
  audio keeps going across the cut. Kai's "Now you know how to..." + link line stays short and lands on that matching frame.

## 10. Story, hooks and thumbnails
Story structure, hooks, re-engagement and thumbnail rules live in the department's playbook:
Audrey repo `department/knowledge/attention-playbook.md` (MrBeast, Mark Rober, Kurzgesagt research). Read it with this file.

## Checklist before render
1. `node render.mjs info <dir>` then `python3 pacecheck.py <dir>/info.json [--short]` -> no FAIL lines.
2. Every chapter has: 1 wide, 1 close-up, 1 motion graphic, 1 emphasis moment, at most 1 music drop,
   a new fact every 10-15 s, and one "why it matters" cause -> effect beat.
3. Long videos: pacecheck shows a big jolt in the first 30 s and near every 3-minute mark.
4. Watch the first 5 s and the last 10 s on their own: hook lands, ending doesn't drag after the payoff.
