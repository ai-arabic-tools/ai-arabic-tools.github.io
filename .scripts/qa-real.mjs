import fs from 'node:fs';
const SPEC = JSON.parse(fs.readFileSync('/tmp/qa-tests.json', 'utf8'));
const REG = JSON.parse(fs.readFileSync('preview/data/library.json', 'utf8'));
const OUTDIR = '/downloads/qa-out';
const b64 = p => fs.readFileSync(p).toString('base64');
const A = {
  naskh: b64('/downloads/qa-assets/naskh.png'),
  kufi: b64('/downloads/qa-assets/kufi.png'),
  cv: b64('/downloads/qa-assets/cv-ar.pdf'),
  scan: b64('/downloads/qa-assets/scanned-ar.pdf')
};
const ONLY = process.env.QA_ONLY ? process.env.QA_ONLY.split(',') : null;
const slugs = ONLY || Object.keys(SPEC).filter(s => SPEC[s].fields.some(f => f.type === 'file'));

const tgt = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(x => x.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
let seq = 0; const w = new Map(); let loadR = null;
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); return; } if (m.method === 'Page.loadEventFired' && loadR) { loadR(); loadR = null; } };
const send = (m, p = {}) => new Promise(r => { const i = ++seq; w.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await new Promise(r => { ws.onopen = r; });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
window.__qa = { blobs: [], objs: [] };
const _o = URL.createObjectURL.bind(URL);
URL.createObjectURL = function (b) { try { window.__qa.blobs.push({ size: b.size || 0, type: b.type || '' }); window.__qa.objs.push(b); } catch (e) {} return _o(b); };` });

const mkFiles = (kind, multi) => `(async () => {
  function f(b64, name, type) { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new File([u], name, { type }); }
  const imgs = [f(${JSON.stringify(A.naskh)}, 'naskh.png', 'image/png'), f(${JSON.stringify(A.kufi)}, 'kufi.png', 'image/png')];
  const pdfs = [f(${JSON.stringify(A.cv)}, 'cv-ar.pdf', 'application/pdf'), f(${JSON.stringify(A.scan)}, 'scanned-ar.pdf', 'application/pdf')];
  const list = ${kind === 'image' ? 'imgs' : 'pdfs'};
  let n = 0;
  document.querySelectorAll('input[type=file]').forEach(inp => {
    const dt = new DataTransfer();
    const multi = inp.hasAttribute('multiple') || ${multi ? 'true' : 'false'};
    (multi ? list : list.slice(0, 1)).forEach(x => dt.items.add(x));
    inp.files = dt.files;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    n = inp.files.length;
  });
  return n;
})()`;

const FILL = (testIn) => `(() => { const data = ${JSON.stringify(testIn || {})};
  for (const k of Object.keys(data)) { const el = document.getElementById('f_' + k); if (!el) continue; const v = data[k];
    if (el.tagName === 'SELECT') { el.value = String(v); el.dispatchEvent(new Event('change', {bubbles:true})); }
    else if (el.type === 'checkbox') { el.checked = !!v && v !== 'false'; el.dispatchEvent(new Event('change', {bubbles:true})); }
    else { el.value = String(v); el.dispatchEvent(new Event('input', {bubbles:true})); } }
  return true; })()`;

const rows = [];
for (const slug of slugs) {
  const spec = SPEC[slug];
  const isPdf = spec.cat === 'pdf' || spec.fields.some(f => (f.accept || '').indexOf('pdf') >= 0);
  const kind = isPdf ? 'pdf' : 'image';
  const multi = spec.fields.some(f => f.multi);
  const loaded = new Promise(r => { loadR = r; setTimeout(r, 6000); });
  await send('Page.navigate', { url: 'http://127.0.0.1:8899/tools/library/' + slug + '.html' });
  await loaded;
  for (let n = 0; n < 40; n++) {
    const r0 = await send('Runtime.evaluate', { expression: `document.readyState === 'complete' && !!document.getElementById('msg')`, returnByValue: true });
    if (r0.result.result.value) break;
    await new Promise(r2 => setTimeout(r2, 100));
  }
  for (let n = 0; n < 25; n++) {
    const r = await send('Runtime.evaluate', { expression: `!!(window.PDFLib || document.querySelector('script[src*="pdf-lib"]') === null)`, returnByValue: true });
    if (r.result.result.value) break;
    await new Promise(r2 => setTimeout(r2, 100));
  }
  const nf = await send('Runtime.evaluate', { expression: mkFiles(kind, multi), awaitPromise: true });
  const test = spec.tests[0];
  if (test && test.in) await send('Runtime.evaluate', { expression: FILL(test.in), returnByValue: true });
  await send('Runtime.evaluate', { expression: `document.querySelector('.btn-primary').click()`, returnByValue: true });
  let ok = false;
  for (let n = 0; n < 40; n++) {
    await new Promise(r => setTimeout(r, 120));
    const r = await send('Runtime.evaluate', { expression: `(() => { const m = document.getElementById('msg'); return JSON.stringify({ msg: (m?m.textContent:''), ok: !!(m && m.className==='okmsg'), err: !!(m && m.className==='note' && m.textContent.trim()), blobs: (window.__qa.blobs||[]).length }); })()`, returnByValue: true });
    let s = {}; try { s = JSON.parse(r.result.result.value); } catch {}
    if (s.err || s.ok || s.blobs) { ok = !!s.ok; var last = s; break; }
  }
  // download
  await send('Runtime.evaluate', { expression: `(() => { const b = [...document.querySelectorAll('button')].find(x => /تحميل/.test(x.textContent)); if (b) b.click(); })()`, returnByValue: true });
  await new Promise(r => setTimeout(r, 400));
  const got = await send('Runtime.evaluate', { expression: `(async () => { const objs = window.__qa.objs || []; if (!objs.length) return JSON.stringify({ n: 0 }); const b = objs[objs.length-1]; const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); return JSON.stringify({ n: objs.length, size: b.size, type: b.type, b64: btoa(s) }); })()`, awaitPromise: true });
  let g = { n: 0 }; try { g = JSON.parse(got.result.result.value); } catch {}
  let saved = '';
  if (g.b64) {
    const ext = g.type.includes('pdf') ? 'pdf' : g.type.includes('png') ? 'png' : g.type.includes('jpeg') ? 'jpg' : g.type.includes('webp') ? 'webp' : g.type.includes('json') ? 'json' : g.type.includes('csv') ? 'csv' : g.type.includes('html') ? 'html' : 'txt';
    saved = `${OUTDIR}/${slug}.${ext}`;
    fs.writeFileSync(saved, Buffer.from(g.b64, 'base64'));
  }
  rows.push({ slug, cat: spec.cat, files: nf.result.result.value, msg: (last && last.msg || '').slice(0, 70), ok, size: g.size || 0, type: g.type || '', saved });
  if (rows.length % 10 === 0) console.log(rows.length + '/' + slugs.length);
}
fs.writeFileSync('/tmp/qa-real.json', JSON.stringify(rows, null, 1));
console.log('done', rows.length, 'with file', rows.filter(r => r.size > 0).length);
ws.close();
