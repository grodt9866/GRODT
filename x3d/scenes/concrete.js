// "Why concrete cracks, and how pros control where" — a driveway slab (units: feet)
import { THREE, scene, mat, box, tree, bush, setOpacity, setCam, orbit, chip, label, dim, path, card, counter, project, prog, ease, back, easeOut, clamp, lerp, W, H } from '../engine.js';

const TH = .33, X0 = -6, X1 = 6, Z0 = 0, Z1 = -20, ZJ = -10;
let T; const L = i => T.lines[i].t0, E = i => T.lines[i].t1;
const Wd = (i, n) => { const w = T.lines[i].words; return (w[Math.min(n, w.length - 1)] || {}).t ?? L(i) };
let slab, slabMat, gLong, gTrans, saw, car, wheels = [];

function noiseTex() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#cdc9c0'; g.fillRect(0, 0, 512, 512);
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { const v = 150 + r() * 80 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 10},.18)`; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3) }
  for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(120,115,105,.10)'; g.lineWidth = 1; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.lineTo(512, y + (r() - .5) * 30); g.stroke() }   // broom finish
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); return t }

export function build(timing) {
  T = timing;
  slabMat = new THREE.MeshStandardMaterial({ map: noiseTex(), roughness: .95, color: '#ffffff' });
  slab = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, TH, Z0 - Z1), slabMat); slab.position.set(0, TH / 2, (Z0 + Z1) / 2); slab.castShadow = slab.receiveShadow = true; scene.add(slab);
  slab.add(new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), new THREE.LineBasicMaterial({ color: '#6c6a64', transparent: true, opacity: .5 })));
  // control-joint grooves (a quarter of the thickness deep)
  gLong = box(.13, TH / 4, Z0 - Z1, '#2e2b27', 0, TH - TH / 8 + .002, (Z0 + Z1) / 2 + .004, { edge: null, own: true }); scene.add(gLong);
  gTrans = box(X1 - X0, TH / 4, .13, '#2e2b27', 0, TH - TH / 8 + .002, ZJ, { edge: null, own: true }); scene.add(gTrans);
  // house and garage at the top of the driveway
  scene.add(box(30, 10, 12, '#eadcc6', 0, 5, -32, { edge: '#8c7a5e', edgeA: .4 }));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.4, 31, 3), mat('#6b4a3a', { flatShading: true })); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI; roof.position.set(0, 13.2, -32); roof.scale.set(1, 1, .9); roof.castShadow = true; scene.add(roof);
  scene.add(box(11, 7.5, .2, '#f7f5ef', 0, 3.75, -25.95, { edge: '#9b958a', edgeA: .8 }));
  for (let i = 1; i < 5; i++) scene.add(box(11, .05, .05, '#b9b3a7', 0, i * 1.5, -25.82, { edge: null }));
  scene.add(box(12, .2, 6, '#c9c5bc', 0, .1, -23, { edge: '#6c6a64', edgeA: .4 }));   // apron
  [[-16, -14, 1.4], [15, -10, 1.3], [-20, -30, 1.6], [21, -28, 1.5], [-12, 4, 1], [13, 6, 1.1]].forEach(([x, z, k], i) => tree(x, z, k, i + 2));
  [[-8.2, -4, .9], [8.4, -7, .8], [-8.6, -16, 1], [8.8, -18, .9]].forEach(([x, z, k]) => bush(x, z, k));
  // cones for colour
  for (const [x, z] of [[X0 - 1.4, 3], [X1 + 1.8, 3.4], [X1 + 1.2, -19]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.5, 18), mat('#ff6a13')); c.position.set(x, .8, z); c.castShadow = true; scene.add(c);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .25, 18), mat('#f4f4f4')); b.position.set(x, 1, z); scene.add(b); scene.add(box(1.1, .08, 1.1, '#ff6a13', x, .04, z, { edge: null })) }
  // concrete saw
  saw = new THREE.Group(); saw.add(box(.9, .5, .6, '#e2492f', 0, .55, 0, { edge: '#5a160c', edgeA: .7 }));
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .05, 24), mat('#b9bcc2', { metalness: .6, roughness: .35 })); blade.rotation.z = Math.PI / 2; blade.rotation.y = Math.PI / 2; blade.position.set(0, .4, -.42); saw.add(blade); saw.userData.blade = blade;
  saw.add(box(.06, .9, .06, '#333', .3, 1.1, .3, { edge: null })); saw.add(box(.8, .06, .06, '#333', 0, 1.55, .3, { edge: null })); scene.add(saw);
  // payoff car
  car = new THREE.Group(); car.add(box(5.6, 1.4, 2.6, '#2f6fd6', 0, 1.1, 0, { edge: '#0e2a5a', edgeA: .6 })); car.add(box(3.2, 1.1, 2.4, '#bfe0ff', -.2, 2.3, 0, { edge: '#0e2a5a', edgeA: .6 }));
  for (const [x, z] of [[-1.8, 1.3], [1.8, 1.3], [-1.8, -1.3], [1.8, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .4, 16), mat('#222')); w.rotation.x = Math.PI / 2; w.position.set(x, .55, z); car.add(w); wheels.push(w) }
  car.rotation.y = Math.PI / 2; scene.add(car);

  const O = orbit, C = .001;
  setCam([
    O(0, 16, 34, 31, [0, 0, -11], 44),
    O(Wd(0, 5), -14, 46, 22, [0, 0, -8], 44, 1.6),
    O(L(1) + .05, 8, 62, 23, [0, 0, -9], 44, C),
    O(L(2) + .05, 30, 30, 19, [0, 0, -8], 44, C),
    O(Wd(2, 8), 14, 46, 8.5, [1.2, .3, -10], 44, 1.4),
    O(L(3) + .05, 44, 12, 3.4, [5.4, .2, 0], 44, C),
    O(L(4) + .05, 72, 48, 22, [0, 0, -6], 44, C),
    O(L(5) + .05, 10, 8, 1.5, [0, .2, 0], 44, C),
    O(L(6) + .05, 40, 26, 13, [0, 0, -10], 44, C),
    O(Wd(6, 6), 20, 18, 9, [1.5, .3, -10], 44, 1.5),
    O(L(7) + .05, -24, 44, 12, [-3, 0, -15], 44, C),
    O(L(8) + .05, 18, 38, 21, [0, 0, -9], 44, C),
    O(L(9) + .05, 0, 34, 27, [0, 0, -9], 44, C),
    O(Wd(9, 4), -12, 26, 22, [0, 0, -9], 44, 1.8),
    O(L(10) + .05, 8, 20, 30, [0, 1, -10], 44, C),
    { ...O(E(11) + 1.3, -6, 16, 30, [0, 1.5, -11], 44, 3), push: 0 },
  ]);
}

export function update(t) {
  // shrink pulse while it "dries"
  const sh = t > L(1) && t < L(2) ? .012 * ease(prog(t, L(1) + .2, 1.2)) : 0; slab.scale.set(1 - sh, 1, 1 - sh);
  // grooves cut in at tip 1
  const gk = ease(prog(t, Wd(2, 3), .8)); gLong.scale.z = Math.max(.001, gk); gLong.position.z = Z0 - (Z0 - Z1) * gk / 2; setOpacity(gLong, gk > .01 ? 1 : 0);
  const gt = ease(prog(t, Wd(2, 3) + .4, .7)); gTrans.scale.x = Math.max(.001, gt); gTrans.position.x = X0 + (X1 - X0) * gt / 2; setOpacity(gTrans, gt > .01 ? 1 : 0);
  // saw runs the transverse joint at tip 3
  const sv = t > L(6) && t < L(7); saw.visible = sv; const su = ease(prog(t, L(6) + .3, E(6) - L(6) - .3)); saw.position.set(lerp(X0 + 1.5, X1 - 2.2, su), TH, ZJ + .42); saw.userData.blade.rotation.x = t * 30;
  // damp curing: darker, wetter
  const wet = t > L(8) ? ease(prog(t, L(8) + .3, 1)) * (t > L(10) ? 1 - ease(prog(t, L(10), .6)) : 1) : 0;
  slabMat.color.setRGB(1 - .32 * wet, 1 - .3 * wet, 1 - .26 * wet); slabMat.roughness = .95 - .55 * wet;
  // car rolls in for the payoff
  const cu = easeOut(prog(t, L(10) + .2, 2.6)); car.visible = t > L(10); car.position.set(-2.8, TH, lerp(16, -14, cu)); wheels.forEach(w => w.rotation.y = 0); wheels.forEach(w => { w.rotation.z = 0; w.rotateY(0) });
}

// jagged crack drawn on the slab surface, growing from the first point
function crack(t, pts, t0, dur, t1, w = 6) {
  if (t < t0 || t > t1 + .25) return; const c = document.getElementById('out').getContext('2d'); const u = easeOut(prog(t, t0, dur)), ko = 1 - ease(prog(t, t1, .25));
  const P = pts.map(p => project([p[0], TH + .01, p[1]])); let tot = 0; const Ls = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); Ls.push(d); tot += d }
  c.save(); c.globalAlpha = ko; c.lineJoin = c.lineCap = 'round';
  for (const [lw, col] of [[w + 3, 'rgba(255,255,255,.35)'], [w, '#2a2622']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(P[0].x, P[0].y); let rem = tot * u;
    for (let i = 1; i < P.length && rem > 0; i++) { const f = Math.min(1, rem / Ls[i - 1]); c.lineTo(lerp(P[i - 1].x, P[i].x, f), lerp(P[i - 1].y, P[i].y, f)); rem -= Ls[i - 1] } c.stroke() }
  c.restore() }
const jag = (a, b, n, amp, seed) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; const k = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; const r = (k - Math.floor(k) - .5) * amp * (i && i < n ? 1 : 0); out.push([lerp(a[0], b[0], u) + r, lerp(a[1], b[1], u) + r * .6]) } return out };
const RAND1 = jag([-6, -3], [5.2, -15.5], 14, 1.1, 1), RAND2 = jag([6, -6.5], [-1.5, -9.5], 8, .8, 2), RAND3 = jag([-6, -14], [-2, -20], 7, .7, 3);
const INJ = jag([-6, ZJ], [6, ZJ], 18, .05, 4);

function drops(t, t0, t1, fn, n, col = '#3a9cf0') {
  if (t < t0 || t > t1) return; const c = document.getElementById('out').getContext('2d'); const fade = 1 - ease(prog(t, t1 - .3, .3));
  for (let i = 0; i < n; i++) { const u = ((t - t0) * .9 + i / n) % 1; const q = project(fn(i, u)); c.save(); c.globalAlpha = Math.sin(u * Math.PI) * fade; c.fillStyle = col; c.strokeStyle = '#0b3c6e'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y, 9, 13, 0, 0, 7); c.fill(); c.stroke(); c.restore() } }

function arrowsIn(t, t0, t1) {
  if (t < t0 || t > t1) return; const c = document.getElementById('out').getContext('2d'); const k = ease(prog(t, t0, .3)) * (1 - ease(prog(t, t1 - .3, .3)));
  for (const [p, a] of [[[X1 + 1.6, TH, -9], Math.PI], [[X0 - 1.6, TH, -9], 0], [[0, TH, Z0 + 1.6], -Math.PI / 2], [[0, TH, Z1 - 1.6], Math.PI / 2]]) { const q = project(p); const inward = Math.sin((t - t0) * 6) * 10;
    c.save(); c.globalAlpha = k; c.translate(q.x, q.y); const q2 = project([p[0] + Math.cos(a) * 2, p[1], p[2] - Math.sin(a) * 2]); const ang = Math.atan2(q2.y - q.y, q2.x - q.x); c.rotate(ang); c.translate(inward, 0);
    c.fillStyle = '#ffc21a'; c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(46, 0); c.lineTo(6, -30); c.lineTo(6, -11); c.lineTo(-34, -11); c.lineTo(-34, 11); c.lineTo(6, 11); c.lineTo(6, 30); c.closePath(); c.fill(); c.stroke(); c.restore() } }

export function overlay(t) {
  // hook: random cracks
  crack(t, RAND1, -2, 2.4, L(2) - .2, 9); crack(t, RAND2, .6, 1.6, L(2) - .2, 7); crack(t, RAND3, 1.4, 1.4, L(2) - .2, 7);
  chip(t, 'EVERY SLAB *CRACKS*', -1, L(1) - .1, [W / 2, H * .33], { px: 76, tilt: -.03 });
  chip(t, 'concrete *shrinks*', Wd(1, 1), E(1) + .2, [W / 2, H * .33], { px: 72 });
  arrowsIn(t, Wd(1, 2), E(1) + .2);
  // tip 1: control joints, the crack happens inside
  chip(t, 'TIP *1* · control joints', L(2) + .05, Wd(2, 8) - .1, [W / 2, H * .3], { px: 64 });
  path(t, INJ.map(p => [p[0], TH + .01, p[1]]), Wd(2, 10), 1.4, E(2) + .3, { w: 16 }); crack(t, INJ, Wd(2, 10), 1.4, E(2) + .3, 6);
  label(t, 'crack stays in the joint ✓', [1.6, TH, ZJ], Wd(2, 11), E(2) + .3, { dy: 170, px: 46 });
  // tip 1b: spacing
  chip(t, 'spacing = *2–3×* thickness', L(3) + .05, E(3) + .2, [W / 2, H * .3], { px: 60 });
  dim(t, [X1 - .15, 0, .03], [X1 - .15, TH, .03], '4 in', Wd(3, 6), E(3) + .2, { px: 44 });
  dim(t, [X1 + .9, TH, Z0], [X1 + .9, TH, ZJ], '10 ft', Wd(4, 4), E(4) + .3, { px: 48 });
  chip(t, '4 in slab → *8–12 ft*', Wd(4, 3), E(4) + .3, [W / 2, H * .3], { px: 64 });
  // tip 2: quarter depth
  chip(t, 'TIP *2* · *¼* deep', L(5) + .05, E(5) + .3, [W / 2, H * .3], { px: 70 });
  dim(t, [.25, TH - TH / 4, .02], [.25, TH, .02], '¼ deep', Wd(5, 4), E(5) + .3, { px: 46 });
  dim(t, [-.3, 0, .02], [-.3, TH, .02], '4 in', Wd(5, 5), E(5) + .3, { px: 40 });
  // tip 3: cut early
  chip(t, 'TIP *3* · cut *early*', L(6) + .05, E(6) + .2, [W / 2, H * .3], { px: 70 });
  counter(t, Wd(6, 4), E(6) + .3, 0, 24, 'HOURS, MAX', [W * .5, H * .7], { dur: 1, px: 130 });
  // tip 4: water
  chip(t, 'TIP *4* · no extra *water*', L(7) + .05, Wd(7, 11) - .1, [W / 2, H * .3], { px: 60 });
  drops(t, Wd(7, 4), Wd(7, 11), (i, u) => [-5 + (i % 6) * .9, 5 - u * 5, -12 - (i % 4) * 1.4], 18);
  chip(t, 'wet mix = *weaker* ✗', Wd(7, 11), E(7) + .3, [W / 2, H * .3], { px: 64 });
  [[-5.5, -12.5, 1], [-3, -17, 2], [-4.6, -15, 3], [-1.6, -13.4, 4]].forEach(([x, z, s], i) => crack(t, jag([x, z], [x + 1.4 + i * .2, z - 1.3], 5, .35, s + 10), Wd(7, 11) + i * .12, .4, E(7) + .1, 4));
  // tip 5: keep it damp
  chip(t, 'TIP *5* · keep it *damp*', L(8) + .05, E(8) + .2, [W / 2, H * .3], { px: 64 });
  counter(t, Wd(8, 6), E(8) + .3, 1, 7, 'DAYS DAMP', [W * .5, H * .7], { dur: 1.2, px: 130 });
  drops(t, L(8) + .3, E(8) + .2, (i, u) => { const a = i / 20 * Math.PI * 2; return [Math.cos(a) * 5 * u, TH + 2.4 * Math.sin(u * Math.PI), -9 + Math.sin(a) * 7 * u] }, 20);
  // recap
  card(t, L(9) - .05, E(9) + .5, { badge: 'CRACK WHERE YOU WANT', rows: ['✓ *Control joints*', '✓ *¼* of the slab deep', '✓ Cut *early*', '✓ *Less water*', '✓ Keep it *damp* a week'].map((s, i) => ({ s, lag: i ? Wd(9, [0, 1, 3, 5, 7][i]) - Wd(9, [0, 1, 3, 5, 7][i - 1]) : 0 })), y: H * .5, px: 58, wMax: W * .86 });
  path(t, INJ.map(p => [p[0], TH + .01, p[1]]), L(10) + .6, .9, E(11) + 2, { w: 10 }); crack(t, INJ, L(10) + .6, .9, E(11) + 2, 5);
  chip(t, 'FOLLOW *@hardhat9956*', L(11), E(11) + 1.6, [W / 2, H * .3], { px: 62 });
}

export function sfx() {
  const ev = [], add = (t, name, g) => ev.push({ t, name, g });
  for (let i = 1; i <= 11; i++) add(L(i) + .05, 'whoosh', .26);
  [Wd(1, 1), L(2) + .05, L(3) + .05, Wd(4, 3), L(5) + .05, L(6) + .05, L(7) + .05, Wd(7, 11), L(8) + .05, L(11)].forEach(t => add(t, 'pop', .35));
  for (let k = 0; k < 6; k++) add(.6 + k * .35, 'tick', .3);
  for (let k = 0; k < 5; k++) add(Wd(2, 10) + k * .25, 'tick', .3);
  for (let k = 0; k < 4; k++) add(Wd(7, 11) + k * .12, 'tick', .35);
  for (const i of [0, 1, 3, 5, 7]) add(Wd(9, i), 'tick', .45);
  add(L(10) + 2.6, 'thud', .3);
  return ev;
}
