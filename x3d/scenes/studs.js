// "How to find a stud without a stud finder" — painted wall with x-ray view of the framing (units: feet)
import { THREE, scene, ground, sun, mat, box, setOpacity, setCam, orbit, chip, label, dim, path, card, project, prog, ease, back, easeOut, clamp, lerp, W, H } from '../engine.js';

const WOOD = '#d4ad74', PAINT = '#e8e1d3';
let T; const L = i => T.lines[i].t0, E = i => T.lines[i].t1;
const Wd = (i, n) => { const w = T.lines[i].words; return (w[Math.min(n, w.length - 1)] || {}).t ?? L(i) };
const XS = [-5.94, ...[1, 2, 3, 4, 5, 6, 7, 8].map(k => -6 + k * 16 / 12), 5.94];   // stud centres
const MAGX = XS[7], OUTX = XS[3];
let wall, magnet, nail, frame, studs = [];

export function build(timing) {
  T = timing; ground.visible = false; sun.position.set(6, 24, 30);
  // floor, side wall, ceiling
  const fl = box(16, .1, 14, '#c79b6a', 0, -.05, 6.5, { edge: null }); scene.add(fl);
  for (let i = 0; i < 22; i++) scene.add(box(16, .005, .015, '#8e6a44', 0, .002, -.2 + i * .62, { edge: null }));
  const side = box(.1, 8, 14, '#ddd5c6', -6.05, 4, 6.8, { edge: null }); scene.add(side);
  const ceil = box(16, .1, 14, '#f1ede6', 0, 8.05, 6.5, { edge: null }); ceil.userData.mesh.castShadow = false; scene.add(ceil);
  // framing behind the drywall
  XS.forEach(x => { const s = box(.125, 7.625, .29, WOOD, x, .125 + 7.625 / 2, -.185, { edge: '#6b4c2c', edgeA: .5, own: true }); studs.push(s); scene.add(s) });
  for (const y of [.0625, 7.8125, 7.9375]) scene.add(box(12, .125, .29, WOOD, 0, y, -.185, { edge: '#6b4c2c', edgeA: .5 }));
  scene.add(box(12, 8, .04, '#cfc8bb', 0, 4, -.35, { edge: null }));
  { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f2a3b6'; g.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 40; i++) { g.strokeStyle = i % 2 ? 'rgba(200,90,120,.35)' : 'rgba(255,220,230,.5)'; g.lineWidth = 2; g.beginPath(); const y = i * 6.4; g.moveTo(0, y); g.bezierCurveTo(20, y + 6, 44, y - 6, 64, y + 3); g.stroke() }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 3);
    for (let i = 0; i < XS.length - 1; i++) { const a = XS[i] + .0625, b = XS[i + 1] - .0625; const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, 7.6, .2), new THREE.MeshStandardMaterial({ map: tx, roughness: 1 })); m.position.set((a + b) / 2, 4, -.21); scene.add(m) } }
  // electrical box nailed to the side of a stud, its cover plate on the wall
  scene.add(box(.17, .3, .24, '#2f6fd6', OUTX + .0625 + .085, 1.33, -.16, { edge: '#123a7a', edgeA: .8 }));
  scene.add(box(.23, .38, .02, '#f7f6f2', OUTX + .0625 + .085, 1.33, .01, { edge: '#9a968c', edgeA: .9 }));
  for (const dy of [-.07, .07]) scene.add(box(.07, .1, .015, '#d9d5cc', OUTX + .0625 + .085, 1.33 + dy, .028, { edge: '#77736a', edgeA: .9 }));
  // drywall (paintable, goes see-through for the x-ray)
  wall = box(12, 8, .04, PAINT, 0, 4, -.02, { edge: null, own: true }); wall.userData.mesh.material.roughness = .95; scene.add(wall);
  // baseboard with its nail holes
  scene.add(box(12, .42, .06, '#fbfaf6', 0, .21, .03, { edge: '#a9a59b', edgeA: .7 }));
  XS.slice(1, -1).forEach(x => { const d = new THREE.Mesh(new THREE.CircleGeometry(.022, 10), mat('#4a4038')); d.position.set(x, .27, .062); scene.add(d) });
  // a plant for depth
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.42, .32, .8, 16), mat('#c96a3d')); pot.position.set(4.9, .4, 1.1); pot.castShadow = true; scene.add(pot);
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.42 - i * .02, 0), mat(['#4f9a3a', '#5aa843', '#3f7f2e'][i % 3], { flatShading: true })); b.position.set(4.9 + Math.sin(i * 2.4) * .35, 1.2 + i * .22, 1.1 + Math.cos(i * 2.4) * .3); b.castShadow = true; scene.add(b) } }
  // magnet
  magnet = new THREE.Group(); magnet.scale.setScalar(1.6); magnet.add(box(.22, .32, .1, '#d8312a', 0, 0, .05, { edge: '#5a0f0b', edgeA: .8 }));
  magnet.add(box(.22, .06, .101, '#c9ccd1', 0, -.13, .05, { edge: null })); scene.add(magnet);
  // test nail
  nail = new THREE.Group(); nail.scale.setScalar(2.2); const shank = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .3, 8), mat('#9ea3aa', { metalness: .7, roughness: .35 })); shank.rotation.x = Math.PI / 2; shank.position.z = .15; nail.add(shank);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .015, 12), mat('#9ea3aa', { metalness: .7, roughness: .35 })); head.rotation.x = Math.PI / 2; head.position.z = .3; nail.add(head); scene.add(nail);
  // the picture for the payoff
  frame = new THREE.Group(); frame.add(box(2.2, 1.6, .08, '#2b2b2b', 0, 0, .06, { edge: null }));
  const art = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, '#f6b26b'); gr.addColorStop(.55, '#f9d9a0'); gr.addColorStop(.56, '#4c7a4c'); gr.addColorStop(1, '#2f5532'); g.fillStyle = gr; g.fillRect(0, 0, 256, 180);
    g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(170, 80, 22, 0, 7); g.fill(); g.fillStyle = '#3d6a3d'; g.beginPath(); g.moveTo(0, 110); g.lineTo(70, 70); g.lineTo(140, 112); g.closePath(); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t })();
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), new THREE.MeshStandardMaterial({ map: art, roughness: .8 })); pic.position.z = .101; frame.add(pic); scene.add(frame);

  const O = orbit, C = .001;
  setCam([
    O(0, 16, 6, 14, [-.3, 4, 0], 44),
    O(Wd(0, 5), -6, 4, 12, [0, 3.8, 0], 44, 1.3),
    O(L(1) + .05, 12, 6, 5, [OUTX + .1, 1.5, 0], 44, C),
    O(L(2) + .05, -22, 6, 5.2, [OUTX + .1, 1.6, 0], 44, C),
    O(L(3) + .05, 24, 4, 9.5, [-4.5, 3.2, 0], 44, C),
    O(L(4) + .05, 8, 4, 11, [-3.4, 3, 0], 44, 1.6),
    O(L(5) + .05, 16, 14, 6.5, [-3.3, .8, 0], 44, C),
    O(Wd(5, 6), -12, 12, 6.5, [-2.6, 1, 0], 44, 1.5),
    O(L(6) + .05, -26, 4, 7, [MAGX + .2, 3.3, 0], 44, C),
    O(L(7) + .05, 8, 3, 11.5, [MAGX - .4, 4, 0], 44, C),
    O(L(8) + .05, 24, 2, 8.5, [MAGX - .2, 3.4, 0], 44, C),
    O(L(9) + .05, 40, 8, 4.2, [MAGX, 4.7, 0], 44, C),
    O(Wd(9, 5), 30, 6, 2.6, [MAGX, 5, 0], 44, 1.2),
    O(L(10) + .05, 0, 5, 15, [0, 4, 0], 44, C),
    O(Wd(10, 3), -14, 6, 12, [.5, 4, 0], 44, 1.8),
    O(L(11) + .05, 16, 4, 8, [MAGX - .3, 4.6, 0], 44, C),
    O(L(12) + .05, -10, 5, 12, [1.5, 4, 0], 44, C),
    { ...O(E(12) + 1.4, 6, 5, 14, [1, 4, 0], 44, 2.4), push: 0 },
  ]);
}

