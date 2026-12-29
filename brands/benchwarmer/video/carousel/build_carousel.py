# python3 build_carousel.py carousel.html slides.json out.html   (slides.json = the script's "slides" list; each slide
# may carry kind, tag, head (use *word* for orange), body, svg (inline SVG drawn for that slide, viewBox fits 940x560))
import json, sys
src, sl, out = sys.argv[1:4]
open(out, 'w').write(open(src).read().replace('/*SLIDES*/null', json.dumps(json.load(open(sl)))))
