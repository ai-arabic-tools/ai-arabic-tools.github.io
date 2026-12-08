#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""دمج دفعة أدوات جديدة في موقع دليل أدوات الذكاء الاصطناعي.
الاستخدام: python3 addtools.py <repo_root> <batch.json>
"""
import io, json, os, re, sys, html

ROOT = sys.argv[1]
BATCH = json.load(io.open(sys.argv[2], encoding='utf-8'))
os.chdir(ROOT)
DATE = '2026-12-08'
BADGE = {'free': 'مجاني فعلاً', 'limited': 'مجاني بحدود', 'trial': 'تجربة مجانية'}

def rd(p): return io.open(p, encoding='utf-8').read()
def wr(p, s): io.open(p, 'w', encoding='utf-8').write(s)

idx = rd('index.html')

# ---- كتالوج الأقسام: التسمية العربية + صفحة القسم + ترتيب الكارت
cats = {}
for m in re.finditer(r'<section class="group" data-cat="([a-z-]+)"><h2>([^<]+?)\s*<span class="n">', idx):
    cats[m.group(1)] = {'label': m.group(2).strip(), 'section': None, 'order': None}
for p in sorted(os.listdir('tools')):
    if not p.endswith('.html') or p == 'index.html': continue
    h = rd('tools/' + p)
    m = re.search(r'<div class="crumb"><a href="\.\./sections/([a-z-]+)\.html"', h)
    c = re.search(r'data-cats="([a-z-]+)"', rd('index.html') and '') if False else None
for cid in cats:
    for p in sorted(os.listdir('tools')):
        if not p.endswith('.html') or p == 'index.html': continue
        h = rd('tools/' + p)
        if 'sections/' in h and 'data-id' not in h:
            pass
# اربط كل قسم بصفحة القسم من أي كارت موجود فيه
for m in re.finditer(r'<article class="card"([^>]*)>', idx):
    a = m.group(1)
    cid = re.search(r'data-cats="([a-z-]+)"', a)
    did = re.search(r'data-id="([^"]+)"', a)
    order = re.search(r'data-order="(\d+)"', a)
    if not (cid and did): continue
    cid, did = cid.group(1), did.group(1)
    if cid in cats and cats[cid]['section'] is None and os.path.exists('tools/%s.html' % did):
        h = rd('tools/%s.html' % did)
        s = re.search(r'<div class="crumb"><a href="\.\./sections/([a-z-]+)\.html"', h)
        if s: cats[cid]['section'] = s.group(1)
    if cid in cats and cats[cid]['order'] is None and order:
        cats[cid]['order'] = order.group(1)

for cid in list(cats):
    if not cats[cid]['section'] and os.path.exists('sections/%s.html' % cid):
        cats[cid]['section'] = cid

existing_ids = set(re.findall(r'data-id="([^"]+)"', idx))
existing_names = set(re.findall(r'data-name="([^"]+)"', idx))
existing_urls = set()
for p in os.listdir('tools'):
    if p.endswith('.html') and p != 'index.html':
        m = re.search(r'<a class="btn" href="([^"]+)"', rd('tools/' + p))
        if m: existing_urls.add(m.group(1).rstrip('/').lower())
existing_en = set()
for p in os.listdir('tools'):
    if p.endswith('.html') and p != 'index.html':
        m = re.search(r'<div class="en">([^<]*)</div>', rd('tools/' + p))
        if m: existing_en.add(m.group(1).strip().lower())

def dom(u):
    u = re.sub(r'^https?://(www\.)?', '', u.strip().lower()).rstrip('/')
    host, _, path = u.partition('/')
    if host in ('github.com', 'huggingface.co', 'zoho.com', 'www.zoho.com', 'google.com', 'docs.google.com', 'microsoft.com', 'adobe.com', 'www.adobe.com') and path:
        return host + '/' + '/'.join(path.split('/')[:2])
    return host

def firstletter(s):
    return s.strip()[0]

PAGE = u"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{ar} ({en}) — حدود الخطة المجانية</title>
<meta name="description" content="{ar}: {desc} حدود المجاني: {limits}">
<link rel="canonical" href="https://ai-arabic-tools.pages.dev/tools/{id}.html">
<meta property="og:title" content="{ar} ({en}) — حدود الخطة المجانية">
<meta property="og:description" content="{ar}: {desc} حدود المجاني: {limits}">
<meta property="og:type" content="article">
<link rel="stylesheet" href="/fonts/cairo.css">
<link rel="stylesheet" href="../theme.css?v=60">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0b0b0c">
<style>
*{{box-sizing:border-box}}body{{margin:0;font-family:'Cairo','Segoe UI',Tahoma,sans-serif;background:var(--bg);color:var(--ink);line-height:1.75}}
.wrap{{max-width:820px;margin:0 auto;padding:22px 18px 60px}}
a{{color:var(--accent);text-decoration:none}}
.top{{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;font-size:14px}}
.crumb{{color:var(--muted);font-size:13px;margin-bottom:6px}}
h1{{font-size:clamp(22px,4vw,30px);margin:6px 0 4px;line-height:1.35}}
.en{{color:var(--muted);font-size:14px;margin-bottom:16px}}
.card{{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:14px}}
.card h2{{font-size:15px;margin:0 0 8px;color:var(--muted);font-weight:700}}
.card p{{margin:0;font-size:15.5px}}
.limits{{font-size:16px}}
.tag{{display:inline-block;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;margin-bottom:10px}}
.free{{background:var(--ok-soft);color:var(--ok)}}.limited{{background:var(--warn-soft);color:var(--warn)}}.trial{{background:var(--accent-soft);color:var(--accent)}}
.btn{{display:inline-flex;align-items:center;gap:8px;background:var(--accent);color:var(--surface);font-weight:700;padding:13px 22px;border-radius:12px;font-size:16px;margin:6px 0 4px}}
.meta{{color:var(--muted);font-size:13.5px;margin-top:10px}}
.alt{{display:grid;gap:10px}}
.alt a{{display:block;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 14px;color:var(--ink)}}
.alt b{{display:block;font-size:15px}}.alt span{{font-size:13px;color:var(--muted)}}
.totop{{position:fixed;inset-inline-start:18px;bottom:18px;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:19px;font-weight:800;line-height:1;box-shadow:0 6px 18px var(--shadow-color);cursor:pointer;opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .2s,transform .2s;z-index:50}}
.totop.show{{opacity:1;pointer-events:auto;transform:none}}
</style>
<script type="application/ld+json">{{"@context": "https://schema.org", "@type": "SoftwareApplication", "name": "{en}", "alternateName": "{ar}", "applicationCategory": "WebApplication", "operatingSystem": "Web", "url": "{url}", "description": "{desc}", "offers": {{"@type": "Offer", "price": "0", "priceCurrency": "USD"}}}}</script>
<meta property="og:site_name" content="دليل أدوات الذكاء الاصطناعي المجانية">
<meta property="og:url" content="https://ai-arabic-tools.pages.dev/tools/{id}.html">
<meta property="og:image" content="https://ai-arabic-tools.pages.dev/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="دليل أدوات الذكاء الاصطناعي المجانية">
<meta property="og:locale" content="ar_AR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{ar} ({en}) — حدود الخطة المجانية">
<meta name="twitter:description" content="{ar}: {desc} حدود المجاني: {limits}">
<meta name="twitter:image" content="https://ai-arabic-tools.pages.dev/og.png">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#1f6feb">
<script type="application/ld+json">{{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{{"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": "https://ai-arabic-tools.pages.dev/"}}, {{"@type": "ListItem", "position": 2, "name": "{ar}", "item": "https://ai-arabic-tools.pages.dev/tools/{id}.html"}}]}}</script>
</head>
<body>
<main class="wrap">
  <div class="top">
  <a class="brandlink" href="../index.html" aria-label="الرئيسية"><img class="brandmark" src="../logo-mark.svg" alt="" width="34" height="34"></a>
<a href="../index.html" class="on" aria-current="page">كل الأدوات</a><a href="../tools/">فهرس الأدوات</a><a href="../compare.html">مقارنات</a><a href="../recipes.html">وصفات</a><a href="../tasks.html">مهام</a><a href="../quran.html">المصحف الشريف</a><a href="../studio/index.html">أدوات المتصفح</a></div>
  <div class="crumb"><a href="../sections/{section}.html" style="color:inherit;text-decoration:none">{catlabel}</a></div>
  <h1><span class="h1logo mono">{initial}</span>{ar}</h1>
  <div class="en">{en}</div>
  <span class="tag {free}">{badge}</span>
  <div class="card in"><h2>ما هي</h2><p>{ar}: {desc}</p></div>
  <div class="card in"><h2>حدود الخطة المجانية</h2><p class="limits">{limits}</p></div>
  <div class="card caps in"><h2>القدرات</h2><div class="caps-grid"><div><b>المدخلات</b><span>{ci}</span></div><div><b>المخرجات</b><span>{co}</span></div></div></div>
  <!--ENC-->
<style>.enc p{{max-width:80ch;margin-inline-start:auto;line-height:1.95}}.enc .faq h3{{margin:0 0 6px}}</style>
<div class='enc'>
<div class='card in'><h2>المنصات</h2><p>{plat} <a href='{url}' target='_blank' rel='noopener nofollow'>المصدر</a></p></div>
<div class='card in'><h2>هل فيه نسخة مجانية؟</h2><p>{limits}</p></div>
<div class='card in'><h2>أسئلة شائعة</h2><div class='faq'>{faqhtml}</div></div>
</div>
<!--/ENC-->
<a class="btn" href="{url}" target="_blank" rel="noopener nofollow">افتح {ar} ↗</a>
  <p class="report-line"><a href="https://docs.google.com/forms/d/e/1FAIpQLSfvL_XuZtvnjyM_S3mf0h6b6ciB8rOfvrjmBDP9HycFe6HLCQ/viewform" target="_blank" rel="noopener">بلّغ عن مشكلة في هذه الأداة</a></p>
  <div class="card in" style="margin-top:16px"><h2>بدائل مجانية في نفس المجال</h2><div class="alt">{alts}</div></div>
</main>
<script>(function(){{var s=document.getElementById('salawat');if(!s)return;document.getElementById('salawat-close').onclick=function(){{s.classList.add('hide')}};setTimeout(function(){{s.classList.add('hide')}},12000);}})();</script>
<button type="button" class="totop" id="totop" aria-label="رجوع لأعلى">↑</button>
<script src="../theme.js?v=54" defer></script>
<script>(function(){{var t=document.getElementById('totop');if(!t)return;var f=function(){{t.classList.toggle('show',window.scrollY>500)}};window.addEventListener('scroll',f,{{passive:true}});t.onclick=function(){{window.scrollTo({{top:0,behavior:'smooth'}})}};f();}})();</script>
<footer class="sitefoot">
  <div class="wrap">
    <p>دليل أدوات الذكاء الاصطناعي المجانية — <span class="num">{total}</span> أداة في <span class="num">{ncat}</span> مجال.</p>
    <nav class="fnav" aria-label="روابط الموقع">
      <a href="workbench/">الورشة</a>
      <a href="../about.html">من نحن</a>
      <a href="../privacy.html">الخصوصية</a>
      <a href="../terms.html">الشروط</a>
      <a href="../contact.html">اتصل بنا</a>
    </nav>
  </div>
</footer>
</body>
</html>
"""

