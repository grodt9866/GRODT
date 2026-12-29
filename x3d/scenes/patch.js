// "How to patch a hole in drywall" (units: feet). Wall front face z=.06, back z=0, hole centre (0,YC)
import { THREE, scene, renderer, mat, box, tree, bush, setOpacity, setCam, orbit, outline, chip, label, path, card, prog, ease, easeOut, clamp, lerp, W, H } from '../engine.js';
const PAINT = '#3f8f96', WOOD = '#dcb278', GYP = '#f6f4ee', YC = 3.2, HF = .5, TH = .06, X0 = -2.5, X1 = 5.4, Y0 = .1, Y1 = 8.1;
let T; const L = i => T.lines[i].t0, E = i => T.lines[i].t1;
const Wf = (i, s) => { const w = T.lines[i].words.find(w => w.d.toLowerCase().includes(s)); if (!w) throw new Error('no word ' + s + ' in ' + i); return w.t };
const G = {}; const sq = h => [[-h, -h], [h, -h], [h, h], [-h, h]];
const toShape = p => { const s = new THREE.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s };
const toPath = p => { const s = new THREE.Path(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s };
function extr(outer, hole, d, color) { const s = toShape(outer); s.holes.push(toPath(hole)); const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), [new THREE.MeshStandardMaterial({ color, roughness: .9 }), new THREE.MeshStandardMaterial({ color: '#efebe0', roughness: 1 })]);
  m.castShadow = m.receiveShadow = true; g.add(m); return g }
const RAG = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = .3 + .085 * Math.sin(i * 2.7) + .035 * Math.sin(i * 5.3 + 1); return [Math.cos(a) * r, Math.sin(a) * r * 1.05] });
const nm = (g, n) => { g.name = n; const m = g.userData.mesh; if (m) m.name = n; return g };
// flat rounded rectangle hanging from its top edge (scale.y wipes it downward)
function coat(hw, hh, r, color, z, x = 0) { const s = new THREE.Shape(); const b = -2 * hh;
  s.moveTo(-hw + r, 0); s.lineTo(hw - r, 0); s.quadraticCurveTo(hw, 0, hw, -r); s.lineTo(hw, b + r); s.quadraticCurveTo(hw, b, hw - r, b); s.lineTo(-hw + r, b); s.quadraticCurveTo(-hw, b, -hw, b + r); s.lineTo(-hw, -r); s.quadraticCurveTo(-hw, 0, -hw + r, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 10), new THREE.MeshStandardMaterial({ color, roughness: .95 })); m.position.set(x, YC + hh, z); scene.add(m); m.userData.hh = hh; return m }
function screw(x, y, t0) { const g = new THREE.Group(), m = mat('#3a3d42', { metalness: .4, roughness: .5 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .003, 16), m); h.rotation.x = Math.PI / 2; g.add(h);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.012, .006, .11, 8), m); s.rotation.x = -Math.PI / 2; s.position.z = -.056; g.add(s);
  g.position.set(x, YC + y, .061); scene.add(g); g.userData = { t0 }; return g }