function xray(t) { // 0 = painted wall, 1 = see the framing
  const on = (a, b, fi = .45, fo = .35) => t > a && t < b + fo ? ease(prog(t, a, fi)) * (1 - ease(prog(t, b, fo))) : 0;
  return Math.max(on(Wd(0, 5), E(0) + .1), on(Wd(2, 2), E(2)), on(L(3) + .3, E(4)), on(Wd(5, 7), E(5)), on(Wd(7, 6), E(7)), on(Wd(10, 0), E(10)), .45 * on(Wd(8, 3) + .3, E(8)), .55 * on(Wd(9, 6) + .45, E(9)));
}

export function update(t) {
  const x = xray(t); setOpacity(wall, 1 - .74 * x);
  studs.forEach((s, i) => { const glow = (t > Wd(1, 9) && t < E(2) && i === 3) || (t > Wd(7, 6) && t < E(7) && i === 7); s.userData.mesh.material.emissive?.set(glow ? '#6b4a10' : '#000000') });
  // magnet slides in from the right, sticks on the stud
  const mIn = t > L(6) && t < L(8); magnet.visible = mIn;
  const sl = ease(prog(t, Wd(6, 3), 1.4)); magnet.position.set(lerp(MAGX + .9, MAGX, sl) + (sl < 1 ? .02 * Math.sin(t * 30) : 0), 3.6, 0);
  // test nail goes in
  const nIn = prog(t, Wd(9, 6), .4); nail.visible = t > L(9) && t < L(11) + .4; nail.position.set(MAGX, 5, lerp(.35, 0, ease(nIn)) - .12 + (1 - clamp(prog(t, L(9), .4))) * .6);
  // picture hangs on the stud
  const fr = back(prog(t, L(11) + .3, .45)); frame.visible = t > L(11) + .3 || t < L(1); if (t < L(1)) { frame.position.set(-.4, 4.1 + .08 * Math.sin(t * 2.4), 1.6); frame.rotation.z = .06 * Math.sin(t * 1.7) } else { frame.position.set(MAGX, 4.35 + (1 - Math.min(fr, 1)) * .8, 0); frame.rotation.z = .05 * Math.sin(t * 4) * (1 - ease(prog(t, L(11) + .3, 1.6))) }
}

