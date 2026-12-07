// 07 · Claude Code / Cost Lab — green radial glyph ring (video frame 8)
K.register({
  id: 'costlab', title: 'AI Costs', cls: 'cost',
  init(el) {
    el.appendChild(K.h('style', null, `
.cost{background:#050806;--line:#1b2a1d;--pbg:rgba(6,10,7,.92);--hc:#bfe9c3;--dim:#557a5a;--fg:#d6f0d8;--acc:#5df07a;--str:#a8f0b4;color:#d6f0d8;display:grid!important;grid-template-rows:22px minmax(0,1fr) 92px 70px;gap:4px;padding:4px}
.cost:not(.on){display:none!important}
.cost .hd{display:flex;align-items:center;gap:22px;font-size:10px;letter-spacing:.08em;border-bottom:1px solid #1b2a1d}
.cost .hd .s{font-size:8.5px;color:#557a5a;line-height:1.05}.cost .hd .s b{display:block;color:#5df07a;font-weight:400}
.cost .st{position:relative;border:1px solid #102012}
.cost .row{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:4px}
.cost .tag{color:#ff5a5a;border-color:#3a1515;background:rgba(10,0,0,.7)}
.cost .btn{display:inline-block;background:#2fd352;color:#031;padding:1px 10px;font-size:9px;margin-top:4px}
`));
    const log = ['5:41 pm  opus    plan the fix        $0.21', '5:41 pm  haiku   search 14 files     $0.01', '5:42 pm  haiku   read docs           $0.01', '5:42 pm  sonnet  write the code      $0.09', '5:43 pm  haiku   run tests (47 ok)   $0.01', '5:43 pm  opus    final review        $0.14', '────────────────────────────────', 'this task          $0.47 · 6 calls'];
    el.innerHTML += `
<div class="hd"><span>AI COST TRACKER · <span style="color:#557a5a">what Claude Code cost today, and how much using cheaper models saved</span></span><span style="flex:1"></span>${[['sessions', '36'], ['requests', '1,912'], ['spent today', '$4.12'], ['if all Opus', '$18.54'], ['saved', '$14.42 (4.5×)']].map(s => `<span class="s">${s[0]}<b>${s[1]}</b></span>`).join('')}</div>
<div class="st" id="cl-st"><div class="tag" style="left:2%;top:2%;color:#9c9;border:0;background:none">24-hour clock of today: each mark on the ring = one request · longer spike = more tokens<br><span style="color:#5df07a">green = cheap model (Haiku)</span> · <span style="color:#ff5a5a">red = expensive (Opus)</span> · white lines = tasks handed between models</div><div class="tag" style="right:9%;top:22%">BIGGEST SAVER<br>searching with Haiku: 19× cheaper than Opus</div></div>
<div class="row">
 ${K.panel('LAST TASK, STEP BY STEP', 'model · step · cost', `<pre class="code">${log.join('\n')}</pre>`)}
 ${K.panel('TOKENS RIGHT NOW', '≈ 3,400 / min', '<canvas id="cl-dr" style="width:100%;height:58%"></canvas><span class="btn">auto-pick model: ON</span>')}
 ${K.panel('DAILY BUDGET', '$10.00', '<div class="big" style="font-size:22px">$4.12 <span class="lbl">used · 41%</span></div><div style="height:6px;background:linear-gradient(90deg,#2fd352 41%,#1b2a1d 0);margin:6px 0"></div><div class="kv"><span>left today</span><span>$5.88</span></div>')}
 ${K.panel('USE BY HOUR · RED OPUS / GREEN HAIKU', '', '<div style="display:flex;gap:4px;height:62%"><canvas id="cl-h1" style="flex:1;height:100%"></canvas><canvas id="cl-h2" style="flex:1;height:100%"></canvas></div><canvas class="sp" style="height:14px" data-bars="5" data-n="40" data-c="#2fd352"></canvas>')}
</div>
<div class="row">
 ${K.panel('WHICH MODEL FOR WHAT', '', K.rows([['planning · review', '<span style="color:#ff5a5a">Opus</span>'], ['writing code', 'Sonnet'], ['search · read · test', 'Haiku']]))}
 ${K.panel('SPEND THROUGH THE DAY', 'cumulative', '<canvas class="sp" style="height:80%" data-spark="15" data-c="#5df07a"></canvas>')}
 ${K.panel('SPEND BY MODEL', '$4.12', [['Opus', 2.60, '#ff5a5a', 312], ['Sonnet', 1.05, '#e8e05a', 488], ['Haiku', 0.47, '#2fd352', 1112]].map(n => `<div class="kv"><span>${n[0]} · ${n[3]} calls</span><span>$${n[1].toFixed(2)} <span style="display:inline-block;width:${n[1] / 2.6 * 60}px;height:5px;background:${n[2]}"></span></span></div>`).join(''))}
 ${K.panel('COST PER DAY · LAST 28 DAYS', 'avg $5.30', '<canvas class="sp" style="height:80%" data-bars="19" data-n="28" data-c="#2fd352"></canvas>')}
</div>`;
    const cv = K.canvas(el.querySelector('#cl-st'));
    const r = K.rng(42);
    const glyph = []; for (let i = 0; i < 900; i++) glyph.push([r(), r(), r()]);
    const spikes = []; for (let i = 0; i < 260; i++) spikes.push([r(), r()]);
    const chords = []; for (let i = 0; i < 70; i++) chords.push([r(), r(), r()]);
    const greens = []; for (let i = 0; i < 9; i++) greens.push([r(), r()]);
    const dr = el.querySelector('#cl-dr'), drx = dr.getContext('2d');
    const h1 = el.querySelector('#cl-h1'), h2 = el.querySelector('#cl-h2');
    const fit2 = c => { const w = c.clientWidth, h = c.clientHeight; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
    const spark = K.mountSparks(el);
    return t => {
      cv.fit(); const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const cx = w * 0.93, cy = h * 0.5, R = Math.max(w * 0.5, h * 0.75);
      const a0 = Math.PI * 0.62, a1 = Math.PI * 1.38;
      // radial spikes (outer histogram)
      spikes.forEach(([u, v], i) => {
        const a = a0 + u * (a1 - a0); const len = (0.04 + 0.12 * v * (0.6 + 0.4 * Math.sin(t * 2 + i))) * R;
        ctx.strokeStyle = v > 0.7 ? 'rgba(80,240,110,.75)' : 'rgba(150,170,150,.35)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86); ctx.lineTo(cx + Math.cos(a) * (R * 0.86 + len), cy + Math.sin(a) * (R * 0.86 + len)); ctx.stroke();
      });
      // glyph ring (dot-matrix blocks)
      glyph.forEach(([u, v, k], i) => {
        const a = a0 + u * (a1 - a0), rr = R * (0.6 + v * 0.24);
        const on = Math.sin(t * 3 + i * 1.7) > -0.2;
        if (!on) return;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        ctx.fillStyle = k > 0.92 ? '#5df07a' : `rgba(230,240,230,${0.35 + k * 0.6})`;
        for (let q = 0; q < 4; q++) if ((i >> q) & 1) ctx.fillRect(x + (q % 2) * 3, y + (q >> 1) * 3, 2, 2);
      });
      ctx.strokeStyle = 'rgba(93,240,122,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, a0, a1); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,220,200,.25)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.58, a0, a1); ctx.stroke();
      // white chords
      chords.forEach(([u, v, k], i) => {
        const a = a0 + (0.2 + u * 0.6) * (a1 - a0), b = a0 + (0.1 + v * 0.8) * (a1 - a0);
        ctx.strokeStyle = `rgba(235,240,235,${0.15 + k * 0.4})`; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.58, cy + Math.sin(a) * R * 0.58);
        ctx.quadraticCurveTo(w * (0.05 + k * 0.2), cy + (u - 0.5) * h * 0.6 + Math.sin(t * 0.4 + i) * 10, cx + Math.cos(b) * R * 0.58, cy + Math.sin(b) * R * 0.58); ctx.stroke();
      });
      // green brush strokes + red stroke
      ctx.lineCap = 'round';
      greens.forEach(([u, v], i) => {
        ctx.strokeStyle = i % 3 ? 'rgba(60,200,80,.55)' : 'rgba(210,255,210,.6)'; ctx.lineWidth = 2 + v * 5;
        const x = w * (0.1 + u * 0.15), y = h * (0.05 + v * 0.22);
        ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x + 40, y - 10 + Math.sin(t + i) * 5, x + 110 + u * 40, y - 30); ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(255,60,50,.7)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.6); ctx.quadraticCurveTo(w * 0.2, h * 0.7, w * 0.3, h * 0.82 + Math.sin(t) * 4); ctx.stroke();
      ctx.lineCap = 'butt';
      // dotted node column
      for (let i = 0; i < 11; i++) { ctx.strokeStyle = i === 7 ? '#ff5a5a' : 'rgba(200,230,200,.6)'; ctx.beginPath(); ctx.arc(w * 0.085 + i * 6, h * (0.15 + i * 0.045), 3, 0, 7); ctx.stroke(); }
      // drain
      let [dx, dw, dh] = fit2(dr);
      for (let i = 0; i < 160; i++) { const u = (i * 0.618 + t * 0.15) % 1; const x = u * dw, y = dh / 2 + Math.sin(i * 3.1 + u * 6) * dh * 0.4 * (1 - u); dx.fillStyle = i % 7 ? 'rgba(220,240,220,.6)' : '#5df07a'; dx.fillRect(x, y, 1.5, 1.5); }
      // heatmaps
      [[h1, 0], [h2, 120]].forEach(([c, hue]) => {
        let [x, cw, ch] = fit2(c); const n = 14, m = 8;
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = (Math.sin(i * 2.3 + j * 1.9 + Math.floor(t * 2) * (hue ? 0.7 : 1.1)) + 1) / 2; x.fillStyle = `hsl(${hue},${70 + v * 20}%,${15 + v * 40}%)`; x.fillRect(i * cw / n, j * ch / m, cw / n - 0.5, ch / m - 0.5); }
      });
      spark(t);
    };
  }
});
