'use strict';
/* Aurora Vault: your Obsidian vault as a glowing tree, a flower field and a home dashboard.
   Plain JavaScript, no build step. Everything is read from your vault on your machine. */
const obsidian = require('obsidian');
const { Plugin, ItemView, PluginSettingTab, Setting, Notice } = obsidian;

const VIEW_TREE = 'aurora-vault-tree', VIEW_FIELD = 'aurora-vault-field', VIEW_HOME = 'aurora-vault-home';
const DAY = 864e5;
const DEFAULTS = {
  name: '', projectsFolder: '', peopleFolder: 'People', ideasFolder: 'Ideas',
  ignore: 'Templates, Attachments', restingDays: 21, spread: 35, demo: false, openHomeOnStart: false
};
const PALETTE = ['#7fe6cf', '#ff9f7a', '#c6a2ff', '#8fd3ff', '#ffd36e', '#9ff08a', '#ff8fc4', '#7fa8ff', '#f3ee9c', '#ffb36b', '#a3fff0', '#e5a3ff'];

// ---------- small helpers ----------
function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function el(tag, cls, parent, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
function ago(ms) { const d = (Date.now() - ms) / 1000; if (d < 90) return 'just now'; if (d < 3600) return Math.round(d / 60) + 'm ago'; if (d < 86400) return Math.round(d / 3600) + 'h ago'; if (d < 86400 * 14) return Math.round(d / 86400) + 'd ago'; return Math.round(d / 604800) + 'w ago'; }
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function mix(h1, h2, t) { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); const c = s => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return `rgb(${c(16)},${c(8)},${c(0)})`; }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const localDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };

