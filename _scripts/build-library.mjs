/* يبني مكتبة الأدوات: يختبر كل أداة، ويكتب الـregistry وصفحات الأدوات وصفحة المكتبة.
   التشغيل: node _scripts/build-library.mjs */
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENG_DIR = path.join(ROOT, 'tools/library/engines');
const OUT_DIR = path.join(ROOT, 'tools/library');
const BASE = 'https://ai-arabic-tools.pages.dev';
const CATS = {
  developer: 'أدوات المطوّرين',
  text: 'نصوص وكتابة',
  data: 'بيانات وجداول',
  utilities: 'حسابات وأدوات مساعدة',
  images: 'صور',
  pdf: 'ملفات PDF',
  security: 'أمان وتشفير'
};

global.LIB_REG = [];
global.LIB_FILES = {};
for (const f of fs.readdirSync(ENG_DIR).filter(f => f.endsWith('.js')).sort()) {
  await import('file://' + path.join(ENG_DIR, f));
}
const tools = global.LIB_REG;
const fileOf = {};
for (const [file, list] of Object.entries(global.LIB_FILES)) for (const t of list) fileOf[t.slug] = file;


/* الأدوات اللي محتاجة مكتبة PDF أو محرّك مشترك لازم الصفحة تحمّله قبلها */
function needsPdf(t) {
  if (t.engine.indexOf('/pdf.js') >= 0) return true;
  return (t.tests || []).some(x => /pdf/.test(x.kind || ''));
}
const SHARED_DEPS = { 'engines/batch5.js': ['engines/image.js'] };
function engineDeps(t) { return SHARED_DEPS[t.engine] || []; }
const hashOf = f => require_hash(f);
function require_hash(rel) {
  const p = path.join(ROOT, rel);
  return fs.existsSync(p) ? crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8) : '1';
}
const LIBV = require_hash('tools/library/lib.js');
const CSSV = require_hash('tools/library/library.css');

/* نتائج الاختبارات اللي مش بتشتغل في Node: أدوات الصور (canvas) والنص العربي في PDF.
   بتتولّد من scripts/library-selftest.html في Chrome حقيقي، وأدوات PDF الباقية من scripts/test-pdf.mjs */
let browserTests = {};
for (const f of ['preview/data/library-browser-tests.json', 'preview/data/library-pdf-tests.json']) {
  try {
    for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) browserTests[r.slug] = r;
  } catch { /* الملف لسه مش موجود */ }
}

const norm = s => String(s).replace(/\r\n/g, '\n').trim();
const seen = new Set();
const passed = [], failed = [];

