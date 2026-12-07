// GRODT 3D explainer engine: three.js scene + 2D overlay, rendered frame by frame (deterministic in t).
import * as THREE from 'three';
export { THREE };
// ?f=h in the page URL = 16:9 widescreen (YouTube long-form); default 9:16 vertical
export const HORIZ = typeof location !== 'undefined' && /[?&]f=h\b/.test(location.search);
export const W = HORIZ ? 1920 : 1080, H = HORIZ ? 1080 : 1920;
export const YEL = '#FFC21A', INK = '#111111', PAPER = '#ffffff';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 };
export const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
export const back = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2) };
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const lerp = (a, b, u) => a + (b - a) * u;

const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(32, W / H, .1, 400);
const out = document.getElementById('out'); out.width = W; out.height = H; const ctx = out.getContext('2d');

// backdrop: blue sky gradient + green lot, so white drywall and tan lumber both read clearly
{ const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#4fa6e8'); gr.addColorStop(.6, '#a9d6f5'); gr.addColorStop(1, '#d8eefb'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx }
scene.fog = new THREE.Fog('#cfe8f8', 110, 260);
const grassTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#76b04f'; g.fillRect(0, 0, 256, 256);
  let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(40,90,20,.10)' : 'rgba(170,220,110,.10)'; g.fillRect(r() * 256, r() * 256, 3 + r() * 6, 3 + r() * 6) }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(40, 40); tx.colorSpace = THREE.SRGBColorSpace; return tx })();
export const ground = new THREE.Mesh(new THREE.CircleGeometry(220, 64), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
scene.add(new THREE.HemisphereLight('#ffffff', '#efe6d4', 1.9));
export const sun = new THREE.DirectionalLight('#fff3df', 2.4); sun.position.set(14, 26, 18); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 3; sun.shadow.intensity = .8;
scene.add(sun);

const mats = {};
export function mat(color, opts = {}) { const k = color + JSON.stringify(opts); if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: .85, ...opts }); return mats[k] }
// a box with crisp outlines (cartoon-clean look); returns a Group so opacity/visibility can be animated as one
export function box(w, h, d, color, x = 0, y = 0, z = 0, { edge = '#3b2f22', edgeA = .35, own = false } = {}) {
  const g = new THREE.Group(); const m = own ? new THREE.MeshStandardMaterial({ color, roughness: .85, transparent: true }) : mat(color);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  if (edge) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), new THREE.LineBasicMaterial({ color: edge, transparent: true, opacity: edgeA })); g.add(l) }
  g.position.set(x, y, z); g.userData.mesh = mesh; return g }
export function tree(x, z, s = 1, seed = 1) { const g = new THREE.Group(); const r = n => { const v = Math.sin(seed * 91.3 + n * 17.7) * 43758.5; return v - Math.floor(v) };
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.35 * s, .5 * s, 3 * s, 7), mat('#8a5a35')); trunk.position.y = 1.5 * s; trunk.castShadow = true; g.add(trunk);
  const greens = ['#4f9a3a', '#5aa843', '#468a33'];
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2.2 - k * .35) * s * (0.85 + r(k) * .3), 0), mat(greens[k % 3], { flatShading: true }));
    b.position.set((r(k + 3) - .5) * 1.6 * s, (3.6 + k * 1.3) * s, (r(k + 6) - .5) * 1.6 * s); b.castShadow = true; g.add(b) }
  g.position.set(x, 0, z); scene.add(g); return g }
export function bush(x, z, s = 1) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * s, 0), mat('#5aa843', { flatShading: true })); b.position.set(x, .7 * s, z); b.scale.y = .7; b.castShadow = true; scene.add(b); return b }
export function setOpacity(g, a) { g.traverse(o => { if (o.material) { if (!o.userData.a0) o.userData.a0 = o.material.opacity || 1; o.material.transparent = true; o.material.opacity = o.userData.a0 * a; o.material.depthWrite = a > .98 } }); g.visible = a > .003 }

