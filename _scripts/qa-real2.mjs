import fs from 'node:fs';
const b64 = p => fs.readFileSync(p).toString('base64');
const A = { naskh: b64('/downloads/qa-assets/naskh.png'), kufi: b64('/downloads/qa-assets/kufi.png'), cv: b64('/downloads/qa-assets/cv-ar.pdf'), scan: b64('/downloads/qa-assets/scanned-ar.pdf') };
const CASES = JSON.parse(process.env.QA_CASES);
const tgt = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(x => x.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
let seq = 0; const w = new Map(); let loadR = null;
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); return; } if (m.method === 'Page.loadEventFired' && loadR) { loadR(); loadR = null; } };
const send = (m, p = {}) => new Promise(r => { const i = ++seq; w.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await new Promise(r => { ws.onopen = r; });
await send('Page.enable'); await send('Runtime.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__qa={objs:[],blobs:[]};const _o=URL.createObjectURL.bind(URL);URL.createObjectURL=function(b){try{window.__qa.objs.push(b);window.__qa.blobs.push({size:b.size,type:b.type});}catch(e){}return _o(b);};' });
const res = [];
for (const c of CASES) {
  const loaded = new Promise(r => { loadR = r; setTimeout(r, 6000); });
  await send('Page.navigate', { url: 'http://127.0.0.1:8899/tools/library/' + c.slug + '.html' });
  await loaded;
  for (let n = 0; n < 30; n++) { const r = await send('Runtime.evaluate', { expression: "document.readyState==='complete'&&!!document.getElementById('msg')", returnByValue: true }); if (r.result.result.value) break; await new Promise(x => setTimeout(x, 100)); }
  for (let n = 0; n < 25; n++) { const r = await send('Runtime.evaluate', { expression: "!!(window.PDFLib||document.querySelector('script[src*=\"pdf-lib\"]')===null)", returnByValue: true }); if (r.result.result.value) break; await new Promise(x => setTimeout(x, 100)); }
  const kind = c.kind || 'pdf';
  const inject = '(async()=>{'
    + 'function f(b,n,t){const bin=atob(b);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new File([u],n,{type:t});}'
    + 'const pdfs=[f(' + JSON.stringify(A.cv) + ',"cv-ar.pdf","application/pdf"),f(' + JSON.stringify(A.scan) + ',"scanned-ar.pdf","application/pdf")];'
    + 'const imgs=[f(' + JSON.stringify(A.naskh) + ',"naskh.png","image/png"),f(' + JSON.stringify(A.kufi) + ',"kufi.png","image/png")];'
    + 'const src=' + JSON.stringify(kind) + '==="image"?imgs:pdfs;'
    + 'document.querySelectorAll("input[type=file]").forEach(inp=>{const dt=new DataTransfer();const arr=inp.hasAttribute("multiple")?src:src.slice(0,1);arr.forEach(x=>dt.items.add(x));inp.files=dt.files;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));});'
    + 'return true;})()';
  await send('Runtime.evaluate', { expression: inject, awaitPromise: true });
  const fill = '(()=>{const d=' + JSON.stringify(c.fields || {}) + ';for(const k of Object.keys(d)){const el=document.getElementById("f_"+k);if(!el)continue;if(el.tagName==="SELECT"){el.value=String(d[k]);el.dispatchEvent(new Event("change",{bubbles:true}));}else{el.value=String(d[k]);el.dispatchEvent(new Event("input",{bubbles:true}));}}return true;})()';
  await send('Runtime.evaluate', { expression: fill, returnByValue: true });
  await send('Runtime.evaluate', { expression: "document.querySelector('.btn-primary').click()", returnByValue: true });
  let st = {};
  for (let n = 0; n < 40; n++) {
    await new Promise(x => setTimeout(x, 120));
    const r = await send('Runtime.evaluate', { expression: "(()=>{const m=document.getElementById('msg');return JSON.stringify({msg:(m?m.textContent:''),cls:(m?m.className:''),blobs:(window.__qa.blobs||[]).length});})()", returnByValue: true });
    try { st = JSON.parse(r.result.result.value); } catch {}
    if (st.blobs || st.cls === 'note') break;
  }
  await send('Runtime.evaluate', { expression: "(()=>{const b=[...document.querySelectorAll('button')].find(x=>/تحميل/.test(x.textContent));if(b)b.click();})()", returnByValue: true });
  await new Promise(x => setTimeout(x, 400));
  const got = await send('Runtime.evaluate', { expression: "(async()=>{const o=window.__qa.objs||[];if(!o.length)return JSON.stringify({n:0});const b=o[o.length-1];const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return JSON.stringify({n:o.length,size:b.size,type:b.type,b64:btoa(s)});})()", awaitPromise: true });
  let g = { n: 0 }; try { g = JSON.parse(got.result.result.value); } catch {}
  let saved = '';
  if (g.b64) { const ext = g.type.includes('pdf') ? 'pdf' : g.type.includes('png') ? 'png' : 'bin'; saved = '/downloads/qa-out/' + c.slug + '.' + ext; fs.writeFileSync(saved, Buffer.from(g.b64, 'base64')); }
  res.push({ slug: c.slug, msg: st.msg, cls: st.cls, size: g.size || 0, type: g.type || '', saved });
}
console.log(JSON.stringify(res, null, 1));
ws.close();
