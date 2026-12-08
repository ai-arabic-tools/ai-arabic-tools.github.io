import fs from 'node:fs';
const SPEC = JSON.parse(fs.readFileSync('/tmp/qa-tests.json', 'utf8'));
const REG = JSON.parse(fs.readFileSync('preview/data/library.json', 'utf8'));
const MODE = process.env.QA_MODE || 'desktop';
const FROM = Number(process.env.QA_FROM || 0), TO = Number(process.env.QA_TO || REG.tools.length);
const OUT = process.env.QA_OUT || '/tmp/qa-click.json';
const ONLY = process.env.QA_ONLY ? process.env.QA_ONLY.split(',') : null;
const slugs = ONLY ? ONLY : REG.tools.map(t => t.slug).slice(FROM, TO);

const tgt = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(x => x.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
let seq = 0; const w = new Map(); let loadR = null;
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); return; } if (m.method === 'Page.loadEventFired' && loadR) { loadR(); loadR = null; } };
const send = (m, p = {}) => new Promise(r => { const i = ++seq; w.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await new Promise(r => { ws.onopen = r; });
await send('Page.enable'); await send('Runtime.enable');

if (MODE === 'mobile') {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
} else {
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' });
}

const FILE_INJECT = `
window.__qaFile = async function(kind){
  let bytes, name, type;
  if (kind === 'pdf') {
    if (window.PDFLib && window.PDFLib.PDFDocument) {
      const doc = await window.PDFLib.PDFDocument.create();
      const page = doc.addPage([300, 300]);
      page.drawText('QA', { x: 40, y: 140, size: 24 });
      bytes = await doc.save(); name = 'qa.pdf'; type = 'application/pdf';
    } else {
      const s = '%PDF-1.4\\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\\ntrailer<</Root 1 0 R>>\\n%%EOF';
      bytes = new TextEncoder().encode(s); name = 'qa.pdf'; type = 'application/pdf';
    }
  } else {
    const c = document.createElement('canvas'); c.width = 120; c.height = 90;
    const x = c.getContext('2d'); x.fillStyle = '#c6f24e'; x.fillRect(0,0,120,90); x.fillStyle = '#111'; x.fillRect(10,10,50,40);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    bytes = new Uint8Array(await blob.arrayBuffer()); name = 'qa.png'; type = 'image/png';
  }
  const f = new File([bytes], name, { type });
  document.querySelectorAll('input[type=file]').forEach(inp => {
    const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  return true;
};`;

const FILL = (testIn) => `(() => {
  const data = ${JSON.stringify(testIn || {})};
  let filled = 0;
  for (const k of Object.keys(data)) {
    const el = document.getElementById('f_' + k);
    if (!el) continue;
    const v = data[k];
    if (el.tagName === 'SELECT') { el.value = String(v); el.dispatchEvent(new Event('change', {bubbles:true})); filled++; }
    else if (el.type === 'checkbox') { el.checked = !!v && v !== 'false'; el.dispatchEvent(new Event('change', {bubbles:true})); filled++; }
    else { el.value = String(v); el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); filled++; }
  }
  return filled;
})()`;

const READ = `(() => {
  let val = '';
  const all = [];
  document.querySelectorAll('.library-out').forEach(o => {
    const v = (o.tagName === 'TEXTAREA') ? (o.value || '') : (o.innerText || '');
    if (v && v.trim()) all.push(v);
  });
  val = all.join(' \\n ');
  const cv = document.querySelector('.library-preview canvas, canvas');
  const img = document.querySelector('.library-preview img, a[download], a[href^="blob:"]');
  const msg = document.getElementById('msg');
  const okmsg = !!(msg && msg.className === 'okmsg' && msg.textContent.trim());
  return JSON.stringify({ out: val.slice(0, 1200), okmsg, canvas: !!cv, img: !!img, msg: (msg ? msg.textContent : ''), err: !!(msg && msg.className === 'note' && msg.textContent.trim()) });
})()`;

const results = [];
const t0 = Date.now();
for (let i = 0; i < slugs.length; i++) {
  const slug = slugs[i], spec = SPEC[slug] || { tests: [], fields: [] };
  const test = spec.tests[0] || null;
  const needsFile = spec.fields.some(f => f.type === 'file');
  const acceptsImage = spec.fields.some(f => f.type === 'file' && (f.accept || '').indexOf('image') >= 0);
  const fileKind = acceptsImage ? 'image' : 'pdf';
  const loaded = new Promise(r => { loadR = r; setTimeout(r, 5000); });
  await send('Page.navigate', { url: 'http://127.0.0.1:8899/tools/library/' + slug + '.html' });
  await loaded;
  // استنى مكتبة PDF لو الصفحة محتاجاها
  for (let n = 0; n < 20; n++) {
    const r = await send('Runtime.evaluate', { expression: `!!(window.PDFLib || document.querySelector('script[src*="pdf-lib"]') === null)`, returnByValue: true });
    if (r.result.result.value) break;
    await new Promise(r2 => setTimeout(r2, 100));
  }
  if (needsFile) { await send('Runtime.evaluate', { expression: FILE_INJECT, awaitPromise: true }); await send('Runtime.evaluate', { expression: `__qaFile(${JSON.stringify(fileKind)})`, awaitPromise: true }); }
  if (test && test.in) await send('Runtime.evaluate', { expression: FILL(test.in), returnByValue: true });
  // click
  if (MODE === 'mobile') {
    const geo = await send('Runtime.evaluate', { expression: `(() => { const b = document.querySelector('.btn-primary'); if (!b) return null; b.scrollIntoView({block:'center'}); const r = b.getBoundingClientRect(); return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2}); })()`, returnByValue: true });
    let p = null; try { p = JSON.parse(geo.result.result.value); } catch {}
    if (p) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
  } else {
    await send('Runtime.evaluate', { expression: `(() => { const b = document.querySelector('.btn-primary'); if (b) { b.click(); return true; } return false; })()`, returnByValue: true });
  }
  // wait for output
  let got = { out: '', okmsg: false, canvas: false, img: false, msg: '', err: false };
  for (let n = 0; n < 26; n++) {
    await new Promise(r => setTimeout(r, 110));
    const rr = await send('Runtime.evaluate', { expression: READ, returnByValue: true });
    try { got = JSON.parse(rr.result.result.value); } catch {}
    if (got.out || got.okmsg || got.canvas || got.img || got.err) break;
  }
  // judge
  let pass = false, why = '';
  const hasOutput = !!(got.out && got.out.trim()) || got.canvas || got.img || got.okmsg;
  if (got.err) { pass = false; why = 'خطأ: ' + got.msg.slice(0, 80); }
  else if (!hasOutput) { pass = false; why = 'مفيش ناتج'; }
  else if (test && test.out !== null && test.out !== undefined && !needsFile) {
    const a = String(got.out).trim().replace(/\s+/g, ' '), b = String(test.out).trim().replace(/\s+/g, ' ');
    pass = a === b || a.includes(b); why = pass ? '' : 'ناتج مختلف: ' + a.slice(0, 90) + ' ≠ ' + b.slice(0, 60);
  } else if (test && test.has) {
    const strip = x => String(x).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    pass = String(got.out).includes(String(test.has)) || (strip(got.out) && strip(got.out).includes(strip(test.has)));
    why = pass ? '' : 'ناقص: ' + String(test.has).slice(0, 50);
  }
  else if (test && test.re) { try { pass = new RegExp(test.re).test(String(got.out)); } catch { pass = true; } why = pass ? '' : 'مش مطابق للنمط'; }
  else pass = hasOutput;
  results.push({ slug, cat: spec.cat, pass, why, out: (got.out || '').slice(0, 120), file: needsFile });
  if ((i + 1) % 50 === 0) console.log(`${i + 1}/${slugs.length} · ${Math.round((Date.now() - t0) / 1000)}s · فشل: ${results.filter(r => !r.pass).length}`);
}
fs.writeFileSync(OUT, JSON.stringify({ mode: MODE, from: FROM, to: TO, checked: results.length, passed: results.filter(r => r.pass).length, failed: results.filter(r => !r.pass) }, null, 1));
console.log(`${MODE} ${FROM}-${TO}: نجح ${results.filter(r => r.pass).length} · فشل ${results.filter(r => !r.pass).length} · ${Math.round((Date.now() - t0) / 1000)}s`);
ws.close();
