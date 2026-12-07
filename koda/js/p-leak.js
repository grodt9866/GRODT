// 08 · LEAK-03 — red/white particle swoosh, agent lanes, terminal log (video frame 9)
K.register({
  id: 'leak', title: 'Run Breakdown', cls: 'leak',
  init(el) {
    el.appendChild(K.h('style', null, `
.leak{background:#060807;color:#cfd8cf;--line:#1a221b;--dim:#5d6b5f;--fg:#d6e0d6}
.leak .top{position:absolute;left:0;right:0;top:0;height:20px;display:flex;align-items:center;gap:6px;padding:0 8px;border-bottom:1px solid #1a221b;color:#4c5a4e;font-size:9px}
.leak .top i{width:8px;height:8px;border-radius:50%;display:inline-block}
.leak .lc{position:absolute;left:0;top:20px;bottom:0;width:23%;border-right:1px solid #1a221b;padding:6px;display:flex;flex-direction:column;gap:3px;overflow:hidden}
.leak .badge{background:#2fe040;color:#031;text-align:center;font-size:10px;padding:3px;letter-spacing:.08em}
.leak .ar{display:grid;grid-template-columns:1fr 34px 22px 34px;gap:4px;font-size:8.5px;align-items:center;color:#7d8b7f}
.leak .ar .r{height:8px;background:#e5443c}.leak .ar .d{height:8px;background:#4b1c1a}
.leak .rc{position:absolute;left:23%;right:0;top:20px;bottom:0}
.leak .term{position:absolute;left:23%;right:0;bottom:0;height:47%;padding:6px 14px;font-size:9.5px;line-height:1.5;white-space:pre;overflow:hidden;color:#bfc9bf}
.leak .term .g{color:#2fe040}.leak .term .m{color:#6c7a6e}.leak .term .o{color:#e5443c}
.leak .lbl2{font-size:8.5px;color:#5d6b5f;margin-top:4px}
`));
    const agents = Array.from({ length: 18 }, (_, i) => `#${String(i + 1).padStart(2, '0')} ${['search code', 'read files', 'plan step', 'search billing', 'read docs', 'run tests', 'fix bug', 'check style', 'compare'][i % 9]}`);
    const lanes = ['search', 'plan', 'general', 'test', 'read', 'fix', 'style', 'compare', 'decide', 'review'];
    const files = ['auth.ts', 'retry.ts', 'billing.ts', 'hooks.ts', 'sync.ts', 'costs.md', 'api.ts', 'db.ts', 'cli.ts', 'env.ts', 'docs.md', 'main.ts', 'utils.ts', 'test.ts', 'ci.yml', 'cfg.json'];
    const term = `<span class="m"># What happened in run #3 (newest at bottom)</span>
<span class="m"># helper   step      details                  model</span>

<span class="g">[agt-001]</span> search    all .ts files       haiku
<span class="g">[agt-002]</span> read      14 files           haiku
<span class="g">[agt-003]</span> test      webhooks           haiku
<span class="g">[agt-004]</span> search    billing code        haiku
<span class="g">[agt-005]</span> read      costs doc          haiku
<span class="g">[agt-006]</span> test      47 passed <span class="o">2 failed</span>   haiku
<span class="o">[main]</span>    review    +212 / −48 lines    opus
<span class="g">[agt-007]</span> fix       failed test #1      haiku
<span class="g">[agt-008]</span> style     0 problems          haiku
<span class="g">[agt-009]</span> compare   sync.ts             haiku
<span class="o">[main]</span>    decide    ship it → yes       opus

<span class="m">[tips]</span>  use Opus to plan and review, Haiku to search and read
<span class="m">[tips]</span>  helpers on Haiku = most of the work for 1/19 of the price
<span class="m">[tips]</span>  /clear between tasks resets the context cost to $0
<span class="m">[tips]</span>  keep CLAUDE.md under 200 lines, it loads every session

<span class="m">settings used:</span>  helper model = <span class="g">"haiku"</span> · effort = <span class="g">"low"</span>`;
    el.innerHTML += `
<div class="top"><i style="background:#e5443c"></i><i style="background:#e0b030"></i><i style="background:#2fe040"></i><span style="flex:1;text-align:center">RUN #3 COST BREAKDOWN · the expensive model (Opus) only decides, 18 cheap helpers (Haiku) do the legwork</span><span style="color:#e5443c">total $3.95</span></div>
<div class="lc"><div class="badge">RUN #3 · $3.95</div><div class="lbl2">cost per helper (red bar = share of work)</div><div class="ar" style="color:#cfd8cf"><span>main brain · Opus</span><span class="r"></span><span class="d"></span><span style="color:#e5443c">$1.60</span></div>
${agents.map((a, i) => `<div class="ar"><span>${a}</span><span class="r" style="opacity:${0.6 + (i % 3) * 0.2}"></span><span class="d"></span><span style="color:#e5443c">$${(0.02 + i * 0.013).toFixed(2)}</span></div>`).join('')}
<div class="ar" style="margin-top:4px;color:#cfd8cf"><span>18 helpers (Haiku)</span><span></span><span></span><span style="color:#e5443c">$2.35</span></div><div class="ar" style="color:#fff"><span>total this run</span><span></span><span></span><span>$3.95</span></div><div style="text-align:right;color:#2fe040">all-Opus would be $19.75 → 5× cheaper</div>
<div class="lbl2">step type × model used (red Opus · dark Sonnet · grey Haiku)</div>
${lanes.map((l, i) => `<div class="ar" style="grid-template-columns:1fr 22px 22px 22px"><span>${l}</span><span class="r" style="opacity:${i % 4 ? 0.85 : 1}"></span><span class="d" style="background:${i % 3 ? '#4b1c1a' : '#3a3a3a'}"></span><span class="d" style="background:#262626"></span></div>`).join('')}
<div class="lbl2">files touched · green done, white in progress, red failed</div>
${files.map((f, i) => `<div class="ar" style="grid-template-columns:50px 1fr"><span>${f}</span><span style="height:6px;width:${30 + (i * 37) % 70}%;background:${i % 4 === 1 ? '#e5443c' : i % 3 ? '#eee' : '#2fe040'}"></span></div>`).join('')}
</div>
<div class="rc" id="lk-c"></div>
<div class="term">${term}</div>`;
    const cv = K.canvas(el.querySelector('#lk-c'));
    const r = K.rng(13);
    const N = 9000, P = [];
    for (let i = 0; i < N; i++) P.push([r(), (r() + r() + r() - 1.5) / 1.5, r(), r()]);
    return t => {
      cv.fit(); const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const H = h * 0.53; // swoosh occupies upper half above terminal
      const x0 = w * 0.04, x1 = w * 0.98;
      for (let i = 0; i < N; i++) {
        const p = P[i]; const u = (p[0] + t * 0.01 * (0.3 + p[2])) % 1;
        // exponential curve: flat on left, sweeping up to top-right; spread grows with u
        const base = Math.pow(u, 3.2);
        const spread = 0.02 + u * u * 0.45;
        const x = x0 + u * (x1 - x0) + p[1] * spread * w * 0.25;
        const y = H * 0.98 - base * H * 0.92 + p[1] * spread * H * 0.55;
        if (y < 0) continue;
        const red = p[3] < 0.62 - u * 0.25;
        const a = 0.35 + p[2] * 0.6;
        ctx.fillStyle = red ? `rgba(240,${70 + p[2] * 60 | 0},${60 + p[2] * 40 | 0},${a})` : `rgba(240,240,235,${a * 0.8})`;
        const s = p[2] > 0.95 ? 2 : 1.2; ctx.fillRect(x, y, s, s);
      }
      // bright core streak at the start
      const g = ctx.createLinearGradient(x0, 0, x0 + w * 0.25, 0); g.addColorStop(0, 'rgba(255,240,220,.95)'); g.addColorStop(1, 'rgba(255,80,60,0)');
      ctx.fillStyle = g; ctx.fillRect(x0, H * 0.965, w * 0.25, 3);
      ctx.fillStyle = '#5d6b5f'; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'right';
      ctx.fillText('Tokens used over the run (left = start, right = end): 5.3M total · 4.1M by cheap helpers (white) · 1.2M by Opus (red)', w - 10, H + 10);
      ctx.textAlign = 'left';
      for (let i = 0; i < 6; i++) { ctx.fillStyle = '#1a221b'; ctx.fillRect(0, i * H / 6, w, 1); }
    };
  }
});
