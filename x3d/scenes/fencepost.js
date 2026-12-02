// "How to set a fence post that never leans" — trench cut-away through the post hole (units: feet)
import { THREE, scene, renderer, ground, mat, box, tree, bush, setOpacity, setCam, orbit, outline, chip, label, dim, path, card, counter, project, prog, ease, back, easeOut, clamp, lerp, W, H } from '../engine.js';

const WOOD = '#c9a06a', SUB = '#a8744a', TOP = '#7d5434', GRASS = '#6fa84a', LOOSE = '#6a4630', CON = '#a19d94';
const L0 = 40, Y0 = -4.4, HW = .45, PW = .29, GB = -3.17, PB = -2.67, PT = 5.33, FROST = -2;
let T; const L = i => T.lines[i].t0, E = i => T.lines[i].t1;
const Wd = (i, n) => { const w = T.lines[i].words; return (w[Math.min(n, w.length - 1)] || {}).t ?? L(i) };
let capFace, badPost, goodPost, fillDeep, fillLoose, frost = [], frostHole, stones = [], level, braces = [], conc, cap, puddle, fence = [];
const clipFront = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];

function soil(x0, x1, z0, z1, yb = Y0) { // a block of ground: subsoil, topsoil, grass
  const add = (y0, y1, c) => { if (y1 <= y0) return; scene.add(box(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { edge: '#3a2a1c', edgeA: .25 })) };
  add(yb, Math.min(-.9, 0), SUB); add(Math.max(yb, -.9), -.1, TOP); add(-.1, 0, GRASS) }

