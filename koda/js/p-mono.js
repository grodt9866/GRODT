// 04 · Confidence Field · MONO — black & white grain field (video frames 4–5)
K.register({
  id: 'mono', title: 'Confidence Field', cls: 'mono',
  init(el) {
    el.appendChild(K.h('style', null, `
.mono{background:#000;--line:#2b2b2b;--pbg:#050505;--hc:#eee;--dim:#777;--fg:#ddd;--acc:#fff;--str:#bbb;color:#ddd}
.mono .hd{position:absolute;left:0;right:0;top:0;height:30px;display:flex;align-items:center;gap:28px;padding:0 8px;border-bottom:1px solid #222;font-size:10px}
.mono .hd .s{display:flex;flex-direction:column;line-height:1.1}.mono .hd .s i{font-style:normal;color:#666;font-size:8px}
.mono .fld{position:absolute;left:0;top:30px;width:76%;height:58%}
.mono .side{position:absolute;right:0;top:30px;width:24%;height:58%;background:#f2f2f2;color:#111;border-left:1px solid #444;display:flex;flex-direction:column}
.mono .side .sh{display:flex;justify-content:space-between;padding:4px 6px;border-bottom:1px solid #bbb;font-size:9px}
.mono .side .sh b{font:800 15px -apple-system,Inter,sans-serif}
.mono .tag{color:#fff;background:#000}
.mono .tag.w{background:#fff;color:#000;border-color:#fff}
.mono .low{position:absolute;left:0;right:0;bottom:0;top:calc(30px + 58%);display:grid;grid-template-columns:1.35fr .8fr .55fr .5fr;gap:4px;padding:4px}
.mono .code .hl{background:#fff;color:#000;display:inline-block;width:100%}
.mono .mid{display:grid;grid-template-rows:auto 1fr 1fr 1fr;gap:4px;min-height:0}
.mono .big{font-size:30px}
`));
    const code = ['    if ans.confidence >= 0.85:', '        return human_review(state, ans)', '@inbox.on("01 · email") → phishing 0.97 → code', 'def route(name, ans):', '    if name == "folder" and ans.label == "phishing":', '        code.mail.move("quarantine")      # LLM never wakes', '    elif name == "worth_reply" and ans.yes:', '        llm.write_reply(max_words=80)', '    elif name == "lead_quality":', '        if ans.label == "high":', '            code.calendar.send_link()', '    else:', '        code.crm.nurture(ans)', '    elif name == "safe_to_run" and ans.yes:', '        human.gate(ans, reason="irreversible")', '', '# Guard:', 'spend_cap = 1.00', 'max_actions = 18', 'auto_post = False', '', 'def check(self, run):', '    assert run.cost <= self.spend_cap', '    assert run.actions <= self.max_actions', '    run.save_progress()', '', 'async def loop(inbox):', '    async for state in inbox.stream():', '        res = decide(state)'];
    const hl = new Set([2, 4, 15, 19]);
    const codeHtml = '<pre class="code">' + code.map((l, i) => { const e = l.replace(/&/g, '&amp;').replace(/</g, '&lt;'); return hl.has(i) ? `<span class="hl">${e}</span>` : e; }).join('\n') + '</pre>';
    const router = [['01', 'phishing', 'code', '0.97', '230'], ['02', 'click', 'code', '0.92', '310'], ['03', 'lead_quality', 'human', '0.81', '255'], ['04', 'worth_reply', 'code', '0.95', '201'], ['05', 'billing', 'code', '0.92', '241'], ['06', 'reply', 'llm', '0.88', '410']];
    el.innerHTML += `
<div class="hd"><span>/ CONFIDENCE FIELD · MONO</span><span style="flex:1"></span>${[['decisions', '12 445'], ['p50', '~252 ms'], ['cost / 1k', '≈ $0.42'], ['gate', '0.85']].map(s => `<span class="s"><i>${s[0]}</i>${s[1]}</span>`).join('')}<span>■ LIVE</span></div>
<div class="fld" id="mo-f"><div class="tag w" style="left:56%;top:13%">GATE 0.85</div><div class="tag" style="left:55%;top:16%;border:0;color:#888;background:none;margin-top:14px">pass ↑ code acts<br>review ↓ human</div><div class="tag" style="left:16%;top:44%">■ STATE · email<br><span style="color:#888">ask · choice</span></div><div class="tag w" style="left:43%;top:48%">→ phishing · 0.97</div><div class="tag" style="left:43%;top:44%;border:0;background:none;color:#888">case 01 · email</div><div class="tag" style="left:42%;top:62%;width:26px;height:26px;padding:0;border-color:#fff"></div></div>
<div class="side"><div class="sh"><b>JEV</b><span>SYSTEM ONE<br>decides · never chats</span></div><div class="sh"><span><b style="font-size:10px">✕ kiosa</b></span><span>@system.one</span></div><canvas id="mo-mix" style="flex:1;width:100%"></canvas></div>
<div class="low">
 ${K.panel('field · code · heads', '0.85 PASS · code.mail.move', codeHtml)}
 <div class="mid">${K.panel('ROUTER', 'last 6', router.map(r => `<div class="kv"><span>${r[0]} ${r[1]}</span><span>${r[2]} &nbsp; ${r[3]} &nbsp; ${r[4]}</span></div>`).join(''))}
 ${K.panel('LATENCY', 'p50 ~252 ms', '<canvas class="sp" style="height:100%" data-bars="61" data-n="48" data-c="#e8e8e8"></canvas>')}
 ${K.panel('CONFIDENCE', 'gate 0.85', '<canvas id="mo-sc" style="width:100%;height:100%"></canvas>')}
 ${K.panel('TOKENS OUT', 'LLM never generates', '<div style="display:flex;gap:10px;align-items:center"><span class="big">0</span><span class="lbl">tokens out · free<br>in $0.042 / M</span></div>')}</div>
 ${K.panel('● REC', 'time 1/1k', '<canvas id="mo-bl" style="width:100%;height:100%"></canvas>')}
 ${K.panel('SPLIT', '', '<canvas class="sp" style="height:100%" data-bars="77" data-n="14" data-c="#bbb"></canvas>')}
</div>`;
    const cv = K.canvas(el.querySelector('#mo-f'));
    const r = K.rng(21);
    const N = 24000, g = [];
    const gauss = () => (r() + r() + r() - 1.5) / 1.5;
    for (let i = 0; i < N; i++) g.push([r(), gauss(), r()]);
    // centre curve of the band (normalised)
    const curve = s => { const x = 0.62 - 0.6 * Math.pow(s, 1.25) + 0.05 * Math.sin(s * 3), y = -0.05 + s * 1.12; return [x, y]; };
    const norm = s => { const a = curve(s), b = curve(Math.min(1, s + 0.01)); const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const ribbons = [-0.02, 0.0, 0.02, 0.04, 0.06];
    const mix = el.querySelector('#mo-mix'), mc = mix.getContext('2d');
    const sc = el.querySelector('#mo-sc'), scx = sc.getContext('2d');
    const bl = el.querySelector('#mo-bl'), blx = bl.getContext('2d');
    const fit2 = c => { const w = c.clientWidth, h = c.clientHeight; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, w, h); return [w, h]; };
    const spark = K.mountSparks(el);
    return t => {
      cv.fit(); const { ctx, w, h } = cv; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
      const W = w, H = h, bw = 0.17;
      for (let i = 0; i < N; i++) {
        const p = g[i]; const s = (p[0] + t * 0.008 * (0.5 + p[2])) % 1;
        const c = curve(s), n = norm(s); const off = p[1] * bw * (0.6 + s * 0.8) - 0.06;
        const x = (c[0] + n[0] * off) * W, y = (c[1] + n[1] * off) * H;
        const a = Math.max(0, 1 - Math.abs(p[1]) * 0.9) * (0.4 + p[2] * 0.6);
        ctx.fillStyle = `rgba(255,255,255,${a})`; const sz = p[2] > 0.93 ? 2 : 1; ctx.fillRect(x, y, sz, sz);
      }
      // bright ribbons
      ribbons.forEach((o, k) => {
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) { const s = i / 80; const c = curve(s), n = norm(s); const oo = o + 0.004 * Math.sin(t * 0.7 + k + s * 8); ctx.lineTo((c[0] + n[0] * oo) * W, (c[1] + n[1] * oo) * H); }
        ctx.strokeStyle = k % 2 ? 'rgba(200,200,200,.75)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = k % 2 ? 6 : 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 0.8; ctx.stroke();
      });
      // right axis
      ctx.fillStyle = '#777'; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'right';
      for (let i = 0; i <= 9; i++) { const y = 18 + i * (H - 30) / 9; ctx.fillText((1 - i / 10).toFixed(1), W - 4, y); ctx.fillRect(W - 24, y - 3, 4, 1); }
      ctx.strokeStyle = '#444'; ctx.beginPath(); ctx.moveTo(W - 20, 10); ctx.lineTo(W - 20, H - 6); ctx.stroke();
      // mixer side panel
      let [mw, mh] = fit2(mix);
      const cols = 6, cw = mw / cols;
      mc.font = '8px ui-monospace,monospace'; mc.textAlign = 'center';
      for (let c = 0; c < cols; c++) {
        for (let j = 0; j < 9; j++) { mc.fillStyle = j % 2 ? '#555' : '#111'; mc.fillText((0.5 + 0.5 * Math.sin(c * 2 + j + Math.floor(t * 2) * 0.3)).toFixed(2), c * cw + cw / 2, 12 + j * 11); }
        const x = c * cw + cw / 2, top = mh * 0.45, bot = mh * 0.95;
        mc.fillStyle = '#999'; mc.fillRect(x - 0.5, top, 1, bot - top);
        const v = 0.5 + 0.4 * Math.sin(t * 0.8 + c * 1.3);
        mc.fillStyle = '#111'; mc.fillRect(x - 6, top + (1 - v) * (bot - top) - 3, 12, 6);
        for (let k = 0; k < 10; k++) { mc.fillStyle = '#bbb'; mc.fillRect(x - 10, top + k * (bot - top) / 10, 4, 1); }
      }
      // confidence scatter
      let [sw, sh] = fit2(sc);
      for (let i = 0; i < 70; i++) { const x = (i * 37 % 100) / 100 * sw, y = sh * (0.1 + 0.8 * ((Math.sin(i * 12.9 + t * 0.6) + 1) / 2)); scx.fillStyle = y < sh * 0.3 ? '#fff' : '#777'; scx.fillRect(x, y, 2, 2); }
      scx.fillStyle = '#fff'; scx.fillRect(0, sh * 0.3, sw, 0.6);
      // grayscale blocks
      let [bw2, bh] = fit2(bl);
      for (let j = 0; j < 22; j++) { const len = (0.3 + 0.7 * ((Math.sin(j * 1.7 + Math.floor(t * 1.2) * 0.7) + 1) / 2)) * bw2; for (let k = 0; k < 5; k++) { const v = 60 + ((j * 47 + k * 31) % 190); blx.fillStyle = `rgb(${v},${v},${v})`; blx.fillRect(k * len / 5, j * bh / 22, len / 5 - 1, bh / 22 - 1); } }
      spark(t);
    };
  }
});