total_before = len(re.findall(r'<article class="card"', idx))
ncat = len(cats)

# كارتات الأقسام الموجودة (لاختيار البدائل)
per_cat = {}
for m in re.finditer(r'<article class="card"([^>]*)>.*?<h3><a href="tools/([^"]+)\.html">([^<]+)</a></h3><span class="en">([^<]*)</span>.*?<p class="desc">([^<]*)</p>', idx, re.S):
    a = m.group(1)
    cid = re.search(r'data-cats="([a-z-]+)"', a)
    if not cid: continue
    per_cat.setdefault(cid.group(1), []).append((m.group(3), m.group(4), m.group(2), m.group(5)))

added, skipped = [], []
for t in BATCH:
    tid = t['id']
    if tid in existing_ids:
        skipped.append((tid, 'موجود بنفس الـid')); continue
    if t['ar'] in existing_names:
        skipped.append((tid, 'موجود بنفس الاسم العربي')); continue
    if t['url'].rstrip('/').lower() in existing_urls:
        skipped.append((tid, 'نفس اللينك موجود')); continue
    if t['en'].strip().lower() in existing_en:
        skipped.append((tid, 'نفس الاسم موجود')); continue
    if dom(t['url']) in {dom(u) for u in existing_urls}:
        skipped.append((tid, 'نفس الأداة بنفس الدومين')); continue
    cid = t['cat']
    if cid not in cats or not cats[cid]['section']:
        skipped.append((tid, 'قسم غير معروف: %s' % cid)); continue
    added.append(t)