function rings(t, p, t0, t1, word, good) {
  if (t < t0 || t > t1) return; const c = document.getElementById('out').getContext('2d'); const q = project(p);
  for (let k = 0; k < 3; k++) { const u = ((t - t0) * 1.6 + k / 3) % 1; c.save(); c.globalAlpha = (1 - u) * .9; c.strokeStyle = good ? '#ffc21a' : '#ffffff'; c.lineWidth = 9; c.beginPath(); c.arc(q.x, q.y, 30 + u * 120, 0, 7); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 36 + u * 120, 0, 7); c.stroke(); c.restore() }
  label(t, word, p, t0, t1, { dy: 190, px: 50 }) }

function dots(t, t0, t1) { // drywall screws lighting up up the stud line
  if (t < t0 || t > t1 + .3) return; const c = document.getElementById('out').getContext('2d'); const ko = 1 - ease(prog(t, t1, .3));
  for (let k = 0; k < 8; k++) { const y = .5 + k; const a = clamp(prog(t, t0 + Math.abs(y - 3.6) * .12, .15)) * ko; if (a <= 0) continue; const q = project([MAGX, y, .01]);
    c.save(); c.globalAlpha = a; c.fillStyle = '#ffc21a'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.arc(q.x, q.y, 15, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.moveTo(q.x - 8, q.y); c.lineTo(q.x + 8, q.y); c.moveTo(q.x, q.y - 8); c.lineTo(q.x, q.y + 8); c.stroke(); c.restore() } }

export function overlay(t) {
  label(t, 'where do I hang this?', [-.4, 3.3, 1.6], -1, L(1) - .2, { dy: 120, px: 48 });
  chip(t, 'NO STUD FINDER?', -1, Wd(0, 5) - .1, [W / 2, H * .34], { px: 78, tilt: -.03 });
  chip(t, 'they\'re *right there*', Wd(0, 5) + .2, E(0) + .3, [W / 2, H * .34], { px: 70 });
  // tip 1: outlets
  chip(t, 'TIP *1* · outlets', L(1) + .05, E(1) + .2, [W / 2, H * .3], { px: 70 });
  label(t, 'box nailed to stud', [OUTX + .06, 1.55, -.1], Wd(2, 2), E(2) + .2, { dy: -150, px: 44 });
  chip(t, 'stud is *left or right*', Wd(2, 6), E(2) + .3, [W / 2, H * .3], { px: 64 });
  // tip 2: 16 in. on centre
  chip(t, 'TIP *2* · *16 in.* apart', L(3) + .05, E(3) + .2, [W / 2, H * .3], { px: 66 });
  dim(t, [-6, 3.2, .05], [XS[1], 3.2, .05], '16 in', Wd(3, 7), E(4) + .2, { px: 46 });
  dim(t, [XS[1], 2.6, .05], [XS[2], 2.6, .05], '32', Wd(4, 4), E(4) + .2, { px: 44 });
  dim(t, [XS[2], 2.0, .05], [XS[3], 2.0, .05], '48', Wd(4, 6), E(4) + .2, { px: 44 });
  label(t, 'CORNER', [-5.95, 2.2, .05], L(3) + .4, E(3) + .2, { dy: -110, px: 44 });
  // tip 3: baseboard nails
  chip(t, 'TIP *3* · baseboard nails', L(5) + .05, E(5) + .2, [W / 2, H * .3], { px: 62 });
  { const c = document.getElementById('out').getContext('2d'); if (t > Wd(5, 5) && t < E(5) + .3) XS.slice(1, 5).forEach((x, i) => { const k = back(prog(t, Wd(5, 5) + i * .15, .3)) * (1 - ease(prog(t, E(5), .3))); if (k <= .01) return; const q = project([x, .27, .07]);
    c.save(); c.translate(q.x, q.y); c.scale(k, k); for (const [w, col] of [[14, '#111'], [7, '#ffc21a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke() } c.restore() }) }
  label(t, 'nail = stud', [XS[2], .3, .07], Wd(5, 7), E(5) + .2, { dy: -170, px: 46 });
  // tip 4: magnet
  chip(t, 'TIP *4* · magnet', L(6) + .05, E(6) + .2, [W / 2, H * .3], { px: 70 });
  label(t, 'CLICK!', [MAGX, 3.8, .1], Wd(6, 3) + 1.4, E(6) + .2, { dy: -140, px: 54 });
  dots(t, L(7) + .1, E(7) + .2);
  chip(t, 'line of screws = *stud*', Wd(7, 6), E(7) + .3, [W / 2, H * .3], { px: 64 });
  // tip 5: knock
  chip(t, 'TIP *5* · knock', L(8) + .05, E(8) + .2, [W / 2, H * .3], { px: 70 });
  rings(t, [MAGX - .67, 3.6, .02], Wd(8, 2), Wd(8, 7), 'HOLLOW', false);
  rings(t, [MAGX, 3.6, .02], Wd(8, 8), E(8) + .4, 'THUD ✓', true);
  chip(t, 'test with a *small nail*', L(9) + .05, E(9) + .3, [W / 2, H * .3], { px: 64 });
  label(t, 'hits wood ✓', [MAGX, 5, .05], Wd(9, 6) + .4, E(9) + .3, { dy: -150, px: 46 });
  // recap + follow
  card(t, L(10) - .05, E(10) + .5, { badge: 'FIND A STUD', rows: ['✓ *Outlets* — stud beside the box', '✓ *16 in.* from the corner', '✓ *Baseboard* nail holes', '✓ *Magnet* on the screws', '✓ *Knock* for a dull thud'].map((s, i) => ({ s, lag: i ? Wd(10, [0, 1, 3, 4, 5][i]) - Wd(10, [0, 1, 3, 4, 5][i - 1]) : 0 })), y: H * .55, px: 54, wMax: W * .92 });
  chip(t, 'FOLLOW *@hardhat9956*', L(12), E(12) + 1.6, [W / 2, H * .3], { px: 62 });
}

export function sfx() {
  const ev = [], add = (t, name, g) => ev.push({ t, name, g });
  for (let i = 1; i <= 12; i++) add(L(i) + .05, 'whoosh', .26);
  [Wd(0, 5) + .2, L(1) + .05, Wd(2, 6), L(3) + .05, L(5) + .05, L(6) + .05, Wd(7, 6), L(8) + .05, Wd(9, 4), L(12)].forEach(t => add(t, 'pop', .35));
  add(Wd(3, 7), 'tick', .4); add(Wd(4, 4), 'tick', .4); add(Wd(4, 6), 'tick', .4);
  add(Wd(6, 3) + 1.4, 'tick', .7);
  for (let k = 0; k < 8; k++) add(L(7) + .1 + Math.abs(.5 + k - 3.6) * .12, 'tick', .25);
  add(Wd(8, 2), 'tick', .5); add(Wd(8, 2) + .18, 'tick', .5); add(Wd(8, 8), 'thud', .6); add(Wd(8, 8) + .2, 'thud', .6);
  add(Wd(9, 6) + .35, 'thud', .4); add(L(11) + .6, 'thud', .45);
  for (const i of [0, 1, 3, 4, 5]) add(Wd(10, i), 'tick', .45);
  return ev;
}
