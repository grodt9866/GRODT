# mech3d: realistic 3D "how this tool works" cutaways (Kai, Dec 25, 2026: "I like them ... let's try more tool videos like that of how they work")
Templates: `dryer-vent/` (Dec 31, 3D BUILD-ALONG: laundry wall cutaway with dryer facing the camera, ribbed crushable foil hose (foilGeo, rebuilt when the dryer moves), galvanized runs via pipe()/segs(), dark hole slots on cut faces, screws, foil tape that wraps (arc ring rebuilt per frame), hood + hinged flap, instanced lint clumps, cord + gas flex as TubeGeometry; YT=1 flag swaps the opening for the YouTube cut via rend2.mjs/page_yt.html; mix.py = voice + Easy Lemon + synthetic SFX; 4 workers ~38 frames/min), `sink-trap/` (Dec 30, 3D BUILD-ALONG: kitchen sink cabinet over a basement slab + soil block, PVC pipes as front-clipped half cylinders + torus elbows (segs() in scene.js; never TubeGeometry along a CurvePath: its frames twist at line/arc joins), water inside traps = inner tubes clipped by a moving horizontal plane (level animates fill/siphon/dry-out), gas = soft sprites flowing along sampled paths and piling up at the seal, crossfade swap of pipe pieces (fly-ins read as clutter), floor drain grate, candle; mix.py = voice + Wallpaper bed + synthetic water SFX; 4 workers ~42 frames/min), `laser-level/` (Dec 30: tripod cross-line laser in a room with wall, shelves, emissive laser lines + beam fan computed from a simulated pendulum (sim in main.js, damped, with stops and a lock), opening case, magnets + copper plate, side SWING gauge overlay; mix.py = voice + Daily Beetle bed + knob clicks/beeps; 3 workers ~25-33 frames/min), `deck-ledger/` (Dec 29, first 3D BUILD-ALONG: cutaway house block with foundation, sill, rim, joists, OSB, house wrap, lap siding that slides off, deck ledger/joists/beam/boards/flashing/bolts/joist hangers, instanced rain drops, orange cut faces that darken with rot; renders at 720x1280 upscaled under 1080 text, ~1.5 s/frame; mix.py = voice + Inspired bed + synthetic SFX), `ratchet/` (Dec 29: socket ratchet on a bolt between two pipes, plain open-end wrench, cover pops off, 72-tooth gear + rocker pawl + spring plunger, clicks computed from the motion in clk.mjs, one-file scene main.js + base.js; mix.py = voice + Inspired bed + synced clicks), `lifeline/` (self-retracting lifeline) and `saw-brake/` (table saw that stops on skin; the newer and more complete one). Copy one, never edit it in place. `torque-wrench/` (Dec 28) is the one to copy for the OPENING: `intro.js` + `main2.js` = whole uncut tool on a car wheel, readable number scale and dial, one-pound-on-one-foot demo, cover fades off into the cutaway (`main.js`). `caps_intro.json` goes with main2.js, `caps.json` with main.js. For a new tool put both parts in ONE scene (same background, scale still on the cutaway tube): the switch from the car to the grey plate was Audrey's biggest polish note.

