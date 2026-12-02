// "5 secrets your tape measure is hiding" — a tape stretched on a 2x4 (units: inches)
import { THREE, scene, renderer, ground, mat, box, setOpacity, setCam, orbit, chip, label, dim, card, project, prog, ease, back, easeOut, clamp, lerp, W, H } from '../engine.js';

const YEL = '#f5c400', LEN = 30;
let T; const L = i => T.lines[i].t0, E = i => T.lines[i].t1;
const Wd = (i, n) => { const w = T.lines[i].words; return (w[Math.min(n, w.length - 1)] || {}).t ?? L(i) };
let hook, blade, studs = [], joists = [], nailG;

function bladeTex() {
  const PX = 200, c = document.createElement('canvas'); c.width = PX * 32; c.height = 200; const g = c.getContext('2d'); g.fillStyle = YEL; g.fillRect(0, 0, c.width, 200);
  g.fillStyle = '#111';
  for (let k = 0; k <= 32 * 16; k++) { const x = k * PX / 16; const lv = k % 16 === 0 ? 72 : k % 8 === 0 ? 54 : k % 4 === 0 ? 40 : k % 2 === 0 ? 28 : 18; const w = k % 16 === 0 ? 6 : 3;
    g.fillRect(x - w / 2, 0, w, lv); g.fillRect(x - w / 2, 200 - lv, w, lv) }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 84px Inter, sans-serif';
  for (let n = 1; n < 32; n++) { const x = n * PX; if (n % 16 === 0) { g.fillStyle = '#d4211c'; g.fillRect(x - 70, 58, 140, 84); g.fillStyle = '#fff'; g.fillText(String(n), x, 102) } else { g.fillStyle = n % 12 === 0 ? '#d4211c' : '#111'; g.fillText(String(n), x + (n < 10 ? 0 : 0), 102) } }
  for (const d of [19.2]) { const x = d * PX; g.fillStyle = '#111'; g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 16, 168); g.lineTo(x, 186); g.lineTo(x - 16, 168); g.closePath(); g.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

function sticker() { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, 512, 300);
  g.fillStyle = YEL; g.font = '900 120px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3"', 256, 130);
  g.strokeStyle = YEL; g.lineWidth = 10; g.beginPath(); g.moveTo(60, 240); g.lineTo(452, 240); g.moveTo(60, 240); g.lineTo(95, 215); g.moveTo(60, 240); g.lineTo(95, 265); g.moveTo(452, 240); g.lineTo(417, 215); g.moveTo(452, 240); g.lineTo(417, 265); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }

