// 04 · Confidence Field · MONO — black & white grain field (video frames 4–5)
K.register({
  id: 'mono', title: 'Email Sorter', cls: 'mono',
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
    const code = ['# sorter.py — what happens to each new email', '', 'CUTOFF = 0.85   # AI must be at least 85% sure to act alone', '', 'def handle(email):', '    guess = ai.classify(email)     # spam / lead / invoice / support / news / personal', '    if guess.confidence < CUTOFF:', '        return send_to_you(email)          # 112 today', '    if guess.label == "spam":', '        move(email, "Spam")               # 486 today', '    elif guess.label == "lead":', '        add_to_crm(email); notify_you()   # 64 today', '    elif guess.label == "invoice":', '        save_pdf(email, "Bills/")         # 41 today', '    elif guess.label == "support":', '        send_template_reply(email)        # 118 today', '    elif guess.label == "news":', '        move(email, "Read later")         # 377 today', '    else:', '        keep_in_inbox(email)              # 46 personal', '', '# Never: delete email, send money, reply to a lead without you', '', '# Today: 1,244 emails · 1,132 handled automatically · 112 to you'];
    const hl = new Set([2, 6, 7, 21]);
    const codeHtml = '<pre class="code">' + code.map((l, i) => { const e = l.replace(/&/g, '&amp;').replace(/</g, '&lt;'); return hl.has(i) ? `<span class="hl">${e}</span>` : e; }).join('\n') + '</pre>';
    const router = [['Spam', 'moved', '97%', '486'], ['Newsletter', 'read later', '94%', '377'], ['Support', 'auto reply', '91%', '118'], ['Lead', 'to CRM', '89%', '64'], ['Invoice', 'saved', '96%', '41'], ['Personal', 'kept', '88%', '46'], ['Unsure', '→ you', '<85%', '112']];
    el.innerHTML += `
<div class="hd"><span>/ EMAIL AUTO-SORTER · how sure the AI is about each email</span><span style="flex:1"></span>${[['emails today', '1,244'], ['handled for you', '1,132 (91%)'], ['sent to you', '112'], ['avg time', '252 ms'], ['AI cost today', '$0.52']].map(s => `<span class="s"><i>${s[0]}</i>${s[1]}</span>`).join('')}<span>■ LIVE</span></div>
<div class="fld" id="mo-f"><div class="tag" style="left:1%;top:2%;border:0;color:#999;background:none">Each dot = one email today. Up the scale (right) = AI more sure.<br>The white lines are the 85% cut-off: past them it acts alone, before them it asks you.</div><div class="tag w" style="left:56%;top:13%">CUT-OFF 85%</div><div class="tag" style="left:55%;top:16%;border:0;color:#888;background:none;margin-top:14px">above → handled automatically<br>below → sent to you</div><div class="tag" style="left:16%;top:44%">■ NEW EMAIL<br><span style="color:#888">"Your account is locked…"</span></div><div class="tag w" style="left:43%;top:48%">→ spam · 97% sure → moved</div><div class="tag" style="left:43%;top:44%;border:0;background:none;color:#888">example</div><div class="tag" style="left:42%;top:62%;width:26px;height:26px;padding:0;border-color:#fff"></div></div>
<div class="side"><div class="sh"><b>MIX</b><span>EMAILS BY TYPE<br>% of today · confidence</span></div><div class="sh"><span>Spam · News · Support · Lead · Bills · Personal</span></div><canvas id="mo-mix" style="flex:1;width:100%"></canvas></div>
<div class="low">
 ${K.panel('sorter.py · the rules', 'highlighted = the 85% cut-off', codeHtml)}
 <div class="mid">${K.panel('WHAT HAPPENED TODAY', 'type · action · avg sure · count', router.map(r => `<div class="kv"><span>${r[0]}</span><span>${r[1]} &nbsp; ${r[2]} &nbsp; <b style="color:#fff;font-weight:400">${r[3]}</b></span></div>`).join(''))}
 ${K.panel('TIME PER EMAIL', 'avg 252 ms', '<canvas class="sp" style="height:100%" data-bars="61" data-n="48" data-c="#e8e8e8"></canvas>')}
 ${K.panel('HOW SURE (EACH DOT = EMAIL)', 'line = 85%', '<canvas id="mo-sc" style="width:100%;height:100%"></canvas>')}
 ${K.panel('TIME SAVED TODAY', '~20 s per email', '<div style="display:flex;gap:10px;align-items:center"><span class="big">6.3 h</span><span class="lbl">1,132 emails × 20 s<br>you only read 112</span></div>')}</div>
 ${K.panel('● EMAILS PER HOUR', 'last 22 h, by type', '<canvas id="mo-bl" style="width:100%;height:100%"></canvas>')}
 ${K.panel('LAST 14 DAYS', 'emails/day', '<canvas class="sp" style="height:100%" data-bars="77" data-n="14" data-c="#bbb"></canvas>')}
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
        for (let j = 0; j < 9; j++) { mc.fillStyle = j % 2 ? '#555' : '#111'; const MIX=[[39,97],[30,94],[9,91],[5,89],[3,96],[4,88]]; mc.fillText(j===0?['Spam','News','Supp','Lead','Bills','Pers'][c]:j===1?MIX[c][0]+'%':j===2?MIX[c][1]+'% sure':'', c * cw + cw / 2, 14 + j * 14); }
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