# 1) صفحات الأدوات
for t in added:
    faq = ''.join("<div class='faq'><h3>%s</h3><p>%s</p></div>" % (q, a) for q, a in t.get('faq', []))
    faq = faq.replace("<div class='faq'><div class='faq'>", "<div class='faq'>")
    alts = ''
    for (an, aen, aid, ad) in per_cat.get(t['cat'], [])[:3]:
        alts += '<a href="%s.html"><b>%s</b><span>%s · %s</span></a>' % (aid, an, aen, ad)
    body = PAGE.format(
        id=t['id'], ar=t['ar'], en=t['en'], url=t['url'], desc=t['desc'], limits=t['limits'],
        section=cats[t['cat']]['section'], catlabel=cats[t['cat']]['label'],
        initial=firstletter(t['ar']), free=t['free'], badge=BADGE[t['free']],
        ci=t.get('ci', 'نص'), co=t.get('co', 'نص'), plat=t.get('plat', 'ويب من المتصفح'),
        faqhtml=faq, alts=alts, total=total_before + len(added), ncat=ncat)
    wr('tools/%s.html' % t['id'], body)

# 2) كارتات الرئيسية
newcards = {}
for t in added:
    cat = t['cat']
    newcards.setdefault(cat, []).append(t)
for cat, items in newcards.items():
    m = re.search(r'(<section class="group" data-cat="%s"><h2>[^<]+?\s*<span class="n">)(\d+)(</span></h2><div class="grid">)' % re.escape(cat), idx)
    if not m:
        print('!! section not found', cat); continue
    order = cats[cat]['order'] or '0'
    cards = ''
    for t in items:
        cards += ('<article class="card" data-i="%d" data-order="%s" data-cats="%s" data-free="%s" data-ar="en" data-name="%s" '
                  'data-search="%s %s %s %s %s" data-id="%s">'
                  '<div class="card-top"><div class="logo" aria-hidden="true"><span class="mono">%s</span></div>'
                  '<div class="names"><h3><a href="tools/%s.html">%s</a></h3><span class="en">%s</span></div>'
                  '<button class="fav" type="button" aria-pressed="false" aria-label="أضف إلى المفضلة" title="المفضلة">&#9734;</button>'
                  '<span class="badge %s">%s</span></div><p class="desc">%s</p>'
                  '<p class="limits"><b>حدود الفري:</b> %s</p>'
                  '<div class="meta-row"><span class="added">أُضيفت ديسمبر 2026</span></div>'
                  '<div class="card-foot"><a class="go" href="tools/%s.html">التفاصيل</a></div></article>') % (
            1000 + len(added) + len(cards), order, cat, t['free'], t['ar'],
            t['ar'], t['en'], t['desc'], t['limits'], cats[cat]['label'], t['id'],
            firstletter(t['ar']), t['id'], t['ar'], t['en'], t['free'], BADGE[t['free']],
            t['desc'], t['limits'], t['id'])
    idx = idx[:m.end()] + cards + idx[m.end():]
    # تحديث عدد القسم
    s2 = re.search(r'<section class="group" data-cat="%s"><h2>[^<]+?\s*<span class="n">(\d+)</span>' % re.escape(cat), idx)
    seg = idx[s2.start():idx.find('</section>', s2.start())]
    n = len(re.findall(r'<article class="card"', seg))
    idx = idx[:s2.start()] + idx[s2.start():s2.end()].replace('<span class="n">%s</span>' % s2.group(1), '<span class="n">%d</span>' % n) + idx[s2.end():]
