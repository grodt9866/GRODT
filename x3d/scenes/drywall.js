// "How many sheets of drywall does a room need?" — 12x12 room, 8-ft walls, 4x8 sheets
import { THREE, scene, box, tree, bush, setOpacity, setCam, orbit, outline, chip, label, dim, path, card, counter, prog, ease, back, easeOut, clamp, lerp, W, H } from '../engine.js';

const WOOD = '#d9b27c', PLY = '#c99f63', GYP = '#f8f7f2';
const OC = 16 / 12, SD = .29, ST = .125;           // stud spacing, depth, thickness (ft)
const studs = [], plates = [], joists = [], wallSheets = [], ceilSheets = [], stack = [];
let demo, T, room;
const L = i => T.lines[i].t0, E = i => T.lines[i].t1;
const Wd = (i, n) => { const w = T.lines[i].words; return (w[Math.min(n, w.length - 1)] || {}).t ?? L(i) };

function wall(axis, c) { // axis 'x': wall runs along x at z=c ; 'z': runs along z at x=c
  const g = new THREE.Group();
  for (let k = 0; k <= 9; k++) { const s = -6 + k * OC; const st = axis === 'x' ? box(ST, 7.625, SD, WOOD, s, .125 + 7.625 / 2, c) : box(SD, 7.625, ST, WOOD, c, .125 + 7.625 / 2, s); g.add(st); studs.push(st) }
  for (const y of [.0625, 7.8125, 7.9375]) { const p = axis === 'x' ? box(12.3, .125, SD, WOOD, 0, y, c) : box(SD, .125, 12.3, WOOD, c, y, 0); g.add(p); plates.push(p) }
  return g }

export function build(timing) {
  T = timing; room = new THREE.Group(); scene.add(room);
  [[-30, -34, 1.3], [-14, -42, 1.1], [12, -40, 1.4], [30, -28, 1.2], [-42, -12, 1.2], [-38, 14, 1], [40, -8, 1.1], [-24, 30, .9]].forEach(([x, z, k], i) => tree(x, z, k, i + 1));
  [[-12, -14, 1], [14, -16, .9], [-16, 6, .8], [20, 12, .8]].forEach(([x, z, k]) => bush(x, z, k));
  room.add(box(12.6, .12, 12.6, PLY, 0, .06, 0, { edge: '#6b5130' }));
  room.add(wall('x', -6), wall('x', 6), wall('z', -6), wall('z', 6));
  for (let k = 0; k <= 9; k++) { const j = box(ST, .46, 12.3, '#d4a96f', -6 + k * OC, 8 + .23, 0); joists.push(j); room.add(j) }
  // wall sheets: 3 per wall, standing up (4 ft wide x 8 ft tall), on the room side of the studs
  const f = SD / 2 + .025, slots = [];
  for (const x of [-4, 0, 4]) slots.push({ p: [x, 4.03, -6 + f], r: 0, wall: 'back' });
  for (const z of [-4, 0, 4]) slots.push({ p: [-6 + f, 4.03, z], r: Math.PI / 2, wall: 'left' });
  for (const z of [-4, 0, 4]) slots.push({ p: [6 - f, 4.03, z], r: Math.PI / 2, wall: 'right' });
  for (const x of [-4, 0, 4]) slots.push({ p: [x, 4.03, 6 - f], r: 0, wall: 'front' });
  slots.forEach((s, i) => { const sh = box(3.98, 7.96, .05, GYP, ...s.p, { edge: '#6f6b62', edgeA: .85, own: true }); sh.rotation.y = s.r; sh.userData.slot = s; wallSheets.push(sh); room.add(sh) });
  // ceiling: 3 rows of (one full 8-ft sheet + one half sheet) = 4.5 sheets
  for (const z of [-4, 0, 4]) for (const [x, len] of [[-2, 8], [4, 4]]) { const c = box(len - .02, .05, 3.98, GYP, x, 7.975, z, { edge: '#6f6b62', edgeA: .85, own: true }); c.userData.half = len === 4; ceilSheets.push(c); room.add(c) }
  // the pile of sheets beside the room (19 when done)
  for (let i = 0; i < 19; i++) { const s = box(8, .055, 4, i >= 17 ? '#fff2c2' : GYP, 10.6, .06 + i * .06, 3.2, { edge: '#6f6b62', edgeA: .85, own: true }); s.rotation.y = .12; stack.push(s); scene.add(s) }
  demo = box(3.98, 7.96, .05, GYP, 0, 0, 0, { edge: '#6f6a5e', edgeA: .8, own: true }); scene.add(demo);

  const O = orbit, at = (t, pos, look, fov, dur = 1.3) => ({ t, pos, look, fov, dur });
  const C = .001; // hard cut
  setCam([
    O(0, 32, 21, 50, [2.2, 3.4, 1.2], 44),
    O(L(1) + .9, 52, 16, 32, [7.5, 3, 2.8], 40, C),
    O(L(2) + 1.1, 40, 8, 30, [8.6, 4.2, 5.6], 40, 1.0),
    O(L(3) + 1.3, 22, 14, 34, [-3, 4, -5], 42, 1.1),
    O(L(4) + .35, 38, 34, 46, [0, 2.5, 0], 44, C),
    O(L(5) + .1, 18, 26, 40, [0, 2, 1.5], 44, C),
    O(L(7) + .05, 32, 22, 42, [0, 3.8, 0], 44, C),
    O(L(8) + .7, 30, 52, 40, [0, 6, 0], 44, 1.1),
    O(L(10) + .05, 32, 21, 50, [2.2, 3.6, 1.2], 44, C),
    O(L(11) + .05, 55, 16, 32, [8.6, 2.5, 3.2], 40, C),
    O(L(12) + .05, 38, 24, 52, [2, 3, 0], 44, C),
    at(L(13) + .05, [2.4, 2.4, 2.8], [-4, 5.8, -4.6], 62, C),
    O(L(14) + .05, 35, 20, 44, [1, 3.6, 0], 44, C),
    { ...O(E(15) + 1, 50, 22, 52, [1.5, 3.6, .5], 44, 2.4), push: 0 },
  ]);
}