// camera keys: [{t, pos:[x,y,z], look:[x,y,z], fov}] eased between keys, plus a slow living drift
let camKeys = [];
export function setCam(keys) { camKeys = keys.slice().sort((a, b) => a.t - b.t) }
function camAt(t) {
  const k0 = camKeys[0]; let st = { pos: k0.pos, look: k0.look, fov: k0.fov || 32 };
  for (let i = 1; i < camKeys.length; i++) { const k = camKeys[i], d = k.dur || 1.2, s = k.t - d; if (t <= s) break;
    const u = ease((t - s) / d); st = { pos: st.pos.map((v, j) => lerp(v, k.pos[j], u)), look: st.look.map((v, j) => lerp(v, k.look[j], u)), fov: lerp(st.fov, k.fov || 32, u) }; if (u < 1) break }
  { let arr = 0, push = .06; for (const k of camKeys) if (k.t <= t) { arr = k.t; push = k.push ?? .06 }
    const pu = 1 - push * ease(clamp((t - arr) / 5)); st = { ...st, pos: st.pos.map((v, j) => st.look[j] + (v - st.look[j]) * pu) } }
  // slow living drift so held shots never freeze
  const dr = 1 - .018 * Math.sin(t * .45), sw = .035 * Math.sin(t * .23);
  const dx = st.pos[0] - st.look[0], dz = st.pos[2] - st.look[2];
  return { pos: [st.look[0] + (dx * Math.cos(sw) - dz * Math.sin(sw)) * dr, st.look[1] + (st.pos[1] - st.look[1]) * dr, st.look[2] + (dx * Math.sin(sw) + dz * Math.cos(sw)) * dr], look: st.look, fov: st.fov }
}
export function orbit(t, az, el, dist, look, fov = 46, dur = 1.2) { const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return { t, pos: [look[0] + Math.sin(a) * Math.cos(e) * dist, look[1] + Math.sin(e) * dist, look[2] + Math.cos(a) * Math.cos(e) * dist], look, fov, dur } }
// yellow outline around a 3D quad (e.g. one sheet), grows in
export function outline(t, pts, t0, t1, { color = YEL, w = 9 } = {}) {
  if (t < t0 || t > t1 + .2) return; const u = ease(prog(t, t0, .35)), ko = 1 - ease(prog(t, t1, .2)); const P = pts.map(project);
  ctx.save(); ctx.globalAlpha = ko * u; ctx.lineJoin = 'round'; for (const [lw, c] of [[w + 8, INK], [w, color]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke() }
  ctx.restore() }
export function project(p) { const v = new THREE.Vector3(...p).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, front: v.z < 1 } }

// ---------- 2D overlay helpers ----------
export function font(px, w = 900, fam = 'Inter Display') { return `${w} ${px}px "${fam}", Inter, sans-serif` }
function rich(text) { // "*yellow*" segments
  const out = []; String(text).split(/(\*[^*]+\*)/).forEach(s => { if (!s) return; if (s[0] === '*' && s.length > 2) out.push({ s: s.slice(1, -1), hi: true }); else out.push({ s, hi: false }) }); return out }
function drawRich(text, x, y, px, { align = 'center', base = PAPER, hi = YEL, stroke = INK, sw = .16, w = 900 } = {}) {
  ctx.font = font(px, w); const parts = rich(text); const tw = parts.reduce((a, p) => a + ctx.measureText(p.s).width, 0);
  let cx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
  ctx.lineJoin = 'round'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  for (const p of parts) { if (stroke) { ctx.lineWidth = px * sw; ctx.strokeStyle = stroke; ctx.strokeText(p.s, cx, y) } ctx.fillStyle = p.hi ? hi : base; ctx.fillText(p.s, cx, y); cx += ctx.measureText(p.s).width }
  return tw }
export function textW(text, px, w = 900) { ctx.font = font(px, w); return rich(text).reduce((a, p) => a + ctx.measureText(p.s).width, 0) }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }

