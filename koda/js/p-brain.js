// 09 · CLAUDE.md / Second Brain — gold spine and fan (video frame 10)
K.register({
  id: 'brain', title: 'Second Brain', cls: 'brain',
  init(el) {
    el.appendChild(K.h('style', null, `
.brain{background:#140f0c;--line:#2e241d;--pbg:rgba(22,16,12,.92);--hc:#d8c3a6;--dim:#7b6a58;--fg:#e8d8c2;--acc:#e8b450;--str:#d9a86a;color:#e8d8c2;display:grid!important;grid-template-rows:20px 18px minmax(0,1fr) 22px 84px 72px;gap:3px;padding:4px}
.brain:not(.on){display:none!important}
.brain .hd{display:flex;gap:18px;align-items:center;font-size:9.5px;letter-spacing:.08em;color:#d8c3a6}
.brain .sub{display:flex;gap:22px;font-size:8.5px;color:#7b6a58}
.brain .st{position:relative}
.brain .tag{color:#e8b450;border-color:#6a4a20;background:rgba(20,14,8,.85);font-size:10px;padding:4px 8px}
.brain .row{display:grid;grid-template-columns:1fr 1.2fr 1fr 1fr;gap:4px}
.brain .cl{display:flex;gap:16px;align-items:center;font-size:10px;border-top:1px solid #2e241d;padding-top:3px}
`));
    const inputs = ['your message', 'CLAUDE.md', 'CLAUDE.local.md', 'memory.md', 'rules/people', 'rules/writing', 'skills', 'chat history', 'preferences', 'decisions', 'now.md', 'open files', 'naming rules', 'sources', 'brand guide', 'price list', 'clients', 'projects', 'notes', 'checklists'];
    el.innerHTML += `
<div class="hd"><span>SECOND BRAIN / <span style="color:#e8b450">what Claude reads before it answers you</span></span><span style="flex:1"></span><span style="color:#7b6a58">session started 0:02:15 ago</span></div>
<div class="sub"><span>20 sources · 12 loaded · 1,184 lines</span><span>3 always loaded</span><span>9 loaded when relevant</span><span>8 not needed this time</span><span style="flex:1"></span><span>left: everything it could read → gold dot: this session → right: the 28 rules it ends up following</span></div>
<div class="st" id="br-st"><div class="tag" style="left:2%;top:31%">SOURCES · 20<br><span style="color:#a08868">files and notes it can read</span></div><div class="tag" style="right:2%;top:16%">RULES FOLLOWED · 28<br><span style="color:#a08868">e.g. “write in plain English”,<br>“never post without asking”</span></div><div class="tag" id="br-ld" style="left:50%;bottom:5%;transform:translateX(-50%)">12 OF 20 FILES LOADED · 1,184 LINES</div></div>
<div class="cl"><span style="color:#7b6a58">Each spine tick = one file in load order · the pulses on the right show rules being applied</span><span style="flex:1"></span><span style="color:#e8b450">ready</span></div>
<div class="row">
 ${K.panel('THIS SESSION', '', K.rows([['Your message', '“plan this week’s posts”'], ['Files loaded', '12 of 20'], ['Lines read', '1,184'], ['Context used', '9%']]))}
 ${K.panel('FILES LOADED', 'lines', [['CLAUDE.md', 142], ['CLAUDE.local.md', 38], ['memory.md', 196], ['rules/people.md', 64], ['rules/writing.md', 88], ['skills/weekly-plan.md', 210], ['brand-guide.md', 120], ['projects/now.md', 54], ['…4 more', 272]].map(f => `<div class="kv" style="font-size:8.5px;line-height:1.25"><span>${f[0]}</span><span>${f[1]} <span style="display:inline-block;width:${f[1] / 5}px;height:3px;vertical-align:middle;background:#e8b450"></span></span></div>`).join(''))}
 ${K.panel('WHY EACH FILE LOADED', '', K.rows([['always', '3 files · 376 lines'], ['matched your words', '5 files · 536 lines'], ['matched open folder', '4 files · 272 lines'], ['skipped', '8 files']]))}
 ${K.panel('LINKS BETWEEN NOTES', '18 linked', '<canvas id="br-gi" style="width:100%;height:100%"></canvas>')}
</div>
<div class="row">
 ${K.panel('HEALTH', '', K.rows([['CLAUDE.md size', '142 / 200 lines ✓'], ['Outdated notes', '2'], ['Duplicate rules', '1']]))}
 ${K.panel('NEW THINGS IT LEARNED', 'this week', '<pre class="code">+ you prefer plain English\n+ never auto-post to TikTok\n+ quotes go out as PDF\n− old price list removed</pre>')}
 ${K.panel('WHICH RULES FIRED', '28 rules × last 5 sessions', '<canvas id="br-rm" style="width:100%;height:100%"></canvas>')}
 ${K.panel('TOKENS', '', K.rows([['Loaded at start', '≈ 15,400'], ['Cost per session', '≈ $0.05'], ['Saved by skipping 8', '≈ 9,800']]))}
</div>`;
    const cv = K.canvas(el.querySelector('#br-st'));
    const r = K.rng(8);
    const stars = []; for (let i = 0; i < 160; i++) stars.push([r(), r(), r()]);
    const gi = el.querySelector('#br-gi'), rm = el.querySelector('#br-rm');
    const fit2 = c => { const w = c.clientWidth, h = c.clientHeight; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
    return t => {
      cv.fit(); const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.58;
      // stars
      stars.forEach(([x, y, k], i) => { ctx.fillStyle = `rgba(232,200,150,${0.15 + 0.4 * k * Math.abs(Math.sin(t * .7 + i))})`; ctx.fillRect(x * w, y * h, 1.4, 1.4); });
      // faint big watermark letters
      ctx.font = '700 ' + Math.round(h * 0.14) + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(232,200,150,.05)';
      ctx.fillText('S E C O N D   B R A I N', cx, h * 0.92);
      // spine
      ctx.strokeStyle = 'rgba(232,210,180,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, 6); ctx.lineTo(cx, h - 4); ctx.stroke();
      for (let i = 0; i < 38; i++) {
        const y = 10 + i * (h - 20) / 38; const sp = 4 + 10 * Math.exp(-Math.pow((y - cy) / (h * 0.35), 2));
        ctx.strokeStyle = 'rgba(232,210,180,.45)'; ctx.beginPath(); ctx.moveTo(cx - sp, y); ctx.lineTo(cx + sp, y); ctx.stroke();
        ctx.fillStyle = 'rgba(240,220,190,.8)'; ctx.fillRect(cx - 1.5, y - 1.5, 3, 3);
      }
      // left fan: labels → center
      const lx = w * 0.12, ly0 = h * 0.42, ly1 = h * 0.86;
      ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'right';
      inputs.forEach((s, i) => {
        const y = ly0 + i * (ly1 - ly0) / (inputs.length - 1);
        ctx.fillStyle = 'rgba(200,170,130,.75)'; ctx.fillText(s, lx, y + 3);
        // squiggle tail
        ctx.strokeStyle = 'rgba(200,170,130,.45)'; ctx.beginPath(); for (let k = 0; k < 10; k++) ctx.lineTo(lx + 6 + k * 2, y + (k % 2 ? -2 : 2)); ctx.stroke();
        ctx.fillStyle = '#e8d8c2'; ctx.fillRect(lx + 34, y - 1, 2, 2);
        for (let q = 0; q < 4; q++) {
          const yy = y + (q - 1.5) * 1.6;
          ctx.strokeStyle = `rgba(235,215,185,${0.18 + 0.1 * Math.sin(t * 2 + i + q)})`; ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(lx + 36, yy); ctx.bezierCurveTo(cx - w * 0.2, yy, cx - w * 0.12, cy, cx, cy); ctx.stroke();
        }
      });
      // right fan: center → nodes
      const rx = w * 0.84;
      for (let i = 0; i < 28; i++) {
        const y = h * 0.24 + i * (h * 0.62) / 27;
        ctx.strokeStyle = 'rgba(235,215,185,.28)'; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.bezierCurveTo(cx + w * 0.12, cy, rx - w * 0.2, y, rx, y); ctx.stroke();
        ctx.fillStyle = '#e8d8c2'; ctx.beginPath(); ctx.arc(rx, y, 1.6, 0, 7); ctx.fill();
        // travelling pulse
        const u = (t * 0.3 + i * 0.037) % 1; const iu = 1 - u;
        const px = iu * iu * iu * cx + 3 * iu * iu * u * (cx + w * 0.12) + 3 * iu * u * u * (rx - w * 0.2) + u * u * u * rx;
        const py = iu * iu * iu * cy + 3 * iu * iu * u * cy + 3 * iu * u * u * y + u * u * u * y;
        ctx.fillStyle = 'rgba(255,200,110,.85)'; ctx.fillRect(px - 1, py - 1, 2, 2);
      }
      // gold core
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22); g.addColorStop(0, 'rgba(255,200,90,.9)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8b450'; ctx.beginPath(); ctx.arc(cx, cy, 5 + Math.sin(t * 2), 0, 7); ctx.fill();
      // graph index
      let [gx, gw, gh] = fit2(gi);
      const gcx = gw / 2, gcy = gh / 2;
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 0.2, rr = gh * 0.35 * (0.6 + 0.4 * ((i * 7) % 5) / 5); const x = gcx + Math.cos(a) * rr, y = gcy + Math.sin(a) * rr; gx.strokeStyle = 'rgba(232,200,150,.3)'; gx.beginPath(); gx.moveTo(gcx, gcy); gx.lineTo(x, y); gx.stroke(); gx.fillStyle = i % 5 ? '#c9b08a' : '#e8b450'; gx.fillRect(x - 1.5, y - 1.5, 3, 3); }
      // rule matrix
      let [mx, mw, mh] = fit2(rm);
      for (let i = 0; i < 28; i++) for (let j = 0; j < 5; j++) { const v = Math.sin(i * 1.9 + j * 2.7 + Math.floor(t) * 0.4); mx.fillStyle = v > 0.6 ? '#e8b450' : v > 0 ? '#7a5a36' : '#2e241d'; mx.fillRect(i * mw / 28, j * mh / 5, mw / 28 - 1.5, mh / 5 - 1.5); }
    };
  }
});