export function build(timing) {
  T = timing; renderer.localClippingEnabled = true; ground.visible = false;
  soil(-L0, -HW, -L0, 0); soil(HW, L0, -L0, 0); soil(-HW, HW, -L0, -HW);
  scene.add(box(2 * HW, GB - Y0, HW, SUB, 0, (Y0 + GB) / 2, -HW / 2, { edge: '#3a2a1c', edgeA: .25 }));
  scene.add(box(2 * L0, .1, 30, '#6e4a2e', 0, Y0 - .05, 15, { edge: null }));           // pit floor in front of the cut
  [[-14, -18, 1.2], [-6, -26, 1.4], [9, -22, 1.3], [17, -14, 1.1], [-20, -8, 1], [3, -34, 1.2], [24, -30, 1.3]].forEach(([x, z, k], i) => tree(x, z, k, i + 3));
  [[-4.5, -5, .8], [5.5, -6, .9], [-9, -3, .7], [10, -4, .8]].forEach(([x, z, k]) => bush(x, z, k));
  { let q = 5; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 170; i++) { const x = -9 + rr() * 18, y = Y0 + .15 + rr() * (-.3 - Y0); if (Math.abs(x) < HW + .12) continue; const sz = .05 + rr() * .09;
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(sz, 0), new THREE.MeshStandardMaterial({ color: ['#8d7a66', '#b8a58c', '#6f5b48', '#c9b79c'][i % 4], roughness: 1, flatShading: true }));
      m.position.set(x, y, 0); m.scale.z = .45; m.rotation.z = rr() * 3; scene.add(m) }
    for (let i = 0; i < 14; i++) { const x = -8 + rr() * 16; if (Math.abs(x) < HW + .2) continue; const g = new THREE.Group(); let px = 0, py = 0;
      for (let k = 0; k < 4; k++) { const len = .25 + rr() * .3, an = -Math.PI / 2 + (rr() - .5) * 1.2; const seg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .025, len, 5), mat('#5a3d26'));
        seg.position.set(px + Math.cos(an) * len / 2, py + Math.sin(an) * len / 2, 0); seg.rotation.z = an - Math.PI / 2; g.add(seg); px += Math.cos(an) * len; py += Math.sin(an) * len }
      g.position.set(x, -.12, .005); scene.add(g) } }
  // the shallow, leaning post of the hook, in a shallow hole of loose dirt
  fillDeep = box(2 * HW, -1 - GB, HW, SUB, 0, (GB - 1) / 2, -HW / 2, { edge: '#3a2a1c', edgeA: .25, own: true }); scene.add(fillDeep);
  fillLoose = box(2 * HW, .9, HW, LOOSE, 0, -.55, -HW / 2, { edge: '#3a2a1c', edgeA: .25, own: true }); scene.add(fillLoose);
  badPost = new THREE.Group(); const bp = box(PW, 8, PW, WOOD, 0, 3, 0, { edge: '#5a4026', edgeA: .6, own: true }); badPost.add(bp); scene.add(badPost);
  // frost layer painted on the cut face
  for (const [a, b] of [[-9, -HW], [HW, 9]]) { const f = box(b - a, -FROST, .02, '#eef9ff', (a + b) / 2, FROST / 2, .02, { edge: null, own: true }); frost.push(f); scene.add(f) }
  frostHole = box(2 * HW, -FROST, .02, '#eef9ff', 0, FROST / 2, .02, { edge: null, own: true }); scene.add(frostHole);
  // gravel
  let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const s = .055 + r() * .05; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), new THREE.MeshStandardMaterial({ color: ['#9a9893', '#b5b1a8', '#7f7c77', '#c4c0b6'][i % 4], roughness: .9, flatShading: true, transparent: true }));
    m.position.set(-HW + .06 + r() * (2 * HW - .12), GB + .05 + (i / 90) * .42, -HW + .05 + r() * (HW - .02)); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; m.userData.y = m.position.y; m.userData.i = i; stones.push(m); scene.add(m) }
  // the good post, a level, braces, concrete, sloped cap, puddle
  goodPost = box(PW, PT - PB, PW, WOOD, 0, (PT + PB) / 2, 0, { edge: '#5a4026', edgeA: .6, own: true }); scene.add(goodPost);
  level = new THREE.Group(); level.add(box(.1, 2.2, .26, '#f2c21b', 0, 0, 0, { edge: '#3b2f22', edgeA: .7 }));
  const vial = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .3, 10), new THREE.MeshStandardMaterial({ color: '#9fe36b', emissive: '#4a8a1a', emissiveIntensity: .4 })); vial.position.set(.06, .4, 0); vial.rotation.x = Math.PI / 2; level.add(vial); scene.add(level);
  for (const s of [-1, 1]) { const g = new THREE.Group(); const len = Math.hypot(2.5, 3.2); const b = box(.13, len, .29, '#d8b27a', 0, len / 2, 0, { edge: '#5a4026', edgeA: .6 }); g.add(b);
    g.position.set(s * 2.65, .05, -.1); g.rotation.z = s * Math.atan2(2.5, 3.2); g.userData.s = s; braces.push(g); scene.add(g);
    const st = box(.12, 1, .12, '#d8b27a', s * 2.85, .3, -.1, { edge: '#5a4026', edgeA: .6 }); g.userData.stake = st; scene.add(st) }
  conc = box(2 * HW, -PB, HW, CON, 0, PB / 2, -HW / 2, { edge: '#6c6a64', edgeA: .5, own: true }); scene.add(conc);
  { const g = new THREE.CylinderGeometry(.24, (HW + .2) * 1.414, .34, 4); g.rotateY(Math.PI / 4); g.translate(0, .17, 0);
    cap = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: CON, roughness: .9, flatShading: true, side: THREE.DoubleSide, clippingPlanes: clipFront, transparent: true })); cap.castShadow = cap.receiveShadow = true; scene.add(cap) }
  { const sh = new THREE.Shape([new THREE.Vector2(-HW - .2, 0), new THREE.Vector2(HW + .2, 0), new THREE.Vector2(.17, .34), new THREE.Vector2(-.17, .34)]);
    capFace = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: '#a9a69e', roughness: .95, side: THREE.DoubleSide })); capFace.position.z = .002; scene.add(capFace) }
  puddle = new THREE.Mesh(new THREE.CircleGeometry(.62, 28), new THREE.MeshStandardMaterial({ color: '#5aa9e6', roughness: .15, metalness: .1, transparent: true, opacity: .85, clippingPlanes: clipFront })); puddle.rotation.x = -Math.PI / 2; puddle.position.y = .035; scene.add(puddle);
  // finished fence for the payoff
  for (const x of [-6.5, 6.5]) { const p = box(PW, PT, PW, WOOD, x, PT / 2, -.3, { edge: '#5a4026', edgeA: .6, own: true }); p.userData.k = 0; fence.push(p); scene.add(p) }
  for (const y of [1, 4.4]) for (const s of [-1, 1]) { const rl = box(6.5, .29, .13, '#c49862', s * 3.25, y, -.52, { edge: '#5a4026', edgeA: .6, own: true }); rl.userData.k = 1; fence.push(rl); scene.add(rl) }
  for (let i = 0; i < 22; i++) { const x = -6.3 + i * .6; if (Math.abs(x) < .3) continue; const pk = box(.48, 5.2, .06, '#dcb882', x, 2.75, -.62, { edge: '#6b4c2c', edgeA: .55, own: true }); pk.userData.k = 2 + Math.abs(x) / 6.5; fence.push(pk); scene.add(pk) }

  const O = orbit, C = .001;
  setCam([
    O(0, 14, 9, 14.5, [0, 1.6, 0], 44),
    O(Wd(0, 6), -8, 5, 11.5, [0, .8, 0], 44, 1.4),
    O(L(1) + .1, 8, 6, 13, [0, .2, 0], 44, C),
    O(Wd(1, 6), 20, 8, 11, [.3, -.4, 0], 44, 1.6),
    O(L(2) + .05, 0, 3, 19.5, [0, 1.3, 0], 44, C),
    O(Wd(2, 5), 12, 2, 15, [0, .2, 0], 44, 1.4),
    O(L(3) + .05, -10, 6, 11, [-.4, -1.6, 0], 44, C),
    O(Wd(3, 8), -6, 10, 10, [0, -1.9, 0], 44, 1.5),
    O(L(4) + .05, 14, 34, 6, [0, -.8, -.1], 44, C),
    O(L(5) + .05, 14, 14, 6.5, [0, -2.6, 0], 44, C),
    O(L(6) + .05, -10, 6, 7.5, [0, -3.1, 0], 44, C),
    O(L(7) + .05, 30, 10, 14, [0, 1.6, 0], 44, C),
    O(Wd(7, 9), 58, 12, 11, [0, 2.2, 0], 44, 1.3),
    O(L(8) + .05, -24, 14, 17, [0, 1.6, -.3], 44, C),
    O(L(9) + .05, 18, 18, 8, [0, -.9, 0], 44, C),
    O(Wd(9, 5), 24, 26, 5.5, [0, -.1, 0], 44, 1.4),
    O(L(10) + .05, 30, 34, 4.2, [0, .15, -.2], 44, C),
    O(L(11) + .05, 0, 6, 18, [0, 1.4, 0], 44, C),
    O(Wd(11, 2), -14, 8, 14, [0, 1, 0], 44, 1.6),
    O(L(12) + .05, 28, 14, 22, [0, 2.2, -.6], 44, C),
    O(L(13) + .05, -20, 8, 19, [0, 2.4, -.6], 44, C),
    { ...O(E(13) + 1.2, -32, 10, 23, [0, 2.3, -.6], 44, 3), push: 0 },
  ]);
}