// chip: dark pill with rich text, slams in, pops out. at: [x,y] screen or {p:[x,y,z]} anchored to 3D
export function chip(t, text, t0, t1, at, { px = 64, dark = true, tilt = 0 } = {}) {
  if (t < t0 || t > t1 + .2) return; const kin = back(prog(t, t0, .28)), kout = 1 - ease(prog(t, t1, .2)); const k = Math.min(kin, 1.2) * kout; if (k <= .01) return;
  let x, y; if (Array.isArray(at)) [x, y] = at; else { const q = project(at.p); x = q.x + (at.dx || 0); y = q.y + (at.dy || 0) }
  const tw = textW(text, px), pw = tw + px * .9, ph = px * 1.45;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(k, k); ctx.globalAlpha = clamp(kout * 1.2);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rrect(-pw / 2 + 6, -ph / 2 + 9, pw, ph, ph / 2); ctx.fill();
  ctx.fillStyle = dark ? 'rgba(17,17,17,.92)' : PAPER; ctx.strokeStyle = dark ? YEL : INK; ctx.lineWidth = 5; rrect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill(); ctx.stroke();
  drawRich(text, 0, 2, px, { stroke: null, base: dark ? PAPER : INK, hi: dark ? YEL : '#d98a00' }); ctx.restore() }

// 3D label: small white tag with a leader dot at a 3D point
export function label(t, text, p, t0, t1, { dy = -90, px = 44 } = {}) {
  if (t < t0 || t > t1 + .2) return; const k = Math.min(back(prog(t, t0, .25)), 1.15) * (1 - ease(prog(t, t1, .2))); if (k <= .01) return;
  const q = project(p); const tw = textW(text, px, 800), pw = tw + 36, ph = px * 1.4;
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, q.y + dy * k + ph / 2); ctx.stroke();
  ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(q.x, q.y, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.translate(q.x, q.y + dy * k); ctx.scale(k, k); ctx.fillStyle = PAPER; rrect(-pw / 2, -ph / 2, pw, ph, 14); ctx.fill(); ctx.stroke();
  ctx.font = font(px, 800); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore() }

// dimension line between two 3D points, grows in, with a centred value tag
export function dim(t, a, b, text, t0, t1, { off = [0, 0, 0], px = 50, color = YEL } = {}) {
  if (t < t0 || t > t1 + .2) return; const g = ease(prog(t, t0, .45)), ko = 1 - ease(prog(t, t1, .2)); if (ko <= .01) return;
  const A = project(a.map((v, i) => v + off[i])), B = project(b.map((v, i) => v + off[i]));
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, ex = lerp(mx, A.x, g), ey = lerp(my, A.y, g), fx = lerp(mx, B.x, g), fy = lerp(my, B.y, g);
  const ang = Math.atan2(B.y - A.y, B.x - A.x), nx = -Math.sin(ang) * 18, ny = Math.cos(ang) * 18;
  ctx.save(); ctx.globalAlpha = ko; ctx.lineCap = 'round';
  for (const [w, c] of [[14, INK], [7, color]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(fx, fy); ctx.moveTo(ex - nx, ey - ny); ctx.lineTo(ex + nx, ey + ny); ctx.moveTo(fx - nx, fy - ny); ctx.lineTo(fx + nx, fy + ny); ctx.stroke() }
  if (g > .5) { const k = back(prog(t, t0 + .25, .25)); const tw = textW(text, px), pw = tw + 34, ph = px * 1.35; ctx.translate(mx, my); ctx.scale(k, k);
    ctx.fillStyle = INK; rrect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill(); drawRich(text, 0, 2, px, { stroke: null, base: PAPER }) }
  ctx.restore() }

// glowing path along 3D points (e.g. walking the perimeter), drawn up to fraction u
export function path(t, pts, t0, dur, t1, { color = YEL, w = 12 } = {}) {
  if (t < t0 || t > t1 + .2) return; const u = ease(prog(t, t0, dur)), ko = 1 - ease(prog(t, t1, .2)); const P = pts.map(project);
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); L.push(d); tot += d }
  let left = tot * u; ctx.save(); ctx.globalAlpha = ko; ctx.lineCap = ctx.lineJoin = 'round';
  for (const [lw, c] of [[w + 8, INK], [w, color]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y); let rem = left;
    for (let i = 1; i < P.length && rem > 0; i++) { const f = Math.min(1, rem / L[i - 1]); ctx.lineTo(lerp(P[i - 1].x, P[i].x, f), lerp(P[i - 1].y, P[i].y, f)); rem -= L[i - 1] } ctx.stroke() }
  ctx.restore() }