export function update(t) {
  // ---- demo sheet: rises off the pile (line 2), stands up beside the room, then slides onto the back wall (line 3)
  const lift = ease(prog(t, L(2) - .1, .9)), go = ease(prog(t, L(3) + .3, 1.3));
  const standPos = [8.6, 4.05, 5.6];
  demo.visible = t >= L(2) - .1 && t < Wd(7, 6);
  const top = [10.6, .06 + 18 * .06, 3.2];
  const p0 = [lerp(top[0], standPos[0], lift), lerp(top[1] + .4, standPos[1], lift) + Math.sin(lift * Math.PI) * 2.5, lerp(top[2], standPos[2], lift)];
  const target = wallSheets[0].userData.slot.p;
  demo.position.set(lerp(p0[0], target[0], go), lerp(p0[1], target[1], go) + Math.sin(go * Math.PI) * 1.2, lerp(p0[2], target[2], go));
  demo.rotation.set((1 - lift) * -Math.PI / 2, lerp(.12, -.35, lift) * (1 - go), 0);
  // ---- wall sheets pop on during line 7 (the first one is the demo sheet)
  const w0 = Wd(7, 4), dt = (E(7) - w0 + .2) / 11;
  wallSheets.forEach((s, i) => {
    const ti = i === 0 ? Wd(7, 6) : w0 + (i - 1) * dt; const k = back(prog(t, ti, .3));
    const ghost = s.userData.slot.wall === 'front' || s.userData.slot.wall === 'right';
    let a = clamp(prog(t, ti, .15)) * (ghost ? .38 : 1);
    if (t > L(13) && t < E(13) + .5) { a *= ghost ? 0 : 1; const up = ease(prog(t, Wd(13, 9), .9)); s.position.y = 4.03 - (1 - up) * 2.6 * (t < Wd(13, 9) + .9 ? 1 : 0); if (t < Wd(13, 9)) a *= 0 } else s.position.y = 4.03;
    if (t > L(14) + .2) a = clamp(prog(t, ti, .15)) * (ghost ? lerp(.38, 1, ease(prog(t, L(14) + .2, 1))) : 1);
    setOpacity(s, a); const sc = i === 0 ? 1 : .6 + .4 * Math.min(k, 1.06); s.scale.set(sc, sc, 1);
  });
  // ---- ceiling sheets during line 9 (full sheets first, then the halves); fade when we look inside
  ceilSheets.forEach((c, i) => {
    const order = c.userData.half ? 3 + Math.floor(i / 2) : Math.floor(i / 2); const ti = Wd(9, 1) + order * .32;
    let a = clamp(prog(t, ti, .15)); const drop = 1 - easeOut(prog(t, ti, .35)); c.position.y = 7.975 + drop * 3;
    if (t > L(10) + .4 && t < L(14)) a *= .35;
    if (t > L(13) - .1 && t < E(13) + .4) a = 1;
    if (t > L(14)) a = clamp(prog(t, ti, .15)) * lerp(.35, 1, ease(prog(t, L(14), .8)));
    setOpacity(c, a) });
  const jf = (t > L(8) + .3 && t < L(10) + .6) ? 1 - .85 * ease(prog(t, L(8) + .3, .6)) * (1 - ease(prog(t, L(10), .6))) : 1;
  joists.forEach(j => setOpacity(j, jf));
  // ---- the pile: 19 sheets at the hook (a guess), shrinks to 0 as sheets are used, comes back at line 11 as the order
  stack.forEach((s, i) => {
    let a = 1; if (t > L(2) - .1) a = i < 18 ? 1 : 0;
    if (t > L(3) + 1.5) a = 0;
    if (t >= L(11) - .2) { const ti = L(11) - .2 + i * .045; a = clamp(prog(t, ti, .12)); if (i >= 17) a = clamp(prog(t, Wd(11, 6) + (i - 17) * .18, .15)) }
    if (t > E(11) + .6 && t < L(14)) a *= 0; else if (t >= L(14)) a = 0;
    setOpacity(s, a) });
}

