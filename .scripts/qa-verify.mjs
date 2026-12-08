import fs from 'node:fs';
const SPEC = JSON.parse(fs.readFileSync('/tmp/qa-tests.json', 'utf8'));
const REG = JSON.parse(fs.readFileSync('preview/data/library.json', 'utf8'));
const MODE = process.env.QA_MODE || 'desktop';
const ONLY = process.env.QA_ONLY ? process.env.QA_ONLY.split(',') : null;
const FROM = Number(process.env.QA_FROM || 0), TO = Number(process.env.QA_TO || REG.tools.length);
const OUT = process.env.QA_OUT || '/tmp/qa-verify.json';
const slugs = ONLY || REG.tools.map(t => t.slug).slice(FROM, TO);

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

const HOOK = `window.__qa = { blobs: [], downloads: [] };
const _o = URL.createObjectURL.bind(URL);
URL.createObjectURL = function (b) { try { window.__qa.blobs.push({ size: b.size || 0, type: b.type || '' }); } catch (e) {} return _o(b); };
document.addEventListener('click', function (e) {
  const a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
  if (a) window.__qa.downloads.push({ name: a.getAttribute('download') || '', href: (a.getAttribute('href') || '').slice(0, 24) });
}, true);`;
await send('Page.addScriptToEvaluateOnNewDocument', { source: HOOK });

const FILE_INJECT = `
window.__qaFiles = async function(kind){
  function mk(bytes, name, type){ return new File([bytes], name, { type }); }
  const files = [];
  if (kind === 'pdf') {
    if (window.PDFLib && window.PDFLib.PDFDocument) {
      const doc = await window.PDFLib.PDFDocument.create();
      const p1 = doc.addPage([300, 300]); p1.drawText('QA-1', { x: 40, y: 140, size: 20 });
      doc.addPage([300, 300]).drawText('QA-2', { x: 40, y: 140, size: 20 });
      files.push(mk(await doc.save(), 'qa-1.pdf', 'application/pdf'));
      const doc2 = await window.PDFLib.PDFDocument.create();
      doc2.addPage([300, 300]).drawText('QA-3', { x: 40, y: 140, size: 20 });
      files.push(mk(await doc2.save(), 'qa-2.pdf', 'application/pdf'));
    }
  } else {
    for (const color of ['#c6f24e', '#ff6b6b']) {
      const c = document.createElement('canvas'); c.width = 140; c.height = 100;
      const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 140, 100); x.fillStyle = '#111'; x.fillRect(12, 12, 60, 40);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      files.push(mk(new Uint8Array(await blob.arrayBuffer()), 'qa-' + files.length + '.png', 'image/png'));
    }
  }
  document.querySelectorAll('input[type=file]').forEach(inp => {
    const dt = new DataTransfer();
    const multi = inp.hasAttribute('multiple');
    (multi ? files : files.slice(0, 1)).forEach(f => dt.items.add(f));
    inp.files = dt.files;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  return files.length;
};`;

const FILL = (testIn) => `(() => {
  const data = ${JSON.stringify(testIn || {})}; let filled = 0;
  for (const k of Object.keys(data)) {
    const el = document.getElementById('f_' + k); if (!el) continue;
    const v = data[k];
    if (el.tagName === 'SELECT') { el.value = String(v); el.dispatchEvent(new Event('change', {bubbles:true})); filled++; }
    else if (el.type === 'checkbox') { el.checked = !!v && v !== 'false'; el.dispatchEvent(new Event('change', {bubbles:true})); filled++; }
    else { el.value = String(v); el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); filled++; }
  } return filled;
})()`;

const READ = `(() => {
  const all = [];
  document.querySelectorAll('.library-out').forEach(o => {
    const v = (o.tagName === 'TEXTAREA') ? (o.value || '') : (o.innerText || '');
    if (v && v.trim()) all.push(v);
  });
  const msg = document.getElementById('msg');
  return JSON.stringify({
    out: all.join(' ').slice(0, 1500),
    okmsg: !!(msg && msg.className === 'okmsg' && msg.textContent.trim()),
    msg: (msg ? msg.textContent : ''),
    err: !!(msg && msg.className === 'note' && msg.textContent.trim()),
    canvas: !!document.querySelector('canvas'),
    blobs: (window.__qa ? window.__qa.blobs : []).slice(-3),
    downloads: (window.__qa ? window.__qa.downloads : [])
  });
})()`;