wr('index.html', idx)
total_after = len(re.findall(r'<article class="card"', idx))

# 3) صفحات الأقسام
for cat, items in newcards.items():
    p = 'sections/%s.html' % cats[cat]['section']
    if not os.path.exists(p):
        print('!! section page missing', p); continue
    s = rd(p)
    if '<ul class="seclist">' in s:
        for t in items:
            li = "<li><b><a href='../tools/%s.html'>%s</a></b><small>%s</small><p>%s: %s</p><span class='tg'>%s</span></li>" % (
                t['id'], t['ar'], t['en'], t['ar'], t['desc'], BADGE[t['free']])
            m = re.search(r'(<ul class="seclist">)(.*?)(</ul>)', s, re.S)
            lis = re.findall(r'<li>.*?</li>', m.group(2), re.S) + [li]
            lis.sort(key=lambda x: re.search(r'>([^<]+)</a>', x).group(1))
            s = s[:m.start()] + m.group(1) + '\n' + '\n'.join(lis) + '\n  ' + m.group(3) + s[m.end():]
        n = len(re.findall(r'<li>', re.search(r'<ul class="seclist">(.*?)</ul>', s, re.S).group(1)))
    else:
        # صفحات الأقسام بقت بنفس كارت الدليل
        for t in items:
            card = ('<article class="card" data-cats="%s" data-free="%s" data-ar="en" data-name="%s" '
                    'data-search="%s %s %s %s %s" data-id="%s">'
                    '<div class="card-top"><div class="logo" aria-hidden="true"><span class="mono">%s</span></div>'
                    '<div class="names"><h3><a href="../tools/%s.html">%s</a></h3><span class="en">%s</span></div>'
                    '<span class="badge %s">%s</span></div><p class="desc">%s</p>'
                    '<p class="limits"><b>حدود الفري:</b> %s</p>'
                    '<div class="card-foot"><a class="go" href="../tools/%s.html">التفاصيل</a></div></article>') % (
                t['cat'], t['free'], t['ar'], t['ar'], t['en'], t['desc'], t['limits'],
                cats[t['cat']]['label'], t['id'], t['ar'][:1], t['id'], t['ar'], t['en'],
                t['free'], BADGE[t['free']], t['desc'], t['limits'], t['id'])
            k = s.find('<div class="grid">')
            if k < 0:
                print('!! section grid missing', p); break
            s = s[:k+len('<div class="grid">')] + card + s[k+len('<div class="grid">'):]
        n = len(re.findall(r'<article class="card"', s))
    s = re.sub(r'\(\d+ أداة\)', '(%d أداة)' % n, s)
    s = re.sub(r'<p class="sub">\d+ أداة', '<p class="sub">%d أداة' % n, s)
    wr(p, s)

