// 06 · Engineering // For Swarms — red decision tree into an agent swarm (video frame 7)
K.register({
  id: 'swarms', title: 'Agent Team', cls: 'swarm',
  init(el) {
    el.appendChild(K.h('style', null, `
.swarm{background:#0a0709;--line:#2a1a1f;--pbg:rgba(12,8,10,.9);--hc:#ccc;--dim:#6b5a60;--fg:#ddd;color:#ddd;display:grid!important;grid-template-rows:22px minmax(0,1fr) 60px 62px;gap:4px;padding:4px}
.swarm:not(.on){display:none!important}
.swarm .hd{display:flex;align-items:center;gap:16px;font-size:10px;letter-spacing:.1em}
.swarm .hd em{font-style:normal;color:#ff3355}
.swarm .hd .s{font-size:8.5px;color:#777;letter-spacing:.04em;text-align:center;line-height:1.1}.swarm .hd .s b{display:block;color:#ccc;font-weight:400}
.swarm .st{position:relative}
.swarm .row{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:4px}
.swarm .big{font-size:22px;color:#ff3355}
`));
    el.innerHTML += `
<div class="hd"><span>AGENT TEAM <em>// one big job split across 24 AI helpers</em></span><span style="flex:1"></span>${[['agents', '24'], ['tasks', '120'], ['done', '96'], ['running', '21'], ['failed', '3'], ['cost', '$4.56']].map(s => `<span class="s">${s[0]}<b>${s[1]}</b></span>`).join('')}</div>
<div class="st" id="sw-st"></div>
<div class="row">
 ${K.panel('LATEST TASKS', 'job: rebuild the estimator app', K.rows([['#118 fix PDF quote layout', '<span style="color:#7fe08a">done</span>'], ['#119 add deposit field', 'running · agent 7'], ['#120 test on iPhone', '<span style="color:#ff3355">failed · retry</span>']]))}
 ${K.panel('TASKS BY TYPE', '120 total', [['research', 30], ['write code', 36], ['analyze', 24], ['deploy', 12], ['test', 18]].map(n => `<div class="kv"><span>${n[0]} ${n[1]}</span><span style="width:60%;height:4px;align-self:center;background:linear-gradient(90deg,#eee ${n[1] / 36 * 100}%,#2a1a1f 0)"></span></div>`).join(''))}
 ${K.panel('COST PER TASK', 'average', '<span class="big">$0.038</span><div class="kv"><span>× 120 tasks</span><span>= $4.56 total</span></div>')}
 ${K.panel('STATUS', '', K.rows([['done', '96 (80%)'], ['running', '21'], ['failed', '3 → retrying']]))}
</div>
<div class="row">
 ${K.panel('AGENT ACTIVITY · RED = BUSY', 'last hour', '<canvas id="sw-heat" style="width:100%;height:100%"></canvas>')}
 ${K.panel('TASKS FINISHED / MIN', 'avg 1.6', '<canvas class="sp" style="height:100%" data-bars="31" data-n="40" data-c="#c7c7c7"></canvas>')}
 ${K.panel('TIME', '', K.rows([['started', '5:10 pm'], ['elapsed', '58 min'], ['done in about', '15 min']]))}
 ${K.panel('WAITING TASKS', 'now 3', '<canvas class="sp" style="height:100%" data-bars="32" data-n="24" data-c="#ff3355"></canvas>')}
</div>`;
    const cv = K.canvas(el.querySelector('#sw-st'));
    const r = K.rng(77);
    const nodes = [];
    for (let i = 0; i < 120; i++) {
      // lens / dome shaped swarm
      const a = r(), b = r();
      const x = (a - 0.5) * 2; const lim = Math.sqrt(1 - x * x);
      const y = (b * 1.2 - 0.25) * lim;
      nodes.push({ x, y, red: i < 21, ph: r() * 6, k: r() });
    }
    const heat = el.querySelector('#sw-heat'), hx = heat.getContext('2d');
    const spark = K.mountSparks(el);
    const box = (ctx, x, y, w, h, title, sub) => {
      ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      ctx.fillStyle = 'rgba(40,6,14,.9)'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      ctx.fillStyle = '#ff5a75'; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(title, x, y - 2);
      ctx.fillStyle = '#a56'; ctx.font = '7.5px ui-monospace,monospace'; ctx.fillText(sub, x, y + 9);
    };
    return t => {
      cv.fit(); const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const top = { x: cx, y: h * 0.1 };
      const tri = [{ x: cx - w * 0.17, y: h * 0.27, n: 'ASSIGN', s: 'pick an agent' }, { x: cx, y: h * 0.27, n: 'PRIORITY', s: 'most urgent first' }, { x: cx + w * 0.17, y: h * 0.27, n: 'QUALITY CHECK', s: 'must pass tests' }];
      const res = { x: cx, y: h * 0.38 };
      const sw = { cx, cy: h * 0.6, rx: w * 0.42, ry: h * 0.2 };
      const P = n => ({ x: sw.cx + n.x * sw.rx + Math.sin(t * 0.6 + n.ph) * 3, y: sw.cy + n.y * sw.ry + Math.cos(t * 0.5 + n.ph) * 2 });
      // top fan
      ctx.strokeStyle = 'rgba(255,51,85,.55)'; ctx.lineWidth = 1;
      for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(top.x + k, top.y + 14); ctx.quadraticCurveTo(top.x + k * 2, h * 0.17, tri[k < -2 ? 0 : k > 2 ? 2 : 1].x + k * 3, tri[0].y - 12); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,51,85,.35)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(cx - w * .22, h * .34); ctx.lineTo(cx + w * .22, h * .34); ctx.stroke(); ctx.setLineDash([]);
      // tri → swarm rays
      nodes.forEach((n, i) => {
        const p = P(n); const s = tri[n.x < -0.33 ? 0 : n.x > 0.33 ? 2 : 1];
        ctx.strokeStyle = n.red ? 'rgba(255,51,85,.5)' : 'rgba(255,51,85,.18)'; ctx.lineWidth = n.red ? 0.9 : 0.5;
        ctx.beginPath(); ctx.moveTo(s.x, s.y + 12); ctx.lineTo(p.x, p.y); ctx.stroke();
      });
      // swarm to test
      const test = { x: cx, y: h * 0.86 };
      ctx.strokeStyle = 'rgba(200,200,200,.25)';
      nodes.forEach((n, i) => { if (i % 9) return; const p = P(n); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(test.x, test.y); ctx.stroke(); });
      // nodes
      nodes.forEach(n => {
        const p = P(n); const blink = Math.sin(t * 2 + n.ph) > 0.9;
        ctx.fillStyle = n.red ? (blink ? '#fff' : '#ff3355') : `rgba(220,215,220,${0.45 + n.k * 0.5})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, n.red ? 3.2 : 2.4, 0, 7); ctx.fill();
        if (n.k > 0.8) { ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 7); ctx.stroke(); }
      });
      // big red hub
      const hub = { x: cx, y: sw.cy - sw.ry * 0.05 };
      ctx.fillStyle = '#ff3355'; ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(hub.x, hub.y, 6 + Math.sin(t * 3), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // boxes
      ctx.strokeStyle = '#ff3355'; ctx.strokeRect(cx - 90, top.y - 18, 180, 34);
      ctx.fillStyle = '#ff5a75'; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('PLANNER · splits the job', cx, top.y - 5);
      ['PLAN', 'SEND', 'COMBINE'].forEach((s, i) => { ctx.fillStyle = i === 2 ? '#ff3355' : '#3a1a22'; ctx.fillRect(cx - 72 + i * 50, top.y + 2, 44, 10); ctx.fillStyle = i === 2 ? '#200' : '#c89'; ctx.font = '7px ui-monospace,monospace'; ctx.fillText(s, cx - 50 + i * 50, top.y + 10); });
      tri.forEach(b => box(ctx, b.x, b.y, 96, 26, b.n, b.s));
      ctx.fillStyle = '#ccc'; ctx.font = '8px ui-monospace,monospace'; ctx.fillText('24 AGENTS · each dot = one task', res.x, res.y); ctx.fillStyle = '#888'; ctx.fillText('red = running now · grey = done', res.x, res.y + 10);
      // labels
      ctx.fillStyle = '#aaa'; ctx.font = '8.5px ui-monospace,monospace';
      [['RESEARCH 30', cx - sw.rx * 0.98, sw.cy - sw.ry * 0.95], ['WRITE CODE 36', cx + sw.rx * 0.98, sw.cy - sw.ry * 0.95], ['ANALYZE 24', cx - sw.rx * 0.95, sw.cy + sw.ry * 1.1], ['DEPLOY 12', cx + sw.rx * 0.95, sw.cy + sw.ry * 1.1], ['TEST 18', test.x, test.y - 4]].forEach(l => ctx.fillText(l[0], l[1], l[2]));
      // tags
      const tg = (x, y, s, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, ctx.measureText(s).width + 10, 11); ctx.fillStyle = '#100'; ctx.textAlign = 'left'; ctx.fillText(s, x + 5, y + 8.5); ctx.textAlign = 'center'; };
      tg(cx - sw.rx * 0.45, sw.cy - sw.ry * 0.45, 'agent 7 · reading docs', '#28b4e8');
      tg(cx - sw.rx * 0.75, sw.cy + sw.ry * 0.75, 'agent 12 · writing fix', '#ff3355');
      tg(cx + sw.rx * 0.55, sw.cy + sw.ry * 0.75, 'agent 19 · tests pass', '#ff3355');
      // merge bar
      ctx.strokeStyle = '#666'; ctx.strokeRect(cx - w * 0.12, h * 0.92, w * 0.24, 7);
      ctx.fillStyle = '#ddd'; ctx.fillRect(cx - w * 0.12 + 1, h * 0.92 + 1, (w * 0.24 - 2) * (0.8 + 0.005 * Math.sin(t)), 5);
      ctx.fillStyle = '#ff5a75'; ctx.font = '8px ui-monospace,monospace'; ctx.fillText('FINISHED 96 OF 120 TASKS (80%)', cx, h * 0.92 + 20);
      // heat strip
      const hw = heat.clientWidth, hh = heat.clientHeight; if (heat.width !== hw * 2) { heat.width = hw * 2; heat.height = hh * 2; }
      hx.setTransform(2, 0, 0, 2, 0, 0); hx.clearRect(0, 0, hw, hh);
      for (let i = 0; i < 48; i++) for (let j = 0; j < 4; j++) { const v = Math.sin(i * 7.1 + j * 3.3 + Math.floor(t * 2) * 1.1); hx.fillStyle = v > 0.5 ? '#ff3355' : v > -0.2 ? '#eee' : '#3a1a22'; hx.fillRect(i * hw / 48, j * hh / 4, hw / 48 - 1, hh / 4 - 1); }
      spark(t);
    };
  }
});
