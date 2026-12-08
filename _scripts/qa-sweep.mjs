import fs from 'fs';
const reg = JSON.parse(fs.readFileSync('preview/data/library.json','utf8'));
const slugs = reg.tools.map(t => t.slug);
const BASE = 'http://127.0.0.1:8899/tools/library/';
const FROM = Number(process.env.QA_FROM || 0), TO = Number(process.env.QA_TO || slugs.length);
const list = slugs.slice(FROM, TO);

const tgt = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(x => x.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
let seq = 0; const waiters = new Map(); let evs = []; let loadResolve = null;
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); return; }
  if (m.method === 'Page.loadEventFired' && loadResolve) { loadResolve(); loadResolve = null; return; }
  evs.push(m);
};
const send = (method, params = {}) => new Promise(r => { const i = ++seq; waiters.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await new Promise(r => { ws.onopen = r; });
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');

const problems = [];
const t0 = Date.now();
for (let i = 0; i < list.length; i++) {
  const slug = list[i];
  evs = [];
  const loaded = new Promise(r => { loadResolve = r; setTimeout(r, 4000); });
  await send('Page.navigate', { url: BASE + slug + '.html' });
  await loaded;
  await new Promise(r => setTimeout(r, 60));
  const msgs = [], reqs = [];
  for (const e of evs) {
    if (e.method === 'Runtime.exceptionThrown') {
      const d = e.params.exceptionDetails || {};
      msgs.push('EXC: ' + (d.exception?.description || d.text || '').split('\n')[0]);
    } else if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') {
      msgs.push('CONSOLE: ' + (e.params.args || []).map(a => a.value ?? a.description ?? a.type).join(' ').slice(0, 200));
    } else if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') {
      msgs.push('LOG: ' + (e.params.entry.text || '').slice(0, 200) + ' ' + (e.params.entry.url || ''));
    } else if (e.method === 'Network.responseReceived') {
      const r = e.params.response;
      if (r.status >= 400) reqs.push(r.status + ' ' + r.url);
    } else if (e.method === 'Network.loadingFailed') {
      reqs.push('FAIL ' + (e.params.errorText || '') + ' ' + (e.params.requestId || ''));
    }
  }
  const ev = await send('Runtime.evaluate', { expression: 'JSON.stringify({n:document.querySelectorAll("[data-lib-field],input,textarea,select,button").length,t:(document.body.innerText||"").length})', returnByValue: true });
  let dom = { n: 0, t: 0 };
  try { dom = JSON.parse(ev.result.result.value); } catch {}
  if (msgs.length || reqs.length || dom.n < 2 || dom.t < 120) problems.push({ slug, msgs, reqs, dom });
  if ((i + 1) % 100 === 0) console.log(`${i + 1}/${list.length} · ${Math.round((Date.now() - t0) / 1000)}s · مشاكل: ${problems.length}`);
}
fs.writeFileSync(process.env.QA_OUT || '/tmp/qa-report.json', JSON.stringify({ checked: list.length, problems }, null, 1));
console.log('خلص: ' + list.length + ' صفحة في ' + Math.round((Date.now() - t0) / 1000) + 's · مشاكل: ' + problems.length);
ws.close();
