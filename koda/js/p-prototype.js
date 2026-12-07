// 02 · Working Prototype — grey network, yellow/green fan, dispatch panels (video frames 1–2)
K.register({
  id: 'prototype', title: 'Lights Launch', cls: 'proto',
  init(el) {
    el.appendChild(K.h('style', null, `
.proto{background:#121314;--line:#2c3533;--pbg:rgba(14,17,18,.9);--hc:#cfe;--dim:#7d8784;--fg:#dfe6e3;color:#cfd6d3}
.proto .pn{position:absolute}
.proto .pn-h{background:#1d3332;color:#bfe;text-transform:none;font-size:10.5px;letter-spacing:0}
.proto .kv{font-size:10px;line-height:1.55}
.proto .gate{font-size:8.5px;color:#58625f;border-top:1px solid #263030;padding:2px 7px}
.proto .ban{position:absolute;left:30%;top:79%;width:40%;border:1px solid #39413f;background:rgba(14,16,17,.95);padding:6px 10px}
.proto .ban b{font-weight:400;color:#e6ece9;letter-spacing:.05em}
.proto .strip{position:absolute;left:0;right:0;bottom:0;height:13%;display:grid;grid-template-columns:1fr 1.3fr 1.3fr .9fr;gap:6px;padding:0 6px 6px}
.proto .strip .pn{position:relative}
.proto .bar{display:inline-block;height:7px;background:linear-gradient(90deg,#e03a6a 0 70%,#4a2a33 70%);width:60px;vertical-align:middle}
.proto .pill{position:absolute;font-size:8px;padding:1px 4px;border-radius:2px;color:#111;pointer-events:none}
`));
    const P = (x, y, w, title, rows, gate) => {
      const d = K.h('div', { class: 'pn', style: `left:${x}%;top:${y}%;width:${w}%` });
      d.innerHTML = `<div class="pn-h"><span>${title}</span><span class="pn-m"></span></div><div class="pn-b">${K.rows(rows)}</div>${gate ? `<div class="gate">${gate}</div>` : ''}`;
      return d;
    };
    const cv = K.canvas(el);
    const panels = [
      P(1, 37, 15, 'Progress', [['Day', '6 of 14'], ['Tasks done', '6 / 14'], ['On track?', '<span style="color:#7fe08a">yes</span>'], ['Next', 'call list B']]),
      P(19, 37, 16, '14-day schedule', [['Days 1–2', 'quote tool ✓'], ['Days 3–7', 'call prospects'], ['Days 8–13', 'install jobs'], ['Day 14', 'review + invoice']]),
      P(38.5, 37, 18, 'Prospect list', [['Homes on list', '120'], ['Contacted', '48'], ['Quotes sent', '11'], ['Booked', '4']]),
      P(59, 37, 13, 'Pricing', [['Avg quote', '$485'], ['Per foot', '$3.25'], ['Materials', '32%'], ['Profit', '68%']]),
      P(19, 53.5, 18, 'Lead form', [['Asks for', 'name · address · budget'], ['Filled in', '39'], ['Status', 'working']]),
      P(38.5, 53, 18, 'Quote tool', [['Hosting', '$20 / mo'], ['Link', 'public'], ['Uptime', '99.9%'], ['Avg quote time', '4 min']], 'step 2 · live'),
      P(59, 53, 13, 'Follow-ups', [['Due today', '6'], ['Overdue', '2'], ['Replied', '11'], ['No answer', '26']]),
      P(1, 66, 15, 'Lost leads', [['Too pricey', '6'], ['Already have', '4'], ['No reply', '26'], ['Total', '36']]),
      P(17, 66, 20, 'Discount check', [['Minimum price', '$350'], ['Below minimum', 'stop + ask you'], ['Decides', 'you'], ['Waiting', '1 quote']], 'step 1 · rule'),
      P(38.5, 66, 18, 'Your approval', [['Quotes waiting', '3'], ['Total value', '$1,455'], ['Oldest', '2 days'], ['Sent without OK', 'never']], 'step 3 · you'),
      P(59, 66, 13, 'Pipeline', [['Contacted', '48'], ['Quoted', '11'], ['Booked', '4'], ['Paid', '2']], 'funnel')
    ];
    panels.forEach(p => el.appendChild(p));
    el.insertAdjacentHTML('beforeend', `
<div class="tag" style="left:1%;top:1%;color:#9aa;border-color:#39413f">Each line = one prospect home → <span style="color:#e8e05a">yellow contacted</span> · <span style="color:#8c8">green booked</span> · <span style="color:#e6a">pink no answer</span> · white = quote sent</div>
<div class="ban"><b>| CHRISTMAS LIGHTS · 14-DAY LAUNCH</b><div style="color:#7d8784;margin-top:2px">goal $2,000 → booked <span style="color:#e8e05a">$1,940 (97%)</span> → paid $970 · 4 jobs × $485</div></div>
<div class="strip">
 ${K.panel('Outreach this week', '', K.rows([['Calls made', '48'], ['Texts sent', '30'], ['Flyers out', '200'], ['Reply rate', '23%'], ['Best town', 'Glenwood']]))}
 ${K.panel('Funnel', 'contacted → paid', [['Contacted', 48, 100], ['Quoted', 11, 23], ['Booked', 4, 8], ['Paid', 2, 4]].map(r => `<div class="kv"><span>${r[0]}</span><span><span style="display:inline-block;width:${r[2] * 0.9}px;height:7px;background:#e8e05a;vertical-align:middle"></span> ${r[1]}</span></div>`).join(''))}
 ${K.panel('Conversion', 'live', K.rows([['Contact → quote', '23%'], ['Quote → booked', '36%'], ['Revenue per job', '$485'], ['Cost per lead', '$1.15']]))}
 ${K.panel('Revenue', 'goal $2,000', '<div class="big">$1,940</div><div class="lbl">booked · $970 paid · $60 to goal</div>')}
</div>`);
    // tag pills floating in the fan
    const pills = []; const pr = K.rng(4);
    const pcol = ['#e04a7a', '#c03aa0', '#8a6cff', '#e8e05a', '#ff6aa0'];
    for (let i = 0; i < 16; i++) {
      const p = K.h('div', { class: 'pill' }, ['Aspen', 'Basalt', 'Carbondale', 'Glenwood', 'Rifle', 'Silt', 'New Castle', 'Snowmass', 'booked', 'quoted'][i % 10]);
      p.style.background = pcol[i % 5]; el.appendChild(p); pills.push({ p, x: 0.3 + pr() * 0.45, y: 0.12 + pr() * 0.22, s: pr() });
    }
    const star = K.canvas(el); star.c.style.pointerEvents = 'none';
    const r = K.rng(11);
    const net = []; for (let i = 0; i < 110; i++) net.push([r(), r() * 0.27, r(), r() * 0.27]);
    const nums = []; for (let i = 0; i < 18; i++) nums.push([r(), 0.02 + r() * 0.22, Math.floor(r() * 990)]);
    const fan = []; for (let i = 0; i < 260; i++) fan.push({ x: r(), c: r(), d: r(), w: r() });
    const spark = K.mountSparks(el);
    return t => {
      cv.fit(); const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      // top grey mesh
      ctx.strokeStyle = 'rgba(170,175,175,.22)'; ctx.lineWidth = 0.6;
      net.forEach(([a, b, c, d], i) => { ctx.beginPath(); ctx.moveTo(a * w, b * h); ctx.lineTo(c * w + Math.sin(t * .3 + i) * 4, d * h); ctx.stroke(); });
      ctx.fillStyle = '#8a8f8e'; ctx.font = '8px ui-monospace,monospace';
      nums.forEach(([x, y, n]) => ctx.fillText(n, x * w, y * h));
      // ruler
      ctx.fillStyle = '#4d5452'; for (let i = 0; i < 64; i++) ctx.fillText(String(i + 1).padStart(2, '0'), 6 + i * w / 64, h * 0.285);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, h * 0.29, w, 1);
      // converging fan
      const fx = w * 0.465, fy = h * 0.6;
      fan.forEach((f, i) => {
        const sx = w * (0.08 + f.x * 0.84), sy = h * (0.3 + f.d * 0.04);
        const col = f.c < 0.45 ? `rgba(232,214,70,${0.25 + f.w * 0.5})` : f.c < 0.7 ? `rgba(120,200,110,${0.2 + f.w * .4})` : f.c < 0.85 ? `rgba(255,255,255,${0.15 + f.w * 0.35})` : `rgba(230,80,150,${0.25 + f.w * .4})`;
        ctx.strokeStyle = col; ctx.lineWidth = 0.6 + f.w * 0.7;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(sx, sy + h * 0.12, fx + (sx - fx) * 0.15 + Math.sin(t + i) * 3, fy - h * 0.18, fx, fy); ctx.stroke();
      });
      // grey lines behind lower panels
      ctx.strokeStyle = 'rgba(200,200,200,.12)';
      for (let i = 0; i < 60; i++) { const x = w * (0.02 + i / 60 * 0.96); ctx.beginPath(); ctx.moveTo(x, h * 0.3); ctx.lineTo(x + Math.sin(i) * 30, h * 0.86); ctx.stroke(); }
      // asterisk burst at convergence
      const pulse = (Math.sin(t * 1.3) + 1) / 2;
      star.fit(); const sx = star.ctx; sx.clearRect(0, 0, w, h);
      { const ctx = sx; ctx.save(); ctx.translate(fx, fy); ctx.rotate(t * 0.25);
      for (let k = 0; k < 12; k++) {
        ctx.rotate(Math.PI / 6); const len = 18 + pulse * 70 * (k % 2 ? 0.8 : 1);
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + pulse * 0.5})`; ctx.lineWidth = 3 + pulse * 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(len, 0); ctx.stroke();
      }
      ctx.restore(); }
      pills.forEach((o, i) => { o.p.style.left = (o.x * w + Math.sin(t * .6 + i) * 8) + 'px'; o.p.style.top = (o.y * h + Math.cos(t * .5 + i) * 6) + 'px'; });
      spark(t);
    };
  }
});
