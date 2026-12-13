// Read-only check of Benchwarmer's own Buffer account through Buffer's MCP endpoint.
// Uses BW_BUFFER_API_KEY. Prints account name, organizations and channels; never the key; never posts.
const KEY = (process.env.BW_BUFFER_API_KEY || '').trim();
if (!KEY) { console.log(JSON.stringify({ ok: false, error: 'BW_BUFFER_API_KEY secret is empty or missing' })); process.exit(0); }
const URL = 'https://mcp.buffer.com/mcp'; let sid = null, id = 0;
async function rpc(method, params, notify) {
  const body = notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: ++id, method, params };
  const h = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: 'Bearer ' + KEY };
  if (sid) h['mcp-session-id'] = sid;
  const r = await fetch(URL, { method: 'POST', headers: h, body: JSON.stringify(body) });
  sid = r.headers.get('mcp-session-id') || sid;
  if (notify) return null;
  const t = await r.text();
  if (!r.ok) throw new Error(`${method}: HTTP ${r.status} ${t.slice(0, 200)}`);
  const line = t.trim().startsWith('{') ? t : (t.split('\n').filter(l => l.startsWith('data:')).pop() || '').slice(5);
  const j = JSON.parse(line); if (j.error) throw new Error(`${method}: ${JSON.stringify(j.error).slice(0, 200)}`); return j.result;
}
const text = r => (r.content || []).map(c => c.text || '').join('\n');
try {
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'benchwarmer-check', version: '1' } });
  await rpc('notifications/initialized', {}, true);
  const acc = JSON.parse(text(await rpc('tools/call', { name: 'get_account', arguments: {} })).split('\n')[0]);
  const orgs = [];
  for (const o of acc.organizations || []) {
    const ch = JSON.parse(text(await rpc('tools/call', { name: 'list_channels', arguments: { organizationId: o.organizationId } })).split('\n')[0]);
    orgs.push({ organizationId: o.organizationId, name: o.name, limits: o.limits,
      channels: ch.map(c => ({ id: c.id, name: c.name, service: c.service, type: c.type, isDisconnected: c.isDisconnected, isLocked: c.isLocked })) });
  }
  // Optional read-only post status: lines "post:<24-hex id>" in checks/request.txt
  const posts = [];
  try {
    const fs = await import('node:fs');
    const req = fs.readFileSync(new globalThis.URL('./request.txt', import.meta.url), 'utf8');
    for (const m of req.matchAll(/^post:([a-f\d]{24})\s*$/gm)) {
      try {
        const g = JSON.parse(text(await rpc('tools/call', { name: 'get_post', arguments: { postId: m[1] } })).split('\n')[0]);
        const p = g.post || g;
        posts.push({ id: m[1], status: p.status, channelId: p.channelId || (p.channel && p.channel.id), sentAt: p.sentAt, dueAt: p.dueAt, externalLink: p.externalLink, error: p.error });
      } catch (e) { posts.push({ id: m[1], error: String(e.message || e).replace(KEY, '***') }); }
    }
  } catch (e) {}
  console.log(JSON.stringify({ ok: true, checked: new Date().toISOString(), account: { name: acc.name, timezone: acc.timezone }, organizations: orgs, posts }, null, 1));
} catch (e) { console.log(JSON.stringify({ ok: false, checked: new Date().toISOString(), error: String(e.message || e).replace(KEY, '***') })); }