async function touchOrClick(sel) {
  if (MODE === 'mobile') {
    const g = await send('Runtime.evaluate', { expression: `(() => { const b = ${sel}; if (!b) return null; b.scrollIntoView({block:'center'}); const r = b.getBoundingClientRect(); return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2}); })()`, returnByValue: true });
    let p = null; try { p = JSON.parse(g.result.result.value); } catch {}
    if (!p) return false;
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return true;
  }
  const r = await send('Runtime.evaluate', { expression: `(() => { const b = ${sel}; if (!b) return false; b.click(); return true; })()`, returnByValue: true });
  return !!r.result.result.value;
}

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
  // استنى الصفحة تخلص تحميل و lib يتركّب قبل أي حقن أو كليك
  for (let n = 0; n < 40; n++) {
    const r0 = await send('Runtime.evaluate', { expression: `document.readyState === 'complete' && !!document.getElementById('msg')`, returnByValue: true });
    if (r0.result.result.value) break;
    await new Promise(r2 => setTimeout(r2, 100));
  }
  for (let n = 0; n < 20; n++) {
    const r = await send('Runtime.evaluate', { expression: `!!(window.PDFLib || document.querySelector('script[src*="pdf-lib"]') === null)`, returnByValue: true });
    if (r.result.result.value) break;
    await new Promise(r2 => setTimeout(r2, 100));
  }
  if (needsFile) {
    await send('Runtime.evaluate', { expression: FILE_INJECT, awaitPromise: true });
    const nf = await send('Runtime.evaluate', { expression: `__qaFiles(${JSON.stringify(fileKind)})`, awaitPromise: true });
    if (!nf.result.result.value) { await send('Runtime.evaluate', { expression: `__qaFiles('image')`, awaitPromise: true }); }
  }
  if (test && test.in) await send('Runtime.evaluate', { expression: FILL(test.in), returnByValue: true });
  await touchOrClick("document.querySelector('.btn-primary')");
  let got = { out: '', okmsg: false, msg: '', err: false, canvas: false, blobs: [], downloads: [] };
  for (let n = 0; n < 34; n++) {
    await new Promise(r => setTimeout(r, 110));
    const rr = await send('Runtime.evaluate', { expression: READ, returnByValue: true });
    try { got = JSON.parse(rr.result.result.value); } catch {}
    if ((got.out && got.out.trim()) || got.okmsg || got.err || (got.blobs || []).some(b => b.size > 0)) break;
  }
  // download: click تحميل if present, then read blobs
  const hasDl = await send('Runtime.evaluate', { expression: `!![...document.querySelectorAll('button')].find(b => /تحميل/.test(b.textContent))`, returnByValue: true });
  if (hasDl.result.result.value && !got.err) {
    await touchOrClick("[...document.querySelectorAll('button')].find(b => /تحميل/.test(b.textContent))");
    for (let n = 0; n < 5; n++) {
      await new Promise(r => setTimeout(r, 80));
      const rr = await send('Runtime.evaluate', { expression: READ, returnByValue: true });
      let g2 = null; try { g2 = JSON.parse(rr.result.result.value); } catch {}
      if (g2) { got = g2; if ((got.blobs || []).some(b => b.size > 0)) break; }
    }
  }
  const blob = (got.blobs || []).slice().sort((a, b) => b.size - a.size)[0] || null;
  const dlName = (got.downloads || []).map(d => d.name).filter(Boolean).pop() || '';
  let pass = true, why = '';
  const hasOut = !!(got.out && got.out.trim()) || got.okmsg || (blob && blob.size > 0);
  if (got.err) { pass = false; why = 'خطأ: ' + String(got.msg).slice(0, 70); }
  else if (!hasOut) { pass = false; why = 'مفيش ناتج'; }
  else if (test && test.out !== null && test.out !== undefined && !needsFile) {
    const a = String(got.out).trim().replace(/\s+/g, ' '), b = String(test.out).trim().replace(/\s+/g, ' ');
    if (!(a === b || a.includes(b))) { pass = false; why = 'ناتج مختلف: ' + a.slice(0, 60) + ' ≠ ' + b.slice(0, 40); }
  } else if (test && test.has) {
    const strip = x => String(x).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    if (!(String(got.out).includes(String(test.has)) || (strip(got.out) && strip(got.out).includes(strip(test.has))))) { pass = false; why = 'ناقص: ' + String(test.has).slice(0, 40); }
  }
  if (pass && hasDl.result.result.value && !(blob && blob.size > 0)) { pass = false; why = 'زرار التحميل مطلعش ملف'; }
  results.push({ slug, cat: spec.cat, pass, why, dl: blob ? blob.size : 0, dltype: blob ? blob.type : '', dlname: dlName, out: String(got.out || '').slice(0, 80) });
  if ((i + 1) % 25 === 0) {
    fs.writeFileSync(OUT, JSON.stringify({ mode: MODE, from: FROM, to: TO, next: FROM + i + 1, checked: results.length, passed: results.filter(r => r.pass).length, downloaded: results.filter(r => r.dl > 0).length, failed: results.filter(r => !r.pass), all: results }, null, 1));
  }
  if ((i + 1) % 50 === 0) console.log(`${i + 1}/${slugs.length} · ${Math.round((Date.now() - t0) / 1000)}s · فشل ${results.filter(r => !r.pass).length}`);
}
const passed = results.filter(r => r.pass).length;
const dl = results.filter(r => r.dl > 0).length;
fs.writeFileSync(OUT, JSON.stringify({ mode: MODE, from: FROM, to: TO, checked: results.length, passed, downloaded: dl, failed: results.filter(r => !r.pass), all: results }, null, 1));
console.log(`${MODE} ${FROM}-${TO}: نجح ${passed}/${results.length} · نزّل ملف ${dl} · ${Math.round((Date.now() - t0) / 1000)}s`);
ws.close();