export function build(timing) {
  T = timing;
  [[-26, -30, 1.3], [-12, -38, 1.1], [10, -34, 1.4], [26, -26, 1.2], [-36, -12, 1.2], [16, -20, .9]].forEach(([x, z, k], i) => tree(x, z, k, i + 1));
  [[-9, -8, 1], [10, -7, .9], [9.5, 4, .8]].forEach(([x, z, k]) => bush(x, z, k));
  scene.add(nm(box(10, .1, 6.2, '#b98a58', 1.2, .05, 2.2, { edge: '#6b4a2a' }), 'floor'));
  for (let i = 0; i < 7; i++) scene.add(box(9.96, .004, .02, '#8a6239', 1.2, .103, -.2 + i * .8, { edge: null }));
  // framing + back skin
  [-2.42, -2, -.667, .667, 2, 3.333, 4.667, 5.33].forEach((x, i) => { if (i !== 1) scene.add(nm(box(.125, 7.74, .33, WOOD, x, 4.1, -.17, { edge: '#6b4c2c', edgeA: .5 }), 'stud')) });
  for (const y of [.165, 8.035]) scene.add(nm(box(X1 - X0, .125, .33, WOOD, (X0 + X1) / 2, y, -.17, { edge: '#6b4c2c', edgeA: .5 }), 'plate'));
  scene.add(nm(box(X1 - X0, 8, .05, '#a39a8b', (X0 + X1) / 2, 4.1, -.366, { edge: null }), 'backskin'));
  // front drywall with a square opening + the damaged plug
  G.wall = extr([[X0, Y0 - YC], [X1, Y0 - YC], [X1, Y1 - YC], [X0, Y1 - YC]], sq(HF), TH, PAINT); G.wall.position.set(0, YC, 0); scene.add(G.wall);
  G.plug = extr(sq(HF), RAG, TH, PAINT); G.plug.position.set(0, YC, 0); scene.add(G.plug);
  G.wallR = extr([[X0, Y0 - YC], [X1, Y0 - YC], [X1, Y1 - YC], [X0, Y1 - YC]], RAG, TH, PAINT); G.wallR.position.set(0, YC, 0); scene.add(G.wallR);
  { const cm = new THREE.LineBasicMaterial({ color: '#173c40' }); for (const pts of [[[.3, .16], [.37, .2], [.4, .29], [.46, .33]], [[-.28, -.2], [-.35, -.24], [-.37, -.34], [-.45, -.4]], [[-.2, .3], [-.24, .37], [-.22, .45]], [[.22, -.27], [.3, -.33], [.31, -.42]]])
      for (const tgt of [G.plug, G.wallR]) tgt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(([x, y]) => new THREE.Vector3(x, y, TH + .003))), cm)) }
  // invisible wall proxies for the overlap check
  for (const [w, h, x, y] of [[X0 * -1 - HF, 8, (X0 - HF) / 2, 4.1], [X1 - HF, 8, (X1 + HF) / 2, 4.1], [2 * HF, YC - HF - Y0, 0, (YC - HF + Y0) / 2], [2 * HF, Y1 - YC - HF, 0, (Y1 + YC + HF) / 2]]) { const p = nm(box(w, h, TH, '#fff', x, y, TH / 2, { edge: null }), 'wallproxy'); p.visible = false; p.userData.proxy = true; scene.add(p) }
  // wire in the cavity
  { const w = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 7.6, 10), mat('#f2c230')); w.position.set(.02, 4.1, -.27); scene.add(w); G.wire = w }
  scene.add(nm(box(X1 + 2.15, .42, .05, '#fbfaf6', (X1 - 2.15) / 2, .31, .088, { edge: '#a9a59b', edgeA: .7 }), 'baseboard'));
  // door + frame on the left
  const WH = '#f3efe6';
  scene.add(nm(box(.3, 7, .16, WH, -2.35, 3.6, .145), 'jambA'), nm(box(.3, 7, .16, WH, -2.35, 3.6, 3.1), 'jambB'), nm(box(.3, .25, 3.115, WH, -2.35, 7.23, 1.6225), 'jambTop'));
  G.door = new THREE.Group(); G.door.position.set(-2.35, 0, .36); scene.add(G.door);
  G.door.add(nm(box(2.5, 6.8, .11, '#b5713f', 1.31, 3.58, 0, { edge: '#4a2a12', edgeA: .7 }), 'door'));
  for (const y of [1.9, 5.2]) for (const z of [-.061, .061]) G.door.add(box(1.7, 2.1, .006, '#a26233', 1.3, y, z, { edge: '#4a2a12', edgeA: .6 }));
  for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), mat('#d8b04a', { metalness: .6, roughness: .35 })); k.position.set(2.35, YC, s * .19); k.castShadow = true; G.door.add(k) }
  // plant + picture for a lived-in room
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.42, .32, .8, 16), mat('#e08a4f')); pot.position.set(4.6, .505, 1); pot.castShadow = true; scene.add(pot);
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.42 - i * .02, 0), mat(['#4f9a3a', '#6ab84f', '#3f7f2e'][i % 3], { flatShading: true })); b.position.set(4.6 + Math.sin(i * 2.4) * .33, 1.3 + i * .22, 1 + Math.cos(i * 2.4) * .28); b.castShadow = true; scene.add(b) } }
  scene.add(nm(box(1.7, 1.3, .08, '#2b2b2b', 3.4, 5.5, .105, { edge: null }), 'frame'), box(1.5, 1.1, .01, '#f6cf8c', 3.4, 5.5, .152, { edge: null }), box(1.5, .45, .01, '#5c8a56', 3.4, 5.175, .156, { edge: null }));
  // jab saw
  G.saw = new THREE.Group(); G.saw.add(box(.05, .015, .4, '#c9ced4', 0, 0, .1, { edge: '#555' }), box(.12, .1, .5, '#e0362c', 0, 0, .55)); scene.add(G.saw);
  // wood strips, patch, screws, tape
  G.strips = [-.44, .44].map(x => { const s = nm(box(.28, 1.7, .0625, WOOD, x, YC, -.045, { edge: '#6b4c2c', edgeA: .8 }), 'strip'); s.userData.x = x; scene.add(s); return s });
  G.patch = nm(box(.98, .98, .056, GYP, 0, YC, .03, { edge: '#8b867a', edgeA: .9 }), 'patch'); scene.add(G.patch);
  const ts = Wf(7, 'screw'); G.scr = []; [-1, 1].forEach((sx, i) => [-1, 1].forEach((sy, j) => G.scr.push(screw(sx * .44, sy * .68, ts + (i * 2 + j) * .25))));
  const tp = Wf(8, 'screw'); [-1, 1].forEach((sx, i) => [-1, 1].forEach((sy, j) => G.scr.push(screw(sx * .42, sy * .3, tp + (i * 2 + j) * .22))));
  const tt = Wf(11, 'tape') + .1; G.tape = [[0, HF, 1.2, 0], [HF, 0, 1.2, 1], [0, -HF, 1.2, 0], [-HF, 0, 1.2, 1]].map(([x, y, len, v], i) => { const b = box(v ? .17 : len, v ? len : .17, .003, '#ffe9a6', x, YC + y, v ? .071 : .0665, { edge: '#a58a3c', edgeA: .8 }); b.userData.t0 = tt + i * .42; b.userData.v = v; b.userData.mesh.castShadow = false; scene.add(b); return b });
  G.patch.userData.mesh.castShadow = false;
  G.wallF = box(X1 - X0, Y1 - Y0, TH, PAINT, (X0 + X1) / 2, (Y0 + Y1) / 2, TH / 2, { edge: null, own: true }); { const m = G.wallF.userData.mesh.material; m.transparent = false; m.roughness = .9 } scene.add(G.wallF);
  // mud coats + taping knife
  G.coats = [coat(.68, .68, .1, '#dcd7ca', .0745), coat(.86, .86, .14, '#e9e5db', .0785), coat(1.06, 1.06, .2, '#f7f5ef', .0825)];
  G.knife = new THREE.Group(); G.knifeIn = new THREE.Group(); G.knifeIn.rotation.x = -.6; G.knifeIn.add(box(1, .42, .02, '#c9ced4', 0, -.23, 0, { edge: '#555', edgeA: .8 }), box(.16, .75, .13, '#2f6fd6', 0, -.8, 0)); G.knife.add(G.knifeIn); scene.add(G.knife);
  // mistake: thick glob
  G.glob = new THREE.Group(); { const g = new THREE.SphereGeometry(.62, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), k = 1 + .07 * Math.sin(5 * Math.atan2(y, x)) + .04 * Math.sin(x * 11 + y * 7); P.setXYZ(i, x * k, y * k, P.getZ(i) * .62 * (1 + .08 * Math.sin(x * 9) * Math.cos(y * 8))) } g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#f1eee6', roughness: .9, side: THREE.DoubleSide })); m.castShadow = true; G.glob.add(m);
    const zAt = (x, y) => { const r2 = x * x + y * y; return .62 * Math.sqrt(Math.max(0, .3844 - r2)) * 1.09 + .012 };
    const cr = []; for (const pts of [[[-.36, .22], [-.2, .12], [-.1, .16], [.04, 0], [.16, -.04], [.22, -.2], [.36, -.26]], [[.04, 0], [.08, .16], [.2, .24], [.22, .38]], [[-.1, .16], [-.2, -.06], [-.16, -.2], [-.26, -.34]]]) {
      const dense = []; pts.forEach((p, i) => { if (i) for (let k = 1; k <= 4; k++) dense.push([lerp(pts[i - 1][0], p[0], k / 4), lerp(pts[i - 1][1], p[1], k / 4)]); else dense.push(p) });
      const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dense.map(([x, y]) => new THREE.Vector3(x, y, zAt(x, y)))), 40, .016, 6), mat('#4a4238')); cr.push(c); G.glob.add(c) } G.cracks = cr }
  G.glob.position.set(2.1, YC, .062); scene.add(G.glob);
  G.hole2 = new THREE.Group(); { const rim = new THREE.Mesh(new THREE.ShapeGeometry(toShape(RAG.map(([x, y]) => [x * 1.12, y * 1.12]))), mat('#efebe0')), dk = new THREE.Mesh(new THREE.ShapeGeometry(toShape(RAG)), mat('#4f4840')); rim.position.z = .0625; dk.position.z = .065; G.hole2.add(rim, dk); G.hole2.position.set(2.1, YC, 0); scene.add(G.hole2) }
  // primer and paint, rolled on in two columns
  const cols = (c, z) => [-.6, .6].map(x => coat(.6, 1.2, .001, c, z, x)); G.prime = cols('#ffffff', .0865); G.paint = cols(PAINT, .0905); G.paint.forEach(p => { p.material.roughness = .9 });
  G.roller = new THREE.Group(); { const r = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.15, 18), mat('#f4d35e')); r.rotation.z = Math.PI / 2; r.castShadow = true; G.roller.add(r, box(.05, .5, .05, '#777', 0, -.36, .25, { edge: null }), box(.05, .05, .3, '#777', 0, -.13, .14, { edge: null }), box(.14, .7, .14, '#e0362c', 0, -.95, .25)) } scene.add(G.roller);

  renderer.localClippingEnabled = true; G.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99); G.hide = [];
  scene.traverse(o => { if (o.isMesh && ['stud', 'plate', 'backskin'].includes(o.name)) { for (const c of o.parent.children) { c.material = c.material.clone(); c.material.clippingPlanes = [G.clip] } } });
  G.wallF.userData.mesh.material.clippingPlanes = [G.clip]; for (const g of [G.wall, G.wallR]) g.children[0].material.forEach(m => { m.clippingPlanes = [G.clip]; m.clipShadows = true }); G.wire.material = G.wire.material.clone(); G.wire.material.clippingPlanes = [G.clip];
  scene.children.forEach(g => { const m = g.userData.mesh; if (m && (/^(jamb|frame)/.test(m.name) || g.position.z > .15 && g.position.y > 5)) G.hide.push(g); }); G.hide.push(G.door);
  const O = orbit, C = .001, P = (k, push) => ({ ...k, push });
  setCam([
    P(O(0, 20, 6, 12.5, [0, 3.35, .6], 42), .1),
    P(O(L(1), 16, 5, 10.5, [0, 3.25, 0], 42, C), .12),
    P(O(L(2) - .05, 20, 7, 7.2, [0, 3.2, 0], 42, C), .08),
    P(O(L(3) - .05, 10, 4, 5.4, [0, 3.2, 0], 42, C), .1),
    P(O(L(4) - .05, 24, 8, 6.8, [0, 3.2, .1], 42, C), .08),
    P(O(L(5) - .05, 16, 4, 6.2, [0, 3.2, 0], 42, C), .1),
    P(O(L(6) - .05, 28, 10, 7.2, [0, 3.15, .2], 42, C), .08),
    P(O(L(7) - .05, 32, 8, 6.6, [0, 3.25, .1], 42, C), .05),
    P(O(L(8) - .05, 26, 7, 6.2, [0, 3.2, .1], 42, C), .08),
    P(O(L(9) - .05, 38, 10, 6.6, [0, 3.2, 0], 42, C), .1),
    P(O(L(10) - .05, 14, 5, 7.2, [0, 3.2, 0], 42, C), .08),
    P(O(L(11) - .05, 12, 5, 6, [0, 3.2, 0], 42, C), .08),
    P(O(L(12) - .05, 22, 6, 7.8, [0, 3.1, .1], 42, C), .08),
    P(O(L(13) - .05, 10, 4, 8, [0, 3.1, 0], 42, C), .08),
    P(O(L(14) - .05, 24, 8, 6.8, [2.1, 3.2, 0], 42, C), .1),
    P(O(L(15) - .05, 50, 10, 6.2, [2.1, 3.15, .1], 42, C), .08),
    P(O(L(16) - .05, 14, 5, 11.2, [1.05, 3.1, 0], 42, C), .06),
    P(O(L(17) - .05, 16, 5, 9.4, [0, 3, .1], 42, C), .06),
    P(O(L(18) - .05, 22, 7, 11, [0, 3.2, 0], 42, C), .05),
    P(O(L(19) - .05, 22, 7, 14.5, [.15, 3.35, .6], 42, C), .08),
  ]);
}

