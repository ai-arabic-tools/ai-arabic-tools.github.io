#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد أدوات الاستوديو (اللي بتشتغل جوّه الصفحة). يكتب الصفحات ويضيف التايلز."""
import io, os, re, json, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
BATCH = json.load(io.open(sys.argv[2], encoding='utf-8')) if len(sys.argv) > 2 else None
os.chdir(ROOT)
SITE = 'https://ai-arabic-tools.pages.dev'
LANGS = ['ar', 'en', 'es', 'ru', 'tr', 'fr', 'nl', 'de']

HEAD = u'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | أداة بتشتغل جوّه المتصفح</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alt}
<meta property="og:type" content="article">
<meta property="og:site_name" content="دليل أدوات الذكاء الاصطناعي المجانية">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{site}/assets/og/og-2.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}/assets/og/og-2.png">
<link rel="stylesheet" href="/fonts/cairo.css">
<link rel="stylesheet" href="../theme.css?v=68">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0b0b0c">
<link rel="stylesheet" href="studio.css?v=8">
<style>
.tp-acts{{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}}
.tp-acts button{{padding:11px 18px;border-radius:12px;border:1px solid var(--accent);background:var(--accent);color:#14101f;font:700 15px/1 inherit;font-family:inherit;cursor:pointer}}
.tp-acts button.ghost{{background:transparent;color:inherit;border-color:var(--line-strong)}}
.tp-in{{width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);font:15px/1.9 inherit;font-family:inherit;resize:vertical}}
.tp-note{{color:var(--muted);font-size:13px;line-height:1.7;margin:10px 0 0}}
.tp-say{{margin:10px 0;font-size:14px;color:var(--accent);min-height:20px}}
.tp-lbl{{display:block;margin:6px 0 8px;font-size:13px;color:var(--muted)}}
.tp-grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0 16px}}
.tp-grid label{{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--muted)}}
.tp-grid input,.tp-grid select,.rowline input{{padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);font:15px/1 inherit;font-family:inherit}}
.tp-big{{display:flex;gap:14px;flex-wrap:wrap;margin:10px 0 4px}}
.tp-card{{flex:1 1 150px;background:var(--surface-2);border:1px solid var(--line);border-radius:14px;padding:12px 14px}}
.tp-card b{{display:block;font-size:13px;color:var(--muted);font-weight:600;margin-bottom:4px}}
.tp-card span{{font-size:20px;font-weight:800}}
.tp-next{{background:var(--accent-soft);border-color:var(--accent)}}
.tips{{margin:0;padding-inline-start:18px;line-height:2}}
.rowline{{display:grid;grid-template-columns:1fr 90px 70px 40px;gap:6px;margin-bottom:6px;align-items:center}}
.rowline input{{width:100%;box-sizing:border-box}}
.rowline button{{border:1px solid var(--line);background:transparent;color:inherit;border-radius:8px;cursor:pointer;font-family:inherit;height:38px}}
@media(max-width:520px){{.rowline{{grid-template-columns:1fr 76px 56px 34px;gap:4px}}}}
</style>
<link rel="stylesheet" href="/assets/css/jelly-site.css?v=18">
<link rel="stylesheet" href="/assets/css/tool-shell.css?v=1">
<script src="../theme.js?v=63" defer></script>
{scripts}
</head>
<body>
<main class="wrap studio">
  <nav class="sitenav">
    <a class="brandlink" href="../" aria-label="الرئيسية"><img class="brandmark" src="/assets/logo/logo-a.svg" alt="" width="34" height="34"></a>
    <a href="../">كل الأدوات</a>
    <a href="./">أدوات المتصفح</a>
    <a href="../tools/">فهرس الأدوات</a>
  </nav>
  <h1>{name}</h1>
  <p class="studio-sub">{sub}</p>

  <section class="pane">
    <div class="tp-grid" id="flds">
{fields}
    </div>
{acts}
    <p class="tp-say" id="say"></p>
    <div class="tp-big" id="res"></div>
    <div id="extra"></div>
  </section>

  <section class="pane">
    <h2>{how}</h2>
    <ul class="tips">
{tips}
    </ul>
  </section>

  <p class="tp-note">كل الحساب جوّه المتصفح — مفيش أي بيانات بتطلع من جهازك، ومفيش تسجيل ولا رفع ملفات.</p>
