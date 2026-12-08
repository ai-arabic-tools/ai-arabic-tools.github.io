const targets = [
  ['base32-encoder', 'hello', 'NBSWY3DP'],
  ['hash-generator', 'hello', '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'],
  ['git-remote-parse', 'git@github.com:ai-arabic-tools/ai-arabic-tools.github.io.git', 'ai-arabic-tools'],
  ['html-boilerplate', 'صفحتي', '<!DOCTYPE html>']
];
const tgt = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find(x => x.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
let seq = 0; const w = new Map(); let loadR = null;
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); return; } if (m.method === 'Page.loadEventFired' && loadR) { loadR(); loadR = null; } };
const send = (m, p = {}) => new Promise(r => { const i = ++seq; w.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await new Promise(r => { ws.onopen = r; });
await send('Page.enable'); await send('Runtime.enable');
for (const [slug, input, want] of targets) {
  const loaded = new Promise(r => { loadR = r; setTimeout(r, 8000); });
  await send('Page.navigate', { url: 'http://127.0.0.1:8899/tools/library/' + slug + '.html' });
  await loaded;
  await new Promise(r => setTimeout(r, 300));
  const fill = `(() => { const el = document.querySelector('#f_input') || document.querySelector('textarea, input[type=text], input:not([type])'); if (!el) return 'no-input'; el.value = ${JSON.stringify(input)}; el.dispatchEvent(new Event('input',{bubbles:true})); const btn = [...document.querySelectorAll('button')].find(b => /حوّل|احسب|اقرا|ولّد|شغّل/.test(b.textContent)) || document.querySelector('button'); if (!btn) return 'no-button'; btn.click(); return 'ok'; })()`;
  const r1 = await send('Runtime.evaluate', { expression: fill, returnByValue: true });
  await new Promise(r => setTimeout(r, 700));
  const r2 = await send('Runtime.evaluate', { expression: '((document.querySelector(".library-out")||{}).value||document.body.innerText||"").slice(0,300)', returnByValue: true });
  const txt = (r2.result.result.value || '');
  console.log((txt.includes(want) ? 'OK  ' : 'FAIL') + ' | ' + slug + ' | click=' + r1.result.result.value + ' | ' + txt.slice(0, 160));
}
ws.close();