const roomEdge = [[-6, .14, 6], [6, .14, 6], [6, .14, -6], [-6, .14, -6], [-6, .14, 6]];
export function overlay(t) {
  // hook: the "how many?" guess over the pile
  label(t, '? SHEETS', [10.6, 1.4, 3.2], 0, L(2) - .3, { dy: -150, px: 54 });
  chip(t, '*1* simple number', Wd(1, 4), E(1) + .2, [W / 2, H * .36], { px: 66 });
  // the sheet: 4 x 8 = 32 sq ft
  dim(t, [6.6, 8.3, 5.6], [10.6, 8.3, 5.6], '4 ft', Wd(2, 3), E(2) + .4, { px: 48 });
  dim(t, [10.9, .1, 5.6], [10.9, 8.0, 5.6], '8 ft', Wd(2, 4), E(2) + .4, { px: 48 });
  chip(t, '4 × 8 = *32 sq ft*', Wd(2, 7), Math.min(E(2) + .4, E(3) - .5), [W / 2, H * .7], { px: 70 });
  // one sheet = 4 ft of an 8-ft wall
  outline(t, [[-6, .1, -5.82], [-2, .1, -5.82], [-2, 8, -5.82], [-6, 8, -5.82]], L(3) + 1.5, Wd(4, 6) - .2);
  dim(t, [-6, -.9, -5.2], [-2, -.9, -5.2], '4 ft of wall', Wd(3, 9), E(3) + .5, { px: 46 });
  dim(t, [-7.1, 0, -5.4], [-7.1, 8, -5.4], '8-ft wall', Wd(3, 4), E(3) + .5, { px: 46 });
  chip(t, '1 sheet = *4 ft* of wall', E(3) - .2, Wd(4, 10) - .3, [W / 2, H * .72], { px: 64 });
  // around the room, divide by 4
  path(t, roomEdge, Wd(4, 6), 1.6, E(4) + .1);
  chip(t, 'distance around *÷ 4*', Wd(4, 10), E(4) + .2, [W / 2, H * .72], { px: 64 });
  // the 12 x 12 example
  dim(t, [-6, .2, 6.9], [6, .2, 6.9], '12 ft', Wd(5, 4), E(6) + .3, { px: 52 });
  dim(t, [6.9, .2, 6], [6.9, .2, -6], '12 ft', Wd(5, 5), E(6) + .3, { px: 52 });
  path(t, roomEdge, L(6), 1.5, E(6) + .3);
  chip(t, '12+12+12+12 = *48 ft*', Wd(6, 4), E(6) + .3, [W / 2, H * .7], { px: 62 });
  chip(t, '48 ÷ 4 = *12*', L(7) + .1, E(7) + .5, [W / 2, H * .68], { px: 74 });
  counter(t, Wd(7, 4), E(7) + .5, 1, 12, 'WALL SHEETS', [W * .5, H * .3], { dur: E(7) - Wd(7, 4), px: 120 });
  // ceiling
  chip(t, '12 × 12 = *144 sq ft*', Wd(8, 3), Math.min(E(8) + .3, Wd(9, 1) - .3), [W / 2, H * .7], { px: 66 });
  chip(t, '144 ÷ 32 = 4.5 → *5*', Wd(9, 1), Math.min(E(9) + .4, L(10) - .3), [W / 2, H * .7], { px: 66 });
  ceilSheets.forEach((c, i) => { const order = c.userData.half ? 3 + Math.floor(i / 2) : Math.floor(i / 2); const ti = Wd(9, 1) + order * .32 + .25;
    label(t, c.userData.half ? '½' : '1', [c.position.x, 8.1, c.position.z], ti, E(9) + .1, { dy: 0, px: 56 }) });
  // totals
  chip(t, '12 + 5 = *17*', L(10), E(10) + .4, [W / 2, H * .7], { px: 74 });
  chip(t, '17 + 10% ≈ *19 sheets*', Wd(11, 6), E(11) + .4, [W / 2, H * .7], { px: 66 });
  label(t, '+2 for cuts', [10.6, 1.25, 3.2], Wd(11, 6) + .3, E(11) + .4, { dy: -130, px: 44 });
  chip(t, '12×12 room = *19 sheets*', L(14) + .2, E(15) + 1.5, [W / 2, H * .68], { px: 62 });
  // the formula
  card(t, L(12) + .1, E(12) + .3, { badge: '8-FT WALLS · 4×8 SHEETS', rows: [
    { s: 'Distance around *÷ 4*', lag: 0 }, { s: '+ ceiling sq ft *÷ 32*', lag: .55 }, { s: '+ *10%*', lag: .55 }], y: H * .5, px: 64 });
  // pro tip
  card(t, L(13) + .1, E(13) + .3, { badge: 'PRO TIP', rows: [{ s: 'Hang the *ceiling first*', lag: 0 }, { s: 'Source: Fine Homebuilding', px: 34, w: 700, color: '#555', lag: .2 }], y: H * .7, px: 66 });
  label(t, '1 · CEILING', [-2.5, 7.95, -2.5], L(13) + .6, E(13) + .2, { dy: 90, px: 50 });
  label(t, '2 · WALLS', [.5, 5, -5.8], Wd(13, 9) + .5, E(13) + .2, { dy: -90, px: 50 });
}

export function sfx() {
  const ev = [], add = (t, name, g) => ev.push({ t, name, g });
  [L(2) - .05, L(3) + .3, L(6), L(8) + .2, L(10) + .1, L(12), L(13) + .2, L(14) + .2].forEach(t => add(t, 'whoosh', .3));
  [Wd(1, 4), E(2) - .6, Wd(2, 7), E(3) - .2, Wd(4, 10), Wd(6, 4), L(7) + .1, Wd(8, 3), Wd(9, 1), L(10), Wd(11, 6), L(12) + .1, L(13) + .1].forEach(t => add(t, 'pop', .35));
  add(L(3) + 1.55, 'thud', .5);
  const w0 = Wd(7, 4), dt = (E(7) - w0 + .2) / 11; for (let i = 1; i < 12; i++) add(w0 + (i - 1) * dt, 'tick', .4);
  for (let o = 0; o < 6; o++) add(Wd(9, 1) + o * .32 + .3, 'thud', .25);
  return ev;
}
