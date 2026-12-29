if shot in ('A', 'B'):
    deck(); shingles(); chimney(1.30); front(); steps() if shot == 'A' else strip()
    world(sun=4.2, el=40, az=52, strength=.5); cam((1.86, -1.28, 1.16), (.36, .17, .25), 84, 536, 1350, up=.16)
if shot == 'fail':
    hx0, hx1, r0, r1 = X + .20, X + .70, -4, 1
    def cutx(a, b, i, m=0):
        if not r0 <= i <= r1: return [(a, b)]
        return [(p, q) for p, q in ((a, min(b, hx0)), (max(a, hx1), b)) if q - p > .012]
    y0, y1 = rowy(r0), rowy(r1 + 1) + .02
    deck(); shingles(cutx); chimney(1.3); front(); strip(caulk='broken'); cracks()
    M = .055                                   # torn-back underlayment, then bare wood
    for a, b in (((hx0 - .05, y0, -.0034), (hx0 + M, y1 + .1, -.0012)), ((hx1 - M, y0, -.0034), (hx1 + .05, y1 + .1, -.0012)), ((hx0, y1 - M - .02, -.0034), (hx1, y1 + .1, -.0012))): box(a, b, FELT, True)
    def blob(pts, z, m):
        p = smooth([(a, b, 0) for a, b in pts], 8); plate([(q.x, q.y, z) for q in p], (0, 0, 1), .0005, m, True, bev=0)
    L = hx0 + M - .01
    blob([(L, .27), (L + .10, .25), (L + .20, .13), (L + .30, -.02), (L + .33, -.22), (L + .29, -.40), (L + .27, y0 + .01), (L, y0 + .01)], -.0034, DAMP)
    blob([(L, .23), (L + .07, .21), (L + .14, .09), (L + .20, -.06), (L + .22, -.24), (L + .18, -.40), (L + .17, y0 + .01), (L, y0 + .01)], -.0031, WET)
    arrow([(X + .30, .66, .05), (X + .27, .52, .055), (X + .235, .45, .055), (X + .186, .385, .042)], .0125)
    for k in range(5): bpy.ops.mesh.primitive_uv_sphere_add(radius=.0085, segments=24, ring_count=12); o = C.object; o.data.shade_smooth(); o.data.materials.append(ARROW); u = k / 4; o.matrix_world = ROT @ Matrix.Translation((X + .150 + .085 * u, .345 - .135 * u, .040 - .010 * u))
    arrow([(L + .025, .175, .022), (L + .085, .02, .026), (L + .11, -.14, .026), (L + .11, -.30, .026)], .0125)
    world(sun=4.2, el=42, az=50, strength=.5); cam((1.98, -1.75, 1.62), (.60, .06, .10), 60, 1080, 1350, up=.08)
if shot == 'weave':
    fx = X + .245
    keep = lambda a, b, i: [(p, q) for p, q in ((a, min(b, -X)), (max(a, fx), b)) if q - p > .012] if i == 3 else [(p, q) for p, q in ((a, min(b, -X)), (max(a, X + .058), b)) if q - p > .012] if i in (0, 1, 2) else [(a, b)]
    deck(); felt(); shingles(keep, rows=(ROW0, 4)); chimney(1.3); front(); [step(i, dz=.004, m=HOT) for i in range(-1, 4)]
    arrow([(X + .066, rowy(3) + .165, .042), (X + .068, rowy(3) + .06, .042), (X + .074, rowy(3) - .05, .048), (X + .084, rowy(3) - .17, .042)], .0095)
    world(sun=4.2, el=42, az=52, strength=.5); cam((1.72, -1.06, 1.20), (.50, .36, .32), 74, 1080, 1350, up=.10)
if shot == 'cover':
    deck(); shingles(); chimney(1.3); front(); steps(); counter()
    world(sun=4.2, el=40, az=52, strength=.5); cam((1.86, -1.32, 1.12), (.30, .20, .28), 66, 1080, 1350, up=.12)
if shot == 'wide':
    deck(x0=-7, x1=4, y1=1.9); shingles(rows=(ROW0, 13), xr=(-7, 4)); chimney(1.55); front(); steps(); counter()
    world(sun=4.2, el=36, az=55, strength=.6); cam((2.7, -3.2, .75), (.05, .25, .62), 50, 1080, 1350, up=.02)