const YT = YC + HF, TILT = 18 * Math.PI / 180;
function stripPose(s, t, t0) { // feed top end up behind the wall at a tilt, swing the bottom in, slide down
  const a = ease(prog(t, t0, 1.1)), b = ease(prog(t, t0 + 1.1, .4)), c = ease(prog(t, t0 + 1.5, .45));
  const th = TILT * (1 - b), ins = lerp(-.55, .74, a), k = ins - .85; s.visible = t >= t0;
  const y = YT + Math.cos(th) * k, z = -.047 - Math.sin(th) * k; s.position.x = s.userData.x * lerp(.75, 1, c); s.position.y = lerp(y, YC, c); s.position.z = lerp(z, -.045, c); s.rotation.x = -th }
export const strip0 = () => L(7) + .15;
// square path position for the saw
const sqp = u => { const s = Math.min(3.9999, u * 4), i = Math.floor(s), f = s - i, c = [[-HF, HF], [HF, HF], [HF, -HF], [-HF, -HF], [-HF, HF]]; return [lerp(c[i][0], c[i + 1][0], f), lerp(c[i][1], c[i + 1][1], f)] };
const CUT = () => [L(4) + .1, 2.1];
const coatT = () => [[Wf(12, 'thin'), 1.1], [Wf(12, 'paste') - .2, 1.2], [Wf(13, 'wider') - .1, 1.4]];
function rollCols(t, cols, t0, d) { cols.forEach((m, i) => { const u = ease(prog(t, t0 + i * d, d)); m.visible = u > .001; m.scale.y = Math.max(u, .001); if (t >= t0 + i * d && t < t0 + (i + 1) * d + (i ? .1 : 0)) { G.roller.visible = true; G.roller.position.set(m.position.x, m.position.y - 2 * m.userData.hh * u, .225) } }) }
const primeT = () => Wf(17, 'prime') - .2, paintT = () => L(18) - .05;

