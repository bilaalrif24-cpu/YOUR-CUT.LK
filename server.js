'use strict';
// YOUR CUT server: serves the editor and proxies AI requests. API keys live ONLY in this process's environment (.env), never in the browser.
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = __dirname, STF = path.join(DIR, '.yourcut-state.json');
try { for (const l of fs.readFileSync(path.join(DIR, '.env'), 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch (e) {}
const PROV = {
  openai: { name: 'OpenAI (ChatGPT API)', env: 'OPENAI_API_KEY', kind: 'openai', base: () => process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1', model: () => process.env.OPENAI_MODEL || 'gpt-4o-mini' },
  claude: { name: 'Anthropic Claude', env: 'ANTHROPIC_API_KEY', kind: 'anthropic', base: () => process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1', model: () => process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5' },
  kimi: { name: 'Moonshot Kimi', env: 'MOONSHOT_API_KEY', kind: 'openai', base: () => process.env.KIMI_BASE_URL || 'https://api.moonshot.ai/v1', model: () => process.env.KIMI_MODEL || 'kimi-k2-0905-preview' }
};
let ST = { off: {} }; try { ST = JSON.parse(fs.readFileSync(STF, 'utf8')); ST.off = ST.off || {}; } catch (e) {}
const save = () => { try { fs.writeFileSync(STF, JSON.stringify(ST)); } catch (e) {} };
const verified = {}, hits = new Map();
const scrub = (s, k) => String(s).split(k || '\u0000').join('***').slice(0, 300);
const status = id => { const P = PROV[id]; if (!process.env[P.env]) return 'not_configured'; if (ST.off[id]) return 'disconnected'; const v = verified[id]; return !v ? 'untested' : v.ok ? 'connected' : 'error'; };
const view = id => ({ id, name: PROV[id].name, status: status(id), configured: !!process.env[PROV[id].env], envVar: PROV[id].env, model: PROV[id].model(), error: (verified[id] && !verified[id].ok && verified[id].error) || '', checkedAt: (verified[id] && verified[id].at) || null });
async function fetchT(url, opt, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 60000); try { return await fetch(url, Object.assign({ signal: c.signal }, opt)); } finally { clearTimeout(t); } }
const errMsg = (j, s) => { const e = j && j.error; return (e && (e.message || (typeof e === 'string' ? e : JSON.stringify(e)))) || 'HTTP ' + s; };
const authH = (P, key) => P.kind === 'anthropic' ? { 'x-api-key': key, 'anthropic-version': '2023-06-01' } : { authorization: 'Bearer ' + key };
async function verify(id) {
  const P = PROV[id], key = process.env[P.env];
  if (!key) return verified[id] = { ok: false, error: P.env + ' is not set on the server', at: Date.now() };
  try {
    const r = await fetchT(P.base() + '/models', { headers: authH(P, key) }, 12000);
    if (!r.ok) { let j = {}; try { j = await r.json(); } catch (e) {} throw new Error(errMsg(j, r.status)); }
    return verified[id] = { ok: true, at: Date.now() };
  } catch (e) { return verified[id] = { ok: false, error: scrub(e.name === 'AbortError' ? 'Timed out contacting the provider' : e.message, key), at: Date.now() }; }
}
async function callChat(id, system, messages) {
  const P = PROV[id], key = process.env[P.env]; let r, j;
  try {
    if (P.kind === 'anthropic') {
      r = await fetchT(P.base() + '/messages', { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, authH(P, key)), body: JSON.stringify({ model: P.model(), max_tokens: 1200, system, messages }) });
      j = await r.json(); if (!r.ok) throw new Error(errMsg(j, r.status));
      return j.content.filter(b => b.type === 'text').map(b => b.text).join('');
    }
    const lim = id === 'openai' ? { max_completion_tokens: 1200 } : { max_tokens: 1200 };
    r = await fetchT(P.base() + '/chat/completions', { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, authH(P, key)), body: JSON.stringify(Object.assign({ model: P.model(), messages: [{ role: 'system', content: system }].concat(messages) }, lim)) });
    j = await r.json(); if (!r.ok) throw new Error(errMsg(j, r.status));
    return (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
  } catch (e) { const msg = scrub(e.name === 'AbortError' ? 'Provider timed out' : e.message, key); verified[id] = { ok: false, error: msg, at: Date.now() }; throw new Error(msg); }
}
const limited = ip => { const n = Date.now(), a = (hits.get(ip) || []).filter(t => n - t < 6e4); a.push(n); hits.set(ip, a); return a.length > 60; };
const sameOrigin = req => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch (e) { return false; } };
const body = req => new Promise((res, rej) => { let b = '', n = 0; req.on('data', c => { n += c.length; if (n > 300000) { rej(new Error('request too large')); req.destroy(); } else b += c; }); req.on('end', () => { try { res(b ? JSON.parse(b) : {}); } catch (e) { rej(new Error('invalid JSON')); } }); });
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  const send = (c, o, t) => { t = t || 'application/json'; res.writeHead(c, { 'content-type': t, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(t === 'application/json' ? JSON.stringify(o) : o); };
  try {
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) return send(200, fs.readFileSync(path.join(DIR, 'your-cut.html')), 'text/html; charset=utf-8');
    const lg = p.match(/^\/assets\/logos\/(openai|claude|kimi)\.(svg|png)$/);
    if (req.method === 'GET' && lg) { const f = path.join(DIR, p); return fs.existsSync(f) ? send(200, fs.readFileSync(f), lg[2] === 'svg' ? 'image/svg+xml' : 'image/png') : send(404, '', 'text/plain'); }
    if (!p.startsWith('/api/')) return send(404, { error: 'not found' });
    if (!sameOrigin(req)) return send(403, { error: 'cross-origin request blocked' });
    if (limited(req.socket.remoteAddress)) return send(429, { error: 'too many requests' });
    if (req.method === 'GET' && p === '/api/providers') return send(200, { providers: Object.keys(PROV).map(view) });
    const m = p.match(/^\/api\/providers\/(openai|claude|kimi)\/(connect|reconnect|disconnect)$/);
    if (req.method === 'POST' && m) { const id = m[1]; if (m[2] === 'disconnect') { ST.off[id] = true; delete verified[id]; save(); } else { delete ST.off[id]; save(); await verify(id); } return send(200, view(id)); }
    if (req.method === 'POST' && p === '/api/chat') {
      const b = await body(req), id = b.provider;
      if (!PROV[id]) return send(400, { error: 'unknown provider' });
      if (status(id) !== 'connected') return send(409, { error: PROV[id].name + ' is not connected (status: ' + status(id) + ')' });
      const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-12).map(x => ({ role: x.role === 'assistant' ? 'assistant' : 'user', content: String(x.content || '').slice(0, 40000) }));
      if (!msgs.length) return send(400, { error: 'no messages' });
      return send(200, { text: await callChat(id, String(b.system || '').slice(0, 20000), msgs) });
    }
    send(404, { error: 'not found' });
  } catch (e) { send(500, { error: String(e.message || e).slice(0, 300) }); }
}).listen(+process.env.PORT || 8787, process.env.HOST || '127.0.0.1', function () {
  console.log('YOUR CUT running at http://' + (process.env.HOST || '127.0.0.1') + ':' + (+process.env.PORT || 8787));
  Object.keys(PROV).forEach(id => { if (process.env[PROV[id].env] && !ST.off[id]) verify(id).then(v => console.log(id + ':', v.ok ? 'connected' : 'error - ' + v.error)); else console.log(id + ':', status(id)); });
});