1. `cp -r <clone>/mech3d/saw-brake /home/claude/saw/three && cd /home/claude/saw/three && npm i three esbuild puppeteer-core` (rend.mjs has this path written in it; change both if you move it). `script.json` and `words.py` live one folder up, in /home/claude/saw.
2. Voice: one Speko Edward clip per line (EDWARD'S DELIVERY, playbooks/short.md) into raw/raw_N.wav, then brands/benchwarmer/video/voice.py and place.py (sets each line's start), then `words.py vot.wav words.json` and `caps.py` for the captions.
3. `scene.js` = parts, materials, lights, flying bits. `main.js` = timeline (key moments at the top), cameras, labels. Build parts to the real layout, and check which way everything turns and what pushes what.
4. Look before rendering: `npx esbuild main.js --bundle --format=iife --outfile=bundle.js && PREVIEW=1 node rend.mjs s snap 0 1.5 3 ...` (about 1.6 s a still). Fix everything on stills.
5. Sound: cues.json + `kitmix.py` (music bed at .2, not the kit's .55), then `mixfx.py` (tool sounds). The VOICE ALWAYS WINS check in short.md applies.
6. Render: `FAST=1 node rend.mjs fr range 0 N 1 & node rend.mjs fr range 0 N 1; wait` (FAST does the blurred frames, the other the still ones; finished frames are skipped, so delete only the changed ones to redo them). Allow 45-75 minutes on 2 cores.

What made these work:
- FIRST the whole, uncut tool on an everyday job, its name, why you'd care and how to read or set it; only then the cutaway (Kai, Dec 28, 2026; short.md, PLAIN ENGLISH FIRST).
- The tool does its most surprising thing in the first 3 seconds, on that whole-tool shot.
- One part per shot, a new shot every 2-4 s, always moving in. Orange body, steel parts, brass for the part that matters.
- Cut the front away, paint the cut edge orange. Nothing floats: hinge it, bolt it or push it with something.
- Slow the key moment right down and put the SUPER SLOW-MO tag on it when the voice gives a real speed.
- Show the cause and the effect in the SAME shot (wire burns, spring moves).
- One dry joke, one safety line, then a last line that runs back into the first.
- No real brand names or logos on the tool or in the voice.

Audrey's notes from the saw video (7.4 before its last fixes):
- The trigger moment must be unmistakable: visible gap, contact, flash, then the reaction.
- A stopped part must look stopped. Long streaky reflections read as spinning; keep turned-metal lines faint.
- Every fragment is attached, resting or falling. Guards and covers sit on something.
- Compare the last and first frames side by side; try to keep the same objects in both.

Audrey's notes from the torque wrench (first 5.5, then 7 raw, Dec 28):
- Check the direction of every dial, screw and arrow frame by frame against the real tool. The dial counted DOWN while the number went up: the end positions were right, so stills alone hid it.
- The tool being explained must never be the thing that causes the damage (a plain bar snapped the stud instead).
- A label ends at least 0.1 s before its shot does, and stays fully on screen to the last frame.
- Hands: closed round fingertips, a palm, thumb and forearm, or keep the hand out of close-ups. Still the most fake-looking part.


`samples-dec30/` (Dec 30 nightly samples, WAITING for Kai): `leak.js` two-storey cutaway (living room ceiling stain, joists, sloped drain + trap, bedroom, tub and shower) and `draft.js` window wall (trim comes off, gap, shims, foam, incense smoke). `base.js` = shared lights/materials, `over.js` = titles/chips/captions/cameras, `mixs.py` = music + synthetic sounds. Build in /home/claude/saw/three; `PAGE=leak CAPS=leak.caps.json node rend.mjs f1 range 0 570 1` (about 1 s a frame). Audrey's catches: every pipe must visibly join; never show foam spray near a flame.

`bottle-jack/` (Dec 31, 3D TOOL CUTAWAY: hydraulic bottle jack under a pickup's front axle on concrete, truck group pivots about the far axle, chock + jack stand slide in, cover lifts off upward, oil cut faces + channels, check balls, release needle, plunger + gloved hand pumping (CYC schedule), oil drops as one InstancedMesh along paths. YouTube cut built from the same file: MODE=yta/ytb env + CAPS=caps_yta.json/caps_ytb.json render the two replaced sections, ytvo.py/ytmix.py splice voice and music. Node 24 workers show as MainThread in ps: kill by PID, never pgrep -x node.)

`pipe-wrench/` (Dec 31 REDO, not yet listed: best Audrey 6.5): no-hand wrench on a pegboard workshop wall with riser, elbow, strapped pipe and a quarter-turn shutoff valve; voice-to-animation time warp via knots.json; see its REDO.md for the next fixes.

`rotary-hammer/` (Jan 1 ahead, 3D TOOL CUTAWAY: SDS rotary hammer drilling a basement concrete wall with copper pipe + conduit, half-cylinder cutaway (front theta -PI/2..PI/2), crank-driven drive piston, glowing air pocket (emissive MeshStandard, scale.x), flying piston, striker, SDS bit, mode dial, dust shroud + vac hose attached to the tool; hammer-drill ridged-disc comparison. YouTube cut: MODE=yta (4.9 s argument opening) / MODE=ytb (8.5 s take ending) + caps_yta/caps_ytb, ytmix.py splices. Clamp floating labels inside the safe y band.)
`tape-spring/` (Dec 30-31 REDO, not yet listed: best Audrey 6.3; three runs capped at human-not-AI 4-5 because the tool moves with no cause; see its REDO.md for the change of approach).

`pipe-wrench/` (Dec 31, backup Short): known model fault for the next render: the hook jaw's teeth slant toward the mouth; on a real wrench they point back toward the throat (Atlas).

`samples-dec31/` (Dec 31 nightly samples, WAITING for Kai): `shelf.js` (two shelves on a wall, paint cans that fall and spill, cut-open drywall with a plastic anchor pulling out and a toggle bolt folding, opening and clamping) and `pipe.js` (stud bay under a sink, copper pipe cut open below and whole above, growing ice plug, bulge and split by moving the pipe's vertices, instanced spray, pressure gauge overlay). Same setup as samples-dec30; about 1 s a frame. Audrey's catch: a burst pipe only spurts while the ice still blocks it; the flood comes when it thaws.