// card: centred white card with a header badge and rich-text rows
export function card(t, t0, t1, { badge = '', rows = [], y = H * (HORIZ ? .45 : .42), px = 60, wMax = W * (HORIZ ? .52 : .86) } = {}) {
  if (t < t0 || t > t1 + .2) return; const k = Math.min(back(prog(t, t0, .32)), 1.12) * (1 - ease(prog(t, t1, .22))); if (k <= .01) return;
  const lh = px * 1.35, cw = wMax, ch = rows.length * lh + px * 1.6 + (badge ? px * .9 : 0);
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.globalAlpha = clamp(k * 1.3);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; rrect(-cw / 2 + 10, -ch / 2 + 14, cw, ch, 36); ctx.fill();
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 7; rrect(-cw / 2, -ch / 2, cw, ch, 36); ctx.fill(); ctx.stroke();
  let yy = -ch / 2 + px * .9;
  if (badge) { const bw = textW(badge, px * .62) + 50, bh = px * .95; ctx.fillStyle = YEL; rrect(-bw / 2, -ch / 2 - bh / 2, bw, bh, bh / 2); ctx.fill(); ctx.stroke();
    ctx.font = font(px * .62); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(badge, 0, -ch / 2 + 3); yy += px * .55 }
  rows.forEach((r, i) => { const o = typeof r === 'string' ? { s: r } : r; const rp = o.px || px; const a = prog(t, t0 + .2 + i * (o.lag ?? .25), .25); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; drawRich(o.s, 0, yy + lh * i + lh / 2 - px * .2, rp * (o.k || 1), { stroke: null, base: o.color || INK, hi: '#e09a00', w: o.w || 900 }); ctx.restore() });
  ctx.restore() }

// chapter title: big centred banner for long-form sections, e.g. chapterTitle(t, 'PART 2', 'Setting the post', t0, t1)
export function chapterTitle(t, kicker, title, t0, t1) {
  if (t < t0 || t > t1 + .25) return; const k = Math.min(back(prog(t, t0, .35)), 1.1) * (1 - ease(prog(t, t1, .25))); if (k <= .01) return;
  const px = HORIZ ? 96 : 84; const tw = Math.max(textW(title, px), textW(kicker, px * .45)) + px * 1.4, th = px * 2.6;
  ctx.save(); ctx.translate(W / 2, H * (HORIZ ? .42 : .4)); ctx.scale(k, k); ctx.globalAlpha = clamp(k * 1.3);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(-tw / 2 + 10, -th / 2 + 14, tw, th, 30); ctx.fill();
  ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 8; rrect(-tw / 2, -th / 2, tw, th, 30); ctx.fill(); ctx.stroke();
  drawRich(kicker, 0, -px * .55, px * .45, { stroke: null, base: INK, w: 800 }); drawRich(title, 0, px * .35, px, { stroke: null, base: INK }); ctx.restore() }

// counter badge: big number that counts up, with a word under it
export function counter(t, t0, t1, from, to, word, at = [W * .5, H * .62], { dur = .8, px = 150 } = {}) {
  if (t < t0 || t > t1 + .2) return; const k = Math.min(back(prog(t, t0, .3)), 1.15) * (1 - ease(prog(t, t1, .2))); if (k <= .01) return;
  const n = Math.round(lerp(from, to, easeOut(prog(t, t0 + .1, dur)))); ctx.save(); ctx.translate(at[0], at[1]); ctx.scale(k, k);
  drawRich(String(n), 0, 0, px, { sw: .14 }); drawRich(word, 0, px * .78, px * .36, { sw: .2 }); ctx.restore() }