export function update(t) {
  // close-ups use a cutaway wall so the sky and lot show behind it
  const cw = t >= L(2) - .05 && t < L(19) - .05; G.clip.constant = cw ? 4.85 : 99; G.hide.forEach(g => { g.visible = !cw });
  // door
  const th = t < L(2) ? lerp(38, 72, ease(prog(t, .1, 2.2))) : t >= L(19) ? lerp(90, 60, ease(prog(t, Wf(19, 'doorknob') - .3, 1.4))) : 90; G.door.rotation.y = -th * Math.PI / 180;
  // cut
  const [c0, cd] = CUT(), cu = prog(t, c0, cd), out = ease(prog(t, c0 + cd + .05, .7)), fall = prog(t, c0 + cd + .65, .5);
  G.saw.visible = t >= c0 - .05 && t < c0 + cd; const [sx, sy] = sqp(cu); G.saw.position.set(sx, YC + sy, .03 + .05 * Math.sin(t * 30));
  G.wallR.visible = t < c0; G.wall.visible = t >= c0;
  G.plug.position.set(0, YC - fall * fall * 2.5, out * .7); G.plug.visible = t >= c0 && fall < 1; G.plug.rotation.x = out * .12;
  // strips (second one follows the first)
  const s0 = strip0(); stripPose(G.strips[0], t, s0); stripPose(G.strips[1], t, s0 + .55);
  const ghost = ease(prog(t, s0 + 1.2, .5)) * (1 - ease(prog(t, Wf(8, 'patch') - .5, .4))); const g9 = ease(prog(t, Wf(9, 'wood') - .2, .5)) * (1 - ease(prog(t, E(9) + .3, .4)));
  const al = 1 - .74 * Math.max(ghost, g9); G.wall.children[0].material.forEach(m => { const tr = al < .995; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true } m.opacity = al; m.depthWrite = !tr });
  // patch
  const pu = easeOut(prog(t, Wf(8, 'set'), 1)); G.patch.visible = t >= Wf(8, 'set') - .02; G.patch.position.z = lerp(1.1, .03, pu);
  // push test on line 9 is shown with arrows only: the patch stays put
  G.scr.forEach(s => { const u = easeOut(prog(t, s.userData.t0, .35)); s.visible = t >= s.userData.t0; s.position.z = lerp(.35, .061, u) });
  G.tape.forEach(b => { const u = ease(prog(t, b.userData.t0, .4)); b.visible = u > .01; b.scale.set(b.userData.v ? 1 : Math.max(u, .01), b.userData.v ? Math.max(u, .01) : 1, 1) });
  // mud
  G.knife.visible = false; coatT().forEach(([t0, d], i) => { const m = G.coats[i], u = ease(prog(t, t0, d)); m.visible = u > .001; m.scale.y = Math.max(u, .001); if (t >= t0 && t < t0 + d + .05) { G.knife.visible = true; G.knife.position.set(0, m.position.y - 2 * m.userData.hh * u, .115); G.knifeIn.children[0].scale.x = [1.2, 1.5, 1.9][i] } });
  // glob
  G.hole2.visible = t >= L(14) - .06 && t < Wf(14, 'one') + .35;
  G.glob.visible = t >= Wf(14, 'one') - .1 && t < L(17) - .06; const gi = easeOut(prog(t, Wf(14, 'one') - .1, .4)), sh = ease(prog(t, Wf(15, 'shrinks'), .9)); G.glob.scale.set(gi * (1 - .1 * sh), gi * (1 - .1 * sh), gi * (1 - .15 * sh)); G.cracks.forEach((c, i) => { c.visible = t > Wf(15, 'cracks') + i * .15 });
  // primer, paint
  G.roller.visible = false; rollCols(t, G.prime, primeT(), .75); rollCols(t, G.paint, paintT(), .7);
  const done = t >= paintT() + 1.5; G.wallF.visible = done; if (done) { G.wall.visible = false; [...G.coats, ...G.prime, ...G.paint, ...G.tape, ...G.scr, G.patch].forEach(o => { o.visible = false }) }
}