for (const t of tools) {
  const problems = [];
  if (!t.slug || !/^[a-z0-9-]+$/.test(t.slug)) problems.push('سلاج غير صالح');
  if (seen.has(t.slug)) problems.push('سلاج مكرر');
  seen.add(t.slug);
  if (!t.name) problems.push('مفيش اسم عربي');
  if (!t.desc) problems.push('مفيش وصف');
  if (!t.kw) problems.push('مفيش كلمات مفتاحية');
  if (!CATS[t.cat]) problems.push('قسم غير معروف: ' + t.cat);
  if (!t.run) problems.push('مفيش دالة تشغيل');
  if (!t.tests || !t.tests.length) problems.push('مفيش اختبار');
  if (problems.length) { failed.push({ slug: t.slug, problems }); continue; }
  let ok = 0, errs = [];
  for (const tc of t.tests) {
    if (tc.check === 'jwt') {
      const { createHmac } = await import('node:crypto');
      const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const head = b64u({ alg: 'HS256', typ: 'JWT' }), pay = b64u({ sub: '1', exp: Math.floor(Date.now() / 1000) + 3600 });
      const sig = createHmac('sha256', tc.in.secret).update(head + '.' + pay).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const rj = await t.run({ ...tc.in, token: head + '.' + pay + '.' + sig });
      if (!rj || rj.error) errs.push('JWT: ' + (rj && rj.error));
      else if (String(rj.out).indexOf('✅') === -1) errs.push('JWT مرفوض واتوقع صحيح: ' + String(rj.out).slice(0, 80));
      else ok++;
      continue;
    }
    if (tc.check === 'totp') {
      const { createHmac } = await import('node:crypto');
      const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
      const clean = String(tc.in.secret).toUpperCase().replace(/[=\s]/g, '');
      let bits = 0, value = 0; const key = [];
      for (const ch of clean) { const idx = alpha.indexOf(ch); if (idx < 0) continue; value = (value << 5) | idx; bits += 5; if (bits >= 8) { key.push((value >>> (bits - 8)) & 255); bits -= 8; } }
      const codeFor = (counter) => {
        const buf = Buffer.alloc(8); let c = counter;
        for (let i = 7; i >= 0; i--) { buf[i] = c & 255; c = Math.floor(c / 256); }
        const h = createHmac('sha1', Buffer.from(key)).update(buf).digest();
        const off = h[h.length - 1] & 0xf;
        const code = ((h[off] & 0x7f) << 24) | ((h[off + 1] & 255) << 16) | ((h[off + 2] & 255) << 8) | (h[off + 3] & 255);
        return String(code % 1000000).padStart(6, '0');
      };
      const c0 = Math.floor(Date.now() / 1000 / 30);
      const want = [codeFor(c0), codeFor(c0 - 1)];
      const rt = await t.run(tc.in);
      if (!rt || rt.error) errs.push('TOTP: ' + (rt && rt.error));
      else if (want.indexOf(String(rt.out).trim()) === -1) errs.push('TOTP غلط: ' + rt.out + ' بدل ' + want.join('/'));
      else ok++;
      continue;
    }
    if (tc.kind === 'image' || tc.kind === 'pdf' || tc.kind === 'pdf-browser' || tc.kind === 'pdf-images') {
      const b = browserTests[t.slug];
      if (b && b.ok) ok++;
      else errs.push('اختبار خارجي: ' + (b ? b.errs.join(', ') : 'مش متسجل — شغّل سيلف تست المتصفح'));
      continue;
    }
    let r;
    try { r = await t.run(tc.in || {}); } catch (e) { errs.push('رمى خطأ: ' + e.message); continue; }
    if (!r || r.error) { errs.push('رجّع خطأ: ' + (r && r.error)); continue; }
    if (tc.check === 'roundtrip') {
      const enc = await t.run(tc.in);
      if (!enc || enc.error || !enc.out) { errs.push('التشفير فشل: ' + (enc && enc.error)); continue; }
      const dec2 = await t.run({ ...tc.in, dir: 'dec', text: enc.out });
      if (!dec2 || dec2.error) { errs.push('فك التشفير فشل: ' + (dec2 && dec2.error)); continue; }
      if (norm(dec2.out) !== norm(tc.in.text)) errs.push('النص رجع مختلف: ' + dec2.out);
      else ok++;
      continue;
    }
    if (tc.check === 'hmac') {
      const { createHmac } = await import('node:crypto');
      const algo = String(tc.in.algo || 'SHA-256').toLowerCase().replace('-', '');
      const want = createHmac(algo, tc.in.key).update(tc.in.text).digest('hex');
      if (norm(r.out) !== want) errs.push('HMAC غلط: ' + r.out);
      else ok++;
      continue;
    }
    if (tc.check === 'regex') {
      const got = r.out === undefined ? '' : String(r.out);
      if (!new RegExp(tc.re).test(got.trim())) errs.push('المخرَج مش مطابق ' + tc.re + ': ' + got.slice(0, 80));
      else ok++;
      continue;
    }
    if (tc.check === 'password') {
      const lines = String(r.out || '').split('\n').filter(Boolean);
      const bad = lines.filter(l => l.length !== tc.in.len || !/^[\x21-\x7e]+$/.test(l));
      if (lines.length !== tc.in.count) errs.push('عدد الكلمات ' + lines.length + ' بدل ' + tc.in.count);
      else if (bad.length) errs.push('كلمة بطول أو حروف غلط: ' + bad[0]);
      else if (tc.in.symbols && !lines.some(l => /[!@#$%^&*()]/.test(l))) errs.push('مفيش رموز');
      else ok++;
      continue;
    }
    const got = r.out === undefined ? (r.html === undefined ? '' : r.html) : r.out;
    if (tc.out !== undefined && norm(got) !== norm(tc.out)) errs.push('متوقع ' + JSON.stringify(tc.out) + ' وطلع ' + JSON.stringify(norm(got)).slice(0, 120));
    else if (tc.has !== undefined && String(got).indexOf(tc.has) < 0) errs.push('المخرَج مش فيه ' + JSON.stringify(tc.has));
    else ok++;
  }
  if (errs.length) failed.push({ slug: t.slug, problems: errs });
  else passed.push(Object.assign({}, t, { tests_n: ok, engine: fileOf[t.slug] }));
}

const catOrder = ['developer', 'text', 'data', 'utilities', 'security', 'images', 'pdf'];
const counts = {};
for (const t of passed) counts[t.cat] = (counts[t.cat] || 0) + 1;

const registry = {
  generated: new Date().toISOString().slice(0, 10),
  total: passed.length,
  categories: catOrder.map(id => ({ slug: id, label: CATS[id], n: counts[id] || 0 })),
  tools: passed.map(t => ({
    slug: t.slug, name_ar: t.name, cat: t.cat, cat_label: CATS[t.cat],
    desc: t.desc, kw: t.kw, page: 'tools/library/' + t.slug,
    engine: t.engine, tests: t.tests_n,
    /* مفاتيح توافق جاهزة لأي سكربت بحث: name / url / cats */
    name: t.name, url: 'tools/library/' + t.slug, cats: t.cat
  })).sort((a, b) => catOrder.indexOf(a.cat) - catOrder.indexOf(b.cat) || a.slug.localeCompare(b.slug))
};
fs.mkdirSync(path.join(ROOT, 'preview/data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'preview/data/library.json'), JSON.stringify(registry, null, 1));

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function page(t) {
  const rel = '../../';
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b0b0c">
<title>${esc(t.name)} — ${esc(t.desc)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${BASE}/tools/library/${t.slug}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="دليل أدوات الذكاء الاصطناعي المجانية">
<meta property="og:url" content="${BASE}/tools/library/${t.slug}">
<meta property="og:title" content="${esc(t.name)} — ${esc(t.desc)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${BASE}/assets/og/og-4.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="فهرس أدوات الذكاء الاصطناعي المجانية">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.name)} — ${esc(t.desc)}">
<meta name="twitter:description" content="${esc(t.desc)}">
<meta name="twitter:image" content="${BASE}/assets/og/og-4.png">
<link rel="stylesheet" href="/fonts/cairo.css">
<link rel="stylesheet" href="${rel}theme.css?v=68">
<link rel="stylesheet" href="${rel}studio/studio.css?v=8">
<link rel="stylesheet" href="library.css?v=${CSSV}">
<script>if(/[?&]embed=1/.test(location.search))document.documentElement.classList.add("embed");</script>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
</head>
<body>
<main class="wrap studio">
  <nav class="sitenav">
    <a class="brandlink" href="${rel}" aria-label="الرئيسية"><img class="brandmark" src="${rel}logo-mark.svg" alt="" width="34" height="34"></a>
    <a href="${rel}">كل الأدوات</a>
    <a href="./">مكتبة الأدوات</a>
    <a href="${rel}tools/">فهرس الأدوات</a>
    <a href="${rel}bots">بوتات تيليجرام</a>
  </nav>
  <h1>${esc(t.name)}</h1>
  <p class="studio-sub">${esc(t.desc)}</p>
  <p class="privacy"><b>خصوصية</b> الأداة دي بتشتغل جوه المتصفح بالكامل. مفيش أي ملف أو نص بيترفع لأي سيرفر.</p>
  <div id="tool"></div>
  <footer class="foot">
    <a href="./">باقي أدوات المكتبة</a>
    <nav class="fnav" aria-label="روابط الموقع">
      <a href="${rel}about">من نحن</a>
      <a href="${rel}privacy">الخصوصية</a>
      <a href="${rel}terms">الشروط</a>
      <a href="${rel}contact">اتصل بنا</a>
    </nav>
  </footer>
</main>
<script src="${rel}theme.js?v=64" defer></script>
<script src="lib.js?v=${LIBV}"></script>
${needsPdf(t) ? `<script src="${rel}vendor/pdf-lib.min.js"></script>\n` : ''}${t.engine.indexOf('/popular.js') >= 0 ? `<script src="${rel}vendor/qrcode.min.js"></script>\n` : ''}<script src="lib/arabic-text.js?v=1"></script>
${engineDeps(t).map(d => `<script src="${d}?v=1"></script>\n`).join('')}<script src="${t.engine}?v=1"></script>
<script>LIB.mount(${JSON.stringify(t.slug)});</script>
<script src="../../i18n.js?v=4" defer></script>
</body>
</html>
`;
}

for (const t of passed) fs.writeFileSync(path.join(OUT_DIR, t.slug + '.html'), page(t));

const hub = fs.readFileSync(path.join(ROOT, '_scripts/library-hub.template.html'), 'utf8')
  .replace('/*__LIB_DATA__*/', JSON.stringify(registry.tools.map(t => ({ s: t.slug, n: t.name_ar, c: t.cat, d: t.desc, k: t.kw }))))
  .replaceAll('__LIB_TOTAL__', String(registry.total))
  .replace('/*__LIB_CATS__*/', JSON.stringify(registry.categories))
  .replaceAll('__CSSV__', CSSV);
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), hub);

/* عدّاد قسم المكتبة في الصفحة الرئيسية بيتحدّث من الـregistry (القسم ده بتاعنا) */
try {
  const homePath = path.join(ROOT, 'index.html');
  let home = fs.readFileSync(homePath, 'utf8');
  const updated = home.replace(/(<h2>مكتبة الأدوات — )[\d٠-٩]+( أداة بتشتغل جوه المتصفح<\/h2>)/, '$1' + registry.total + '$2');
  if (updated !== home) fs.writeFileSync(homePath, updated);
} catch { /* الصفحة الرئيسية مش موجودة */ }

/* PWA: قائمة precache بتتولّد مع كل بناء */
/* نسخ الأصول بتتقرأ من index.html نفسه — عشان الـprecache ميفضلش على نسخة قديمة بعد أي تحديث */
function assetVersion(file, re) {
  try {
    const txt = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const m = txt.match(re);
    return m ? m[1] : '1';
  } catch { return '1'; }
}
const themeCssV = assetVersion('index.html', /theme\.css\?v=([\w.]+)/);
const themeJsV = assetVersion('index.html', /theme\.js\?v=([\w.]+)/);
const studioCssV = assetVersion('studio/index.html', /studio\.css\?v=([\w.]+)/);
const libJsV = assetVersion('tools/library/index.html', /lib\.js\?v=([\w.]+)/);
const shells = ['/', '/tools/library/',
  '/theme.css?v=' + themeCssV, '/studio/studio.css?v=' + studioCssV, '/tools/library/library.css?v=' + CSSV,
  '/tools/library/lib.js?v=' + libJsV, '/theme.js?v=' + themeJsV, '/logo-mark.svg', '/favicon.svg',
  '/manifest.json', '/privacy', '/terms', '/about', '/contact', '/tools/'];
const pageUrls = passed.map(t => '/tools/library/' + t.slug);
const engineUrls = Array.from(new Set(passed.map(t => '/tools/library/' + t.engine)));
/* القشرة بس في التنصيب، والباقي بيتحمّل في الخلفية بعد فتح مركز المكتبة */
const precacheShell = shells;
const precacheRest = pageUrls.concat(engineUrls).concat(['/vendor/pdf-lib.min.js', '/vendor/qrcode.min.js']);
let commit = '';
try { commit = execSync('git rev-parse --short=8 HEAD', { cwd: ROOT }).toString().trim(); } catch { /* مش ريبو git */ }
const version = 'v' + (commit || registry.generated.replace(/-/g, '')) + '-' + passed.length;
const sw = fs.readFileSync(path.join(ROOT, '_scripts/sw.template.js'), 'utf8')
  .replace('__SW_VERSION__', version)
  .replace('__SW_SHELL__', JSON.stringify(precacheShell, null, 1))
  .replace('__SW_PRECACHE__', JSON.stringify(precacheRest, null, 1));
fs.writeFileSync(path.join(ROOT, 'sw.js'), sw);

const report = { total: passed.length, counts, failed, precache: precacheShell.length + precacheRest.length, precache_shell: precacheShell.length, sw_version: version };
fs.writeFileSync(path.join(ROOT, 'preview/data/library-report.json'), JSON.stringify(report, null, 1));
console.log('نجحت:', passed.length, '| فشلت:', failed.length);
console.log('الأقسام:', JSON.stringify(counts));
if (failed.length) { console.log('فشل:'); for (const f of failed) console.log(' -', f.slug, '::', f.problems.join(' | ')); process.exitCode = 1; }