</main>
<script>
/* {slug} — أداة جوّه المتصفح. ممنوع أي طلب خارجي. */
(function(){{
'use strict';
function $(i){{return document.getElementById(i)}}
function n(i){{var e=$(i);var x=e?parseFloat(e.value):NaN;return isFinite(x)?x:NaN}}
function money(x,d){{if(!isFinite(x))return '—';return x.toLocaleString('en-US',{{minimumFractionDigits:(d||0),maximumFractionDigits:(d===0?0:2)}})}}
function say(t){{var s=$('say');if(s)s.textContent=t||''}}
function card(k,val,cls){{return '<div class="tp-card'+(cls?' '+cls:'')+'"><b>'+k+'</b><span class="num">'+val+'</span></div>'}}
function res(h){{$('res').innerHTML=h}}
function dl(blob,name){{var a=document.createElement('a');a.href=(blob instanceof Blob)?URL.createObjectURL(blob):blob;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){{if(a.href.indexOf('blob:')===0)URL.revokeObjectURL(a.href)}},3000)}}
function loadImg(file,cb){{var r=new FileReader();r.onload=function(){{var im=new Image();im.onload=function(){{cb(im)}};im.src=r.result}};r.readAsDataURL(file)}}
function canvasOf(w,h){{var c=document.createElement('canvas');c.width=w;c.height=h;return c}}
{js}
function bind(){{
  if(typeof NO_LIVE==='undefined' || !NO_LIVE){{
    document.addEventListener('input',run);
    document.addEventListener('change',run);
  }}
  var g=$('go');if(g)g.onclick=run;
  var r=$('rs');if(r)r.onclick=function(){{Array.prototype.forEach.call(document.querySelectorAll('#flds input,#flds select'),function(e){{if(e.type==='checkbox'){{e.checked=e.defaultChecked}}else{{e.value=e.defaultValue}}}});if(typeof resetExtra==='function')resetExtra();run();}};
  run();
}}
bind();
}})();
</script>
<script src="../i18n.js?v=6" defer></script>
<script src="/assets/js/tool-shell.js?v=1" defer></script>
</body>
</html>
'''


def alts(url):
    out = []
    for c in LANGS:
        href = url if c == 'ar' else url + ('&' if '?' in url else '?') + 'lang=' + c
        out.append('<link rel="alternate" hreflang="%s" href="%s">' % (c, href))
    out.append('<link rel="alternate" hreflang="x-default" href="%s">' % url)
    return '\n'.join(out)


def build(t):
    url = '%s/studio/%s' % (SITE, t['slug'])
    fields = '\n'.join('      ' + f.strip() for f in t['fields'])
    tips = '\n'.join('      <li>%s</li>' % x for x in t['tips'])
    html = HEAD.format(title=t['name'], desc=t['desc'], url=url, alt=alts(url), site=SITE,
                       name=t['name'], sub=t['sub'], fields=fields, tips=tips,
                       slug=t['slug'], js=t['js'], how=t.get('how', 'إزاي بتتحسب'),
                       acts=('' if t.get('acts') is False else
                             '<div class="tp-acts"><button id="go" type="button">%s</button>'
                             '<button id="rs" type="button" class="ghost">تصفير</button></div>'
                             % t.get('act', 'احسب')),
                       scripts='\n'.join('<script src="%s"></script>' % s for s in t.get('scripts', [])))
    io.open('studio/%s.html' % t['slug'], 'w', encoding='utf-8').write(html)
    return url


def add_tiles(tools):
    idx = io.open('studio/index.html', encoding='utf-8').read()
    have = set(re.findall(r'<a class="tile" href="([a-z0-9-]+)"', idx))
    new = []
    for t in tools:
        if t['slug'] in have:
            continue
        new.append('      <a class="tile" href="%s"><b><span class="ticon" aria-hidden="true">%s</span>%s</b><span>%s</span></a>'
                   % (t['slug'], t['icon'], t['name'], t['tile']))
    if not new:
        return 0
    i = idx.rfind('  </section>')
    idx = idx[:i] + '\n'.join(new) + '\n' + idx[i:]
    io.open('studio/index.html', 'w', encoding='utf-8').write(idx)
    return len(new)


def add_sitemap(tools):
    sm = io.open('sitemap.xml', encoding='utf-8').read()
    add = []
    for t in tools:
        loc = '%s/studio/%s' % (SITE, t['slug'])
        if loc in sm:
            continue
        add.append('  <url><loc>%s</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>' % loc)
    if not add:
        return 0
    sm = sm.replace('</urlset>', '\n'.join(add) + '\n</urlset>')
    io.open('sitemap.xml', 'w', encoding='utf-8').write(sm)
    return len(add)


if __name__ == '__main__':
    if not BATCH:
        print('usage: gen-studio.py <root> <batch.json>')
        sys.exit(1)
    for t in BATCH:
        build(t)
    print('pages:', len(BATCH), '| tiles added:', add_tiles(BATCH), '| sitemap added:', add_sitemap(BATCH))
