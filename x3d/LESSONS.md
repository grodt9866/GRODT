# Lessons from past Shorts (newest first)

One line per video: date | what held the score back | what to do instead.

2026-12-11 running-toilet (bang) | GSAP fromTo with x on an SVG <g> that already had transform=translate(60,270) replaced the x offset, so every TIP tag sat at x=0, half off the left edge | animate tags from x:-20 to their real x (or wrap in an inner group); check a still of every tag
2026-12-11 running-toilet (bang) | Speko 'instructions' (energetic contractor) on tip openers raised Edward's median pitch from ~145 Hz to 200-264 Hz, so it would sound like a different speaker; kept the plain takes and human-not-AI stayed 5 | for variety, re-voice single lines without style instructions and check median pitch stays within ~20 Hz of the rest
2026-12-11 running-toilet (bang) | slow 0.3 s fades on the link card and the timer board were not detected as cuts (6.1 s 'no cut' stretch) and props sat 55 px above the bench (floating) | bring cards/boards in with a hard 0.1 s cut plus a camera change behind them, and set every prop's bottom on its surface with a contact shadow
2026-12-11 sticking-door (bang) | gsap fromTo() renders its from-state at build time, so hidden props (screw, driver, pencil) showed on screen from frame 0; and props inside a translated scene group got the scene offset added twice | give every prop fromTo immediateRender:false and position props in their scene's local coordinates
2026-12-11 sticking-door (bang) | voicing Edward one sentence per call at speed 0.95 and joining with 0.45-0.85 s varied gaps took him from 170 to 148 wpm and raised Audrey's human score 4 -> 6; a long gradient caption band read as a smear | voice tips per sentence with varied gaps from the start; no caption backdrop band
2026-12-11 sticking-door (bang) | YouTube Short could not post: Buffer's YouTube daily limit and Windsor's 1 upload/day were both used by the long video | on long-video days expect the noon YouTube Short to be blocked unless a route has quota left
2026-12-10 rim-joist (bang) | after a re-voice the processed voice file (vo_mix) was not rebuilt, so two rounds mixed old narration under new timings | rebuild voice processing + mix in one script every time timing.json changes, then check the whisper transcript of out.mp4
2026-12-10 rim-joist (bang) | a pipe and cable drawn running "toward the viewer" in the basement elevation read as dangling rods with free ends | draw wall penetrations as end-view rings and cut the foam around them
2026-12-10 rim-joist (bang) | Speko instructions + speed 0.97 raised Edward's pitch range only ~7% (not audible); re-voicing the close one sentence per call fixed a rising "all winter" ending, and inserting 0.2-0.4 s breaths before key words broke the run-on | for voice, use per-sentence re-voices and targeted breaths, not style instructions
2026-12-10 speed-square (bang) | trimming sentence pauses at Whisper's word end clipped final consonants ("bio" heard as "box") | find the real end of each word by energy before cutting a pause
2026-12-10 speed-square (bang) | Speko "instructions" for a warmer read did not change measured pitch range; a single-line re-voice did fix a rising "First, the big one." | find rising statement endings by pitch and re-voice only those lines
2026-12-10 speed-square (bang) | a top-view saw drawn edge-on read as "a rod in a fist", and pencil lines drawn after the saw showed on top of the hand | draw tools in their recognisable side profile and layer hands/tools above every mark
2026-12-09 roof-start (bang) | a water stream drawn along a surface kept its old path when the shingle under it lifted, so it floated in mid-air | fade or reroute any stream the moment the part it rides on moves
2026-12-09 roof-start (bang) | an in-plane 180° rotation swung the shingle's corners through the bench top | flip flat parts with scaleY (cos) around their centre, or lift them clear by half the diagonal first
2026-12-09 roof-start (bang) | one cut-away scene with eased camera moves read as a 45 s stretch with no cut | make most framing changes hard cuts and drop in a second scene (house exterior) every 15 s
2026-12-09 wires (bang) | two GSAP camera tweens overlapped and the earlier one finished last, leaving the camera stuck zoomed for 4 s | trim the previous camera tween whenever a new move or cut starts
2026-12-09 wires (bang) | relative x:'+=' entrances resolved against stale values, so a drill bit slid in without its drill | use absolute from/to positions with immediateRender:false for every rig entrance
2026-12-09 wires (bang) | prep.py trimmed every pause to 0.24 s and Edward ran at 3.3 words/s | keep natural sentence pauses (up to 1 s) and a 1 s gap between chapters to land near 2.6 words/s
2026-12-08 crack | the recap line played over one still finished wall | cut to a one-second flash of each tip on its own word, then the finished wall
2026-12-08 crack | TIP chip centred at the top covered the work, and cracks drawn thin vanished in wide shots | put the TIP chip at W * .2 and draw the problem dark and at least .04 ft wide
2026-12-08 nailpops | a run of close-ups on one full-height painted wall read as 18 s with no cut | swap in a short wall panel with bare studs and sky above it for close-ups
2026-12-08 nailpops | half the video used one giant cut-open wall from similar angles | alternate with real-size shots and show the actual tool (drill, hammer) doing the work
2026-12-07 roofleak | parts lifted in an exploded demo sat in the path of the next part, and clip.py's 0.25 s samples missed it | slide lifted parts sideways out of the path and check frames every 0.25 s through the swap
2026-12-07 roofleak | overlay ends at L(n) - .1 kept fading after the cut | end arrows and labels at L(n) - .26
2026-12-07 roofleak | water shown as separate blue balls looks computer-made | draw it as a thin running stream or sheet
2026-12-07 anchors | first hook finished its action in 1 s, then sat still for 2 s | hold the tension at frame 0 and let the crash land on the spoken word
2026-12-07 anchors | explained an idea (grips more) without proving it | end each tip with a quick test on screen (weak one pulls out, strong one holds a load)
2026-12-07 anchors | falling objects all moved in step, which looks computer-made | give each its own spin, speed and landing spot
2026-12-06 patch-drywall | 10 close-ups in a row on one plain wall: the cut detector saw a 37 s stretch with no change | make each cut visibly different (wide / close / behind / side view) and keep sky or grass in frame
2026-12-06 patch-drywall | hook subject was small in frame 0 | the problem should fill at least a third of the width at frame 0
2026-12-06 patch-drywall | a shot sat empty while the narrator set up the mistake | have the subject on screen when the line starts
2026-12-06 patch-drywall | a faint shadow of the patch showed on the "good as new" wall | swap in a clean object for the finished shot
2026-12-06 patch-drywall | Edward is a premium AI voice, the main thing keeping human-not-AI below 10 | only a real recorded voice fixes it; don't score around it