// ---------- reading the vault ----------
function topFolder(path) { const i = path.indexOf('/'); return i < 0 ? null : path.slice(0, i); }
const norm = x => String(x || '').toLowerCase().replace(/^[\d\s._-]+/, '').trim();
// Find the folder the user meant, forgiving "Projects" vs "01 Projects" and letter case.
function resolveFolder(paths, want) {
  want = String(want || '').trim().replace(/^\/|\/$/g, ''); if (!want) return '';
  if (paths.some(p => p.startsWith(want + '/'))) return want;
  const tops = [...new Set(paths.map(topFolder).filter(Boolean))];
  return tops.find(t => t.toLowerCase() === want.toLowerCase()) || tops.find(t => norm(t) === norm(want)) || null;
}
function subOf(path, pf) {
  const parts = (pf ? path.slice(pf.length + 1) : path).split('/');
  return parts.length > 2 ? parts[1] : null;
}
function projectOf(path, s, pf) {
  let p = path;
  if (pf) { if (!p.startsWith(pf + '/')) return null; p = p.slice(pf.length + 1); }
  const top = topFolder(p);
  if (!top || top.startsWith('_') || top.startsWith('.')) return null;
  if (norm(top) === norm(s.peopleFolder) || norm(top) === norm(s.ideasFolder)) return null;
  return top;
}
const TASK_RE = /^\s*(?:[-*+]|\d+[.)])\s+\[(.)\]\s*(.*)$/;
function parseDue(text) { const m = text.match(/(?:📅|due::?)\s*(\d{4}-\d{2}-\d{2})/); return m ? new Date(m[1] + 'T00:00:00').getTime() : null; }
function cleanTask(text) { return text.replace(/(?:📅|⏳|🛫|✅|➕)\s*\d{4}-\d{2}-\d{2}/g, '').replace(/\[\w+::[^\]]*\]/g, '').replace(/\s+#\S+/g, '').trim(); }

async function readVault(app, s, withTasks) {
  if (s.demo) return demoModel();
  const ignore = (s.ignore || '').split(',').map(x => x.trim().replace(/\/$/, '')).filter(Boolean);
  const files = app.vault.getMarkdownFiles().filter(f => !ignore.some(i => f.path === i || f.path.startsWith(i + '/')));
  const rl = app.metadataCache.resolvedLinks || {};
  const paths = files.map(f => f.path);
  let pf = resolveFolder(paths, s.projectsFolder), warn = null;
  if (pf === null) { warn = `No folder called "${s.projectsFolder}" was found, so every top folder is a branch. Clear "Projects folder" in the plugin settings.`; pf = ''; }
  else if (pf && !paths.some(p => projectOf(p, s, pf))) { warn = `"${pf}" has no subfolders, so every top folder is a branch instead.`; pf = ''; }
  const people = resolveFolder(paths, s.peopleFolder) || s.peopleFolder;
  const notes = [];
  for (const f of files) {
    const cache = app.metadataCache.getFileCache(f) || {};
    const fm = cache.frontmatter || {};
    const tags = (obsidian.getAllTags ? obsidian.getAllTags(cache) : []) || [];
    const n = { path: f.path, name: f.basename, file: f, project: projectOf(f.path, s, pf), sub: subOf(f.path, pf), top: topFolder(f.path),
      ctime: f.stat.ctime, mtime: f.stat.mtime, out: Object.keys(rl[f.path] || {}), inCount: 0, tags, fm, tasks: [] };
    if (withTasks && cache.listItems && cache.listItems.some(li => li.task !== undefined)) {
      const lines = (await app.vault.cachedRead(f)).split('\n');
      for (const li of cache.listItems) {
        if (li.task === undefined) continue;
        const line = li.position.start.line, m = (lines[line] || '').match(TASK_RE);
        if (m) n.tasks.push({ text: cleanTask(m[2]), done: m[1] !== ' ', line, due: parseDue(m[2]) });
      }
    }
    notes.push(n);
  }
  const model = finish(notes, Object.assign({}, s, { peopleFolder: people }), app.vault.getName());
  model.warn = warn;
  return model;
}

function finish(notes, s, vaultName) {
  const byPath = new Map(notes.map(n => [n.path, n]));
  for (const n of notes) for (const p of n.out) { const t = byPath.get(p); if (t) t.inCount++; }
  const now = Date.now(), week = now - 7 * DAY;
  const groups = new Map();
  for (const n of notes) if (n.project) { if (!groups.has(n.project)) groups.set(n.project, []); groups.get(n.project).push(n); }
  const projects = [...groups.entries()].map(([name, ns]) => {
    ns.sort((a, b) => a.ctime - b.ctime);
    const last = Math.max(...ns.map(n => n.mtime)), tasks = ns.flatMap(n => n.tasks.map(t => Object.assign({ note: n }, t)));
    const sm = new Map(); for (const n of ns) if (n.sub) { if (!sm.has(n.sub)) sm.set(n.sub, []); sm.get(n.sub).push(n); }
    const subs = [...sm.entries()].map(([name, notes]) => ({ name, notes })).sort((a, b) => b.notes.length - a.notes.length);
    return { name, notes: ns, subs, count: ns.length, last, touched: ns.filter(n => n.mtime >= week).length,
      resting: now - last > (s.restingDays || 21) * DAY, tasks, open: tasks.filter(t => !t.done), done: tasks.filter(t => t.done).length };
  }).sort((a, b) => b.count - a.count);
  projects.forEach((p, i) => { p.color = PALETTE[i % PALETTE.length]; });
  const links = notes.reduce((a, n) => a + n.out.length, 0);
  const isPerson = n => norm(n.top) === norm(s.peopleFolder) || n.tags.includes('#person');
  const people = notes.filter(isPerson).sort((a, b) => b.mtime - a.mtime);
  const ideas = notes.filter(n => norm(n.top) === norm(s.ideasFolder) || n.tags.includes('#idea'));
  const stats = {
    notes: notes.length, links, perNote: notes.length ? links / notes.length : 0,
    touched: notes.filter(n => n.mtime >= week).length,
    unlinked: notes.filter(n => !n.out.length && !n.inCount).length, projects: projects.length, branches: projects.reduce((a, p) => a + 1 + p.subs.length, 0),
    people: people.length, ideas: ideas.length
  };
  const connected = [...notes].sort((a, b) => (b.inCount + b.out.length) - (a.inCount + a.out.length)).slice(0, 5);
  return { vaultName, notes, projects, stats, people, ideas, connected, insights: insights(notes, projects), now };
}

function insights(notes, projects) {
  const out = [], now = new Date();
  if (!notes.length) return ['Your vault is empty. Write a note and watch the tree sprout.'];
  const months = new Map();
  for (const n of notes) { const d = new Date(n.ctime), k = d.getFullYear() * 12 + d.getMonth(); months.set(k, (months.get(k) || 0) + 1); }
  const [bk, bv] = [...months.entries()].sort((a, b) => b[1] - a[1])[0];
  out.push(`Busiest month so far was ${MONTHS[bk % 12]} ${Math.floor(bk / 12)}, with ${bv} new notes.`);
  const thisK = now.getFullYear() * 12 + now.getMonth();
  out.push(`${months.get(thisK) || 0} new notes this month, against ${months.get(thisK - 1) || 0} last month.`);
  const live = projects.filter(p => !p.resting);
  const fast = [...live].sort((a, b) => b.touched - a.touched)[0];
  if (fast && fast.touched) out.push(`${fast.name} is growing fastest: ${fast.touched} notes touched this week.`);
  const quiet = [...live].sort((a, b) => a.last - b.last)[0];
  if (quiet && quiet !== fast && Date.now() - quiet.last > 2 * DAY) out.push(`${quiet.name} has been quiet for ${Math.round((Date.now() - quiet.last) / DAY)} days.`);
  for (const p of projects.filter(p => p.resting)) out.push(`${p.name} is resting in the roots.`);
  return out;
}

// ---------- demo vault (for trying it out, or an empty vault) ----------
function demoModel() {
  const r = rng(42), now = Date.now(), today = localDay(now);
  const P = [
    ['Thesis', 60, 1, ['Finish the chapter 3 outline', 'Email the advisor the methods draft', 'Pull ten new sources']],
    ['Channel', 54, 6, ['Film the B-roll for episode 12', 'Write the hook for the next short', 'Reply to comments']],
    ['Studio', 48, 3, ['Bounce the final mix for the EP', 'Send stems to the mastering engineer', "Book Thursday's session"]],
    ['Reading', 32, 0.02, ['Finish the current book', 'Write notes on chapter 4']],
    ['Fitness', 30, 0.8, ['Long run on Saturday', "Log this week's lifts"]],
    ['Japan trip', 26, 7, ['Book the Kyoto ryokan', 'Buy the rail pass']],
    ['Garden', 20, 1, ['Plant the garlic', 'Order seeds for spring']],
    ['Writing', 18, 2, ['Draft the essay on slow work']],
    ['AI', 14, 6, ['Try the new eval idea']],
    ['Side app', 12, 24, ['Pick it back up in spring']]
  ];
  const due = { 'Bounce the final mix for the EP': 0, 'Film the B-roll for episode 12': 0, 'Finish the chapter 3 outline': 0, 'Book the Kyoto ryokan': 3, 'Email the advisor the methods draft': 4 };
  const words = ['Notes', 'Draft', 'Idea', 'Log', 'Meeting', 'Research', 'Outline', 'Session', 'Plan', 'Review', 'Sketch', 'Reference'];
  const notes = [];
  for (const [name, count, lastDays, tasks] of P) {
    const last = now - lastDays * DAY, ns = [];
    for (let i = 0; i < count; i++) {
      const age = i === 0 ? 300 : Math.pow(r(), 1.6) * 290 + lastDays;
      const ctime = now - age * DAY;
      const mtime = i === 1 ? last : Math.min(last, ctime + r() * (now - ctime) * (r() < .35 ? 1 : .4));
      const nm = i === 0 ? 'Project Summary' : `${words[Math.floor(r() * words.length)]} ${i}`;
      const sub = count >= 20 && i > 1 && r() < .6 ? ['Drafts', 'Research', 'Meetings', 'Archive'][Math.floor(r() * (count >= 40 ? 4 : 2))] : null;
      ns.push({ sub, path: `${name}/${nm}.md`, name: i === 0 ? `${name} / Project Summary` : `${name} / ${nm}`, project: name, top: name,
        ctime, mtime: Math.max(ctime, mtime), out: [], inCount: 0, tags: [], fm: {}, tasks: [] });
    }
    ns[1].tasks = tasks.map((t, k) => ({ text: t, done: false, line: k, due: t in due ? today + due[t] * DAY : null }));
    ns[2].tasks = [{ text: 'Tidy the folder', done: true, line: 0, due: null }];
    for (const n of ns.slice(1)) { if (r() < .55) n.out.push(ns[0].path); n.out.push(ns[1 + Math.floor(r() * (ns.length - 1))].path); }
    notes.push(...ns);
  }
  for (let i = 0; i < 40; i++) { const a = notes[Math.floor(r() * notes.length)], b = notes[Math.floor(r() * notes.length)]; if (a !== b) a.out.push(b.path); }
  for (const [nm, role, next] of [['Rin', 'Advisor', 'Methods draft review'], ['Sam', 'Engineer', 'Send stems Friday']])
    notes.push({ path: `People/${nm}.md`, name: nm, project: null, top: 'People', ctime: now - 90 * DAY, mtime: now - 2 * DAY, out: [], inCount: 0, tags: ['#person'], fm: { role, next }, tasks: [] });
  for (const n of notes) n.out = [...new Set(n.out.filter(p => p !== n.path))];
  return finish(notes, Object.assign({}, DEFAULTS), 'Demo vault');
}

// ---------- 3D camera ----------
function project(cam, W, H, x, y, z) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const y2 = dy * cp + z1 * sp, z2 = z1 * cp - dy * sp;
  if (z2 < 0.05) return null;
  const s = cam.focal / z2;
  return [W / 2 + x1 * s, H * cam.cy - y2 * s, z2, s];
}
function orbit(cam, tx, ty, tz, dist) {
  const b = -dist * Math.cos(cam.pitch);
  cam.x = tx + b * Math.sin(cam.yaw); cam.y = ty + dist * Math.sin(cam.pitch); cam.z = tz + b * Math.cos(cam.yaw);
}

