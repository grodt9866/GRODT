// 01 · Koda Home — Verbindungsfluss, Orbit-Uhr, Gezeiten (from the photo)
K.register({
  id: 'home', title: 'Home', cls: 'home',
  init(el) {
    const css = `
.home{background:#1e1e21;color:#cfcfd6;font-family:-apple-system,"Inter","Segoe UI",sans-serif}
.home .rail{position:absolute;left:0;top:0;bottom:0;width:40px;border-right:1px solid #2a2a2f;display:flex;flex-direction:column;align-items:center;padding-top:56px;gap:14px;color:#6b6b75;font-size:13px}
.home .top{position:absolute;left:40px;right:0;top:0;height:30px;display:flex;align-items:center;gap:14px;padding-left:14px;color:#9a9aa4;font-size:11px;border-bottom:1px solid #26262b}
.home .top .t{display:flex;gap:30px;align-items:center;background:#25252a;padding:5px 12px;border-radius:6px 6px 0 0}
.home .crumb{position:absolute;left:110px;top:37px;font-size:11px;color:#8c8c96}
.home .wrap{position:absolute;left:40px;right:0;top:56px;bottom:0;display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);grid-template-rows:minmax(0,1.15fr) minmax(0,1fr);gap:10px 30px;padding:10px 36px 14px 110px}
.home h2{font:500 19px Georgia,"Times New Roman",serif;color:#ececf2;letter-spacing:.01em}
.home .sub{font-size:10.5px;color:#7e7e88;max-width:430px;margin:4px 0 6px;line-height:1.4}
.home .blk{position:relative;display:flex;flex-direction:column;min-height:0}
.home .cv{position:relative;flex:1;min-height:0}
.home .cap{font-size:10.5px;color:#a4a4ae;line-height:1.45;margin-top:6px}
.home .tide{grid-column:1/3}`;
    el.appendChild(K.h('style', null, css));
    el.insertAdjacentHTML('beforeend', `
<div class="rail"><span>⌘</span><span>◎</span><span>◷</span><span>⑂</span><span>▤</span><span>▦</span><span>⧉</span><span>›_</span><span>▣</span><span>B</span></div>
<div class="top"><span>▢</span><span class="t">◫ Home <span style="color:#666">✕</span></span><span>+</span></div>
<div class="crumb">Home · <b style="color:#cfcfd6">312 notes</b> · 1,284 links · 18 folders · busiest: <b style="color:#f4aad6">Thu 7–8 pm</b> · most linked: <b style="color:#9fd66d">Places (60)</b></div>
<div class="wrap">
 <div class="blk"><h2>Connection flow</h2><div class="sub">Your 16 most-linked folders. Left: folders a link starts in. Right: folders it points to. The number is how many links. Hover a folder to see only its links.</div><div class="cv" id="hk-s"></div></div>
 <div class="blk"><h2>Orbit clock</h2><div class="sub">When you write. Each ring is a day (Monday inside, Sunday outside), each slice an hour. Brighter = more edits.</div><div class="cv" id="hk-o"></div><div class="cap">Busiest: Thursday 7–8 pm (pink). The hand shows the time right now.</div></div>
 <div class="blk tide"><h2>Tides</h2><div class="sub">What you worked on over the last 12 weeks. A thicker band = more edits in that folder that week. Hover a band to highlight it.</div><div class="cv" id="hk-g"></div></div>
</div>`);

    const COL = {
      'Places': '#9fd66d', 'Traveling': '#8f7ff2', 'Profile': '#e2596b', 'People': '#7397f2', 'Internship 2027': '#7b5cf0',
      'Knowledge': '#d9dae8', 'Vault root': '#cbb9ff', 'Discando': '#a24fc4', 'Voucher platform': '#c4628a', 'Advent calendar': '#d7a744',
      'Contacts': '#e5c56f', 'Projects': '#f0a463', 'Social media': '#e7745a', 'Exchange term HKUST': '#61c2d4', 'Organizational Theory': '#b4a5da',
      'University': '#84d6c4', 'Sources': '#f1d35f', 'CampusMarkt': '#6592e6', 'Principles of Mgmt': '#c6c4f4', 'Other': '#9a8fb0'
    };
    const L = [['Places', 60], ['Traveling', 49], ['Profile', 44], ['People', 38], ['Internship 2027', 32], ['Knowledge', 31], ['Vault root', 29], ['Discando', 24], ['Voucher platform', 21], ['Advent calendar', 20], ['Contacts', 17], ['Projects', 17], ['Social media', 16], ['Exchange term HKUST', 15], ['Organizational Theory', 9], ['University', 8]];
    const R = [['Places', 60], ['Traveling', 54], ['Sources', 52], ['Knowledge', 45], ['CampusMarkt', 38], ['Social media', 38], ['Profile', 36], ['Discando', 19], ['Voucher platform', 16], ['Exchange term HKUST', 16], ['Vault root', 16], ['Projects', 15], ['Principles of Mgmt', 9], ['University', 6], ['Contacts', 5], ['Organizational Theory', 1]];

    // ---------- Sankey ----------
    const S = K.canvas(el.querySelector('#hk-s'));
    const rnd = K.rng(7);
    // Distribute each source's count across targets (prefer same name, then random).
    const links = [];
    const rem = R.map(r => r[1]);
    L.forEach(([n, v], i) => {
      let left = v;
      const same = R.findIndex(r => r[0] === n);
      if (same >= 0) { const a = Math.min(left, Math.round(rem[same] * 0.45)); if (a > 0) { links.push({ s: i, t: same, v: a }); rem[same] -= a; left -= a; } }
      let guard = 0;
      while (left > 0 && guard++ < 60) {
        const j = Math.floor(rnd() * R.length);
        if (rem[j] <= 0) continue;
        const a = Math.min(left, rem[j], 1 + Math.floor(rnd() * 6));
        links.push({ s: i, t: j, v: a }); rem[j] -= a; left -= a;
      }
    });
    let hover = -1, hoverSide = 0;
    const parts = links.map(() => ({ u: rnd(), sp: 0.04 + rnd() * 0.08 }));
    let geo = null;
    function layout() {
      const W = S.w, H = S.h, top = 8, bot = H - 6;
      const totL = L.reduce((a, b) => a + b[1], 0), totR = R.reduce((a, b) => a + b[1], 0);
      const gap = 5.5;
      const sc = Math.min((bot - top - gap * (L.length - 1)) / totL, (bot - top - gap * (R.length - 1)) / totR);
      const xL = Math.max(150, W * 0.27), xR = W - Math.max(140, W * 0.25);
      const nodes = (arr) => { let y = top; return arr.map(([n, v]) => { const h = Math.max(2, v * sc); const o = { n, v, y, h, off: 0 }; y += h + gap; return o; }); };
      const nl = nodes(L), nr = nodes(R);
      // per-link y ranges
      links.forEach(l => { l.h = l.v * sc; l.y0 = nl[l.s].y + nl[l.s].off; nl[l.s].off += l.h; });
      links.slice().sort((a, b) => a.s - b.s).forEach(l => { l.y1 = nr[l.t].y + nr[l.t].off; nr[l.t].off += l.h; });
      geo = { nl, nr, xL, xR };
    }
    S.c.addEventListener('mousemove', e => {
      if (!geo) return; const r = S.c.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      hover = -1;
      const side = x < S.w / 2 ? geo.nl : geo.nr;
      side.forEach((n, i) => { if (y >= n.y - 2 && y <= n.y + n.h + 2) { hover = i; hoverSide = side === geo.nl ? 0 : 1; } });
    });
    S.c.addEventListener('mouseleave', () => hover = -1);
    function band(ctx, l, x0, x1) {
      const m = (x0 + x1) / 2;
      ctx.beginPath();
      ctx.moveTo(x0, l.y0); ctx.bezierCurveTo(m, l.y0, m, l.y1, x1, l.y1);
      ctx.lineTo(x1, l.y1 + l.h); ctx.bezierCurveTo(m, l.y1 + l.h, m, l.y0 + l.h, x0, l.y0 + l.h);
      ctx.closePath();
    }
    function drawSankey(t) {
      if (S.fit() || !geo) layout();
      const { ctx, w, h } = S; ctx.clearRect(0, 0, w, h);
      const { nl, nr, xL, xR } = geo;
      const x0 = xL + 4, x1 = xR - 4;
      links.forEach(l => {
        const on = hover < 0 || (hoverSide === 0 ? l.s === hover : l.t === hover);
        const c = COL[L[l.s][0]] || '#999';
        band(ctx, l, x0, x1);
        const g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, c); g.addColorStop(1, COL[R[l.t][0]] || c);
        ctx.fillStyle = g; ctx.globalAlpha = on ? (hover < 0 ? 0.16 : 0.42) : 0.03; ctx.fill();
      });
      ctx.globalAlpha = 1;
      // drifting sparks
      links.forEach((l, i) => {
        const on = hover < 0 || (hoverSide === 0 ? l.s === hover : l.t === hover);
        if (!on) return;
        const p = parts[i]; const u = (p.u + t * p.sp) % 1;
        const e = u * u * (3 - 2 * u);
        const x = x0 + (x1 - x0) * u, y = l.y0 + (l.y1 - l.y0) * e + l.h / 2;
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x - 1, y - 1, 2, 2);
      });
      ctx.font = '600 10px -apple-system,Inter,sans-serif'; ctx.textBaseline = 'middle';
      const lab = (n, i, x, al, side) => {
        const dim = hover >= 0 && !(side === hoverSide && i === hover);
        ctx.fillStyle = COL[n.n] || '#aaa'; ctx.globalAlpha = dim ? 0.35 : 1;
        ctx.fillRect(side ? x : x - 3, n.y, 3, n.h);
        ctx.textAlign = al; ctx.fillStyle = '#e8e8ee';
        const tx = side ? x + 10 : x - 10, ty = n.ly;
        ctx.font = '600 10px -apple-system,Inter,sans-serif';
        if (side) { ctx.fillText(n.n, tx, ty); const mw = ctx.measureText(n.n + ' ').width; ctx.fillStyle = '#7a7a84'; ctx.font = '10px -apple-system,Inter,sans-serif'; ctx.fillText(n.v, tx + mw, ty); }
        else { ctx.fillStyle = '#7a7a84'; ctx.font = '10px -apple-system,Inter,sans-serif'; ctx.fillText(n.v, tx, ty); const mw = ctx.measureText(n.v + ' ').width; ctx.fillStyle = '#e8e8ee'; ctx.font = '600 10px -apple-system,Inter,sans-serif'; ctx.fillText(n.n, tx - mw, ty); }
        ctx.globalAlpha = 1;
      };
      const spread = arr => { let last = -99; arr.forEach(n => { n.ly = Math.max(n.y + n.h / 2, last + 11.5); last = n.ly; }); let lim = S.h - 6; for (let i = arr.length - 1; i >= 0; i--) { arr[i].ly = Math.min(arr[i].ly, lim); lim = arr[i].ly - 11.5; } };
      spread(nl); spread(nr);
      nl.forEach((n, i) => lab(n, i, xL, 'right', 0));
      nr.forEach((n, i) => lab(n, i, xR, 'left', 1));
    }

    // ---------- Orbit-Uhr ----------
    const O = K.canvas(el.querySelector('#hk-o'));
    const r2 = K.rng(19);
    const act = [];
    for (let d = 0; d < 7; d++) {
      act.push([]);
      for (let hr = 0; hr < 24; hr++) {
        let v = r2() * 0.5;
        if (hr < 7) v *= 0.15; else if (hr >= 9 && hr <= 22) v += 0.25;
        if (hr >= 18 && hr <= 21) v += 0.2;
        if (d === 6) v *= 0.35;
        act[d].push(Math.min(1, v));
      }
    }
    act[3][19] = 1;
    function drawOrbit(t) {
      O.fit(); const { ctx, w, h } = O; ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R0 = Math.min(w, h) * 0.17, R1 = Math.min(w, h) * 0.47;
      const ring = (R1 - R0) / 7;
      for (let d = 0; d < 7; d++) for (let hr = 0; hr < 24; hr++) {
        const v = act[d][hr];
        const a0 = -Math.PI / 2 + hr / 24 * Math.PI * 2 + 0.012, a1 = a0 + Math.PI * 2 / 24 - 0.024;
        const r0 = R0 + d * ring + 1, r1 = r0 + ring - 2;
        ctx.beginPath(); ctx.arc(cx, cy, r1, a0, a1); ctx.arc(cx, cy, r0, a1, a0, true); ctx.closePath();
        const peak = d === 3 && hr === 19;
        const pulse = peak ? 0.75 + 0.25 * Math.sin(t * 3) : 1;
        ctx.fillStyle = peak ? `rgba(244,170,214,${pulse})` : `rgba(${70 + v * 80},${55 + v * 50},${120 + v * 100},${0.25 + v * 0.75})`;
        ctx.fill();
      }
      ctx.fillStyle = '#6f6f7a'; ctx.font = '9px -apple-system,Inter,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [0, 3, 6, 9, 12, 15, 18, 21].forEach(hr => {
        const a = -Math.PI / 2 + hr / 24 * Math.PI * 2; ctx.fillText(hr, cx + Math.cos(a) * (R1 + 10), cy + Math.sin(a) * (R1 + 10));
      });
      // clock hand = current time
      const now = new Date(); const hh = now.getHours() + now.getMinutes() / 60;
      const a = -Math.PI / 2 + hh / 24 * Math.PI * 2;
      ctx.strokeStyle = '#e8e6f2'; ctx.lineWidth = 1.4; ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R0 * 0.95, cy + Math.sin(a) * R0 * 0.95); ctx.lineTo(cx + Math.cos(a) * (R1 + 4), cy + Math.sin(a) * (R1 + 4)); ctx.stroke();
      ctx.fillStyle = '#e8e6f2'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R1 + 4), cy + Math.sin(a) * (R1 + 4), 2.6, 0, 7); ctx.fill();
      const day = (now.getDay() + 6) % 7; const rr = R0 + day * ring + ring / 2;
      ctx.save(); ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.rotate(a + Math.PI / 4);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(-5, -5, 10, 10); ctx.restore();
      ctx.fillStyle = '#f3f3f8'; ctx.font = '500 22px Georgia,serif'; ctx.fillText('Thu', cx, cy - 3);
      ctx.fillStyle = '#7f7f8a'; ctx.font = '8.5px -apple-system,Inter,sans-serif'; ctx.fillText('7–8 pm', cx, cy + 14);
    }

    // ---------- Gezeiten ----------
    const G = K.canvas(el.querySelector('#hk-g'));
    const layers = [
      ['Places', '#a7d872', [0.9, 1, 0.75, 0.35, 0.1, 0.05, 0.05, 0.02, 0.05, 0.1, 0.1, 0.1]],
      ['Discando', '#a24fc4', [0.1, 0.35, 0.7, 0.4, 0.1, 0.05, 0.03, 0.02, 0.05, 0.05, 0.05, 0.05]],
      ['University', '#8fe0d4', [0.05, 0.05, 0.1, 0.2, 0.5, 0.9, 0.5, 0.05, 0.25, 0.35, 0.2, 0.1]],
      ['Knowledge', '#efc4d6', [0.2, 0.2, 0.15, 0.2, 0.3, 0.4, 0.35, 0.1, 0.4, 0.55, 0.35, 0.25]],
      ['Social media', '#8a5bf0', [0.05, 0.05, 0.05, 0.1, 0.2, 0.45, 0.4, 0.05, 0.1, 0.15, 0.1, 0.1]],
      ['Internship 2027', '#7d64ee', [0.1, 0.2, 0.2, 0.15, 0.1, 0.1, 0.1, 0.1, 0.45, 0.6, 0.35, 0.3]],
      ['Traveling', '#b9a6ff', [0.35, 0.3, 0.2, 0.15, 0.1, 0.1, 0.1, 0.05, 0.2, 0.2, 0.15, 0.2]],
      ['Other', '#5f5577', [0.1, 0.1, 0.1, 0.1, 0.2, 0.45, 0.3, 0.05, 0.1, 0.1, 0.1, 0.1]],
      ['Profile', '#e98b74', [0.05, 0.05, 0.05, 0.05, 0.1, 0.3, 0.15, 0.02, 0.1, 0.12, 0.05, 0.05]],
      ['Sources', '#f3dc8a', [0.05, 0.05, 0.05, 0.1, 0.1, 0.25, 0.1, 0.02, 0.05, 0.15, 0.1, 0.12]]
    ];
    let gh = -1, gmx = -1;
    G.c.addEventListener('mousemove', e => { const r = G.c.getBoundingClientRect(); gmx = e.clientX - r.left; G.my = e.clientY - r.top; });
    G.c.addEventListener('mouseleave', () => { gmx = -1; gh = -1; });
    const sm = (arr, u) => { // smooth cosine interp over weekly samples
      const x = u * (arr.length - 1), i = Math.floor(x), f = x - i; const a = arr[Math.max(0, Math.min(arr.length - 1, i))], b = arr[Math.min(arr.length - 1, i + 1)];
      const k = (1 - Math.cos(f * Math.PI)) / 2; return a + (b - a) * k;
    };
    const days = ['Sep 7', 'Sep 21', 'Oct 5', 'Oct 19', 'Nov 2', 'Nov 16'];
    const spur = K.rng(33); const dots = []; for (let i = 0; i < 14; i++) { const n = spur() < 0.25 ? 3 : spur() < 0.5 ? 2 : 1; for (let k = 0; k < n; k++) dots.push([i, spur(), 1.5 + spur() * 2.5]); }
    function drawTide(t) {
      G.fit(); const { ctx, w, h } = G; ctx.clearRect(0, 0, w, h);
      const top = 4, bot = h - 74, mid = (top + bot) / 2, N = 160;
      const amp = (bot - top) / 1.25;
      const cols = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N; const vals = layers.map((l, j) => Math.max(0.004, sm(l[2], u) * (1 + 0.04 * Math.sin(t * 0.8 + j + u * 9))));
        const tot = vals.reduce((a, b) => a + b, 0);
        const k = (bot - top) * 0.9 / 3.4; let y = mid - tot * k / 2; cols.push(vals.map(v => { const y0 = y; y += v * k; return [y0, y]; }));
      }
      const X = i => i / N * w;
      if (gmx >= 0) { const i = Math.round(gmx / w * N); gh = -1; cols[Math.max(0, Math.min(N, i))].forEach((p, j) => { if (G.my >= p[0] && G.my <= p[1]) gh = j; }); }
      layers.forEach((l, j) => {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) ctx.lineTo(X(i), cols[i][j][0]);
        for (let i = N; i >= 0; i--) ctx.lineTo(X(i), cols[i][j][1]);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, l[1]); g.addColorStop(1, l[1] + 'aa');
        ctx.fillStyle = g; ctx.globalAlpha = gh < 0 ? 0.88 : gh === j ? 1 : 0.3; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.6; ctx.stroke();
      });
      ctx.globalAlpha = 1;
      // galaxy sparks in hovered layer / gentle shimmer otherwise
      const rs = K.rng(5);
      for (let k = 0; k < 70; k++) {
        const i = Math.floor(rs() * N), j = gh >= 0 ? gh : Math.floor(rs() * layers.length);
        const p = cols[i][j]; if (p[1] - p[0] < 3) continue;
        const y = p[0] + (p[1] - p[0]) * rs(); const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k));
        ctx.fillStyle = `rgba(255,255,255,${tw * (gh >= 0 ? 0.9 : 0.5)})`; ctx.fillRect(X(i), y, 1.6, 1.6);
      }
      // labels at each layer's thickest point
      ctx.font = '600 10px -apple-system,Inter,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      layers.forEach((l, j) => {
        let best = 0, bi = 0; for (let i = 6; i < N - 6; i++) { const d = cols[i][j][1] - cols[i][j][0]; if (d > best) { best = d; bi = i; } }
        if (best < 13) return; const p = cols[bi][j];
        ctx.fillStyle = j === 1 || j === 4 || j === 5 || j === 7 ? '#1b1530' : '#2a2a30';
        ctx.fillText(l[0], X(bi), (p[0] + p[1]) / 2);
      });
      ctx.fillStyle = '#5c5c66'; ctx.font = '9px -apple-system,Inter,sans-serif';
      days.forEach((d, i) => ctx.fillText(d, i / 6 * w + 8, bot + 22));
      ctx.textAlign = 'left'; ctx.fillStyle = '#8a8a94'; ctx.fillText('Trail · last 14 days (one dot per writing session, bigger = longer)', 0, bot + 46);
      dots.forEach(([d, r, s]) => {
        const x = 30 + d / 13 * (w - 50) + (r - 0.5) * 18, y = bot + 64 + (r - 0.5) * 12;
        ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.45 * Math.sin(t + d)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
      });
    }
    return t => { drawSankey(t); drawOrbit(t); drawTide(t); };
  }
});