export function build(timing) {
  T = timing; renderer.localClippingEnabled = true; ground.visible = false; scene.background = new THREE.Color('#a8865c'); scene.fog = null;
  // shop: pegboard wall and workbench
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c9a77c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6e5232';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 5, 0, 7); g.fill() }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 6); t.colorSpace = THREE.SRGBColorSpace;
    const peg = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); peg.position.set(16, 30, -16); peg.receiveShadow = true; scene.add(peg) }
  scene.add(box(90, 3, 28, '#a87a4e', 16, -1.5, 0, { edge: '#5a3d22', edgeA: .5 }));
  // hanging tools on the pegboard, for colour
  scene.add(box(1.2, 14, 1, '#2f6fd6', -4, 14, -15.3, { edge: null })); scene.add(box(6, 2.5, 1, '#d8312a', -4, 22, -15.3, { edge: null }));
  scene.add(box(1, 11, 1, '#e08a1e', 40, 15, -15.3, { edge: null })); scene.add(box(5, 4, 1.2, '#3a3a3a', 40, 22, -15.3, { edge: null }));
  // the 2x4 the tape is hooked on
  scene.add(box(LEN - .4, 1.5, 3.5, '#e0bd8a', LEN / 2 - .2, .75, 0, { edge: '#6b4c2c', edgeA: .5 }));
  // blade
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(32, 1), new THREE.MeshStandardMaterial({ map: bladeTex(), roughness: .45, metalness: .1, clippingPlanes: [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 30.4)] }));
  bm.rotation.x = -Math.PI / 2; blade = new THREE.Group(); bm.position.set(16, 1.53, 0); bm.receiveShadow = true; blade.add(bm); blade.add(box(32, .03, 1, '#c99f00', 16, 1.51, 0, { edge: null })); scene.add(blade);
  // case
  const cs = new THREE.Group(); cs.add(box(3, 3.4, 1.9, YEL, 0, 0, 0, { edge: '#6b5200', edgeA: .6 })); cs.add(box(3.1, 1.1, 2, '#1f1f1f', 0, -1.05, 0, { edge: null })); cs.add(box(.5, .5, 2.02, '#d8312a', 1.1, 1.4, 0, { edge: null }));
  const st = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ map: sticker(), roughness: .6 })); st.position.set(0, .5, .961); cs.add(st);
  cs.position.set(LEN + 1.5, 1.7, 0); scene.add(cs); blade.children[0].scale.x = 1; // blade runs into the case
  // hook (loose, rides on rivets)
  hook = new THREE.Group(); hook.add(box(.06, .75, 1.08, '#b9bcc2', -.03, -.25, 0, { edge: '#555', edgeA: .8 })); hook.add(box(.7, .06, 1.08, '#b9bcc2', .32, .1, 0, { edge: '#555', edgeA: .8 }));
  hook.add(box(.012, .14, .42, '#1b1b1b', -.065, -.3, 0, { edge: null }));
  for (const z of [-.25, .25]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .05, 12), mat('#8d9096', { metalness: .6, roughness: .35 })); r.position.set(.45, .14, z); hook.add(r) }
  hook.position.set(0, 1.47, 0); scene.add(hook);
  // nail head in the end of the board (for the slot trick)
  nailG = new THREE.Group(); const nh = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .03, 14), mat('#9ea3aa', { metalness: .7, roughness: .3 })); nh.rotation.z = Math.PI / 2; nh.position.x = -.22; nailG.add(nh);
  const ns = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .2, 8), mat('#9ea3aa', { metalness: .7 })); ns.rotation.z = Math.PI / 2; ns.position.x = -.12; nailG.add(ns); nailG.position.set(0, 1.17, 0); scene.add(nailG);
  // stud and joist layout ghosts
  for (const x of [0, 16, 32]) { const s = box(1.5, 22, 3.5, '#d9b27c', x, 12, -9, { edge: '#6b4c2c', edgeA: .6, own: true }); studs.push(s); scene.add(s) }
  for (const x of [0, 19.2, 38.4]) { const j = box(1.5, 18, 3.5, '#7fb6e8', x, 10, -11, { edge: '#24507a', edgeA: .6, own: true }); joists.push(j); scene.add(j) }

  const O = orbit, C = .001;
  setCam([
    O(0, -32, 24, 20, [25, 2, 0], 44),
    O(Wd(0, 5), 34, 30, 22, [9, 1.5, 0], 44, 1.5),
    O(L(1) + .05, -58, 18, 6, [.2, 1.3, 0], 44, C),
    O(L(2) + .05, 8, 14, 4.2, [.3, 1.45, 0], 44, C),
    O(Wd(2, 9), -20, 22, 4.6, [.3, 1.45, 0], 44, 1.3),
    O(L(3) + .05, 12, 48, 9, [16, 1.5, 0], 44, C),
    O(Wd(3, 9), 14, 12, 66, [16, 9, -6], 44, 1.4),
    O(L(4) + .05, 8, 50, 8, [19.2, 1.5, 0], 44, C),
    O(Wd(4, 7), 14, 12, 70, [19, 8, -7], 44, 1.4),
    O(L(5) + .05, -72, 12, 4.2, [0, 1.25, 0], 44, C),
    O(L(6) + .05, 22, 16, 10, [31.5, 1.8, 0], 44, C),
    O(Wd(6, 9), 50, 20, 8, [31.5, 1.6, 0], 44, 1.4),
    O(L(7) + .05, 0, 40, 34, [16, 1.5, 0], 44, C),
    O(L(8) + .05, -42, 20, 17, [27, 2, 0], 44, C),
    O(L(9) + .05, 30, 24, 14, [31, 2, 0], 44, C),
    { ...O(E(9) + 1.3, 55, 20, 13, [31.5, 2, 0], 44, 2.6), push: 0 },
  ]);
}

export function update(t) {
  // loose hook: push in, pull out (exaggerated a little so it reads)
  let dx = 0; if (t > Wd(2, 6) && t < E(2) + .4) { const k = (t - Wd(2, 6)); dx = k < 1.3 ? -.16 * ease(clamp(k / .3)) : .16 * ease(clamp((k - 1.3) / .3)) }
  if (t > L(1) + .6 && t < L(2)) dx = .07 * Math.sin((t - L(1)) * 9);
  const snap = t > L(8) + .4 ? easeOut(prog(t, L(8) + .4, .7)) : 0; const sx = snap * (LEN - .2) + (snap > 0 && snap < 1 ? 0 : 0) - (snap >= 1 ? .25 * Math.max(0, Math.sin((t - L(8) - 1.1) * 14)) * Math.exp(-(t - L(8) - 1.1) * 5) : 0);
  hook.position.x = dx + sx; blade.position.x = sx; blade.children[1].visible = snap < .02;
  // nail: only during the slot trick
  nailG.visible = t > L(5) - .1 && t < L(6);
  // layout ghosts
  studs.forEach((s, i) => { const a = clamp(prog(t, Wd(3, 9) + i * .15, .25)) * (1 - ease(prog(t, L(4) + .1, .3))); setOpacity(s, a); s.scale.y = Math.max(.01, Math.min(back(prog(t, Wd(3, 9) + i * .15, .35)), 1.05)) });
  joists.forEach((s, i) => { const a = clamp(prog(t, Wd(4, 7) + i * .15, .25)) * (1 - ease(prog(t, L(5) - .2, .3))); setOpacity(s, a); s.scale.y = Math.max(.01, Math.min(back(prog(t, Wd(4, 7) + i * .15, .35)), 1.05)) });
}