// ---------- shared sky ----------
class Sky {
  constructor() { this.off = document.createElement('canvas'); this.off.width = 200; this.off.height = 120; this.frame = 0; const r = rng(7); this.stars = Array.from({ length: 220 }, () => [r(), r() * .8, r() * 1.2 + .2, r() * 6]); }
  aurora(t, strength) {
    if (this.frame++ % 3) return this.off;
    const o = this.off.getContext('2d'), w = 200, h = 120; o.clearRect(0, 0, w, h); o.globalCompositeOperation = 'lighter';
    const bands = [['#3dffa0', .0, .55], ['#8a5cff', .9, .4], ['#ff5fa8', 1.9, .25], ['#4fd1ff', 2.7, .3]];
    for (const [c, ph, a] of bands) {
      const L = h * .42, g = o.createLinearGradient(0, 0, 0, L);
      g.addColorStop(0, rgba(c, 0)); g.addColorStop(.25, rgba(c, a * strength)); g.addColorStop(1, rgba(c, 0));
      o.fillStyle = g;
      for (let x = 0; x < w; x++) {
        const y = h * (.1 + ph * .03) + Math.sin(x * .035 + t * .18 + ph) * h * .05 + Math.sin(x * .012 - t * .11 + ph * 2) * h * .07;
        const k = .5 + .5 * Math.sin(x * .02 + t * .3 + ph * 3);
        o.globalAlpha = .35 + .65 * k; o.save(); o.translate(x, y); o.fillRect(0, 0, 1, L); o.restore();
      }
    }
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    return this.off;
  }
  draw(ctx, W, H, t, opts) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, opts.top || '#070b1c'); g.addColorStop(.55, opts.mid || '#120f2a'); g.addColorStop(1, opts.bottom || '#05060c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, s, p] of this.stars) { ctx.globalAlpha = (.35 + .35 * Math.sin(t * 1.3 + p)) * (opts.stars ?? 1); ctx.fillStyle = '#fff'; ctx.fillRect(x * W, y * H * (opts.starLimit || 1), s, s); }
    ctx.globalAlpha = 1;
    if (opts.aurora) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = opts.aurora; ctx.drawImage(this.aurora(t, 1), 0, -H * .02, W, H * .75); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}

// sprite cache for glows and flowers
const SPRITES = new Map();
function glowSprite(color) {
  const k = 'g' + color; if (SPRITES.has(k)) return SPRITES.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, rgba(color, .9)); g.addColorStop(.5, rgba(color, .25)); g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); SPRITES.set(k, c); return c;
}
function flowerSprite(color) {
  const k = 'f' + color; if (SPRITES.has(k)) return SPRITES.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32);
  for (let i = 0; i < 5; i++) { x.rotate(Math.PI * 2 / 5); const g = x.createLinearGradient(0, 0, 0, -22); g.addColorStop(0, '#fff'); g.addColorStop(1, rgba(color, .85)); x.fillStyle = g; x.beginPath(); x.ellipse(0, -11, 7, 12, 0, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(0, 0, 4.5, 0, Math.PI * 2); x.fill();
  SPRITES.set(k, c); return c;
}

// ---------- base view with a canvas and an animation loop ----------
class CanvasView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.model = null; this.sky = new Sky(); this.t0 = performance.now(); }
  getIcon() { return this.icon; }
  async onOpen() {
    const root = this.contentEl; root.innerHTML = ''; root.classList.add('vg-view');
    this.canvas = el('canvas', 'vg-canvas', root); this.ctx = this.canvas.getContext('2d');
    this.ui = el('div', 'vg-ui', root); this.tip = el('div', 'vg-tip', root); this.tip.hidden = true;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(root);
    this.canvas.addEventListener('pointermove', e => this.onMove(e));
    this.canvas.addEventListener('pointerleave', () => { this.tip.hidden = true; this.hover = null; });
    this.canvas.addEventListener('click', e => this.onClick(e));
    this.buildUI(); this.resize(); if (this.W < 600 && this.panel) { this.showPanel = true; this.ui.querySelector('.vg-toggle').click(); } await this.refresh();
    const loop = now => { if (!this.canvas) return; this.draw((now - this.t0) / 1000); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  }
  async onClose() { cancelAnimationFrame(this.raf); if (this.ro) this.ro.disconnect(); this.canvas = null; }
  resize() { const r = this.contentEl.getBoundingClientRect(), d = window.devicePixelRatio || 1; this.W = Math.max(1, r.width); this.H = Math.max(1, r.height); this.canvas.width = Math.round(this.W * d); this.canvas.height = Math.round(this.H * d); this.ctx.setTransform(d, 0, 0, d, 0, 0); }
  async refresh() { this.model = await readVault(this.app, this.plugin.settings, false); this.rebuild(); this.renderUI(); }
  pick(e) { const r = this.canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, bd = 14 * 14; for (const h of this.hits || []) { const d = (h[0] - mx) ** 2 + (h[1] - my) ** 2; if (d < bd) { bd = d; best = h; } } return [best, mx, my]; }
  onMove(e) {
    const [h, mx, my] = this.pick(e); this.hover = h ? h[2] : null; this.canvas.style.cursor = h ? 'pointer' : '';
    if (h) { this.tip.hidden = false; this.tip.textContent = h[2].name; this.tip.style.left = Math.min(mx + 14, this.W - 220) + 'px'; this.tip.style.top = (my + 12) + 'px'; } else this.tip.hidden = true;
  }
  onClick(e) { const [h] = this.pick(e); if (h) this.plugin.openNote(h[2]); }
}

