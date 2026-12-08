const HUB = 'http://127.0.0.1:8899/tools/library/index.html';
const cases = [
  ['أرقام عربية', 'arabic-digits-normalize'],
  ['roman', 'number-to-roman'],
  ['bmi', 'bmi-index'],
  ['ضريبة', 'vat-add'],
  ['بلاط', 'tile-count'],
  ['بطارية', 'battery-charge-time'],
  ['نوم', 'sleep-cycles'],
  ['تكرار الكلمات', 'word-frequency'],
  ['csv', 'csv-sum-column'],
  ['json', 'json-sum-key'],
  ['Base32', 'base32-decode'],
  ['تشفير', 'caesar-shift'],
  ['صافي', 'net-to-gross'],
  ['ايجار', 'rent-per-sqm'],
  ['شرطات', 'insert-char-every-n'],
  ['QR', 'qr-generator']
];
const tgt = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(x => x.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
let seq = 0; const w = new Map(); let loadR = null;
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); return; } if (m.method === 'Page.loadEventFired' && loadR) { loadR(); loadR = null; } };
const send = (method, params = {}) => new Promise(r => { const i = ++seq; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await new Promise(r => { ws.onopen = r; });
await send('Page.enable'); await send('Runtime.enable');
const loaded = new Promise(r => { loadR = r; setTimeout(r, 8000); });
await send('Page.navigate', { url: HUB });
await loaded;
await new Promise(r => setTimeout(r, 400));
const out = [];
for (const [q, want] of cases) {
  const expr = `(() => { const i = document.getElementById('q'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input', {bubbles:true})); const g = document.getElementById('grid'); const as = [...g.querySelectorAll('a')]; return JSON.stringify({ total: as.length, hrefs: as.map(a => a.getAttribute('href')), count: (document.getElementById('count')||{}).textContent||'' }); })()`;
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  let d = { total: 0, hrefs: [], count: '' };
  try { d = JSON.parse(r.result.result.value); } catch {}
  const hit = d.hrefs.some(h => h && h.includes(want));
  out.push({ q, want, hit, total: d.total, first: d.hrefs.slice(0, 3), count: d.count });
}
const pr = await send('Runtime.evaluate', { expression: `(() => { const p = document.getElementById('pq'); p.value = 'خصم'; p.dispatchEvent(new Event('input', {bubbles:true})); const l = document.getElementById('plist'); return JSON.stringify({ n: l.querySelectorAll('a,li').length, txt: (l.innerText||'').slice(0,120) }); })()`, returnByValue: true });
let pal = null; try { pal = JSON.parse(pr.result.result.value); } catch {}
for (const c of out) console.log((c.hit?'OK  ':'MISS')+' | '+c.q+' -> '+c.want+' | total '+c.total+' | '+c.first.join(', ')); console.log('palette: '+JSON.stringify(pal));
ws.close();