function ring(t, p, t0, t1, r = 60) {
  if (t < t0 || t > t1 + .25) return; const c = document.getElementById('out').getContext('2d'); const k = back(prog(t, t0, .3)) * (1 - ease(prog(t, t1, .25))); if (k <= .01) return; const q = project(p);
  c.save(); c.translate(q.x, q.y); c.scale(k, k); for (const [w, col] of [[16, '#111'], [8, '#ffc21a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke() } c.restore() }

export function overlay(t) {
  chip(t, '*5 SECRETS*', -1, Wd(0, 5) - .1, [W / 2, H * .33], { px: 90, tilt: -.03 });
  chip(t, 'most people *never notice*', Wd(0, 5), E(0) + .3, [W / 2, H * .33], { px: 62 });
  // 1: loose hook
  chip(t, 'SECRET *1* · loose hook', L(1) + .05, E(1) + .2, [W / 2, H * .3], { px: 62 });
  ring(t, [0, 1.3, 0], L(1) + .5, E(1) + .2, 90);
  label(t, 'PUSH ← moves in', [0, 1.6, .6], Wd(2, 6), Wd(2, 6) + 1.25, { dy: -260, px: 46 });
  label(t, 'PULL → moves out', [0, 1.6, .6], Wd(2, 6) + 1.3, E(2) + .3, { dy: -260, px: 46 });
  dim(t, [-.16, 1.62, .55], [.16, 1.62, .55], 'hook slides', Wd(2, 6) + .2, E(2) + .2, { px: 40 });
  chip(t, 'both read *true* ✓', Wd(2, 10), E(2) + .3, [W / 2, H * .7], { px: 64 });
  // 2: red sixteens
  chip(t, 'SECRET *2* · red *16s*', L(3) + .05, E(3) + .2, [W / 2, H * .3], { px: 64 });
  ring(t, [16, 1.55, 0], Wd(3, 3), Wd(3, 9), 90);
  label(t, 'STUD', [16, 12, -9], Wd(3, 9) + .3, E(3) + .2, { dy: -70, px: 50 });
  // 3: black diamonds
  chip(t, 'SECRET *3* · black *diamonds*', L(4) + .05, E(4) + .2, [W / 2, H * .3], { px: 58 });
  ring(t, [19.2, 1.55, .34], Wd(4, 4), Wd(4, 7), 50);
  label(t, '19.2" × 5 = 8 ft', [19.2, 10, -11], Wd(4, 7) + .3, E(4) + .2, { dy: -70, px: 46 });
  // 4: nail slot
  chip(t, 'SECRET *4* · nail *slot*', L(5) + .05, E(5) + .2, [W / 2, H * .3], { px: 64 });
  ring(t, [-.07, 1.17, 0], Wd(5, 5), E(5) + .2, 70);
  chip(t, 'measure *alone* ✓', Wd(5, 10), E(5) + .3, [W / 2, H * .7], { px: 64 });
  // 5: case size
  chip(t, 'SECRET *5* · case size', L(6) + .05, Wd(6, 9) - .1, [W / 2, H * .3], { px: 62 });
  dim(t, [LEN, 3.6, .95], [LEN + 3, 3.6, .95], '3 in', Wd(6, 4), E(6) + .3, { px: 46 });
  chip(t, 'reading *+ case* = inside size', Wd(6, 9), E(6) + .3, [W / 2, H * .3], { px: 56 });
  // recap + follow
  card(t, L(7) - .05, E(7) + .5, { badge: 'TAPE MEASURE SECRETS', rows: ['✓ *Loose hook* reads true', '✓ *Red 16s* = studs', '✓ *Diamonds* = joists', '✓ *Slot* for a nail head', '✓ Add the *case size*'].map((s, i) => ({ s, lag: i ? Wd(7, [0, 2, 4, 6, 8][i]) - Wd(7, [0, 2, 4, 6, 8][i - 1]) : 0 })), y: H * .55, px: 58, wMax: W * .86 });
  chip(t, 'FOLLOW *@hardhat9956*', L(9), E(9) + 1.6, [W / 2, H * .3], { px: 62 });
}

export function sfx() {
  const ev = [], add = (t, name, g) => ev.push({ t, name, g });
  for (let i = 1; i <= 9; i++) add(L(i) + .05, 'whoosh', .26);
  [Wd(0, 5), L(1) + .05, Wd(2, 10), L(3) + .05, L(4) + .05, L(5) + .05, Wd(5, 10), L(6) + .05, Wd(6, 9), L(9)].forEach(t => add(t, 'pop', .35));
  add(Wd(2, 6), 'tick', .6); add(Wd(2, 6) + 1.3, 'tick', .6);
  for (let i = 0; i < 3; i++) { add(Wd(3, 9) + i * .15, 'thud', .3); add(Wd(4, 7) + i * .15, 'thud', .3) }
  add(Wd(5, 5), 'tick', .6); add(L(8) + .4, 'whoosh', .5); add(L(8) + 1.1, 'thud', .55);
  for (const i of [0, 2, 4, 6, 8]) add(Wd(7, i), 'tick', .45);
  return ev;
}
