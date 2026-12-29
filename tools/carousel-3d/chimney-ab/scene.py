"""Chimney flashing, A or B. python3 scene.py <shot> <out.png> [samples] [scale]"""
import bpy, math, random, sys
from mathutils import Vector, Matrix
shot, out = sys.argv[1], sys.argv[2]; S = int(sys.argv[3]) if len(sys.argv) > 3 else 64; SC = float(sys.argv[4]) if len(sys.argv) > 4 else 1
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True)
C = bpy.context; D = bpy.data; sc = C.scene
TH = math.radians(30); ROT = Matrix.Rotation(TH, 4, 'X')      # roof-local -> world: x across, y up the slope, z off the roof
W, DP = .80, .62                                                # chimney width (x), depth (world y)
EXP, T = .143, .009                                             # shingle exposure, thickness

def mat(name, col, rough=.6, metal=0, speck=0, bump=0, scale=200, vary=0, emit=0, trans=0, grain=None):
    m = D.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = 1.33
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if speck or vary:
        tc = n.new('ShaderNodeTexCoord'); tx = n.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = scale; tx.inputs['Detail'].default_value = 4; mpg = n.new('ShaderNodeMapping'); mpg.inputs['Scale'].default_value = grain or (1, 1, 1); l.new(tc.outputs['Object'], mpg.inputs['Vector']); l.new(mpg.outputs['Vector'], tx.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
        r.color_ramp.elements[0].color = (*[c * (1 - speck) for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + speck)) for c in col], 1); l.new(tx.outputs['Fac'], r.inputs['Fac'])
        oi = n.new('ShaderNodeObjectInfo'); h = n.new('ShaderNodeHueSaturation'); mp = n.new('ShaderNodeMapRange')
        mp.inputs['To Min'].default_value = 1 - vary; mp.inputs['To Max'].default_value = 1 + vary; l.new(oi.outputs['Random'], mp.inputs['Value']); l.new(mp.outputs['Result'], h.inputs['Value'])
        l.new(r.outputs['Color'], h.inputs['Color']); l.new(h.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .004; l.new(tx.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
SHING = mat('shingle', (.105, .108, .118), .95, 0, .75, .8, 330, .34)
BRICK = mat('brick', (.36, .10, .055), .9, 0, .26, .7, 150, .34)
MORT = mat('mortar', (.50, .47, .43), .95, 0, .2, .6, 120)
CONC = mat('concrete', (.52, .51, .49), .9, 0, .2, .5, 40)
CLAY = mat('clay', (.52, .22, .12), .8, 0, .2, .3, 30)
STEEL = mat('steel', (.62, .65, .68), .48, .55, .07, .05, 14, .10)
COVER = mat('cover', (.33, .355, .385), .46, .55, .07, .05, 12, .08)
SEAL = mat('seal', (.42, .42, .41), .6)
CAULK = mat('caulk', (.80, .76, .62), .5)
HOT = mat('hot', (.95, .20, .0), .45, 0, emit=.12)
MOLD = mat('crack', (.03, .025, .02), .9)
FELT = mat('felt', (.05, .053, .06), .8, 0, .06, .02, 40)
PLY = mat('ply', (.44, .26, .11), .75, 0, .34, .2, 5, grain=(16, 1, 1))
WET = mat('wet', (.075, .042, .024), .14, 0, .45, .2, 5, grain=(16, 1, 1))
DAMP = mat('damp', (.25, .135, .055), .35, 0, .36, .2, 5, grain=(16, 1, 1))
WATER = mat('water', (.55, .82, 1), .03, 0, trans=1)
ARROW = mat('arrow', (.0, .10, .85), .35, emit=.55)
CUT = mat('cut', (1, .30, .02), .55, emit=.25)

def obj(name, v, f, m, local=False, bev=0, smooth=False):
    me = D.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = D.objects.new(name, me); C.collection.objects.link(o); me.materials.append(m)
    if local: o.matrix_world = ROT
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'
    if smooth: me.shade_smooth()
    return o
F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def box(a, b, m, local=False, bev=0, jit=0):
    x0, y0, z0 = a; x1, y1, z1 = b
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    if jit: v = [tuple(c + random.uniform(-jit, jit) for c in p) for p in v]
    return obj('box', v, F, m, local, bev)
def plate(pts, n, th, m, local=False, bev=.0007):
    """flat polygon pts pushed out along n by th"""
    n = Vector(n) * th; k = len(pts); v = [tuple(p) for p in pts] + [tuple(Vector(p) + n) for p in pts]
    return obj('plate', v, [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)], m, local, bev)
def tube(pts, r, m, local=False, taper=None):
    cu = D.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = taper[i] if taper else 1
    s.use_smooth = True; cu.use_fill_caps = True; o = D.objects.new('c', cu); C.collection.objects.link(o); cu.materials.append(m)
    if local: o.matrix_world = ROT
    return o
def smooth(pts, k=10):
    P = [Vector(p) for p in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; o = []
    for i in range(1, len(P) - 2):
        for j in range(k):
            t = j / k; a, b, c, d = P[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-2]]
def arrow(pts, r=.010, local=True):
    p = smooth(pts); tube(p[:-1], r, ARROW, local); d = (p[-1] - p[-3]).normalized(); q = p[-1] - d * .01
    bpy.ops.mesh.primitive_cone_add(radius1=r * 2.7, radius2=0, depth=r * 5.4, vertices=32); o = C.object; o.data.materials.append(ARROW)
    o.matrix_world = (ROT if local else Matrix()) @ Matrix.Translation(q + d * r * 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()

# where the chimney meets the roof, in roof-local y: front face world y=0, back face world y=DP
Yf, Yb = 0, DP / math.cos(TH)
X = W / 2                                                       # right side face
ROW0 = -13
def rowy(i): return i * EXP + .02
def shingles(hole=None, xr=(-3.4, 2.6), rows=(ROW0, 20)):
    """hole(x0,x1,y) -> list of (x0,x1) kept"""
    for i in range(*rows):
        y = rowy(i); x = xr[0] - random.uniform(0, .25)
        while x < xr[1]:
            w = random.uniform(.11, .27); a, b = x + .0012, x + w - .0012; x += w
            thick = T * random.choice((1, 1, 1.55))
            parts = [(a, b)]
            if y + EXP * .96 > Yf and y < Yb: parts = [(p, q) for p, q in ((a, min(b, -X - .004)), (max(a, X + .004), b)) if q - p > .012]
            if hole: parts = [q for p in parts for q in hole(p[0], p[1], i)]
            for p, q in parts:
                y1 = y + EXP * 1.75; z0, z1 = T * 1.75, T * .2
                if y < Yf < y1 and p < X and q > -X: y1 = Yf - .001
                v = [(p, y, z0 - .002), (q, y, z0 - .002), (q, y1, z1 - .002), (p, y1, z1 - .002), (p, y, z0 + thick), (q, y, z0 + thick), (q, y1, z1 + thick * .6), (p, y1, z1 + thick * .6)]
                obj('sh', v, F, SHING, True, .0012)
def chimney(top=1.62):
    bl, bh, j = .200, .064, .011; z = -.45; k = 0
    box((-X + .008, .008, -.5), (X - .008, DP - .008, top), MORT)
    d = .09
    while z < top - .02:
        zc = z + bh; off = (k % 2) * (bl + j) / 2; prot = .022 if top - .26 < z < top - .10 else 0
        for ax in (0, 1):
            L = W if ax == 0 else DP; s = -off if k % 2 else 0; s = s - (0 if ax == 0 else 0)
            while s < L - .004:
                a, b = max(0, s), min(L, s + bl); s += bl + j
                if b - a < .02: continue
                jt = .0011
                for side in (0, 1):
                    if ax == 0: lo, hi = ((-X + a, -prot, z), (-X + b, d, zc)) if side == 0 else ((-X + a, DP - d, z), (-X + b, DP + prot, zc))
                    else: lo, hi = ((X - d, a, z), (X + prot, b, zc)) if side == 0 else ((-X - prot, a, z), (-X + d, b, zc))
                    if ax == 1:   # corners belong to the front/back rows
                        lo = (lo[0], max(lo[1], d if a < d else lo[1]), lo[2]); hi = (hi[0], min(hi[1], DP - d if b > DP - d else hi[1]), hi[2])
                        if hi[1] - lo[1] < .02: continue
                    box(lo, hi, BRICK, bev=.0035, jit=jt)
        z += bh + j; k += 1
    box((-X - .045, -.045, top), (X + .045, DP + .045, top + .06), CONC, bev=.012)
    box((-.17, .14, top + .05), (.17, .48, top + .23), CLAY, bev=.006); box((-.14, .17, top + .2), (.14, .45, top + .2305), MOLD)
JOINTS = [-.45 + .075 * k - .0055 for k in range(1, 40)]
def front():
    """apron across the low side, same on A and B: up the brick, out over the shingles"""
    z = T * 3.3; a = X + .008
    e = X + .105
    plate([(-e, Yf - .13, z - .002), (e, Yf - .13, z - .002), (e, Yf + .0, z + .004), (-e, Yf + .0, z + .004)], (0, 0, 1), .0022, STEEL, True)
    plate([(-a, -.0035, .0), (a, -.0035, .0), (a, -.0035, .125), (-a, -.0035, .125)], (0, -1, 0), .0022, STEEL)
    plate([(X + .0004, -.0055, -.01), (X + .0004, .10, .10 * math.tan(TH) + .005), (X + .0004, .10, .10 * math.tan(TH) + .10), (X + .0004, -.0055, .125)], (1, 0, 0), .0008, STEEL)
    e = X + .115; plate([(-e, Yb - .035, T * 1.2), (e, Yb - .035, T * 1.2), (e, Yb + .16, T * .8), (-e, Yb + .16, T * .8)], (0, 0, 1), .0016, STEEL, True)   # back pan, so no hole at the top corner
    plate([(-X - .004, DP + .002, Yb * math.sin(TH) - .03), (X + .0045, DP + .002, Yb * math.sin(TH) - .03), (X + .0045, DP + .002, Yb * math.sin(TH) + .14), (-X - .004, DP + .002, Yb * math.sin(TH) + .14)], (0, 1, 0), .002, STEEL)
def step(i, dz=0, dx=0, m=None):
    """one bent L: leg up the brick, leg on the shingle, 8 in long, its top end tucked behind the next one up"""
    y0 = rowy(i) + .012 if i >= 0 else Yf + .006; y1 = min(y0 + .205, Yb - .012); m = m or STEEL
    plate([(X + .0062 + dx, y0, dz), (X + .0025 + dx, y1, -.006 + dz), (X + .0025 + dx, y1, .112 + dz), (X + .0065 + dx, max(y0, .143 * math.tan(TH) + .004), .143 + dz)], (1, 0, 0), .0018, m, True)
    yf = max(y0 + .010, .036)
    plate([(X + .0025 + dx, yf, T * 2.0 + dz), (X + .118 + dx, yf, T * 2.0 + dz), (X + .118 + dx, y1, T * .9 + dz), (X + .0025 + dx, y1, T * .9 + dz)], (0, 0, 1), .0016, m, True)
def steps(lo=-1, hi=4):
    for i in range(lo, hi + 1): step(i)
def strip(caulk=True, gap=0):
    """B: one long piece laid ON TOP of the shingles, its edges relying on caulk"""
    y0, y1, z = Yf - .06, Yb + .06, T * 3.3
    plate([(X + .002, Yf - .012, z), (X + .002, y1, z), (X + .002, y1, z + .115), (X + .002, Yf - .006 + .115 * math.tan(TH), z + .115)], (1, 0, 0), .0022, STEEL, True)
    plate([(X + .002, y0, z), (X + .135, y0, z + gap), (X + .135, y1, z + gap), (X + .002, y1, z)], (0, 0, 1), .0022, STEEL, True)
    if caulk:
        for edge in ('out', 'top'):
            segs = [(y0, y1)] if caulk is True else [(y0, y0 + .10), (y0 + .20, y0 + .36), (y0 + .47, y1)]
            for a, b in segs:
                n = max(4, int((b - a) / .012)); pts = [((X + .137 + random.uniform(-.0015, .0015), a + (b - a) * k / n, z + gap - .003 + random.uniform(-.001, .001)) if edge == 'out' else (X + .004, max(a, Yf + .068) + (b - max(a, Yf + .068)) * k / n, z + .117 + random.uniform(-.001, .001))) for k in range(n + 1)]
                tube(pts, .009 if edge == 'out' else .006, CAULK, True)
def cracks():
    """torn openings in the caulk line: jagged, dark, tapering to nothing"""
    y0, z = Yf - .06, T * 3.3
    for a, b in ((.085, .215), (.345, .485)):
        n = 11; L = b - a; w = lambda k: math.sin(math.pi * k / n) ** .7
        o = [(X + .139 + .010 * w(k) + random.uniform(-.0022, .0022) * w(k), y0 + a + L * k / n, z + .0052) for k in range(n + 1)]
        q = [(X + .137 - .008 * w(k) + random.uniform(-.003, .003) * w(k), y0 + a + L * k / n, z + .0052) for k in range(n, -1, -1)]
        plate(o + q[1:-1], (0, 0, 1), .0006, MOLD, True, bev=0)
def counter():
    """stepped cover, one step per brick course: top edge bent into a mortar joint, always taller than the step pieces it hides"""
    rise = .075; run = rise / math.tan(TH); k0 = next(j for j in JOINTS if j > .26); f0 = next(j for j in JOINTS if j > .20); y = -.012; k = 0
    while y < DP + .01:
        y1 = min(y + run + .028, DP + .014); top = k0 + rise * k; low = lambda yy: yy * math.tan(TH) + .040; x = X + .0100 + .0020 * (k % 2)
        plate([(x, y, low(y)), (x, y1, low(y1)), (x, y1, top), (x, y, top)], (1, 0, 0), .0018, COVER)
        plate([(X - .02, y, top), (x + .0018, y, top), (x + .0018, y1, top), (X - .02, y1, top)], (0, 0, 1), .0018, COVER)
        if k: plate([(X - .02, y, top - rise - .012), (x + .0018, y, top - rise - .012), (x + .0018, y, top), (X - .02, y, top)], (0, -1, 0), .0018, COVER)
        tube([(X + .002, y, top + .0042), (X + .002, y1 - .028, top + .0042)], .0036, SEAL)
        if k: tube([(X + .002, y - .003, max(top - rise, f0)), (X + .002, y - .003, top + .003)], .0030, SEAL)
        y += run; k += 1
    f = next(j for j in JOINTS if j > .20); a = X + .0138; tube([(-a + .016, -.002, f + .0042), (a - .016, -.002, f + .0042)], .0036, SEAL)
    plate([(-a, -.0125, .040), (a, -.0125, .040), (a, -.0125, f), (-a, -.0125, f)], (0, -1, 0), .0018, COVER)
    plate([(-a, -.0143, f), (a, -.0143, f), (a, .02, f), (-a, .02, f)], (0, 0, 1), .0018, COVER)
def flap(x0, x1, y, L=.25, lift=.95):
    """a shingle still fixed at its top edge, its lower end peeled up"""
    n = 14; p = Vector((0, y + L, T * .4)); a = 0; pts = [p.copy()]
    for k in range(n): a = lift * (k + 1) / n; p = p + Vector((0, -math.cos(a), math.sin(a))) * (L / n); pts.append(p.copy())
    v = []; th = T * 1.2
    for k, q in enumerate(pts):
        a = lift * k / n; m = Vector((0, math.sin(a), math.cos(a))) * th
        v += [(x0, q.y, q.z), (x1, q.y, q.z), (x1, q.y + m.y, q.z + m.z), (x0, q.y + m.y, q.z + m.z)]
    f = [(0, 1, 2, 3), tuple(4 * n + c for c in (3, 2, 1, 0))] + [(4 * k + c, 4 * k + 4 + c, 4 * k + 4 + (c + 1) % 4, 4 * k + (c + 1) % 4) for k in range(n) for c in range(4)]
    obj('flap', v, f, SHING, True)
def felt(x0=-3.4, x1=4, y0=-1.9, y1=4): box((x0, y0, -.0035), (x1, y1, -.0008), FELT, True)
def deck(x0=-3.4, y0=None, x1=2.6, y1=2.8):
    y0 = rowy(ROW0) if y0 is None else y0
    box((x0, y0, -.0215), (x1, y1, -.0035), PLY, True); 

def world(sun=3.2, el=38, az=-62, strength=.55):
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; bg = n['Background']
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs['Z'], r.inputs['Fac'])
    e = r.color_ramp.elements; e[0].color = (.50, .72, .95, 1); e[0].position = .0; e[1].color = (.06, .24, .62, 1); e[1].position = .6
    l.new(r.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = strength * 1.35
    li = D.lights.new('sun', 'SUN'); li.energy = sun; li.angle = math.radians(2.2); li.color = (1, .94, .84); o = D.objects.new('sun', li); C.collection.objects.link(o)
    o.rotation_euler = (math.radians(90 - el), 0, math.radians(az))
def cam(loc, at, lens, w, h, fstop=0, up=0):
    c = D.cameras.new('c'); o = D.objects.new('c', c); C.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'HORIZONTAL'; c.shift_y = up; c.clip_start = .01
    if fstop: c.dof.use_dof = True; c.dof.focus_distance = (Vector(at) - Vector(loc)).length; c.dof.aperture_fstop = fstop
    sc.camera = o; sc.render.resolution_x = int(w * SC); sc.render.resolution_y = int(h * SC)

R = lambda x, y, z=0: tuple(ROT @ Vector((x, y, z)))             # roof-local point in world
exec(open('shots.py').read())
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = S; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print(e)
sc.view_settings.exposure = .25; sc.render.filepath = out; sc.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True); print('saved', out)
