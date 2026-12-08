#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني /start.html (موجّه المهام + ١٢ مهمة شائعة) و /vs/jellykit.html
كل الأرقام بتتحسب من بيانات الموقع نفسها وقت البناء."""
import io, json, os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def rd(p): return io.open(p, encoding='utf-8').read()
def wr(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    io.open(p, 'w', encoding='utf-8').write(s)

idx = rd('index.html')
TOOLS = len(re.findall(r'<article class="card"', idx))
CATS = len(re.findall(r'<section class="group" data-cat=', idx))
STUDIO = len(re.findall(r'class="tile"', rd('studio/index.html')))
LIB = json.load(io.open('preview/data/library.json', encoding='utf-8'))['total']
ALL = TOOLS + LIB + STUDIO
INPAGE = LIB + STUDIO
SI = {it['u']: it for it in json.load(io.open('data/search-index.json', encoding='utf-8'))['items']}
TASKS = json.load(io.open('data/tasks.json', encoding='utf-8'))
ICONS = {os.path.basename(x)[:-5] for x in os.listdir('assets/tool-icons') if x.endswith('.webp')}

def info(url):
    it = SI.get(url) or {}
    name = it.get('t') or ''
    desc = it.get('d') or ''
    if not name:
        try:
            h = rd(url)
            m = re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S)
            name = re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else url
            m = re.search(r'<meta name="description" content="([^"]*)"', h)
            desc = (m.group(1)[:110] + '…') if m else ''
        except Exception:
            name = url
    return name, desc

def slug_of(u):
    return u.split('/')[-1].replace('.html', '')

def icon_html(u, cls='ci', size=34):
    s = slug_of(u)
    if s in ICONS:
        rel = ('../assets/tool-icons/%s.webp' % s) if u.startswith('tools/') or u.startswith('studio/') else ('assets/tool-icons/%s.webp' % s)
        return '<img class="%s" src="%s" alt="" width="%d" height="%d" loading="lazy" decoding="async">' % (cls, rel, size, size)
    return ''

HEAD = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://ai-arabic-tools.pages.dev/{canon}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="دليل أدوات الذكاء الاصطناعي المجانية">
<meta property="og:image" content="https://ai-arabic-tools.pages.dev/og.png">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/fonts/cairo.css">
<link rel="stylesheet" href="{rel}theme.css?v=64">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0b0b0c">
<style>
*{{box-sizing:border-box}}body{{margin:0;font-family:'Cairo','Segoe UI',Tahoma,sans-serif;background:var(--bg);color:var(--ink);line-height:1.8}}
.wrap{{max-width:960px;margin:0 auto;padding:22px 18px 70px}}
a{{color:var(--accent);text-decoration:none}}
.top{{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;font-size:14px;flex-wrap:wrap}}
.top a{{color:var(--muted)}}
.crumb{{color:var(--muted);font-size:13px;margin-bottom:6px}}
h1{{font-size:clamp(24px,4.4vw,34px);margin:6px 0 6px;line-height:1.35}}
.sub{{color:var(--muted);margin:0 0 22px;font-size:16px}}
.card{{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:14px}}
.btn{{display:inline-flex;align-items:center;gap:8px;background:var(--accent);color:#0b0b0c;font-weight:800;padding:11px 18px;border-radius:12px;font-size:15px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}}
.tcard{{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:15px;display:flex;flex-direction:column;gap:8px}}
.tcard h3{{margin:0;font-size:16.5px}}
.tcard p{{margin:0;color:var(--muted);font-size:14px}}
.tcard .go{{margin-top:auto;display:inline-flex;align-items:center;gap:7px;font-weight:700;font-size:14px}}
.tools{{display:flex;flex-wrap:wrap;gap:6px;font-size:13px}}
.tools a{{border:1px solid var(--line);border-radius:999px;padding:4px 10px;color:var(--ink)}}
.num{{font-variant-numeric:tabular-nums}}
</style>
</head>
<body>
<main class="wrap">
  <div class="top">
    <a class="brandlink" href="{rel}index.html" aria-label="الرئيسية"><img src="/assets/logo/logo-a.svg" alt="" width="34" height="34"></a>
    <a href="{rel}index.html">← الرئيسية</a><a href="{rel}start.html">ابدأ من هنا</a><a href="{rel}tools/">فهرس الأدوات</a><a href="{rel}studio/index.html">أدوات المتصفح</a><a href="{rel}vs/other-sites.html">الفرق بينّا وبين المواقع التانية</a>
  </div>
'''

FOOT = '''  <footer style="margin-top:34px;color:var(--muted);font-size:13.5px">
    <p>دليل أدوات الذكاء الاصطناعي المجانية — <span class="num">{tools}</span> أداة في <span class="num">{cats}</span> مجال.</p>
  </footer>
</main>
<script src="{rel}theme.js?v=58" defer></script>
</body>
</html>
'''

# ---------- start.html ----------
router_tasks = []
for t in TASKS:
    tools = []
    for u in t['tools'][:4]:
        n, d = info(u)
        tools.append({'u': u, 'n': n, 'd': d, 'ic': icon_html(u) != ''})
    router_tasks.append({'id': t['id'], 'title': t['title'], 'hint': t['hint'], 'kw': t['kw'], 'tools': tools})

cards = ''
for t in TASKS:
    n0, d0 = info(t['tools'][0])
    others = ''.join('<a href="%s">%s</a>' % (u, html.escape(info(u)[0])) for u in t['tools'][1:3])
    cards += ('<article class="tcard"><h3>%s</h3><p>%s</p>'
              '<a class="go" href="%s">افتح: %s ↗</a>%s</article>') % (
        html.escape(t['title']), html.escape(t['hint']), t['tools'][0], html.escape(n0),
        ('<div class="tools">%s</div>' % others) if others else '')

start = HEAD.format(title='ابدأ من هنا — قول إيه اللي عايز تعمله',
                    desc='اكتب مهمتك بالعامية، والموقع يطلعلك الأدوات المناسبة من %d أداة عربية مجانية.' % TOOLS,
                    canon='start.html', rel='') + '''
  <h1>ابدأ من هنا</h1>
  <p class="sub">اكتب اللي عايز تعمله بجملتك العادية، وإحنا نطلعلك ٣–٥ أدوات مرتبة تفتحها على طول. كل ده بقواعد محلية جوه الصفحة، مفيش أي إرسال لأي سيرفر.</p>

  <form class="card" id="taskform" autocomplete="off">
    <label for="task" style="font-weight:700;display:block;margin-bottom:8px">عايز تعمل إيه؟</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <input id="task" name="task" type="search" placeholder="مثال: عايز أصغر صورة وأحولها PDF" style="flex:1 1 260px;min-height:46px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-family:inherit;font-size:15px">
      <button class="btn" type="submit">اقترح أدوات</button>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px" id="samples">
      <button type="button" class="tools" data-q="عايز أصغر صورة وأحولها PDF" style="border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 12px;font-family:inherit;font-size:13px;cursor:pointer">أصغّر صورة وأحولها PDF</button>
      <button type="button" class="tools" data-q="أشيل خلفية صورة" style="border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 12px;font-family:inherit;font-size:13px;cursor:pointer">أشيل خلفية صورة</button>
      <button type="button" class="tools" data-q="أفرغ فيديو لنص" style="border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 12px;font-family:inherit;font-size:13px;cursor:pointer">أفرّغ فيديو لنص</button>
      <button type="button" class="tools" data-q="ألخص مقال طويل" style="border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 12px;font-family:inherit;font-size:13px;cursor:pointer">ألخّص مقال طويل</button>
      <button type="button" class="tools" data-q="أعمل سيرة ذاتية" style="border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:6px 12px;font-family:inherit;font-size:13px;cursor:pointer">أعمل سيرة ذاتية</button>
    </div>
  </form>

  <div id="res" aria-live="polite"></div>

  <h2 style="font-size:19px;margin:26px 0 12px">١٢ مهمة شائعة</h2>
  <div class="grid">''' + cards + '''</div>
''' + FOOT.format(tools=TOOLS, cats=CATS, rel='')

router_js = '''
<script>
(function(){
  var T = ''' + json.dumps(router_tasks, ensure_ascii=False) + ''';
  var res = document.getElementById('res');
  var form = document.getElementById('taskform');
  var inp = document.getElementById('task');
  function norm(s){
    s = (s||'').toString();
    s = s.replace(/[\\u064B-\\u0652\\u0670\\u0640]/g,'');
    s = s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
    s = s.replace(/[\\u061F\\u060C\\u061B.,!؟\\-—_:;()\\[\\]"']/g,' ');
    return s.replace(/\\s+/g,' ').trim().toLowerCase();
  }
  function editDist(a,b){
    if (Math.abs(a.length-b.length)>2) return 9;
    var m=a.length,n=b.length,d=[],i,j;
    for(i=0;i<=m;i++){d[i]=[i];}
    for(j=0;j<=n;j++){d[0][j]=j;}
    for(i=1;i<=m;i++){for(j=1;j<=n;j++){
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    }}
    return d[m][n];
  }
  function hit(text, word){
    if(!word) return false;
    if(text.indexOf(word)>=0) return true;
    var w = word.split(' ');
    for(var i=0;i<w.length;i++){
      if(w[i].length<3) continue;
      var parts = text.split(' ');
      for(var j=0;j<parts.length;j++){
        if(parts[j].length>=3 && editDist(parts[j], w[i])<=1) return true;
      }
    }
    return false;
  }
  function scoreTask(text, t){
    var s = 0, groups = 0;
    (t.kw||[]).forEach(function(g){
      var got = g.some(function(w){ return hit(text, norm(w)); });
      if(got){ s += 1; groups += 1; }
    });
    if(groups >= 2) s += 2;           // مهمة واضحة: كلمتين من مجموعتين
    return s;
  }
  function run(q){
    var text = norm(q);
    if(!text){ res.innerHTML = ''; return; }
    var scored = T.map(function(t){ return {t:t, s:scoreTask(text,t)}; })
                  .filter(function(x){ return x.s > 0; })
                  .sort(function(a,b){ return b.s - a.s; });
    if(!scored.length){
      res.innerHTML = '<div class="card"><p style="margin:0 0 10px">مش لاقي مهمة مطابقة لسه. جرّب صيغة زي «أشيل خلفية صورة» أو «أحوّل صور لـPDF»، أو استعمل البحث في الموقع.</p><a class="btn" href="index.html">ابحث في كل الأدوات</a></div>';
      return;
    }
    var out = [];
    scored[0].t.tools.forEach(function(tl){
      if(out.length>=5) return;
      out.push({tl:tl, why:scored[0].t.title});
    });
    var h = '<h2 style="font-size:18px;margin:22px 0 10px">أنسب ' + out.length + ' أدوات لمهمتك</h2><div style="display:grid;gap:10px">';
    out.forEach(function(o){
      var tl = o.tl;
      h += '<div class="rrow" style="display:flex;gap:12px;align-items:center;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px">'
        + '<div style="flex:0 0 auto">' + (tl.ic ? '<img class="ci" src="' + (tl.u.indexOf('studio/')===0?'':'') + 'assets/tool-icons/' + tl.u.split('/').pop().replace('.html','') + '.webp" alt="" width="34" height="34" loading="lazy" decoding="async" style="width:34px;height:34px;border-radius:10px;object-fit:contain;background:#fff;padding:3px">' : '') + '</div>'
        + '<div style="flex:1 1 auto;min-width:0"><b style="display:block">' + tl.n + '</b><small style="color:var(--muted)">' + (tl.d||'') + '</small></div>'
        + '<a class="btn" href="' + tl.u + '">افتح</a></div>';
    });
    h += '</div><p style="color:var(--muted);font-size:13.5px;margin-top:10px">الاقتراحات جاية من قواعد محلية على بيانات الموقع، مفيش أي إرسال لأي سيرفر.</p>';
    res.innerHTML = h;
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); run(inp.value); });
  inp.addEventListener('input', function(){ if(inp.value.trim().length>2) run(inp.value); });
  Array.prototype.forEach.call(document.querySelectorAll('#samples button'), function(b){
    b.addEventListener('click', function(){ inp.value = b.getAttribute('data-q'); run(inp.value); });
  });
  var q = new URLSearchParams(location.search).get('q');
  if(q){ inp.value = q; run(q); }
})();
</script>
'''
wr('start.html', start + router_js)

# ---------- vs/other-sites ----------
rows = [
    ('عدد الأدوات في الدليل', TOOLS, 'أداة خارجية مشروحة بالعربي، كل واحدة بصفحة فيها حدود الخطة المجانية'),
    ('أدوات بتشتغل جوه المتصفح', LIB, 'مكتبة عربية بتشتغل على جهازك، والملف بيتعالج في المتصفح' ),
    ('أدوات في الاستوديو', STUDIO, 'أدوات سريعة جوه الصفحة'),
    ('إجمالي الأدوات المتاحة', ALL, 'الدليل + المكتبة + الاستوديو'),
    ('عدد المجالات', CATS, 'تصنيفات في الفلتر، وكل قسم بصفحة'),
    ('واجهة عربية كاملة', None, 'RTL في كل الصفحات + بحث عربي + شرح عربي لكل أداة'),
    ('طلبات خارجية وقت التشغيل', 0, 'الخطوط والمكتبات مستضافة على الموقع نفسه'),
    ('شغل بدون إنترنت', None, 'أدوات المتصفح بتشتغل أوفلاين بعد أول زيارة'),
    ('تسجيل مطلوب', None, 'مفيش حساب ولا تسجيل ولا كود تفعيل'),
    ('فلوس', None, 'مفيش أسعار ولا اشتراكات على الموقع'),
]
def cell(v):
    if v is None:
        return '<span style="color:var(--accent);font-weight:700">أيوه</span>'
    return '<b class="num">%s</b>' % v

trs = ''.join('<tr><th scope="row">%s<div class="note">%s</div></th><td>%s</td></tr>' % (
    html.escape(label), html.escape(note), cell(v)) for label, v, note in rows)

page = HEAD.format(title='الفرق بينّا وبين المواقع التانية — أرقام موقعنا',
                   desc='أرقام موقعنا كاملة ومولّدة من بياناته: %d أداة خارجية و%d أداة بتشتغل جوه المتصفح، صفر طلبات خارجية.' % (TOOLS, LIB),
                   canon='vs/other-sites.html', rel='../') + """
  <h1>الفرق بينّا وبين المواقع التانية</h1>
  <p class="sub">مش بنقارن بأسماء ولا بأرقام حد تاني. دي أرقام موقعنا كلها، محسوبة من بيانات الموقع نفسها وقت البناء، وبتقول الفرق في طريقة الشغل.</p>
  <style>
    table.facts{width:100%;border-collapse:collapse;background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}
    table.facts th,table.facts td{padding:13px 14px;border-bottom:1px solid var(--line);text-align:start;vertical-align:top;font-size:14.5px}
    table.facts thead th{background:rgba(255,255,255,.03);font-size:13px;color:var(--muted)}
    table.facts tr:last-child th,table.facts tr:last-child td{border-bottom:0}
    table.facts .note{color:var(--muted);font-size:12.5px;font-weight:400;margin-top:3px}
  </style>
  <table class="facts">
    <thead><tr><th>البند</th><th>عندنا</th></tr></thead>
    <tbody>""" + trs + """</tbody>
  </table>
  <div class="card" style="margin-top:16px"><h2 style="font-size:15px;margin:0 0 8px">إيه اللي بيفرق فعلاً</h2>
  <p style="margin:0 0 8px">معظم المواقع اللي بتجمع أدوات AI بتوديك لموقع تاني وتطلب منك تسجّل. عندنا جزء كبير من الشغل بيحصل جوه الصفحة نفسها: صور، PDF، OCR، تحويل كلام، وحسابات. الملف مش بيترفع لأي سيرفر، والشغل بيكمل لو النت قطع بعد ما الصفحة تفتح.</p>
  <p style="margin:0">والأرقام فوق مش مكتوبة بالإيد: كل عدّاد بيتولد وقت البناء من عدد الأدوات الفعلي في الموقع.</p></div>
  <p style="margin-top:18px"><a class="btn" href="../start.html">ابدأ من هنا</a></p>
""" + FOOT.format(tools=TOOLS, cats=CATS, rel='../')
wr('vs/other-sites.html', page)
if os.path.exists('vs/jellykit.html'):
    os.remove('vs/jellykit.html')
print('start.html + vs/other-sites.html | tools=%d cats=%d lib=%d studio=%d all=%d inpage=%d' % (TOOLS, CATS, LIB, STUDIO, ALL, INPAGE))