// captions: words of the current line appear as spoken (top of frame); *keywords* in yellow
let CAP = [];
export function setCaptions(lines) { CAP = lines }
function captions(t) {
  const L = CAP.find(l => t >= l.t0 - .05 && t <= l.t1 + .35); if (!L) return;
  const all = L === CAP[0]; const shown = all ? L.words : L.words.filter(w => t >= w.t - .04); if (!shown.length) return;
  // chunk: keep lines short; start a new chunk every ~6 words (on phrase ends when possible)
  const chunks = []; let cur = []; for (const w of L.words) { cur.push(w); if (cur.length >= 6 || (/[,.?!:]$/.test(w.d) && cur.length >= 3)) { chunks.push(cur); cur = [] } } if (cur.length) { if (cur.length <= 2 && chunks.length) { const pv = chunks[chunks.length - 1]; if (pv.length + cur.length <= 7) pv.push(...cur); else { const all2 = pv.concat(cur), h = Math.ceil(all2.length / 2); chunks[chunks.length - 1] = all2.slice(0, h); chunks.push(all2.slice(h)) } } else chunks.push(cur) }
  const last = all ? L.words[0] : shown[shown.length - 1]; const ch = all ? L.words : chunks.find(c => c.includes(last)); const vis = all ? ch : ch.filter(w => t >= w.t - .04);
  const px = HORIZ ? 62 : 78; ctx.font = font(px); const maxW = W * (HORIZ ? .72 : .84); const rows = [[]]; let rw = 0; const sp = ctx.measureText(' ').width * 1.35;
  for (const w of ch) { const ww = ctx.measureText(w.d.replace(/\*/g, '')).width; if (rw + ww > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0 } rows[rows.length - 1].push(w); rw += ww + sp }
  const y0 = HORIZ ? H * .84 - (rows.length - 1) * px * 1.18 : H * .115; rows.forEach((r, ri) => { const tw = r.reduce((a, w) => a + ctx.measureText(w.d.replace(/\*/g, '')).width, 0) + sp * (r.length - 1); let x = W / 2 - tw / 2;
    for (const w of r) { const ww = ctx.measureText(w.d.replace(/\*/g, '')).width; if (vis.includes(w)) { const k = all ? 1 : 1 + .1 * (1 - easeOut(prog(t, w.t - .04, .14)));
        ctx.save(); ctx.translate(x + ww / 2, y0 + ri * px * 1.18); ctx.scale(k, k); drawRich(w.d, 0, 0, px, { sw: .2, base: PAPER, hi: w.hi ? YEL : YEL }); ctx.restore() } x += ww + sp } }) }

// shadow box follows the shot: close-ups get sharp shadows, wide shots keep the full 40-ft box
let sunDir = null;
function fitShadow(c) { if (!sunDir) sunDir = sun.position.clone();
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), h = clamp(d * .9, 5, 20), s = sun.shadow.camera;
  if (h >= 20) { sun.position.copy(sunDir); sun.target.position.set(0, 0, 0) } else { sun.target.position.set(...c.look); sun.position.copy(sunDir).add(sun.target.position) }
  sun.target.updateMatrixWorld(); if (s.right !== h) { s.left = s.bottom = -h; s.right = s.top = h; s.updateProjectionMatrix() } }
let SCENE = null, T = null;
export function use(sceneMod, timing) { SCENE = sceneMod; T = timing; SCENE.build(T) }
export function frame(t) {
  SCENE.update(t); const c = camAt(t); camera.position.set(...c.pos); camera.fov = c.fov; camera.updateProjectionMatrix();
  const lk = new THREE.Vector3(...c.look); camera.lookAt(lk);
  fitShadow(c); renderer.render(scene, camera); ctx.clearRect(0, 0, W, H); ctx.drawImage(gl, 0, 0);
  // gentle vignette for depth
  const vg = ctx.createRadialGradient(W / 2, H * .48, H * .35, W / 2, H * .5, H * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.16)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  SCENE.overlay && SCENE.overlay(t, ctx); captions(t);
  ctx.save(); ctx.globalAlpha = .75; ctx.font = font(34, 800); ctx.fillStyle = PAPER; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 6; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const ty = HORIZ ? 56 : H * .77; ctx.strokeText('@hardhat9956', 48, ty); ctx.fillText('@hardhat9956', 48, ty); ctx.restore();
  return out }
