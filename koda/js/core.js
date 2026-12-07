// Koda core: tiny helpers shared by every page.
const K = (window.K = {});

K.rng = function (seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};
K.h = function (tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'style') e.style.cssText = attrs[k];
    else if (k === 'class') e.className = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  if (html != null) e.innerHTML = html;
  return e;
};
// Canvas that tracks its box size and DPR.
K.canvas = function (parent, cls) {
  const c = K.h('canvas', { class: cls || 'fill' });
  parent.appendChild(c);
  const ctx = c.getContext('2d');
  const o = { c, ctx, w: 0, h: 0 };
  o.fit = () => {
    const r = c.getBoundingClientRect();
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width)), hh = Math.max(1, Math.round(r.height));
    if (w !== o.w || hh !== o.h) {
      o.w = w; o.h = hh; c.width = w * d; c.height = hh * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      return true;
    }
    return false;
  };
  return o;
};
// Panel with a header row: title left, meta right.
K.panel = function (title, meta, body, cls) {
  return `<div class="pn ${cls || ''}"><div class="pn-h"><span>${title}</span><span class="pn-m">${meta || ''}</span></div><div class="pn-b">${body || ''}</div></div>`;
};
K.rows = function (rows) {
  return rows.map(r => `<div class="kv"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('');
};
K.spark = function (ctx, x, y, w, h, t, seed, color, lw) {
  const r = K.rng(seed);
  const a = r() * 5, b = r() * 3 + 1, c = r() * 9 + 3;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const v = 0.5 + 0.28 * Math.sin(u * c + t * b + a) + 0.18 * Math.sin(u * 23 + t * 2.3 + a * 2);
    const px = x + u * w, py = y + h - v * h;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.strokeStyle = color; ctx.lineWidth = lw || 1; ctx.stroke();
};
K.bars = function (ctx, x, y, w, h, n, t, seed, color, gap) {
  const r = K.rng(seed);
  const bw = w / n;
  for (let i = 0; i < n; i++) {
    const ph = r() * 6, base = r();
    const v = Math.max(0.05, Math.min(1, base * 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.7 + ph))));
    ctx.fillStyle = typeof color === 'function' ? color(i, v) : color;
    ctx.fillRect(x + i * bw, y + h - v * h, bw - (gap == null ? 1 : gap), v * h);
  }
};
// Sparkline canvases inside DOM: <canvas data-spark="seed" data-c="#color">
K.mountSparks = function (root) {
  const list = [];
  root.querySelectorAll('canvas[data-spark],canvas[data-bars]').forEach(c => {
    const ctx = c.getContext('2d');
    list.push({ c, ctx, seed: +(c.dataset.spark || c.dataset.bars), col: c.dataset.c || '#fff', bars: !!c.dataset.bars, n: +(c.dataset.n || 24) });
  });
  return t => {
    for (const s of list) {
      const w = s.c.clientWidth, h = s.c.clientHeight;
      if (!w) continue;
      if (s.c.width !== w * 2) { s.c.width = w * 2; s.c.height = h * 2; }
      s.ctx.setTransform(2, 0, 0, 2, 0, 0);
      s.ctx.clearRect(0, 0, w, h);
      if (s.bars) K.bars(s.ctx, 0, 0, w, h, s.n, t, s.seed, s.col);
      else K.spark(s.ctx, 0, 2, w, h - 4, t, s.seed, s.col, 1);
    }
  };
};
K.code = function (lines) {
  return '<pre class="code">' + lines.map(l => l
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/(#.*)$/, '<i>$1</i>')
    .replace(/\b(def|if|elif|else|return|for|in|from|import|async|await|not|and|class)\b/g, '<b>$1</b>')
    .replace(/("[^"]*")/g, '<u>$1</u>')).join('\n') + '</pre>';
};

K.pages = [];
K.register = p => K.pages.push(p);
