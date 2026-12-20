// Publish one approved Benchwarmer post through Benchwarmer's own Buffer account (BW_BUFFER_API_KEY).
// Input: brands/benchwarmer/checks/post-request.json
//   A post may carry "fit":true (YouTube only): it is moved to the earliest time at/after dueAt that keeps every rolling 24 h at 2 posts or fewer
//   (refused posts count), and is refused if its title is already scheduled or live on the channel.
//   {"id","media":[{"url","name","type":"video|image","alt"?}], "posts":[{"channelId","dueAt"|null,"text","metadata"}]}
// Output (stdout JSON): asset ids, each Buffer post id + status, or the error. Never prints the key.
import { readFileSync } from 'node:fs';
const KEY = (process.env.BW_BUFFER_API_KEY || '').trim(); const ORG = '6b1ecf0bf0b65000139ee0d2';
const ALLOWED = new Set(['6b1ecfddce80d47a499f6484', '6b1ecfb7ce80d47a499f5c65']); // Benchwarmer YouTube, TikTok only
const req = JSON.parse(readFileSync('brands/benchwarmer/checks/post-request.json', 'utf8'));
const out = { id: req.id, started: new Date().toISOString(), assets: [], posts: [] };
let sid = null, n = 0;
async function rpc(method, params, notify) {
  const h = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: 'Bearer ' + KEY };
  if (sid) h['mcp-session-id'] = sid;
  const body = notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: ++n, method, params };
  const r = await fetch('https://mcp.buffer.com/mcp', { method: 'POST', headers: h, body: JSON.stringify(body) });
  sid = r.headers.get('mcp-session-id') || sid; if (notify) return null;
  const t = await r.text(); if (!r.ok) throw new Error(`${method} HTTP ${r.status} ${t.slice(0, 300)}`);
  const line = t.trim().startsWith('{') ? t : (t.split('\n').filter(l => l.startsWith('data:')).pop() || '').slice(5);
  const j = JSON.parse(line); if (j.error) throw new Error(`${method}: ${JSON.stringify(j.error).slice(0, 300)}`); return j.result;
}
async function tool(name, args) {
  const r = await rpc('tools/call', { name, arguments: args });
  const txt = (r.content || []).map(c => c.text || '').join('\n');
  if (r.isError) throw new Error(`${name}: ${txt.slice(0, 400)}`);
  return JSON.parse(txt.split('\n')[0]);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  if (!KEY) throw new Error('BW_BUFFER_API_KEY missing');
  for (const p of req.posts) if (!ALLOWED.has(p.channelId)) throw new Error('refusing a channel that is not Benchwarmer: ' + p.channelId);
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'benchwarmer-post', version: '1' } });
  await rpc('notifications/initialized', {}, true);
  const ids = [];
  for (const m of req.media) { const a = await tool('upload_asset', { organizationId: ORG, url: m.url, name: m.name }); ids.push(a.id); out.assets.push({ id: a.id, status: a.status }); }
  for (let i = 0; i < 40; i++) {
    const st = await tool('list_assets', { organizationId: ORG, ids }); const arr = Array.isArray(st) ? st : (st.assets || []);
    out.asset_status = arr.map(a => a.status);
    if (arr.length === ids.length && arr.every(a => a.status === 'ready')) break;
    if (arr.some(a => a.status === 'failed')) throw new Error('asset upload failed: ' + JSON.stringify(arr).slice(0, 300));
    await sleep(15000);
  }
  const DAY = 864e5;
  async function fit(p) {
    const from = new Date(Date.now() - 2 * DAY).toISOString(), to = new Date(Date.now() + 20 * DAY).toISOString();
    const raw = await tool('list_posts', { organizationId: ORG, channelIds: [p.channelId], dueAt: { start: from, end: to }, first: 100 });
    const nodes = (raw.edges || raw.posts?.edges || []).map(e => e.node || e).filter(x => ['sent', 'sending', 'scheduled', 'error'].includes(x.status));
    out.youtube_queue = nodes.map(x => ({ id: x.id, status: x.status, via: x.via, at: x.sentAt || x.dueAt, text: (x.text || '').slice(0, 50) }));
    if (!raw.edges && !raw.posts?.edges) throw new Error('could not read the YouTube queue; nothing posted');
    if (nodes.some(x => x.status !== 'error' && (x.text || '').slice(0, 60) === p.text.slice(0, 60))) throw new Error('already scheduled or live on this channel; not posting twice');
    const t = nodes.map(x => +new Date(x.sentAt || x.dueAt)), ok = c => { const a = [...t, c].sort((x, y) => x - y); return !a.some((v, i) => a[i + 2] - v < DAY); };
    const want = +new Date(p.dueAt), c = [want, ...t.map(v => v + DAY + 6e5).filter(v => v > want)].sort((x, y) => x - y).find(ok);
    return new Date(c).toISOString();
  }
  for (const p of req.posts) {
    if (p.fit) p.dueAt = await fit(p);
    const assets = req.media.map((m, i) => m.type === 'image' ? { image: { id: ids[i], metadata: { altText: m.alt || req.id } } } : { video: { id: ids[i] } });
    const due = p.dueAt && new Date(p.dueAt) > new Date(Date.now() + 60000) ? p.dueAt : null;
    const args = { channelId: p.channelId, schedulingType: 'automatic', mode: due ? 'customScheduled' : 'shareNow', text: p.text, assets, metadata: p.metadata };
    if (due) args.dueAt = due;
    try { const r = await tool('create_post', args); out.posts.push({ channelId: p.channelId, ok: true, id: r.id || r.post?.id, status: r.status || r.post?.status, mode: args.mode, dueAt: due }); }
    catch (e) { out.posts.push({ channelId: p.channelId, ok: false, error: String(e.message).replace(KEY, '***').slice(0, 400) }); }
  }
  out.ok = out.posts.every(p => p.ok);
} catch (e) { out.ok = false; out.error = String(e.message || e).replace(KEY, '***').slice(0, 500); }
out.finished = new Date().toISOString(); console.log(JSON.stringify(out, null, 1));
