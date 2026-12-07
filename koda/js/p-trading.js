// 03 · JEV Trading Desk — magenta particle torus (video frame 3)
K.register({
  id: 'trading', title: 'BTC Bot', cls: 'jev',
  init(el) {
    el.appendChild(K.h('style', null, `
.jev{background:#0c0609;--line:#3a1726;--pbg:rgba(20,8,14,.85);--hc:#f6c;--dim:#8a5a6e;--fg:#f3d6e3;--acc:#ff5aa8;--str:#ffb3d6;color:#f3d6e3;display:grid!important;grid-template-rows:28px 40px minmax(0,1fr) minmax(0,.62fr) 54px;gap:4px;padding:4px}
.jev:not(.on){display:none!important}
.jev .hd{display:flex;align-items:center;gap:20px;border-bottom:1px solid #3a1726;padding:0 6px}
.jev .hd .t{font:700 15px -apple-system,Inter,sans-serif;color:#fff}.jev .hd .t em{font-style:normal;color:#ff4f9a;font-weight:600}
.jev .agents{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.jev .ag{border:1px solid #3a1726;padding:3px 6px;display:grid;grid-template-columns:auto 1fr auto;gap:2px 6px;align-items:center;font-size:9px}
.jev .ag b{font-weight:400;color:#f6d}.jev .st{font-size:8px;background:#ff2f8a;color:#200;padding:0 4px;border-radius:2px}
.jev .ag canvas{grid-column:1/4;height:12px}
.jev .main{display:grid;grid-template-columns:15% 1fr 15%;gap:4px;min-height:0}
.jev .col{display:flex;flex-direction:column;gap:4px;min-height:0}
.jev .stage{position:relative;border:1px solid #3a1726;min-height:0}
.jev .tag{color:#ff9ccc;background:rgba(30,6,16,.85)}
.jev .low{display:grid;grid-template-columns:1.5fr 1fr;gap:4px;min-height:0}
.jev .kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.jev .kpis .pn-b{display:flex;align-items:center;justify-content:space-between}
.jev .big{font-size:20px}
.jev .log .kv{font-size:9px;line-height:1.5}
.jev .log .kv span:first-child{color:#8a5a6e;width:70px;display:inline-block}
`));
    const agents = ['PRICE WATCHER', 'ANALYST', 'RISK CHECK', 'ORDER PLACER', 'REPORTER', 'YOU'];
    const st = ['OK', 'BUY', 'PASS', 'PAPER', 'LOGGED', 'NEEDED'];
    const vals = ['3/3 feeds', '62% sure', 'risk 0.4%', '142 orders', '142 rows', '2 to approve'];
    const market = [['BTC', '$84,365 <span style="color:#7fe08a">+1.8%</span>'], ['ETH', '$2,711 <span style="color:#7fe08a">+0.9%</span>'], ['SOL', '$119.62 <span style="color:#ff6a6a">−2.1%</span>'], ['HYPE', '$39.14 <span style="color:#7fe08a">+4.0%</span>'], ['DOGE', '$0.846 <span style="color:#ff6a6a">−0.6%</span>'], ['ARB', '$0.211 <span style="color:#ff6a6a">−1.3%</span>']];
    const code = ['# bot.py — how one trade decision is made (paper money only)', '', 'MIN_CONFIDENCE = 0.85      # below this, do nothing', 'MAX_RISK      = 0.01      # never risk more than 1% of the account', 'ASK_ME_ABOVE  = 500       # orders over $500 need your OK', '', 'def on_new_price(tick):', '    signal = analyst.read(tick)          # BUY / SELL / WAIT + confidence', '    if signal.confidence < MIN_CONFIDENCE:', '        return log.skip(tick, "not sure enough")', '    size = risk.position_size(signal, MAX_RISK)', '    if size.dollars > ASK_ME_ABOVE:', '        return ask_you(signal, size)', '    order = broker.paper_order(signal.side, size)', '    reporter.write(order)                # goes in the live log', '', '# Today: 142 orders · 83 wins · 59 losses · +$312 paper profit'];
    const roles = ['watcher', 'analyst', 'risk', 'order', 'reporter', 'watcher', 'analyst', 'risk', 'order', 'reporter', 'analyst', 'you', 'watcher', 'analyst', 'order'];
    const msgs = ['BTC $84,212 · 3 of 3 exchanges agree', 'BUY BTC · 62% sure · trend up 15 min', 'OK · would risk 0.4% of account', 'paper BUY 0.014 BTC @ $84,212', 'saved trade #141 · open', 'HYPE $39.78 · +1.6% in 5 min', 'BUY HYPE · 91% sure', 'OK · would risk 0.6%', 'paper BUY 21 HYPE @ $39.78', 'closed #140 · +$4.10 win', 'SELL SOL · 81% sure', 'approval asked · order $620 > $500', 'ETH $2,711 · quiet, no signal', 'WAIT · only 54% sure, skipped', 'closed #141 · +$2.30 win'];
    el.innerHTML += `
<div class="hd"><span class="t">JEV <em>Trading Desk</em></span><span style="flex:1;text-align:center;color:#c89;letter-spacing:.06em;font-size:9.5px">PAPER-TRADING BOT · NO REAL MONEY<br><span style="color:#966">watch prices → decide → check risk → place order → log it</span></span><span style="color:#ff4f9a">● LIVE</span><span style="color:#866">DEC 7</span></div>
<div class="agents">${agents.map((a, i) => `<div class="ag"><span>${String(i + 1).padStart(2, '0')} ${a}</span><span></span><span class="st">${st[i]}</span><b>${vals[i]}</b><span></span><span></span><canvas data-spark="${i + 3}" data-c="#ff5aa8"></canvas></div>`).join('')}</div>
<div class="main">
 <div class="col">${K.panel('PRICES', '24h change', market.map((m, i) => `<div class="kv"><span>${m[0]}</span><span>${m[1]}</span></div><canvas class="sp" style="height:14px" data-spark="${20 + i}" data-c="#d04888"></canvas>`).join(''), 'grow')}
 ${K.panel('TRADES PER HOUR', 'last 30 h', '<canvas class="sp" style="height:70px" data-bars="9" data-n="30" data-c="#c03078"></canvas><div class="lbl">peak 11 · now 6</div>')}
 ${K.panel('BTC MOVE (1 HOUR)', '', '<div class="big">0.9%</div><div class="lbl">calm · normal is 0.6–1.5%</div>')}</div>
 <div class="stage" id="jv-st"><div class="tag" style="left:2%;top:2%;border:0;color:#c89">Each dot = one price check in the last 24 h · it circles once per day · brighter = bot more confident</div><div class="tag" style="left:12%;top:22%">LAST SIGNAL: BUY HYPE<br><span style="color:#a67">91% sure</span></div><div class="tag" style="right:10%;top:10%">RISK CHECK: OK<br><span style="color:#a67">0.6% of account · limit 1%</span></div><div class="tag" style="right:20%;bottom:14%">ORDER PLACED (PAPER)<br><span style="color:#a67">91% ≥ 85% minimum</span></div><div class="tag" style="left:30%;bottom:20%">● open trades: 3</div><div class="tag" style="left:2%;bottom:4%;border:0;color:#a67">● waiting on you: 2</div></div>
 <div class="col">${K.panel('SIGNAL STRENGTH', 'coin × last 6 h', '<canvas id="jv-mx" style="width:100%;height:90px"></canvas>')}
 ${K.panel('WORK DONE TODAY', '', ['WATCHER 2,880', 'ANALYST 1,204', 'RISK 316', 'ORDERS 142', 'REPORTS 142', 'YOU 2'].map((a, i) => `<div class="kv"><span style="font-size:8.5px">${a}</span><span style="flex:1;margin-left:6px;height:3px;align-self:center;background:linear-gradient(90deg,#ff3b8f ${90 - i * 13}%,#3a1726 0)"></span></div>`).join(''))}
 ${K.panel('RISK TODAY', '', '<canvas id="jv-g" style="width:100%;height:60px"></canvas><div class="kv"><span>used 0.4%</span><span>limit 1%</span></div>')}</div>
</div>
<div class="low">${K.panel('<span style="color:#ff4f9a">bot.py</span> · the rules the bot follows', 'plain English comments', K.code(code))}
 ${K.panel('LIVE LOG', 'newest at bottom', '<div class="log">' + roles.map((r, i) => `<div class="kv"><span>[12:0${Math.floor(i / 3)}:${String(10 + i * 3).slice(-2)}.${300 + i * 37}]</span><span style="color:#d79;width:70px">${r}</span><span style="flex:1">${msgs[i]}</span></div>`).join('') + '</div>')}</div>
<div class="kpis">${[['TRADES TODAY', '142'], ['WIN RATE', '58.5%'], ['PAPER PROFIT', '<span style="color:#7fe08a">+$312</span>'], ['AVG WIN · LOSS', '$9 · $7.5'], ['RISK LEVEL', 'LOW']].map((k, i) => K.panel(k[0], '', `<span class="big">${k[1]}</span><canvas class="sp" style="width:45%" data-spark="${40 + i}" data-c="#ff5aa8"></canvas>`)).join('')}
 ${K.panel('PROFIT PER HOUR', '', '<canvas class="sp" style="height:28px" data-bars="51" data-n="40" data-c="#ff3b8f"></canvas>')}</div>`;
    el.querySelectorAll('.ag canvas').forEach(c => c.className = 'sp');
    const cv = K.canvas(el.querySelector('#jv-st'));
    const r = K.rng(3);
    const N = 14000, pts = [];
    for (let i = 0; i < N; i++) pts.push([r() * Math.PI * 2, r() * Math.PI * 2, r(), r()]);
    const mx = el.querySelector('#jv-mx'), mctx = mx.getContext('2d');
    const gg = el.querySelector('#jv-g'), gctx = gg.getContext('2d');
    const spark = K.mountSparks(el);
    return t => {
      cv.fit(); const { ctx, w, h } = cv;
      ctx.fillStyle = 'rgba(12,6,9,1)'; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.47, S = Math.min(w * 0.4, h * 0.72);
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, S); bg.addColorStop(0, 'rgba(255,60,170,.22)'); bg.addColorStop(1, 'rgba(255,60,170,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      const tilt = 0.42, ct = Math.cos(tilt), stl = Math.sin(tilt);
      ctx.globalCompositeOperation = 'lighter';
      // torus particles: they flow around minor circle
      for (let i = 0; i < N; i++) {
        const p = pts[i];
        const u = p[0] + t * 0.05, v = p[1] + t * (0.25 + p[2] * 0.3);
        const R = 1, rr = 0.5 + p[3] * 0.05;
        const x = (R + rr * Math.cos(v)) * Math.cos(u), z = (R + rr * Math.cos(v)) * Math.sin(u), y = rr * Math.sin(v) * 1.15;
        const py = y * ct - z * stl, pz = y * stl + z * ct;
        const sx = cx + x * S * 0.92, sy = cy + py * S * 0.62;
        const a = 0.35 + 0.6 * (pz + 1.5) / 3;
        ctx.fillStyle = `rgba(255,${90 + p[3] * 120 | 0},${190 + p[2] * 60 | 0},${a})`;
        ctx.fillRect(sx, sy, 1.7, 1.7);
      }
      // hourglass funnel + spokes
      ctx.strokeStyle = 'rgba(255,120,200,.16)'; ctx.lineWidth = 0.7;
      for (let k = 0; k < 48; k++) {
        const a = k / 48 * Math.PI * 2 + t * 0.1;
        const ex = cx + Math.cos(a) * S * 0.62, ey = cy + Math.sin(a) * S * 0.62 * ct * 0.5;
        ctx.beginPath(); ctx.moveTo(ex, ey - S * 0.2); ctx.quadraticCurveTo(cx, cy, ex, ey + S * 0.25); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      for (let k = 0; k < 9; k++) { const a = 0.4 + k * 0.28; ctx.beginPath(); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * h); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#b56'; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('NOW', cx, cy + S * 0.24);
      // evidence matrix
      const mw = mx.clientWidth, mh = mx.clientHeight; if (mx.width !== mw * 2) { mx.width = mw * 2; mx.height = mh * 2; }
      mctx.setTransform(2, 0, 0, 2, 0, 0); mctx.clearRect(0, 0, mw, mh);
      const cs = mw / 8, cr = mh / 6;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
        const v = (Math.sin(i * 3.1 + j * 1.7 + Math.floor(t * 1.5 + i * 0.3) * 0.9) + 1) / 2;
        mctx.fillStyle = `hsl(${320 + v * 20},${50 + v * 40}%,${18 + v * 55}%)`; mctx.fillRect(i * cs + 1, j * cr + 1, cs - 2, cr - 2);
      }
      // gauge
      const gw = gg.clientWidth, gh = gg.clientHeight; if (gg.width !== gw * 2) { gg.width = gw * 2; gg.height = gh * 2; }
      gctx.setTransform(2, 0, 0, 2, 0, 0); gctx.clearRect(0, 0, gw, gh);
      gctx.lineWidth = 4; gctx.strokeStyle = '#3a1726'; gctx.beginPath(); gctx.arc(gw / 2, gh - 6, gh * 0.75, Math.PI, 0); gctx.stroke();
      const gv = 0.22 + 0.05 * Math.sin(t);
      gctx.strokeStyle = '#ff4f9a'; gctx.beginPath(); gctx.arc(gw / 2, gh - 6, gh * 0.75, Math.PI, Math.PI + gv * Math.PI); gctx.stroke();
      gctx.fillStyle = '#fff'; gctx.font = '9px ui-monospace,monospace'; gctx.textAlign = 'center'; gctx.fillText('LOW', gw / 2, gh - 8);
      spark(t);
    };
  }
});