// ---------- the tree ----------
class TreeView extends CanvasView {
  constructor(leaf, plugin) { super(leaf, plugin); this.icon = 'tree-deciduous'; this.cam = { yaw: 0, pitch: .12, focal: 600, cy: .56 }; this.spin = true; this.cut = 1; this.focus = null; this.showPanel = true; }
  getViewType() { return VIEW_TREE; }
  getDisplayText() { return 'Vault tree'; }
  buildUI() {
    this.panel = el('div', 'vg-panel vg-glass', this.ui);
    const tg = el('button', 'vg-toggle', this.ui, 'Hide panels');
    tg.onclick = () => { this.showPanel = !this.showPanel; this.panel.hidden = !this.showPanel; this.timebar.hidden = !this.showPanel; tg.textContent = this.showPanel ? 'Hide panels' : 'Show panels'; };
    this.timebar = el('div', 'vg-timebar', this.ui);
    this.slider = el('input', 'vg-range', this.timebar); this.slider.type = 'range'; this.slider.min = 0; this.slider.max = 1000; this.slider.value = 1000; this.slider.setAttribute('aria-label', 'Show the vault as it was on this date');
    this.dateLbl = el('span', 'vg-date', this.timebar, 'Today');
    this.slider.oninput = () => { this.cut = this.slider.value / 1000; this.updateDate(); };
    const regrow = el('button', 'vg-chip', this.timebar, 'Regrow'); regrow.onclick = () => { this.t0 = performance.now(); };
    let drag = null;
    this.canvas.addEventListener('pointerdown', e => { drag = [e.clientX, this.cam.yaw]; this.spin = false; });
    window.addEventListener('pointerup', () => drag = null);
    this.canvas.addEventListener('pointermove', e => { if (drag && e.buttons) this.cam.yaw = drag[1] + (e.clientX - drag[0]) * .006; });
    this.canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp((this.zoom || 1) * (e.deltaY > 0 ? 1.08 : .93), .45, 2.2); }, { passive: false });
    this.canvas.addEventListener('dblclick', () => { this.spin = true; this.zoom = 1; });
  }
  updateDate() {
    const m = this.model; if (!m || !m.notes.length) return;
    const t0 = Math.min(...m.notes.map(n => n.ctime)), at = t0 + (Date.now() - t0) * this.cut; this.cutTime = at;
    this.dateLbl.textContent = this.cut >= .999 ? 'Today' : new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
  rebuild() {
    const m = this.model, live = m.projects.filter(p => !p.resting), rest = m.projects.filter(p => p.resting);
    const maxC = Math.max(1, ...m.projects.map(p => p.count)), TOP = 1.15, r = rng(11);
    this.top = TOP; this.updateDate();
    // trunk: braided strands
    this.strands = [];
    for (let s = 0; s < 9; s++) { const pts = [], ph = s / 9 * Math.PI * 2, tw = 3 + (s % 3); for (let i = 0; i <= 40; i++) { const y = i / 40 * TOP, rr = .05 + .075 * Math.pow(Math.sin(Math.PI * y / TOP * 1.5 + .3), 2) * (1 - y / TOP * .5); pts.push([Math.cos(ph + y * tw) * rr, y, Math.sin(ph + y * tw) * rr]); } this.strands.push(pts); }
    // ground flare
    this.flare = [];
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, L = .2 + r() * .55, pts = []; for (let k = 0; k <= 6; k++) { const d = k / 6 * L; pts.push([Math.cos(a) * (.04 + d), Math.max(0, .12 * (1 - k / 6) - d * .05), Math.sin(a) * (.04 + d)]); } this.flare.push(pts); }
    // branches, one per active project
    const bez = (a, b, c, t) => a.map((v, i) => (1 - t) * (1 - t) * v + 2 * (1 - t) * t * b[i] + t * t * c[i]);
    this.branches = live.map((p, i) => {
      const az = i * 2.39996 + .4, L = .7 + 1.1 * Math.sqrt(p.count / maxC), hx = Math.cos(az), hz = Math.sin(az);
      const reach = .2 + .0115 * (this.plugin.settings.spread ?? 35) + .3 * r(), C = [0, TOP, 0], B1 = [hx * L * reach * .65, TOP + L * .4, hz * L * reach * .65], B2 = [hx * L * reach, TOP + L * (.85 + .3 * r()), hz * L * reach];
      const pts = Array.from({ length: 25 }, (_, k) => bez(C, B1, B2, k / 24));
      const twigAt = (n, a, t, hx, hz, scale) => {
        const conn = n.inCount + n.out.length, len = (.08 + .14 * r()) * (1 + Math.min(conn, 30) * .03) * scale, ang = r() * Math.PI * 2;
        const dir = [hx * .25 + Math.cos(ang) * .45, .7 + r() * .5, hz * .25 + Math.sin(ang) * .45];
        const b = [a[0] + dir[0] * len, a[1] + dir[1] * len, a[2] + dir[2] * len], mid = [(a[0] + b[0]) / 2 + (r() - .5) * .03, (a[1] + b[1]) / 2 + .02, (a[2] + b[2]) / 2 + (r() - .5) * .03];
        return { pts: [a, mid, b], note: n, t, conn };
      };
      const direct = p.notes.filter(n => !n.sub);
      const twigs = direct.map((n, k) => { const t = .12 + .86 * (k + .5) / Math.max(1, direct.length); return twigAt(n, bez(C, B1, B2, t), t, hx, hz, 1.2 - t * .4); });
      const subs = p.subs.map((sb, k) => {
        const at = .3 + .6 * (k + .5) / p.subs.length, A = bez(C, B1, B2, at), side = (k % 2 ? 1 : -1) * (.55 + .35 * r()), sa = az + side;
        const sx = Math.cos(sa), sz = Math.sin(sa), Ls = .3 + .5 * Math.sqrt(sb.notes.length / maxC);
        const S1 = [A[0] + sx * Ls * .35, A[1] + Ls * .35, A[2] + sz * Ls * .35], S2 = [A[0] + sx * Ls * .6, A[1] + Ls * (.75 + .3 * r()), A[2] + sz * Ls * .6];
        const spts = Array.from({ length: 15 }, (_, j) => bez(A, S1, S2, j / 14));
        const stw = sb.notes.map((n, j) => { const t = .15 + .85 * (j + .5) / sb.notes.length; return twigAt(n, bez(A, S1, S2, t), t, sx, sz, .8); });
        return { name: sb.name, at, pts: spts, twigs: stw, tip: S2 };
      });
      return { p, pts, twigs, subs, tip: B2 };
    });
    // roots for resting projects
    this.roots = rest.map((p, i) => {
      const az = i * 2.4 + 1.3, L = .6 + .6 * Math.sqrt(p.count / maxC), hx = Math.cos(az), hz = Math.sin(az);
      const pts = Array.from({ length: 16 }, (_, k) => { const t = k / 15; return [hx * L * t * 1.3, -L * .5 * t * t - .02, hz * L * t * 1.3]; });
      const twigs = p.notes.map((n, k) => { const t = .25 + .75 * (k + .5) / p.notes.length, a = pts[Math.round(t * 15)]; const b = [a[0] + (r() - .5) * .18, a[1] - r() * .12, a[2] + (r() - .5) * .18]; return { pts: [a, b], note: n, t }; });
      return { p, pts, twigs, tip: pts[15] };
    });
    this.loose = m.notes.filter(n => !n.project && !(n.top === this.plugin.settings.peopleFolder)).slice(0, 200).map(n => { const a = r() * Math.PI * 2, rr = .12 + r() * .25; return { note: n, p: [Math.cos(a) * rr, TOP + (r() - .3) * .25, Math.sin(a) * rr] }; });
  }
  renderUI() {
    const m = this.model, P = this.panel; P.innerHTML = '';
    el('div', 'vg-h', P, m.vaultName); el('div', 'vg-sub', P, `${m.stats.notes} notes, ${m.stats.links} links`);
    if (m.warn) el('p', 'vg-warn', P, m.warn);
    el('div', 'vg-label', P, 'Projects');
    const list = el('div', 'vg-list', P); let all = false;
    const fill = () => {
      list.innerHTML = '';
      for (const p of (all ? m.projects : m.projects.slice(0, 6))) {
        const row = el('button', 'vg-row' + (this.focus === p.name ? ' on' : ''), list); const d = el('i', 'vg-dot', row); d.style.background = p.color;
        el('span', '', row, p.name + (p.subs.length ? ` · ${p.subs.length} sub` : '') + (p.resting ? ' · resting' : '')); el('b', '', row, String(p.count));
        row.onclick = () => { this.focus = this.focus === p.name ? null : p.name; fill(); };
      }
      if (m.projects.length > 6) { const more = el('button', 'vg-more', list, all ? 'Fewer' : `All ${m.projects.length} projects`); more.onclick = () => { all = !all; fill(); }; }
      if (!m.projects.length) el('div', 'vg-sub', list, 'Put notes in folders: each top folder becomes a branch. Folders starting with _ are skipped.');
    };
    fill();
    el('div', 'vg-label', P, 'Tree scan');
    const g = el('div', 'vg-stats', P), s = m.stats;
    for (const [v, k] of [[s.notes, 'notes'], [s.links, 'links'], [s.perNote.toFixed(1), 'links a note'], [s.touched, 'touched this week'], [s.unlinked, 'unlinked'], [s.branches, 'branches']]) { const c = el('div', '', g); el('b', '', c, String(v)); el('span', '', c, k); }
    el('div', 'vg-label', P, 'Most connected');
    const mc = el('div', 'vg-list', P);
    for (const n of m.connected) { const row = el('button', 'vg-row', mc); const p = m.projects.find(p => p.name === n.project); const d = el('i', 'vg-dot', row); d.style.background = p ? p.color : '#fff'; el('span', '', row, n.name); el('b', '', row, String(n.inCount + n.out.length)); row.onclick = () => this.plugin.openNote(n); }
    el('div', 'vg-label', P, 'What the tree shows');
    for (const line of m.insights) el('p', 'vg-insight', P, line);
    if (this.plugin.settings.demo) el('p', 'vg-sub', P, 'Showing a made-up demo vault. Turn off demo mode in the plugin settings to see yours.');
  }
  draw(t) {
    const { ctx, W, H } = this; if (!this.model) return;
    this.cam.focal = Math.min(H * .95, W * 1.25) * (this.zoom || 1);
    if (this.spin) this.cam.yaw += .0012;
    orbit(this.cam, 0, 1.6, 0, 5.2);
    this.sky.draw(ctx, W, H, t, { aurora: .9, top: '#050816', mid: '#0d0b22', bottom: '#030308' });
    const P = (p) => project(this.cam, W, H, p[0], p[1], p[2]);
    const g = clamp(t / 6, 0, 1), ease = 1 - Math.pow(1 - g, 3), cutT = this.cut >= .999 ? Infinity : this.cutTime;
    ctx.globalCompositeOperation = 'lighter';
    // floor grid
    ctx.lineWidth = 1;
    for (let i = -8; i <= 8; i++) for (const axis of [0, 1]) {
      const a = axis ? [i * .5, 0, -4] : [-4, 0, i * .5], b = axis ? [i * .5, 0, 4] : [4, 0, i * .5];
      const pa = P(a), pb = P(b); if (!pa || !pb) continue; ctx.strokeStyle = 'rgba(140,150,220,.07)'; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
    }
    for (const rr of [.4, .7, 1.05]) { ctx.strokeStyle = 'rgba(200,210,255,.10)'; ctx.beginPath(); for (let k = 0; k <= 48; k++) { const q = P([Math.cos(k / 48 * 6.283) * rr, 0, Math.sin(k / 48 * 6.283) * rr]); if (q) k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
    const line = (pts, upto) => { let started = false; const n = Math.max(1, Math.floor((pts.length - 1) * upto)); for (let k = 0; k <= n; k++) { const q = P(pts[k]); if (!q) { started = false; continue; } if (!started) { ctx.moveTo(q[0], q[1]); started = true; } else ctx.lineTo(q[0], q[1]); } };
    const glow = (build, color, w, alpha) => { for (const [lw, a, c] of [[w * 7, .05, color], [w * 2.6, .22, color], [w, .85, mix(color.startsWith('#') ? color : '#ffffff', '#ffffff', .45)]]) { ctx.strokeStyle = c.startsWith('#') ? rgba(c, a * alpha) : c.replace('rgb(', 'rgba(').replace(')', `,${a * alpha})`); ctx.lineWidth = lw; ctx.beginPath(); build(); ctx.stroke(); } };
    const dim = name => this.focus && this.focus !== name ? .18 : 1;
    // ground flare and trunk
    const fl = clamp(ease * 3, 0, 1); glow(() => { for (const f of this.flare) line(f, fl); }, '#e8ecff', .7, .8);
    const tg = clamp(ease * 2.2, 0, 1); glow(() => { for (const s of this.strands) line(s, tg); }, '#f4f2ff', 1, 1);
    // branches and twigs
    this.hits = [];
    const bg = clamp((ease - .3) / .5, 0, 1);
    for (const b of [...this.branches, ...this.roots]) {
      const all = b.twigs.concat(...(b.subs || []).map(x => x.twigs)), vis = all.filter(w => w.note.ctime <= cutT); if (!vis.length && cutT !== Infinity) continue;
      const frac = bg * (cutT === Infinity ? 1 : Math.max(.15, vis.length / Math.max(1, all.length))), a = dim(b.p.name) * (b.p.resting ? .55 : 1);
      glow(() => line(b.pts, frac), b.p.color, 1.6, a);
      const drawTwigs = (list, upto, alpha) => {
        const shown = list.filter(w => w.note.ctime <= cutT && w.t <= upto + .02);
        glow(() => { for (const w of shown) line(w.pts, 1); }, b.p.color, .6, alpha * .8);
        for (const w of shown) {
          const q = P(w.pts[w.pts.length - 1]); if (!q) continue;
          const rad = clamp(q[3] * .012 * (1 + Math.sqrt(w.conn || 0) * .35), 1.5, 9), tw = .75 + .25 * Math.sin(t * 2 + w.t * 40);
          ctx.globalAlpha = alpha * tw; ctx.drawImage(glowSprite(b.p.color), q[0] - rad * 2, q[1] - rad * 2, rad * 4, rad * 4); ctx.globalAlpha = 1;
          this.hits.push([q[0], q[1], w.note]);
        }
      };
      drawTwigs(b.twigs, frac, a);
      for (const sb of b.subs || []) {
        if (cutT !== Infinity && !sb.twigs.some(w => w.note.ctime <= cutT)) continue;
        const sf = clamp((frac - sb.at) / .3, 0, 1); if (sf <= 0) continue;
        glow(() => line(sb.pts, sf), b.p.color, 1.05, a);
        drawTwigs(sb.twigs, sf, a);
        if (sf > .9) { const q = P(sb.tip); if (q) { ctx.globalCompositeOperation = 'source-over'; ctx.font = '11px var(--font-interface, sans-serif)'; ctx.fillStyle = `rgba(225,230,255,${.55 * a})`; ctx.fillText(sb.name, q[0] + 6, q[1] - 4); ctx.globalCompositeOperation = 'lighter'; } }
      }
      ctx.globalAlpha = 1;
      if (frac > .9 && this.showPanel !== null) { const q = P(b.tip); if (q) { ctx.globalCompositeOperation = 'source-over'; ctx.font = '12px var(--font-interface, sans-serif)'; ctx.fillStyle = `rgba(235,238,255,${.75 * a})`; ctx.fillText(b.p.name, q[0] + 8, q[1] - 6); ctx.globalCompositeOperation = 'lighter'; } }
    }
    for (const l of this.loose) { if (l.note.ctime > cutT) continue; const q = P(l.p); if (!q) continue; ctx.globalAlpha = .6 * bg; ctx.drawImage(glowSprite('#ffffff'), q[0] - 4, q[1] - 4, 8, 8); this.hits.push([q[0], q[1], l.note]); }
    ctx.globalAlpha = 1;
    // core orb at the crown
    const c = P([0, this.top, 0]);
    if (c) { const pulse = 1 + .06 * Math.sin(t * 2), R = c[3] * .22 * pulse * clamp(ease * 4, 0, 1); const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * 2.4); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(.18, 'rgba(255,210,140,.9)'); gr.addColorStop(.45, 'rgba(255,150,70,.25)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c[0], c[1], R * 2.4, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,120,.35)'; ctx.lineWidth = 1; for (const k of [1.25, 1.6]) { ctx.beginPath(); ctx.arc(c[0], c[1], R * k, 0, 7); ctx.stroke(); } }
    ctx.globalCompositeOperation = 'source-over';
  }
}

// ---------- the flower field ----------
const LIGHTS = {
  Moonlight: { top: '#070a1f', mid: '#1c2142', horizon: '#3a4266', ground: '#0a0e18', blade: '#1f4a48', orb: '#dfe8ff', orbX: .78, orbY: .14, aurora: .55, stars: 1 },
  Dusk: { top: '#120a26', mid: '#3d2148', horizon: '#9b5878', ground: '#140b16', blade: '#3b2a4a', orb: '#ffb38a', orbX: .3, orbY: .3, aurora: .25, stars: .6 },
  Dawn: { top: '#1d2c58', mid: '#5a6a9a', horizon: '#f2c9a5', ground: '#2a2a36', blade: '#2f5a50', orb: '#fff4d6', orbX: .72, orbY: .2, aurora: 0, stars: .15 }
};
class FieldView extends CanvasView {
  constructor(leaf, plugin) { super(leaf, plugin); this.icon = 'flower-2'; this.mode = 'Overview'; this.light = 'Dusk'; this.wind = .5; this.bloom = true; this.drift = true; this.cam = { x: 0, y: 5, z: -3, yaw: 0, pitch: .5, focal: 600, cy: .5 }; this.walkZ = -1; }
  getViewType() { return VIEW_FIELD; }
  getDisplayText() { return 'Flower field'; }
  buildUI() {
    el('div', 'vg-title', this.ui, 'Flower field');
    this.legend = el('div', 'vg-legend vg-glass', this.ui);
    const bar = el('div', 'vg-bar vg-glass', this.ui);
    const group = (opts, get, set) => { const g = el('div', 'vg-seg', bar); const bs = opts.map(o => { const b = el('button', 'vg-chip', g, o); b.onclick = () => { set(o); bs.forEach(x => x.classList.toggle('on', x.textContent === get())); }; return b; }); bs.forEach(x => x.classList.toggle('on', x.textContent === get())); };
    group(['Walk', 'Overview'], () => this.mode, v => this.mode = v);
    group(['Moonlight', 'Dusk', 'Dawn'], () => this.light, v => this.light = v);
    const w = el('label', 'vg-wind', bar, 'Wind '); const ws = el('input', 'vg-range', w); ws.type = 'range'; ws.min = 0; ws.max = 100; ws.value = 50; ws.oninput = () => this.wind = ws.value / 100;
    const tog = (name, key) => { const b = el('button', 'vg-chip' + (this[key] ? ' on' : ''), bar, name); b.onclick = () => { this[key] = !this[key]; b.classList.toggle('on', this[key]); }; };
    tog('Bloom', 'bloom'); tog('Drift', 'drift');
    const rg = el('button', 'vg-chip', bar, 'Regrow'); rg.onclick = () => this.t0 = performance.now();
  }
  rebuild() {
    const m = this.model, r = rng(5), now = Date.now();
    this.items = []; this.patches = [];
    m.projects.forEach((p, i) => {
      const rad = 1.0 * Math.sqrt(i + .6), a = i * 2.39996 + .5, cx = Math.cos(a) * rad * 1.6, cz = 7 + Math.sin(a) * rad * 1.5, pr = .35 + .11 * Math.sqrt(p.count);
      this.patches.push({ p, x: cx, z: cz, r: pr });
      for (const n of p.notes) {
        const aa = r() * 6.283, dd = Math.sqrt(r()) * pr, rec = Math.exp(-(now - n.mtime) / (16 * DAY));
        this.items.push({ kind: 'f', x: cx + Math.cos(aa) * dd, z: cz + Math.sin(aa) * dd, h: .22 + r() * .3 + Math.min(n.inCount, 20) * .01, b: p.resting ? .08 : Math.max(.12, rec), color: p.color, note: n, delay: r() * .6, ph: r() * 6 });
      }
    });
    for (let i = 0; i < 1500; i++) { const z = .3 + Math.pow(r(), 1.7) * 20; this.items.push({ kind: 'g', x: (r() - .5) * (6 + z * 1.4), z, h: .12 + r() * .32, w: .012 + r() * .014, ph: r() * 6, tone: r() }); }
    this.motes = Array.from({ length: 70 }, () => ({ x: (r() - .5) * 12, y: r() * 2.5, z: 1 + r() * 16, s: r() * 6, c: PALETTE[Math.floor(r() * PALETTE.length)] }));
  }
  renderUI() {
    const L = this.legend; L.innerHTML = ''; el('div', 'vg-sub', L, `${this.model.stats.notes} notes`);
    for (const p of this.model.projects) { const row = el('div', 'vg-row', L); const d = el('i', 'vg-dot', row); d.style.background = p.color; el('span', '', row, p.name); el('b', '', row, String(p.count)); }
    if (this.plugin.settings.demo) el('div', 'vg-sub', L, 'Demo vault');
  }
  draw(t) {
    const { ctx, W, H } = this; if (!this.model) return;
    const L = LIGHTS[this.light], cam = this.cam, walk = this.mode === 'Walk';
    if (walk) this.walkZ += .004; if (this.walkZ > 6) this.walkZ = -1;
    const target = walk ? { x: Math.sin(t * .1) * .6, y: .55, z: this.walkZ, pitch: -.04 } : { x: 0, y: 5.2, z: -2.5, pitch: .52 };
    for (const k of ['x', 'y', 'z', 'pitch']) cam[k] += (target[k] - cam[k]) * .04;
    cam.focal = Math.min(H * 1.0, W * 1.3);
    const hz = project(cam, W, H, 0, 0, 400), horizon = hz ? clamp(hz[1], -H, H * 1.5) : H * .4;
    // sky
    const sg = ctx.createLinearGradient(0, 0, 0, Math.max(10, horizon)); sg.addColorStop(0, L.top); sg.addColorStop(.6, L.mid); sg.addColorStop(1, L.horizon);
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, Math.max(0, horizon) + 2);
    for (const [x, y, s, p] of this.sky.stars) { if (y * H > horizon) continue; ctx.globalAlpha = (.3 + .35 * Math.sin(t + p)) * L.stars; ctx.fillStyle = '#fff'; ctx.fillRect(x * W, y * H * .6, s, s); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
    if (L.aurora && horizon > 40) { ctx.globalAlpha = L.aurora; ctx.drawImage(this.sky.aurora(t, 1), 0, 0, W, horizon * .9); ctx.globalAlpha = 1; }
    const ox = W * L.orbX, oy = Math.min(horizon * L.orbY * 2.2, horizon - 20), og = ctx.createRadialGradient(ox, oy, 0, ox, oy, H * .35); og.addColorStop(0, rgba(L.orb, .95)); og.addColorStop(.06, rgba(L.orb, .7)); og.addColorStop(.25, rgba(L.orb, .12)); og.addColorStop(1, rgba(L.orb, 0));
    if (horizon > 30) { ctx.fillStyle = og; ctx.fillRect(0, 0, W, horizon); }
    for (let i = 0; i < 6; i++) { const cx = ((i * 211 + t * 6) % (W + 400)) - 200, cy = horizon * (.25 + (i % 3) * .18); ctx.globalAlpha = .1; ctx.drawImage(glowSprite('#c9d2ff'), cx - 220, cy - 40, 440, 80); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // ground
    const gg = ctx.createLinearGradient(0, horizon, 0, H); gg.addColorStop(0, L.horizon); gg.addColorStop(.08, mix(L.horizon, L.ground, .7)); gg.addColorStop(1, L.ground);
    ctx.fillStyle = gg; ctx.fillRect(0, Math.max(0, horizon), W, H);
    // items, far to near
    const grow = clamp((t - .2) / 3.5, 0, 1), wind = this.wind;
    const vis = [];
    for (const it of this.items) { const q = project(cam, W, H, it.x, 0, it.z); if (!q || q[0] < -80 || q[0] > W + 80 || q[1] < horizon - 5) continue; vis.push([q[2], it, q]); }
    vis.sort((a, b) => b[0] - a[0]);
    this.hits = [];
    for (const [d, it, q] of vis) {
      const fog = clamp(1 - (d - 8) / 22, .15, 1), sway = Math.sin(t * 1.4 + it.x * .7 + it.z * .4 + it.ph) * wind;
      if (it.kind === 'g') {
        const top = project(cam, W, H, it.x + sway * .05, it.h, it.z); if (!top) continue; const w = Math.max(.6, it.w * q[3]);
        ctx.fillStyle = mix(L.ground, L.blade, (.5 + it.tone * .5) * fog); ctx.beginPath(); ctx.moveTo(q[0] - w, q[1]); ctx.quadraticCurveTo(q[0] + sway * w, (q[1] + top[1]) / 2, top[0], top[1]); ctx.lineTo(q[0] + w, q[1]); ctx.fill();
      } else {
        const gk = clamp((grow - it.delay * .5) * 2, 0, 1); if (gk <= 0) continue;
        const top = project(cam, W, H, it.x + sway * .04, it.h * gk, it.z); if (!top) continue;
        ctx.strokeStyle = mix(L.ground, '#5d8a72', .6 * fog); ctx.lineWidth = Math.max(.6, q[3] * .006); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
        const size = clamp(q[3] * .09 * (.6 + it.b * .7) * gk, 2, 70), alpha = fog * (.35 + .65 * it.b);
        if (this.bloom) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * (.4 + .6 * it.b); const gs = size * (2.2 + 1.5 * it.b); ctx.drawImage(glowSprite(it.color), top[0] - gs, top[1] - gs, gs * 2, gs * 2); ctx.globalCompositeOperation = 'source-over'; }
        ctx.globalAlpha = alpha; ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(it.ph + sway * .2); ctx.drawImage(flowerSprite(it.color), -size / 2, -size / 2, size, size); ctx.restore(); ctx.globalAlpha = 1;
        this.hits.push([top[0], top[1], it.note]);
      }
    }
    // project labels in overview
    if (!walk) { ctx.font = '13px var(--font-interface, sans-serif)'; ctx.textAlign = 'center'; for (const pa of this.patches) { const q = project(cam, W, H, pa.x, .9, pa.z); if (!q) continue; ctx.fillStyle = 'rgba(245,240,255,.8)'; ctx.fillText(pa.p.name, q[0], q[1]); } ctx.textAlign = 'start'; }
    // drifting motes
    if (this.drift) { ctx.globalCompositeOperation = 'lighter'; for (const m of this.motes) { const y = (m.y + t * .05 + m.s) % 2.6, q = project(cam, W, H, m.x + Math.sin(t * .3 + m.s) * .4 * (1 + wind), y, m.z); if (!q) continue; const s = clamp(q[3] * .04, 2, 16); ctx.globalAlpha = .5 + .5 * Math.sin(t * 2 + m.s); ctx.drawImage(glowSprite(m.c), q[0] - s, q[1] - s, s * 2, s * 2); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}

// ---------- home dashboard ----------
class HomeView extends CanvasView {
  constructor(leaf, plugin) { super(leaf, plugin); this.icon = 'home'; }
  getViewType() { return VIEW_HOME; }
  getDisplayText() { return 'Vault home'; }
  buildUI() { this.ui.classList.add('vg-home'); this.canvas.style.cursor = 'default'; }
  async refresh() { this.model = await readVault(this.app, this.plugin.settings, true); this.renderUI(); }
  rebuild() {}
  onMove() {}
  onClick() {}
  draw(t) {
    const { ctx, W, H } = this; this.sky.draw(ctx, W, H, t, { aurora: .4, top: '#0a0d26', mid: '#1a1535', bottom: '#08070f' });
    const cx = W * .5, cy = H * .62, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * .5); g.addColorStop(0, 'rgba(255,214,160,.18)'); g.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (this.clock) { const d = new Date(); this.clock.textContent = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
  }
  renderUI() {
    const m = this.model, s = this.plugin.settings, U = this.ui; U.innerHTML = '';
    const wrap = el('div', 'vg-home-wrap', U), now = new Date(), h = now.getHours();
    const greet = h < 5 || h >= 23 ? 'Working late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const head = el('div', 'vg-home-head', wrap), left = el('div', '', head);
    el('h1', '', left, s.name ? `${greet}, ${s.name}` : greet);
    el('div', 'vg-sub', left, now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
    const right = el('div', 'vg-right', head); this.clock = el('div', 'vg-clock', right); el('div', 'vg-online', right, m.vaultName);
    const st = el('div', 'vg-home-stats', wrap), today = localDay(Date.now());
    const editedWeek = m.notes.filter(n => n.mtime >= Date.now() - 7 * DAY).length;
    for (const [v, k] of [[m.stats.notes, 'Notes'], [editedWeek, 'Edited this week'], [m.stats.links, 'Links'], [m.stats.people, 'People'], [m.stats.ideas, 'Ideas']]) { const c = el('div', '', st); el('b', '', c, String(v)); el('span', '', c, k); }
    // brief
    const open = m.projects.flatMap(p => p.open.map(t => Object.assign({ project: p }, t)));
    let todayT = open.filter(t => t.due != null && t.due <= today), weekT = open.filter(t => t.due != null && t.due > today && t.due <= today + 7 * DAY);
    if (!todayT.length) todayT = m.projects.filter(p => !p.resting && p.open.length).sort((a, b) => b.last - a.last).slice(0, 3).map(p => Object.assign({ project: p }, p.open[0]));
    const watch = m.projects.filter(p => p.resting).map(p => `${p.name} has been resting ${Math.max(1, Math.round((Date.now() - p.last) / (7 * DAY)))} weeks`);
    const brief = el('div', 'vg-card vg-glass vg-brief', wrap); el('div', 'vg-card-h', brief, "Today's brief");
    const cols = el('div', 'vg-brief-cols', brief);
    const col = (title, items) => { const c = el('div', '', cols); el('div', 'vg-label', c, title); const ul = el('ul', '', c); if (!items.length) el('li', 'vg-muted', ul, 'Nothing here'); for (const it of items) el('li', '', ul, it); return c; };
    const tl = col('Today', todayT.slice(0, 5).map(t => t.text)); col('This week', weekT.slice(0, 5).map(t => t.text));
    if (watch.length) { el('div', 'vg-label', tl, 'Watch'); const ul = el('ul', '', tl); for (const w of watch) el('li', '', ul, w); }
    // next actions
    el('div', 'vg-label vg-section', wrap, 'Next actions');
    const grid = el('div', 'vg-actions', wrap);
    const withTasks = [...m.projects].sort((a, b) => (a.resting - b.resting) || (b.last - a.last));
    for (const p of withTasks) {
      const card = el('div', 'vg-card vg-glass', grid), hd = el('div', 'vg-card-p', card); const d = el('i', 'vg-dot', hd); d.style.background = p.color; el('span', '', hd, p.name); if (p.resting) el('em', '', hd, 'Resting');
      const items = p.open.slice(0, 3);
      if (!items.length) el('div', 'vg-muted', card, 'No open tasks');
      for (const tk of items) {
        const row = el('label', 'vg-task', card), cb = el('input', '', row); cb.type = 'checkbox'; el('span', '', row, tk.text);
        cb.onchange = async () => { row.classList.add('done'); await this.plugin.toggleTask(tk); };
      }
      el('div', 'vg-foot', card, `${p.count} notes · ${p.open.length} open · ${p.done} done · updated ${ago(p.last)}`);
    }
    if (!m.projects.length) el('div', 'vg-muted', grid, 'Put notes in folders, and add tasks like "- [ ] Do the thing" to see them here.');
    // people + recent
    const lower = el('div', 'vg-lower', wrap);
    const pc = el('div', 'vg-card vg-glass', lower); el('div', 'vg-card-h', pc, 'People');
    if (!m.people.length) el('div', 'vg-muted', pc, `Add notes to a "${s.peopleFolder}" folder, or tag them #person.`);
    for (const n of m.people.slice(0, 8)) { const r = el('button', 'vg-person', pc); const l = el('div', '', r); el('b', '', l, n.name); el('span', '', l, String(n.fm.next || n.fm.about || `updated ${ago(n.mtime)}`)); if (n.fm.role) el('em', '', r, String(n.fm.role)); r.onclick = () => this.plugin.openNote(n); }
    const rc = el('div', 'vg-card vg-glass', lower); el('div', 'vg-card-h', rc, 'Recently edited');
    for (const n of [...m.notes].sort((a, b) => b.mtime - a.mtime).slice(0, 8)) { const r = el('button', 'vg-person', rc); const l = el('div', '', r); el('b', '', l, n.name); el('span', '', l, `${n.project || n.top || 'Vault'} · ${ago(n.mtime)}`); r.onclick = () => this.plugin.openNote(n); }
  }
}

// ---------- settings ----------
class GardenSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const c = this.containerEl; c.empty ? c.empty() : (c.innerHTML = '');
    const p = this.plugin, txt = (name, desc, key) => new Setting(c).setName(name).setDesc(desc).addText(t => t.setValue(String(p.settings[key])).onChange(async v => { p.settings[key] = v; await p.save(); }));
    txt('Your name', 'Used in the home greeting.', 'name');
    txt('Projects folder', 'Leave empty to make every top-level folder a project. Or name one folder (like "Projects") whose subfolders are the projects.', 'projectsFolder');
    txt('People folder', 'Notes here (or tagged #person) are listed under People. Add "role:" and "next:" in their properties.', 'peopleFolder');
    txt('Ideas folder', 'Notes here (or tagged #idea) are counted as ideas.', 'ideasFolder');
    txt('Ignore folders', 'Comma-separated folders to leave out.', 'ignore');
    new Setting(c).setName('Resting after (days)').setDesc('A project untouched this long moves into the roots.').addText(t => t.setValue(String(p.settings.restingDays)).onChange(async v => { p.settings.restingDays = Math.max(1, parseInt(v) || 21); await p.save(); }));
    new Setting(c).setName('Branch spread').setDesc('Low = tall and narrow, high = wide and open.').addSlider(sl => sl.setLimits(0, 100, 5).setValue(p.settings.spread ?? 35).setDynamicTooltip().onChange(async v => { p.settings.spread = v; await p.save(); }));
    new Setting(c).setName('Demo vault').setDesc('Show a made-up vault instead of yours.').addToggle(t => t.setValue(p.settings.demo).onChange(async v => { p.settings.demo = v; await p.save(); }));
    new Setting(c).setName('Open home on startup').addToggle(t => t.setValue(p.settings.openHomeOnStart).onChange(async v => { p.settings.openHomeOnStart = v; await p.save(); }));
  }
}

// ---------- plugin ----------
module.exports = class AuroraVault extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.registerView(VIEW_TREE, leaf => new TreeView(leaf, this));
    this.registerView(VIEW_FIELD, leaf => new FieldView(leaf, this));
    this.registerView(VIEW_HOME, leaf => new HomeView(leaf, this));
    this.addRibbonIcon('tree-deciduous', 'Open vault tree', () => this.activate(VIEW_TREE));
    this.addRibbonIcon('flower-2', 'Open flower field', () => this.activate(VIEW_FIELD));
    this.addRibbonIcon('home', 'Open vault home', () => this.activate(VIEW_HOME));
    this.addCommand({ id: 'open-tree', name: 'Open vault tree', callback: () => this.activate(VIEW_TREE) });
    this.addCommand({ id: 'open-field', name: 'Open flower field', callback: () => this.activate(VIEW_FIELD) });
    this.addCommand({ id: 'open-home', name: 'Open vault home', callback: () => this.activate(VIEW_HOME) });
    this.addSettingTab(new GardenSettings(this.app, this));
    this.registerEvent(this.app.metadataCache.on('resolved', () => this.queueRefresh()));
    this.registerEvent(this.app.vault.on('delete', () => this.queueRefresh()));
    this.registerEvent(this.app.vault.on('rename', () => this.queueRefresh()));
    if (this.settings.openHomeOnStart) this.app.workspace.onLayoutReady(() => this.activate(VIEW_HOME));
  }
  async save() { await this.saveData(this.settings); this.queueRefresh(0); }
  queueRefresh(ms = 1500) { clearTimeout(this._t); this._t = setTimeout(() => { for (const v of [VIEW_TREE, VIEW_FIELD, VIEW_HOME]) for (const leaf of this.app.workspace.getLeavesOfType(v)) if (leaf.view && leaf.view.refresh) leaf.view.refresh(); }, ms); }
  async activate(type) {
    let leaf = this.app.workspace.getLeavesOfType(type)[0];
    if (!leaf) { leaf = this.app.workspace.getLeaf('tab'); await leaf.setViewState({ type, active: true }); }
    this.app.workspace.revealLeaf(leaf);
  }
  openNote(n) { if (this.settings.demo || !n.file) { new Notice(n.name); return; } this.app.workspace.getLeaf(false).openFile(n.file); }
  async toggleTask(tk) {
    if (this.settings.demo || !tk.note || !tk.note.file) { tk.done = !tk.done; new Notice('Demo vault: nothing saved'); return; }
    await this.app.vault.process(tk.note.file, data => { const lines = data.split('\n'), l = lines[tk.line]; if (l != null && TASK_RE.test(l)) lines[tk.line] = l.replace(/\[(.)\]/, tk.done ? '[ ]' : '[x]'); return lines.join('\n'); });
  }
};