export function update(t) {
  // hook: shallow post leans; frost heave shoves it further
  const heave = ease(prog(t, Wd(1, 3), 1.4)), gone = ease(prog(t, L(2) - .25, .3));
  const creak = ease(prog(t, 0, 2.6)); badPost.position.y = .38 * heave; badPost.rotation.z = -(.06 + .09 * creak + .12 * heave + .012 * Math.sin(t * 7) * (1 - creak)); setOpacity(badPost, 1 - gone);
  // digging the deep hole: loose dirt, then the soil under it, disappear top-down
  const dig = prog(t, L(2) - .2, .55), dig2 = prog(t, L(2) + .1, .6);
  setOpacity(fillLoose, 1 - ease(dig)); fillLoose.scale.y = Math.max(.001, 1 - ease(dig)); fillLoose.position.y = -.1 - .9 * fillLoose.scale.y / 2;
  const sy = Math.max(.001, 1 - ease(dig2)); fillDeep.scale.y = sy; fillDeep.position.y = GB + (-1 - GB) * sy / 2; setOpacity(fillDeep, dig2 < 1 ? 1 : 0);
  // frost: on during the heave and again at the frost-line line
  const fa = (t > L(1) && t < L(2)) ? .8 * ease(prog(t, L(1) + .1, .5)) * (1 - ease(prog(t, L(2) - .3, .3))) : (t > L(3) && t < L(4)) ? .6 * ease(prog(t, L(3) + .1, .4)) * (1 - ease(prog(t, E(3) + .1, .25))) : 0;
  frost.forEach(f => setOpacity(f, fa)); setOpacity(frostHole, t < L(2) ? fa : 0);
  // gravel pours in
  stones.forEach(s => { const ti = Wd(5, 2) + s.userData.i * .012; const u = easeOut(prog(t, ti, .45)); s.position.y = s.userData.y + (1 - u) * 3.2; setOpacity(s, clamp(prog(t, ti, .08))) });
  // the post: ghost while measuring, then drops onto the gravel
  const drop = prog(t, L(7) - .2, .55); let pa = 0;
  if (t > L(2) + .3 && t < L(7) - .2) pa = (t > L(4) && t < L(5) ? .15 : .42) * clamp(prog(t, L(2) + .3, .4)); if (t >= L(7) - .2) pa = clamp(drop * 4);
  goodPost.position.y = (PT + PB) / 2 + (1 - easeOut(drop)) * 4 * (t >= L(7) - .2 ? 1 : 0); setOpacity(goodPost, pa);
  // the level checks the front face, then the side face
  const lv = t > Wd(7, 3) && t < L(8) + .2, side = ease(prog(t, Wd(7, 10) - .1, .45));
  level.visible = lv; const lin = back(prog(t, Wd(7, 3), .3));
  level.position.set(lerp(0, PW / 2 + .07, side), 2.4, lerp(PW / 2 + .15, 0, side)); level.rotation.y = side * Math.PI / 2; level.scale.setScalar(Math.max(.01, Math.min(lin, 1.08)));
  // braces grow on, come off before the payoff
  braces.forEach(g => { const k = back(prog(t, Wd(8, 1), .35)); const off = t > L(12) - .1 ? 1 - ease(prog(t, L(12) - .1, .3)) : 1; g.scale.set(1, Math.max(.001, Math.min(k, 1.05) * off), 1); g.visible = t > Wd(8, 1);
    g.userData.stake.visible = t > Wd(8, 1) && t < L(12) + .2 });
  // concrete fills, then the cap: sloped, flattened to show the puddle, sloped again
  const cf = ease(prog(t, L(9) + .1, 1.3)); conc.scale.y = Math.max(.001, cf); conc.position.y = PB + (-PB) * conc.scale.y / 2; setOpacity(conc, t > L(9) + .1 ? 1 : 0);
  let ch = ease(prog(t, Wd(9, 5), .7)); if (t > L(10) - .1) ch = lerp(.12, 1, ease(prog(t, Wd(10, 8), .5))) * 1 + (t < L(10) + .2 ? (1 - ease(prog(t, L(10) - .1, .3))) * (1 - .12) : 0);
  cap.scale.y = Math.max(.001, ch); cap.visible = t > Wd(9, 5); capFace.scale.y = cap.scale.y; capFace.visible = cap.visible;
  const pdl = (t > L(10) + .2 && t < Wd(10, 8) + .3) ? ease(prog(t, L(10) + .3, .5)) * (1 - ease(prog(t, Wd(10, 8), .3))) : 0; puddle.material.opacity = .85 * pdl; puddle.visible = pdl > .01; puddle.scale.setScalar(.6 + .4 * pdl);
  // finished fence
  fence.forEach(f => { const ti = L(12) + .1 + f.userData.k * .25; setOpacity(f, clamp(prog(t, ti, .2))); const k = back(prog(t, ti, .3)); f.scale.y = Math.max(.001, Math.min(k, 1.04)) });
}