export function overlay(t) {
  const TY = H * .265, BY = H * .7, sqr = (h, z = .065) => sq(h).map(([x, y]) => [x, YC + y, z]);
  label(t, 'DOORKNOB DAMAGE', [.1, YC - .2, .06], 0, L(1) - .15, { dy: 210, px: 46 });
  chip(t, 'patch that *can\'t move*', Wf(1, 'patch'), E(1) + .5, [W / 2, BY], { px: 64 });
  chip(t, 'TIP *1/3*', L(2), E(5) + .7, [W / 2, TY], { px: 56 });
  chip(t, 'cut it *square*', Wf(2, 'ragged'), E(2) + .25, [W / 2, BY], { px: 66 });
  path(t, [...sqr(HF), sqr(HF)[0]], Wf(2, 'turn'), 1.2, L(4) - .1);
  label(t, 'WIRE: STAY CLEAR', [.02, YC - .02, -.24], Wf(3, 'wires'), E(3) + .1, { dy: 420, px: 46 });
  outline(t, sqr(HF), E(4) + .1, E(5) + .7);
  chip(t, '*straight* edges = snug fit', Wf(5, 'easy'), E(5) + .7, [W / 2, BY], { px: 60 });
  chip(t, 'TIP *2/3*', L(6), E(9) + .7, [W / 2, TY], { px: 56 });
  chip(t, 'add *wood backing*', Wf(6, 'something'), E(6) + .15, [W / 2, BY], { px: 64 });
  label(t, 'WOOD STRIP', [.44, YC - .75, -.02], strip0() + 2.5, E(7) + .3, { dy: 130, px: 46 });
  label(t, 'PATCH', [0, YC - .2, .06], Wf(8, 'screw'), E(8) + .1, { dy: 330, px: 46 });
  chip(t, 'won\'t *push in*', Wf(9, 'push') - .2, E(9) + .7, [W / 2, BY], { px: 66 });
  chip(t, 'TIP *3/3*', L(10), E(13) + .7, [W / 2, TY], { px: 56 });
  outline(t, sqr(HF, .062), L(10) + .1, E(10) + .25);
  chip(t, '*tape* every seam', Wf(11, 'four'), E(11) + .12, [W / 2, BY], { px: 64 });
  chip(t, '*thin* coats', Wf(12, 'coats'), E(12) + .1, [W / 2, BY], { px: 66 });
  chip(t, 'each coat *wider*', Wf(13, 'wider'), E(13) + .7, [W / 2, BY], { px: 66 });
  for (const k of [-1, 1]) { path(t, [[k * .72, YC, .1], [k * 1.3, YC, .1]], Wf(13, 'fade') - .5, .4, E(13) + .6); path(t, [[k * 1.18, YC + .1, .1], [k * 1.32, YC, .1], [k * 1.18, YC - .1, .1]], Wf(13, 'fade') - .15, .25, E(13) + .6) }
  chip(t, '✗ one *thick glob*', Wf(14, 'one'), E(15) + .3, [W / 2, TY], { px: 62 });
  chip(t, '✗ thick', Wf(16, 'thin'), E(16) + .5, { p: [2.1, YC - 1.15, .1], dy: 40 }, { px: 50 });
  chip(t, '✓ *thin coats*', Wf(16, 'thin') + .25, E(16) + .5, { p: [0, YC - 1.15, .1], dy: 40 }, { px: 50 });
  card(t, L(17), E(17) + .45, { badge: 'PRO TIP', rows: [{ s: '*Prime it* before paint', lag: 0 }], y: H * .69, px: 62 });
  chip(t, '✓ *good as new*', paintT() + 1.35, T.lines[19].t0 - .1, [W / 2, BY], { px: 66 });
  chip(t, '*send* it to them', Wf(19, 'doorknob'), E(19) + 1.6, [W / 2, BY], { px: 62 });
}

