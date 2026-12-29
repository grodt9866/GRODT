if shot in ('A', 'B'):
    deck(); shingles(); chimney(1.30); front(); steps() if shot == 'A' else strip()
    world(sun=4.2, el=40, az=52, strength=.5); cam((1.86, -1.28, 1.16), (.36, .17, .25), 84, 536, 1350, up=.16)
if shot == 'fail':
    hx0, hx1, r0, r1 = X + .128, X + .62, -4, 2
    def cutx(a, b, i, m=0):
        if not r0 <= i <= r1: return [(a, b)]
        return [(p, q) for p, q in ((a, min(b, hx0)), (max(a, hx1), b)) if q - p > .012]
    y0, y1 = rowy(r0), rowy(r1 + 1) + .02
    deck(); shingles(cutx); chimney(1.3); front(); strip(caulk='broken'); cracks()
    M = .055                                   # torn-back underlayment, then bare wood
    for a, b in (((hx1 - M, y0, -.0034), (hx1 + .05, y1 + .1, -.0012)), ((hx0, y1 - M - .02, -.0034), (hx1, y1 + .1, -.0012))): box(a, b, FELT, True)
    def blob(pts, z, m):
        p = smooth([(a, b, 0) for a, b in pts], 8); plate([(q.x, q.y, z) for q in p], (0, 0, 1), .0005, m, True, bev=0)
    L = hx0 - .02
    blob([(L, .43), (L + .10, .40), (L + .20, .27), (L + .29, .08), (L + .32, -.15), (L + .29, -.38), (L + .28, y0 + .01), (L, y0 + .01)], -.0034, DAMP)
    blob([(L, .40), (L + .07, .36), (L + .13, .22), (L + .19, .04), (L + .21, -.18), (L + .18, -.38), (L + .17, y0 + .01), (L, y0 + .01)], -.0031, WET)
    arrow([(X + .33, .74, .05), (X + .29, .62, .055), (X + .24, .53, .055), (X + .172, .455, .046)], .0125)
    arrow([(X + .125, .375, .016), (X + .185, .27, .024), (X + .225, .09, .026), (X + .225, -.13, .026)], .0125)
    world(sun=4.2, el=42, az=50, strength=.5); cam((1.98, -1.75, 1.62), (.58, .10, .12), 60, 1080, 1350, up=.08)
if shot == 'weave':
    cut = {2: .124, 3: .175}                      # only two shingles are cut back; every other row covers its metal
    keep = lambda a, b, i: [(a, b)] if i not in cut else [(p, q) for p, q in ((a, min(b, -X)), (max(a, X + cut[i]), b)) if q - p > .012]
    deck(); felt(); shingles(keep); chimney(1.3); front(); steps(-1, 1); step(4)
    for i in (2, 3): step(i, dz=.005, m=HOT)
    arrow([(X + .125, rowy(4) + .17, .045), (X + .110, rowy(4) + .03, .050), (X + .085, rowy(3) + .06, .040), (X + .080, rowy(2) + .07, .036), (X + .092, rowy(1) + .06, .046)], .0092)
    world(sun=4.2, el=42, az=52, strength=.5); cam((1.72, -1.06, 1.20), (.49, .34, .30), 74, 1080, 1350, up=.10)
if shot == 'cover':
    deck(); shingles(); chimney(1.3); front(); steps(); counter()
    world(sun=4.2, el=40, az=52, strength=.5); cam((1.86, -1.32, 1.12), (.30, .20, .28), 66, 1080, 1350, up=.12)
if shot == 'wide':
    deck(x0=-7, x1=4, y1=1.9); shingles(rows=(ROW0, 13), xr=(-7, 4)); chimney(1.55); front(); steps(); counter()
    world(sun=4.2, el=36, az=55, strength=.6); cam((2.7, -3.2, .75), (.05, .25, .62), 50, 1080, 1350, up=.02)
