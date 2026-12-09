#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني مكتبة قوالب البرومبت: /prompts/ + صفحة لكل قالب + السايت ماب + فهرس البحث.

الاستخدام: python3 _scripts/build-prompts.py
"""
import io, json, os, re, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sys.path.insert(0, os.path.join(ROOT, '_scripts'))
from importlib import import_module
D = import_module('prompts-data')
CATS, P = D.CATS, D.P
CATNAME = dict(CATS)

SITE = 'https://ai-arabic-tools.pages.dev'
LANGS = ['ar', 'en', 'es', 'ru', 'tr', 'fr', 'nl', 'de']


def alts(url):
    out = []
    for c in LANGS:
        href = url if c == 'ar' else url + ('&' if '?' in url else '?') + 'lang=' + c
        out.append('<link rel="alternate" hreflang="%s" href="%s">' % (c, href))
    out.append('<link rel="alternate" hreflang="x-default" href="%s">' % url)
    return '\n'.join(out)


def esc(s):
    return html.escape(s, quote=False)



def ld_script(obj):
    return '<script type="application/ld+json">%s</script>' % json.dumps(obj, ensure_ascii=False, separators=(',', ':'))

def crumb(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u}
                                for i, (n, u) in enumerate(items)]}

HEAD = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alt}
{ld}
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="article">
<link rel="stylesheet" href="/fonts/cairo.css">
<link rel="stylesheet" href="{up}theme.css?v=68">
<link rel="stylesheet" href="/assets/css/jelly-site.css?v=18">
<link rel="stylesheet" href="{up}studio/studio.css?v=8">
<link rel="stylesheet" href="{up}tools/library/library.css">
<link rel="stylesheet" href="{css}">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0b0b0c">
<style id="page-shell">
html{min-height:100%}
body{min-height:100vh;display:flex;flex-direction:column}
main.wrap{max-width:1280px!important;margin-inline:auto!important;padding:24px 24px 40px!important;width:100%;flex:1 1 auto}
footer.sitefoot{margin-top:auto;width:100%}
footer.sitefoot .wrap{max-width:1280px!important;margin-inline:auto!important;padding-inline:24px!important}
</style>
</head>
<body>
<main class="wrap studio">
  <nav class="sitenav">
    <a class="brandlink" href="{up}" aria-label="الرئيسية"><img class="brandmark" src="/assets/logo/logo-a.svg" alt="" width="34" height="34"></a>
    <a href="{up}">كل الأدوات</a>
    <a href="{up}tools/">فهرس الأدوات</a>
    <a href="{up}studio/">أدوات المتصفح</a>
    <a href="{up}tools/library/">المكتبة</a>
    <a href="{up}prompts/"{cur}>قوالب برومبت</a>
  </nav>
'''

TAIL = '''</main>
<footer class="sitefoot">
  <div class="wrap">
    <p><a href="{up}">دليل أدوات الذكاء الاصطناعي المجانية</a></p>
    <nav class="fnav" aria-label="روابط الموقع">
      <a href="{up}about">من نحن</a>
      <a href="{up}privacy">الخصوصية</a>
      <a href="{up}terms">الشروط</a>
      <a href="{up}contact">اتصل بنا</a>
    </nav>
  </div>
</footer>
<script src="{js}" defer></script>
<script src="{up}i18n.js?v=6" defer></script>
</body>
</html>
'''

CSS = '''/* قوالب برومبت — مبني على توكنات theme.css */
.prompt-search input[type=text]{flex:1 1 240px}
.prompt-card{display:flex;flex-direction:column;gap:6px}
.prompt-card .prompt-acts{margin-top:auto;padding-top:var(--s2);display:flex;gap:8px;flex-wrap:wrap}
.prompt-box{white-space:pre-wrap;background:var(--surface-2);border:1px solid var(--line);border-radius:var(--r-md);padding:var(--s4);font-size:var(--f-md);line-height:1.95;color:var(--ink);user-select:text;-webkit-user-select:text;margin:0 0 var(--s3);overflow-wrap:anywhere}
.prompt-vars{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 var(--s3)}
.prompt-var{font-size:var(--f-sm);background:var(--accent-soft);color:var(--accent-ink);border-radius:var(--r-full);padding:3px 10px;font-weight:700}
.prompt-meta{color:var(--muted);font-size:var(--f-sm);margin:0 0 var(--s3)}
.prompt-nav{display:flex;justify-content:space-between;gap:var(--s3);flex-wrap:wrap;margin-top:var(--s4)}
.prompt-copy-row{display:flex;gap:var(--s2);flex-wrap:wrap;align-items:center;margin:0 0 var(--s3)}
.prompt-ok{color:var(--ok);font-size:var(--f-sm)}
.prompt-empty{color:var(--muted);padding:var(--s4) 0}
.library-cats .btn.on{background:var(--accent-soft);border-color:var(--accent);color:var(--accent-ink)}
.prompt-card .prompt-acts .btn{font-size:var(--f-sm);padding:6px 12px;cursor:pointer}
.crumb{color:var(--muted);font-size:var(--f-sm);margin:0 0 var(--s2)}
@media(max-width:520px){
  .prompt-box{font-size:var(--f-base);padding:var(--s3)}
  .library-grid{grid-template-columns:1fr}
}
'''

JS = r'''/* مشغّل مكتبة قوالب البرومبت — فلترة وبحث ونسخ، كله في المتصفح */
(function () {
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[ؤئ]/g, 'ء').replace(/\s+/g, ' ').trim();
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); res(); } catch (e) { rej(e); }
      ta.remove();
    });
  }
  function say(el, msg, ms) {
    if (!el) return;
    var old = el.textContent;
    el.textContent = msg;
    setTimeout(function () { el.textContent = old || ''; }, ms || 1600);
  }
  window.PROMPT_COPY = function (btn, text) {
    copyText(text).then(function () { say(btn, 'اتنسخ ✓'); })
      .catch(function () { say(btn, 'مقدرتش أنسخ'); });
  };

  /* صفحة قالب واحدة: زرار النسخ لازم يشتغل فعلاً */
  var copyBtn = document.getElementById('copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var box = document.getElementById('prompt');
      var txt = box ? (box.textContent || '') : '';
      var ok = document.getElementById('copied');
      if (!txt) return;
      copyText(txt).then(function () {
        say(ok, 'اتنسخ ✓'); say(copyBtn, 'اتنسخ ✓');
      }).catch(function () {
        try {
          var r = document.createRange(); r.selectNodeContents(box);
          var sel = document.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        } catch (e) {}
        say(ok, 'اختار النص واعمل Ctrl+C', 4000);
      });
    });
  }

  var grid = document.getElementById('grid');
  if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.prompt-card'));
  var q = document.getElementById('q');
  var count = document.getElementById('count');
  var cats = document.getElementById('cats');
  var empty = document.getElementById('empty');
  var cur = 'all';

  var names = {};
  cards.forEach(function (c) { names[c.getAttribute('data-c')] = c.getAttribute('data-cn'); });
  var order = [];
  cards.forEach(function (c) { var k = c.getAttribute('data-c'); if (order.indexOf(k) < 0) order.push(k); });

  function chip(k, label, n) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.setAttribute('data-cat', k);
    b.textContent = label + ' (' + n + ')';
    if (k === cur) b.classList.add('on');
    b.addEventListener('click', function () {
      cur = k;
      [].forEach.call(cats.children, function (x) { x.classList.toggle('on', x.getAttribute('data-cat') === k); });
      apply();
    });
    return b;
  }
  cats.appendChild(chip('all', 'كل الأقسام', cards.length));
  order.forEach(function (k) {
    var n = cards.filter(function (c) { return c.getAttribute('data-c') === k; }).length;
    cats.appendChild(chip(k, names[k] || k, n));
  });

  function apply() {
    var term = norm(q ? q.value : '');
    var shown = 0;
    cards.forEach(function (c) {
      var okCat = cur === 'all' || c.getAttribute('data-c') === cur;
      var okQ = !term || norm(c.getAttribute('data-k')).indexOf(term) >= 0;
      var on = okCat && okQ;
      c.hidden = !on;
      if (on) shown++;
    });
    if (count) count.textContent = shown + ' قالب' + (cur === 'all' ? '' : ' في ' + (names[cur] || cur));
    if (empty) empty.hidden = shown > 0;
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var txt = b.getAttribute('data-p') || '';
    copyText(txt).then(function () {
      var old = b.textContent; b.textContent = 'اتنسخ ✓';
      setTimeout(function () { b.textContent = old; }, 1600);
    }).catch(function () { b.textContent = 'مقدرتش أنسخ'; });
  });
  var m = /[?&]cat=([a-z-]+)/.exec(location.search);
  if (m && order.indexOf(m[1]) >= 0) {
    cur = m[1];
    [].forEach.call(cats.children, function (x) { x.classList.toggle('on', x.getAttribute('data-cat') === cur); });
  }
  if (q) q.addEventListener('input', apply);
  apply();
})();
'''

JS_DETAIL = r'''/* صفحة قالب — زرار النسخ */
(function () {
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); res(); } catch (e) { rej(e); }
      ta.remove();
    });
  }
  var box = document.getElementById('prompt');
  var btn = document.getElementById('copy');
  var ok = document.getElementById('copied');
  if (!box || !btn) return;
  function selectAll() {
    try {
      var r = document.createRange(); r.selectNodeContents(box);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    } catch (e) {}
  }
  btn.addEventListener('click', function () {
    var done = false;
    ok.textContent = '…';
    var timer = setTimeout(function () {
      if (done) return;
      done = true; selectAll();
      ok.textContent = 'النص محدد — اضغط Ctrl+C';
    }, 700);
    copyText(box.textContent).then(function () {
      if (done) return;
      done = true; clearTimeout(timer);
      ok.textContent = 'اتنسخ — الصقه في أي شات ذكاء اصطناعي';
      setTimeout(function () { ok.textContent = ''; }, 2600);
    }).catch(function () {
      if (done) return;
      done = true; clearTimeout(timer); selectAll();
      ok.textContent = 'النص محدد — اضغط Ctrl+C';
    });
  });
})();
'''

os.makedirs('prompts', exist_ok=True)
io.open('prompts/prompts.css', 'w', encoding='utf-8').write(CSS)
io.open('prompts/prompts.js', 'w', encoding='utf-8').write(JS)

# بيانات JSON للفلترة/البحث الداخلي
data = [{'id': x['id'], 'cat': x['cat'], 'catName': CATNAME[x['cat']], 'title': x['title'],
         'desc': x['desc'], 'prompt': x['prompt'], 'tags': x['tags']} for x in P]
io.open('data/prompts.json', 'w', encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=1))

VAR = re.compile(r'\[([^\]]{1,40})\]')

# ── صفحة الفهرس ──
cards = []
for x in P:
    key = ' '.join([x['title'], x['desc'], x['tags'], x['prompt']])
    cards.append(
        '<a class="library-card prompt-card" href="%s/" data-c="%s" data-cn="%s" data-k="%s">'
        '<b>%s</b><span>%s</span>'
        '<span class="library-badge">%s</span>'
        '<span class="prompt-acts"><span class="btn btn-ghost btn-sm" data-copy="%s" data-p="%s">انسخ البرومبت</span>'
        '<span class="btn btn-ghost btn-sm">افتح القالب</span></span></a>'
        % (x['id'], x['cat'], esc(CATNAME[x['cat']]), esc(key), esc(x['title']), esc(x['desc']),
           esc(CATNAME[x['cat']]), x['id'], html.escape(x['prompt'], quote=True)))

idx_url = SITE + '/prompts/'
idx_title = 'قوالب برومبت عربية جاهزة — %d قالب في %d قسم' % (len(P), len(CATS))
idx_desc = 'مكتبة قوالب برومبت عربية جاهزة للنسخ: شغل وCV، كتابة، دراسة، برمجة، تصميم، تسويق، إنتاجية، ترجمة، تحليل بيانات وصور. بمتغيرات واضحة [زي كده].'
idx_ld = ld_script([{"@context": "https://schema.org", "@type": "CollectionPage", "name": idx_title, "description": idx_desc, "inLanguage": "ar", "url": idx_url}, crumb([('الرئيسية', SITE + '/'), ('قوالب برومبت', idx_url)])])
idx = HEAD.format(title=idx_title, desc=idx_desc, url=idx_url, alt=alts(idx_url), ld=idx_ld, up='../', cur=' aria-current="page"', css='prompts.css')
idx += '''  <h1>قوالب برومبت عربية</h1>
  <p class="studio-sub"><span id="pcount">%d</span> قالب برومبت جاهز للنسخ في <span class="num">%d</span> قسم. كل قالب فيه مكان واضح للمتغيرات <b>[زي كده]</b> بتغيّرها قبل ما تنسخ.</p>
  <p class="privacy"><b>خصوصية</b> كل حاجة هنا نص جاهز على جهازك — مفيش حساب، مفيش إرسال لأي سيرفر، والنسخ بيحصل في المتصفح.</p>

  <section class="pane">
    <div class="library-head">
      <div class="library-searchrow prompt-search">
        <input type="text" id="q" placeholder="ابحث في القوالب: عنوان، كلمة، أو محتوى البرومبت…" aria-label="بحث في قوالب البرومبت">
      </div>
      <span class="library-count" id="count"></span>
    </div>
    <div class="library-cats" id="cats"></div>
    <div class="library-grid" id="grid">
%s
    </div>
    <p class="prompt-empty" id="empty" hidden>مفيش قالب مطابق. جرّب كلمة تانية أو اختار «كل الأقسام».</p>
  </section>

  <section class="pane">
    <h2>إزاي تستخدم القالب</h2>
    <ul class="tips">
      <li>انسخ البرومبت، وبعدين بدّل كل حاجة بين قوسين [زي كده] بمعلوماتك.</li>
      <li>لو المتغير مش موجود عندك، سيب مكانه واكتب «مش متأكد» — النتيجة تبقى أصدق من التخمين.</li>
      <li>القوالب مكتوبة عربي فصيح بسيط؛ لو بتشتغل بالعامية بدّل جُمل الشرح بس.</li>
      <li>أي قالب تقدر تعدّله — النسخ عندك في الجهاز، مفيش نسخة على السيرفر.</li>
    </ul>
  </section>
''' % (len(P), len(CATS), '\n'.join(cards))
idx += TAIL.format(js='prompts.js', up='../')
io.open('prompts/index.html', 'w', encoding='utf-8').write(idx)

# ── صفحات القوالب ──
by_cat = {}
for x in P:
    by_cat.setdefault(x['cat'], []).append(x)

for n, x in enumerate(P):
    url = SITE + '/prompts/' + x['id'] + '/'
    title = x['title'] + ' — قالب برومبت جاهز'
    desc = x['desc']
    up = '../../'
    ld = ld_script([
        {"@context": "https://schema.org", "@type": "HowTo", "name": x['title'], "description": desc,
         "inLanguage": "ar", "url": url, "totalTime": "PT2M",
         "step": [
             {"@type": "HowToStep", "name": "انسخ القالب", "text": "انسخ نص البرومبت من الصفحة."},
             {"@type": "HowToStep", "name": "بدّل المتغيرات", "text": "بدّل كل حاجة بين قوسين [زي كده] بمعلوماتك."},
             {"@type": "HowToStep", "name": "شغّل البرومبت", "text": "الصق البرومبت في أداة الذكاء الاصطناعي اللي بتستخدمها."}]},
        crumb([('الرئيسية', SITE + '/'), ('قوالب برومبت', SITE + '/prompts/'),
               (CATNAME[x['cat']], SITE + '/prompts/?cat=' + x['cat']), (x['title'], url)])])
    page = HEAD.format(title=esc(title), desc=esc(desc), url=url, alt=alts(url), ld=ld, up=up, cur=' aria-current="page"', css='../prompts.css')
    vars_ = []
    for v in VAR.findall(x['prompt']):
        if v not in vars_:
            vars_.append(v)
    varchips = ''.join('<span class="prompt-var">[%s]</span>' % esc(v) for v in vars_)
    rel = by_cat[x['cat']]
    i = rel.index(x)
    prevx = rel[i - 1] if i > 0 else None
    nextx = rel[i + 1] if i + 1 < len(rel) else None
    page += '  <p class="crumb"><a href="../">قوالب برومبت</a> / <a href="../?cat=%s">%s</a></p>\n' % (x['cat'], esc(CATNAME[x['cat']]))
    page += '  <h1>%s</h1>\n' % esc(x['title'])
    page += '  <p class="studio-sub">%s</p>\n' % esc(x['desc'])
    page += '  <p class="prompt-meta"><span class="library-badge">%s</span> · <span class="prompt-var">%d متغير</span></p>\n' % (esc(CATNAME[x['cat']]), len(vars_))
    page += '  <section class="pane">\n'
    page += '    <div class="prompt-copy-row"><button type="button" class="btn btn-primary" id="copy">انسخ البرومبت</button><span class="prompt-ok" id="copied"></span></div>\n'
    page += '    <pre class="prompt-box" id="prompt">%s</pre>\n' % esc(x['prompt'])
    if varchips:
        page += '    <p class="prompt-meta">المتغيرات اللي تغيّرها:</p>\n    <div class="prompt-vars">%s</div>\n' % varchips
    page += '    <p class="prompt-meta">وسوم: %s</p>\n' % esc(x['tags'])
    page += '  </section>\n'
    page += '  <section class="pane">\n    <h2>نصايح سريعة</h2>\n    <ul class="tips">\n'
    page += '      <li>بدّل كل [متغير] بمعلومة حقيقية — القالب بيدي هيكل، التفاصيل بتفرق.</li>\n'
    page += '      <li>لو النتيجة طويلة أوي، قول للموديل «قصّر» بدل ما تعيد من الأول.</li>\n'
    page += '      <li>محتاج تعديل؟ غيّر سطر واحد وجرب تاني — متغيّرش القالب كله.</li>\n'
    page += '    </ul>\n  </section>\n'
    navs = []
    if prevx:
        navs.append('<a class="btn btn-ghost btn-sm" href="../%s/">→ %s</a>' % (prevx['id'], esc(prevx['title'])))
    navs.append('<a class="btn btn-ghost btn-sm" href="../">كل القوالب</a>')
    if nextx:
        navs.append('<a class="btn btn-ghost btn-sm" href="../%s/">%s ←</a>' % (nextx['id'], esc(nextx['title'])))
    page += '  <div class="prompt-nav">%s</div>\n' % ''.join(navs)
    page += TAIL.format(js='../prompts.js', up=up)
    os.makedirs('prompts/' + x['id'], exist_ok=True)
    io.open('prompts/%s/index.html' % x['id'], 'w', encoding='utf-8').write(page)

# ── السايت ماب ──
sm = io.open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'\n *<url><loc>%s/prompts/[^<]*</loc></url>' % re.escape(SITE), '', sm)
adds = ['  <url><loc>%s/prompts/</loc></url>' % SITE]
for x in P:
    adds.append('  <url><loc>%s/prompts/%s/</loc></url>' % (SITE, x['id']))
sm = sm.replace('</urlset>', '\n'.join(adds) + '\n</urlset>')
io.open('sitemap.xml', 'w', encoding='utf-8').write(sm)

# ── فهرس البحث الداخلي ──
si = json.load(io.open('data/search-index.json', encoding='utf-8'))
si['items'] = [i for i in si['items'] if i.get('c') != 'prompt']
si['items'].append({'t': 'قوالب برومبت عربية', 'u': 'prompts', 'k': 'قوالب برومبت', 'c': 'prompt',
                    'id': 'prompts-index', 'd': 'مكتبة قوالب برومبت عربية جاهزة للنسخ.',
                    's': 'قوالب برومبت برومبتات جاهزة نسخ مكتبة قوالب ذكاء اصطناعي عربية'})
for x in P:
    si['items'].append({'t': x['title'], 'u': 'prompts/' + x['id'] + '/', 'k': 'قالب برومبت', 'c': 'prompt',
                        'id': 'prompt-' + x['id'], 'd': x['desc'],
                        's': x['title'] + ' ' + x['desc'] + ' ' + x['tags'] + ' قالب برومبت جاهز'})
si['count'] = len(si['items'])
json.dump(si, io.open('data/search-index.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ── بانر الرئيسية ──
home = io.open('index.html', encoding='utf-8').read()
chips = ''.join('<a class="chip2" href="prompts/?cat=%s">%s</a>' % (k, esc(v)) for k, v in CATS)
band = ('<section class="wrap library-band" id="prompts">\n'
        '  <h2>قوالب برومبت عربية جاهزة</h2>\n'
        '  <p class="sub"><span class="num">%d</span> قالب برومبت جاهز للنسخ في <span class="num">%d</span> قسم: شغل وCV، كتابة، دراسة، برمجة، تصميم، تسويق، إنتاجية، ترجمة، تحليل بيانات وصور. '
        'كل قالب فيه مكان واضح للمتغيرات <b>[زي كده]</b> بتغيّرها قبل ما تنسخ.</p>\n'
        '  <div class="library-cats prompts-cats">%s</div>\n'
        '  <p><a class="library-card" style="display:inline-block;max-width:320px" href="prompts/"><b>افتح القوالب ←</b><span>بحث فوري، فلتر بالأقسام، وزرار نسخ لكل قالب.</span></a></p>\n'
        '</section>\n') % (len(P), len(CATS), chips)
if 'id="prompts"' in home:
    home = re.sub(r'<section class="wrap library-band" id="prompts">.*?</section>\n', band, home, count=1, flags=re.S)
else:
    home = home.replace('<main class="wrap layout">', band + '\n<main class="wrap layout">', 1)
io.open('index.html', 'w', encoding='utf-8').write(home)

print('prompts: %d | cats: %d | pages: %d | search items: %d' % (len(P), len(CATS), len(P) + 1, si['count']))