function drops(t, t0, t1, fn, n = 14) { // little blue water drops along parametric paths fn(i,u) -> [x,y,z]
  if (t < t0 || t > t1) return; const c = document.getElementById('out').getContext('2d'); const fade = 1 - ease(prog(t, t1 - .3, .3));
  for (let i = 0; i < n; i++) { const u = ((t - t0) * .8 + i / n) % 1; const q = project(fn(i, u)); const a = Math.sin(u * Math.PI) * fade;
    c.save(); c.globalAlpha = a; c.fillStyle = '#3a9cf0'; c.strokeStyle = '#0b3c6e'; c.lineWidth = 4; c.beginPath(); c.ellipse(q.x, q.y, 11, 15, 0, 0, 7); c.fill(); c.stroke(); c.restore() } }

function flakes(t, t0, t1) {
  if (t < t0 || t > t1) return; const c = document.getElementById('out').getContext('2d'); const k = ease(prog(t, t0, .4)) * (1 - ease(prog(t, t1 - .3, .3)));
  [[-3.4, -.6], [-2.2, -1.5], [-1.1, -.4], [1.3, -1.6], [2.6, -1.1], [3.6, -.4], [-3.8, -1.6]].forEach(([x, y], i) => { const q = project([x, y, .05]); const r = 22 + (i % 3) * 6;
    c.save(); c.globalAlpha = k; c.translate(q.x, q.y); c.rotate(t * .6 + i); c.lineCap = 'round';
    for (const [w, col] of [[11, '#0b3c6e'], [5, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3, ex = Math.cos(an) * r, ey = Math.sin(an) * r; c.moveTo(0, 0); c.lineTo(ex, ey);
        c.moveTo(ex * .6, ey * .6); c.lineTo(ex * .6 + Math.cos(an + .8) * r * .35, ey * .6 + Math.sin(an + .8) * r * .35); c.moveTo(ex * .6, ey * .6); c.lineTo(ex * .6 + Math.cos(an - .8) * r * .35, ey * .6 + Math.sin(an - .8) * r * .35) } c.stroke() }
    c.restore() }) }

function arrows(t, t0, t1, pts) {
  if (t < t0 || t > t1) return; const c = document.getElementById('out').getContext('2d'); const k = ease(prog(t, t0, .3)) * (1 - ease(prog(t, t1 - .3, .3)));
  for (const p of pts) { const q = project(p); const bob = Math.sin((t - t0) * 9) * 8;
    c.save(); c.globalAlpha = k; c.translate(q.x, q.y + bob); c.fillStyle = '#e8f7ff'; c.strokeStyle = '#0b3c6e'; c.lineWidth = 6; c.beginPath();
    c.moveTo(0, -46); c.lineTo(30, -6); c.lineTo(11, -6); c.lineTo(11, 34); c.lineTo(-11, 34); c.lineTo(-11, -6); c.lineTo(-30, -6); c.closePath(); c.fill(); c.stroke(); c.restore() } }

export function overlay(t) {
  // hook
  chip(t, 'LEANING *AGAIN?*', -1, L(1) - .1, [W / 2, H * .35], { px: 80, tilt: -.03 });
  label(t, 'only 1 ft deep', [0, -1, .3], -1, L(1) + .2, { dy: 120, px: 46 });
  chip(t, '*FROST HEAVE*', Wd(1, 2), E(1) + .2, [W / 2, H * .35], { px: 72 });
  flakes(t, L(1) + .2, L(2) - .2);
  label(t, 'FROZEN GROUND', [1.1, -.6, .05], L(1) + .4, L(2) - .2, { dy: -120, px: 44 });
  arrows(t, Wd(1, 3), E(1) + .2, [[-.5, -1.7, .2], [.5, -1.7, .2], [-1.6, -1.2, .2], [1.6, -1.2, .2]]);
  // fix 1: depth
  chip(t, 'FIX *1* · bury *⅓*', L(2) + .1, E(2) + .3, [W / 2, H * .72], { px: 70 });
  dim(t, [-.95, PB, .3], [-.95, 0, .3], '⅓ in ground', Wd(2, 5), E(2) + .3, { px: 44 });
  dim(t, [.95, 0, .3], [.95, PT, .3], '⅔ above', Wd(2, 6), E(2) + .3, { px: 44 });
  label(t, 'your post', [0, 4.2, .15], L(2) + .5, E(2) + .3, { dy: -80, px: 42 });
  path(t, [[-5, FROST, .06], [5, FROST, .06]], L(3) + .3, .7, E(3) + .1, { color: '#7fd0ff', w: 10 });
  label(t, 'FROST LINE', [-1.3, FROST, .06], L(3) + .6, E(3) + .1, { dy: -110, px: 46 });
  label(t, 'post goes below ✓', [0, PB, .2], Wd(3, 5), E(3) + .1, { dy: 130, px: 44 });
  chip(t, 'ask your *building office*', Wd(3, 8), E(3) + .2, [W / 2, H * .3], { px: 58 });
  // fix 2: width
  chip(t, 'FIX *2* · hole *3×* post', L(4) + .1, E(4) + .3, [W / 2, H * .7], { px: 64 });
  dim(t, [-HW, .06, .08], [HW, .06, .08], '3×', Wd(4, 6), E(4) + .3, { px: 46 });
  // fix 3: gravel + drainage
  chip(t, 'FIX *3* · *6 in.* gravel', L(5) + .1, E(5) + .3, [W / 2, H * .7], { px: 64 });
  dim(t, [HW + .3, GB, .1], [HW + .3, PB, .1], '6 in', Wd(5, 4), E(6) + .2, { px: 42 });
  drops(t, L(6), E(6) + .4, (i, u) => { const x0 = -.35 + (i % 7) * .11; return [x0 + (i % 2 ? 1 : -1) * u * .5, GB + .45 - u * 1.4, .12] }, 14);
  chip(t, 'water *drains down*', Wd(6, 1), E(6) + .3, [W / 2, H * .7], { px: 62 });
  // fix 4: plumb
  chip(t, 'FIX *4* · *plumb* on 2 sides', L(7) + .1, E(7) + .3, [W / 2, H * .7], { px: 58 });
  label(t, 'SIDE 1 ✓', [0, 3.6, PW / 2 + .15], Wd(7, 5), Wd(7, 10) + .2, { dy: -100, px: 44 });
  label(t, 'SIDE 2 ✓', [PW / 2 + .1, 3.6, 0], Wd(7, 11) + .2, E(7) + .5, { dy: -100, px: 44 });
  chip(t, '*brace it* till it sets', Wd(8, 1), E(8) + .3, [W / 2, H * .7], { px: 62 });
  // fix 5: sloped top
  chip(t, 'FIX *5* · *slope* the top', L(9) + .1, E(9) + .3, [W / 2, H * .7], { px: 62 });
  chip(t, 'flat top = *puddle* ✗', L(10) + .3, Wd(10, 8) - .1, [W / 2, H * .66], { px: 62 });
  chip(t, 'slope = *dry post* ✓', Wd(10, 8) + .1, E(10) + .4, [W / 2, H * .66], { px: 62 });
  drops(t, Wd(10, 8) + .2, E(10) + .5, (i, u) => { const a = i / 14 * Math.PI * 2 * 0 + (i % 2 ? 1 : -1); const s = (i % 7) / 7; return [a * (.2 + u * .7), .36 - u * .36 + (1 - u) * .0, .1 - s * .5] }, 14);
  // recap
  card(t, L(11) - .05, E(11) + .5, { badge: 'POSTS THAT STAY STRAIGHT', rows: ['✓ *Deep* — ⅓ in the ground', '✓ *Wide* — 3× the post', '✓ *Gravel* — 6 in. base', '✓ *Plumb* — 2 sides', '✓ *Sloped* concrete top'].map((s, i) => ({ s, lag: i ? Wd(11, i) - Wd(11, i - 1) : 0 })), y: H * .5, px: 56, wMax: W * .9 });
  chip(t, 'FOLLOW *@hardhat9956*', L(13), E(13) + 1.6, [W / 2, H * .7], { px: 62 });
}

export function sfx() {
  const ev = [], add = (t, name, g) => ev.push({ t, name, g });
  [L(1) + .1, L(2) + .05, L(3) + .05, L(4) + .05, L(5) + .05, L(6) + .05, L(7) + .05, L(8) + .05, L(9) + .05, L(10) + .05, L(11) + .05, L(12) + .05].forEach(t => add(t, 'whoosh', .28));
  [.05, Wd(1, 2), L(2) + .1, Wd(3, 8), L(4) + .1, L(5) + .1, Wd(6, 1), L(7) + .1, Wd(8, 1), L(9) + .1, L(10) + .3, Wd(10, 8) + .1, L(13)].forEach(t => add(t, 'pop', .35));
  add(L(7) + .35, 'thud', .55); add(2.4, 'thud', .3); add(Wd(1, 3) + .2, 'thud', .3);
  for (let i = 0; i < 10; i++) add(Wd(5, 2) + .35 + i * .1, 'tick', .25);
  for (let i = 0; i < 5; i++) add(Wd(11, i), 'tick', .45);
  return ev;
}