export function sfx() {
  const ev = [], add = (t, n, g) => ev.push({ t, name: n, g });
  [2, 6, 10, 14, 17, 18].forEach(i => add(L(i) - .05, 'whoosh', .3)); [L(2), L(6), L(10), Wf(5, 'easy'), Wf(9, 'push'), Wf(11, 'four'), Wf(12, 'coats'), Wf(13, 'wider'), Wf(16, 'thin'), L(17)].forEach(t => add(t, 'pop', .33));
  const [c0, cd] = CUT(); for (let i = 0; i < 10; i++) add(c0 + i * cd / 10, 'tick', .2); add(c0 + cd + .1, 'thud', .35); add(strip0() + 1.95, 'thud', .35); add(strip0() + 2.5, 'thud', .35); add(Wf(8, 'set') + .7, 'thud', .45);
  G.scr.forEach(s => add(s.userData.t0 + .25, 'tick', .4)); G.tape.forEach(b => add(b.userData.t0, 'tick', .25)); coatT().forEach(([t0]) => add(t0, 'whoosh', .22)); add(Wf(14, 'one') + .05, 'thud', .5); add(Wf(15, 'cracks'), 'tick', .5); add(primeT(), 'whoosh', .2); add(paintT(), 'whoosh', .2);
  return ev }