# 4) فهرس الأدوات tools/index.html
s = rd('tools/index.html')
for t in added:
    li = "<li><a href='%s.html'>%s</a> <small>%s</small></li>" % (t['id'], t['ar'], t['en'])
    m = re.search(r'<ul class="toolindex">(.*?)</ul>', s, re.S)
    lis = re.findall(r'<li>.*?</li>', m.group(1), re.S) + [li]
    lis.sort(key=lambda x: re.search(r'>([^<]+)</a>', x).group(1))
    s = s[:m.start()] + '<ul class="toolindex">' + ''.join(lis) + '</ul>' + s[m.end():]
s = re.sub(r'كل الأدوات \(\d+ أداة\)', 'كل الأدوات (%d أداة)' % total_after, s)
wr('tools/index.html', s)

# 5) sitemap
s = rd('sitemap.xml')
urls = re.findall(r'<url>.*?</url>', s, re.S)
for t in added:
    urls.append('<url><loc>https://ai-arabic-tools.pages.dev/tools/%s.html</loc><lastmod>%s</lastmod></url>' % (t['id'], DATE))
urls.sort(key=lambda x: re.search(r'<loc>([^<]+)</loc>', x).group(1))
s = s[:s.find('<url>')] + '\n'.join(urls) + '\n</urlset>\n'
wr('sitemap.xml', s)

print('added %d, skipped %d' % (len(added), len(skipped)))
for k, r in skipped: print('  skip', k, r)
print('tools total: %d -> %d' % (total_before, total_after))
