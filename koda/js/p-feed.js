// 05 · Decision Pipeline / X Feed Post — neon pink 3D card lanes (video frame 6)
K.register({
  id: 'feed', title: 'Decision Pipeline', cls: 'feed',
  init(el) {
    el.appendChild(K.h('style', null, `
.feed{background:#07070b;--line:#24222e;--pbg:rgba(10,10,15,.9);--hc:#dcd;--dim:#77708a;--fg:#e6e2f0;--acc:#ff4f9a;--str:#9fe;color:#e6e2f0;display:grid!important;grid-template-rows:20px 58px 26px minmax(0,1fr) 108px 62px;gap:4px;padding:4px}
.feed:not(.on){display:none!important}
.feed .hd{display:flex;gap:18px;align-items:center;font-size:9.5px;letter-spacing:.08em;color:#aaa}
.feed .kp{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.feed .kp .pn-b{display:flex;align-items:center;gap:10px}
.feed .big{font-size:20px}
.feed .ttl{display:flex;align-items:center;gap:12px}
.feed .ttl .ep{background:#ff2f8a;color:#200;font-size:9px;padding:2px 5px}
.feed .ttl h1{font:700 15px -apple-system,Inter,sans-serif;letter-spacing:.02em}
.feed .ttl .pl{border:1px solid #444;padding:2px 7px;font-size:9px;border-radius:2px}
.feed .ttl .pl.on{background:#ff2f8a;border-color:#ff2f8a;color:#200}
.feed .sc{position:relative;overflow:hidden;perspective:1100px;border:1px solid #1c1a24}
.feed .lanes{position:absolute;inset:4% 2% 4% 2%;display:grid;grid-template-columns:repeat(5,1fr);gap:4%;transform:rotateY(-14deg) rotateX(8deg) scale(.96);transform-style:preserve-3d}
.feed .ln{display:flex;flex-direction:column;justify-content:space-around;border:1px solid rgba(255,255,255,.05);background:linear-gradient(180deg,rgba(30,20,40,.25),rgba(10,10,20,.1));padding:6px}
.feed .cd{border:1px solid #2a2836;background:rgba(14,12,20,.85);padding:5px 7px;font-size:9.5px;color:#ddd}
.feed .cd small{display:block;color:#6d6880;font-size:8px;margin-top:2px}
.feed .cd.hot{border:2px solid #ff3a92;box-shadow:0 0 18px #ff2f8a,inset 0 0 12px rgba(255,47,138,.5);color:#ffc0dc}
.feed .cd::before{content:"●";color:#888;margin-right:4px;font-size:7px}
.feed .cd.hot::before{color:#ff4f9a}
.feed canvas.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.feed .r1{display:grid;grid-template-columns:1fr 1.2fr 1fr 1fr;gap:4px}
.feed .r2{display:grid;grid-template-columns:1fr 1.2fr 1fr 1fr;gap:4px}
.feed .uc{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font-size:8.5px}
.feed .uc span{border:1px solid #2a2836;padding:1px 3px;color:#aaa}
.feed .uc span.on{border-color:#ff3a92;color:#ff8cc0}
`));
    const lanes = [
      [['Score · lead_quality', 'high · 0.94'], ['Choice · action', 'book · reply'], ['Score · viral_fit', 'high 0.92', 1], ['Score · urgency', 'low'], ['Choice · next_worker', 'drafter'], ['Book · safe_to_run', 'yes']],
      [['no generation', 'structured · free'], ['state encoder', '256-tok'], ['score head', 'ordered', 1], ['median latency', '~256 ms'], ['noun head', ''], ['cost', '$0.0004']],
      [['draft reply', 'after gate'], ['Book_call', 'calendar'], ['type_destination', 'x · post'], ['draft_short', '≤ 280'], ['eng_oncall', 'page'], ['review', 'human']],
      [['calendar', 'link sent'], ['code clicks', ''], ['review folder', ''], ['Slack ping', '#growth'], ['progress saved', ''], ['human gate', 'approve']],
      [['scheduled', '09:41'], ['posted', 'queue'], ['metrics', 'pull 24h'], ['learn', 'nightly'], ['archive', ''], ['done', '']]
    ];
    const chief = ['# chief.py', 'answer = result.choices["next_worker"]', 'destination = "review"', 'if answer.confidence >= 0.85:', '    destination = answer.choice', 'job.write(f"{folder}/{next}.json")', 'job.write_text(log, append=True)', 'if job.status == "done":', '    log.info("routed", dest)'];
    el.innerHTML += `
<div class="hd"><span style="color:#eee">/ DECISION PIPELINE</span><span style="color:#ff4f9a">SYSTEM ONE · jev-1.13.0</span><span style="flex:1"></span><span>STATE → QUESTIONS → JEV → GATE → CODE</span></div>
<div class="kp">
 ${K.panel('DECISIONS · THIS RUN', '', '<span class="big">102</span><span style="flex:1;height:4px;background:linear-gradient(90deg,#ff2f8a 70%,#2a2836 0)"></span>')}
 ${K.panel('MEDIAN LATENCY · REPORTED', '', '<span class="big">~256 <small style="font-size:11px">ms</small></span><canvas class="sp" style="flex:1" data-spark="5" data-c="#ff4f9a"></canvas>')}
 ${K.panel('COST · 1M DECISIONS', '', '<span class="big" style="color:#ff4f9a">≈ $0.42</span><span class="lbl">$0.42 / M · out free</span>')}
 ${K.panel('CONFIDENCE · LIVE', '', '<span class="big" style="color:#dcf26a">0.92</span><span style="flex:1;height:4px;background:linear-gradient(90deg,#dcf26a 92%,#2a2836 0)"></span><span class="lbl">gate 0.85</span>')}
</div>
<div class="ttl"><span class="ep">E 04 / 12</span><h1>X FEED POST</h1><span style="color:#888">Score · viral_fit · high 0.92</span><span style="flex:1"></span><span class="pl">STATE</span><span class="pl">ASK</span><span class="pl on">JEV</span><span class="pl">GATE</span><span class="pl">CODE</span></div>
<div class="sc"><canvas class="ov" id="fd-bg"></canvas><div class="lanes">${lanes.map(l => `<div class="ln">${l.map(c => `<div class="cd${c[2] ? ' hot' : ''}">${c[0]}<small>${c[1]}</small></div>`).join('')}</div>`).join('')}</div><canvas class="ov" id="fd-ov"></canvas></div>
<div class="r1">
 ${K.panel('PARALLEL QUESTIONS', 'one state', ['viral_fit', 'urgency', 'audience', 'risk', 'tone'].map((q, i) => `<div class="kv"><span>${q}</span><span style="width:55%;height:4px;align-self:center;background:linear-gradient(90deg,${['#ff4f9a', '#5ad8ff', '#dcf26a', '#ff4f9a', '#a98bff'][i]} ${85 - i * 12}%,#24222e 0)"></span></div>`).join(''))}
 ${K.panel('CONFIDENCE STREAM', '', '<canvas id="fd-cs" style="width:100%;height:100%"></canvas>')}
 ${K.panel('12 USE CASES', 'case 04', '<div class="uc">' + ['email', 'youtube', 'skool', 'x feed', 'meetings', 'clips', 'contracts', 'leads', 'brain-dump', 'support', 'trading', 'agents'].map((u, i) => `<span class="${i === 3 ? 'on' : ''}">${String(i + 1).padStart(2, '0')} ${u}</span>`).join('') + '</div>')}
 ${K.panel('chief.py', '', K.code(chief))}
</div>
<div class="r2">
 ${K.panel('LOG', '1 / s', K.rows([['draft reply', '(after gate)'], ['Score lead_quality', 'high'], ['calendar link', 'sent']]))}
 ${K.panel('THE SPLIT', 'who does what', K.rows([['LLM writes', '<canvas class="sp" style="width:120px;height:8px" data-bars="3" data-n="20" data-c="#ff4f9a"></canvas>'], ['Jev decides', '<canvas class="sp" style="width:120px;height:8px" data-bars="4" data-n="20" data-c="#5ad8ff"></canvas>']]))}
 ${K.panel('GUARDRAILS', '', K.rows([['spend cap', '$1.00'], ['actions', '≤ 18'], ['never auto-post to X', 'progress saved']]))}
 ${K.panel('UNDER × HUMAN', '', '<canvas class="sp" style="height:100%" data-bars="8" data-n="30" data-c="#a98bff"></canvas>')}
</div>`;
    const sc = el.querySelector('.sc');
    const O = { c: el.querySelector('#fd-ov') }; O.ctx = O.c.getContext('2d');
    const B = { c: el.querySelector('#fd-bg') }; B.ctx = B.c.getContext('2d');
    const cs = el.querySelector('#fd-cs'), csx = cs.getContext('2d');
    const cards = [...el.querySelectorAll('.feed .ln')].map(l => [...l.querySelectorAll('.cd')]);
    const r = K.rng(9);
    const links = [];
    for (let a = 0; a < cards.length - 1; a++) for (let i = 0; i < cards[a].length; i++) {
      const n = 2 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) links.push([a, i, Math.floor(r() * cards[a + 1].length), r(), r() < 0.35]);
    }
    const bgLines = []; for (let i = 0; i < 160; i++) bgLines.push([r(), r(), r(), r()]);
    const spark = K.mountSparks(el);
    const fit = (o) => { const w = o.c.clientWidth, h = o.c.clientHeight; if (o.c.width !== w * 2 || o.c.height !== h * 2) { o.c.width = w * 2; o.c.height = h * 2; } o.ctx.setTransform(2, 0, 0, 2, 0, 0); o.ctx.clearRect(0, 0, w, h); return [w, h]; };
    return t => {
      const [w, h] = fit(O); fit(B);
      const sr = sc.getBoundingClientRect();
      const pos = cards.map(l => l.map(c => { const b = c.getBoundingClientRect(); return [b.left - sr.left, b.top - sr.top + b.height / 2, b.right - sr.left]; }));
      // faint vertical strands behind
      const bx = B.ctx;
      bgLines.forEach(([a, b, c, d], i) => { bx.strokeStyle = i % 5 ? 'rgba(190,190,255,.07)' : 'rgba(255,80,160,.15)'; bx.beginPath(); bx.moveTo(a * w, 0); bx.bezierCurveTo(b * w, h * .3, c * w, h * .7, d * w, h); bx.stroke(); });
      const ctx = O.ctx; ctx.globalCompositeOperation = 'lighter';
      links.forEach(([a, i, j, s, hot], k) => {
        const p = pos[a][i], q = pos[a + 1][j];
        const x0 = p[2], y0 = p[1], x1 = q[0], y1 = q[1], m = (x0 + x1) / 2;
        ctx.strokeStyle = hot ? 'rgba(255,60,150,.55)' : 'rgba(220,220,255,.22)'; ctx.lineWidth = hot ? 1.4 : 0.7;
        ctx.shadowColor = hot ? '#ff2f8a' : 'transparent'; ctx.shadowBlur = hot ? 8 : 0;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(m, y0, m, y1, x1, y1); ctx.stroke();
        const u = (s + t * 0.25) % 1, iu = 1 - u;
        const x = iu * iu * iu * x0 + 3 * iu * iu * u * m + 3 * iu * u * u * m + u * u * u * x1;
        const y = iu * iu * iu * y0 + 3 * iu * iu * u * y0 + 3 * iu * u * u * y1 + u * u * u * y1;
        ctx.fillStyle = hot ? '#ffd0e6' : '#fff'; ctx.beginPath(); ctx.arc(x, y, hot ? 2.2 : 1.3, 0, 7); ctx.fill();
      });
      ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over';
      // confidence stream
      const cw = cs.clientWidth, ch = cs.clientHeight; if (cs.width !== cw * 2) { cs.width = cw * 2; cs.height = ch * 2; }
      csx.setTransform(2, 0, 0, 2, 0, 0); csx.clearRect(0, 0, cw, ch);
      ['#ff4f9a', '#5ad8ff', '#dcf26a', '#a98bff'].forEach((c, k) => {
        csx.beginPath(); for (let i = 0; i <= 60; i++) { const x = i / 60 * cw; csx.lineTo(x, ch / 2 + Math.sin(i * 0.35 + t * 1.6 + k * 1.3) * ch * 0.3 * Math.sin(i * 0.05 + k)); }
        csx.strokeStyle = c; csx.lineWidth = 1; csx.stroke();
      });
      spark(t);
    };
  }
});
