# Carousel style: realistic 3D "Which one?" A or B (Kai, Dec 28, 2026: "make the chimney A or B post, style for upcoming carousels")
THE LOOK FOR EVERY UPCOMING HARD HAT CAROUSEL. Template: `chimney-ab/`. Copy the folder for a new topic; never edit it in place.

Setup: `pip install bpy` (Blender, Python 3.13), Chrome. `python3 scene.py <shot> <shot>.png [samples] [scale]` renders one picture; `bash shoot.sh` lays the text over them -> slide1-5.png (1080x1350) and sheet.png.
- Drafts: 20 samples, scale .6 (about 30 s each). Final: 40 samples, scale 1 (about 90 s each, 10 minutes for six; run it in the background).
- `scene.py` = materials (shingle, brick, steel, wood, water, arrows), helpers (box, plate, tube, arrow) and the parts. `shots.py` = one block per picture: parts, sun, camera. `slides.py` = the words.

FIVE SLIDES: (1) the question, A and B side by side, one detail different, "Comment A or B before you swipe"; (2) the wrong one failing; (3) the right one, why it works, the key part in orange; (4) the detail most people miss; (5) "How's yours?" with a safe check from the ground, then the follow line.
STYLE: photo-real parts in sun, dark fade top and bottom, Anton headline white with one yellow (#F5B700) part, Inter 40 px, two short lines under the headline and one at the bottom. Blue arrows = water, load or air. Orange = the part to look at. No logos.

BEFORE BUILDING: check both options against the code or a maker's instructions. Here the code DOES allow some continuous sidewall flashing, so B had to be the clearly wrong version (a strip laid on top of the shingles and caulked), not just "one long piece".

MISTAKES ALREADY MADE (Audrey 5.8, 6.6, 6.6; her last two must-fixes were made after that score; check each on a 3x crop):
- Metal cover too short, so the steps showed through it; its top edge sat on the brick instead of in a mortar joint.
- Step pieces one row too low. Each sits ON its own row's shingle and UNDER the next.
- Parts that lean with the roof poke through upright faces at the corner: clip them to vertical.
- Two metal plates on the same plane show black patches: keep 1 mm between them.
- A black box is not a crack, water beads look like bugs, floating shingles look wrong. Trim parts back and say so in small text.
- The answer has to read with the words hidden, at phone size.
- Don't say a missing problem proves the roof is fine. Say what to look for, then "call a roofer".
- Slides must not contradict each other: slide 3 said water "never" gets behind, slide 4 sells the part that stops it.
- The water arrow must be one path the eye can follow: in through the gap, straight down onto the wet wood.
