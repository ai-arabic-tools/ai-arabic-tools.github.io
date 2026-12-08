# -*- coding: utf-8 -*-
"""يبني data/search-index.json من كروت الصفحة الرئيسية + أدوات الاستوديو + المهام والمقارنات والوصفات."""
import glob, io, json, os, re
from collections import Counter, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def clean_url(s):
    """يشيل .html من الروابط عشان مايبقاش فيه تحويل 308 (Pages بيخدم المسارات بدون امتداد)."""
    if not isinstance(s, str):
        return s
    if s.endswith('/index.html'):
        return s[:-len('index.html')]
    if s.endswith('.html'):
        return s[:-5]
    return s

items = []
html = io.open('index.html', encoding='utf-8').read()

# أسماء المجالات من عناوين السكاشن
cat_names = OrderedDict()
for m in re.finditer(r'<section class="group" data-cat="([a-z-]+)"><h2>([^<]+)', html):
    cat_names[m.group(1)] = m.group(2).strip()

for m in re.finditer(r'<article class="card"([^>]*)>(.*?)</article>', html, re.S):
    attrs = m.group(1)
    def a(name):
        mm = re.search(r'data-' + name + r'="([^"]*)"', attrs)
        return mm.group(1) if mm else ''
    name = a('name')
    if not name:
        continue
    tool_id = a('id')
    pm = re.search(r'<p[^>]*>(.*?)</p>', m.group(2), re.S)
    desc = re.sub(r'<[^>]+>', '', pm.group(1)).strip() if pm else ''
    items.append({'t': name, 'u': 'tools/%s' % tool_id if tool_id else '', 'k': 'أداة',
                  'c': a('cats'), 'id': tool_id, 's': a('search'), 'd': desc})

_studio_desc = {}
_studio_html = io.open('studio/index.html', encoding='utf-8').read()
for _m in re.finditer(r'<a class="tile" href="([a-z0-9-]+)"><b>(?:<span class="ticon"[^>]*>[^<]*</span>)?([^<]+)</b><span>([^<]*)</span>', _studio_html):
    _studio_desc[_m.group(1)] = _m.group(3).strip()

# أدوات الاستوديو من صفحة الاستوديو نفسها
studio = io.open('studio/index.html', encoding='utf-8').read()
for m in re.finditer('<a class="tile" href="([a-z0-9-]+)"><b>(?:<span class="ticon"[^>]*>[^<]*</span>)?([^<]+)</b><span>([^<]*)</span>', studio):
    items.append({'t': m.group(2).strip(), 'u': 'studio/' + m.group(1), 'k': 'أداة استوديو',
                  'c': 'studio', 'id': m.group(1), 'd': m.group(3).strip(),
                  's': m.group(2).strip() + ' ' + m.group(3).strip() + ' أداة داخل الصفحة'})

# صفحات «بديل X»
for f in sorted(glob.glob('alternatives/*.html')):
    is_hub = f.endswith('index.html')
    h = io.open(f, encoding='utf-8').read()
    t = re.search(r'<title>([^<|]+)', h)
    d = re.search(r'<meta name="description" content="([^"]*)"', h)
    if not t:
        continue
    name = t.group(1).strip()
    items.append({'t': name, 'u': clean_url(f), 'k': 'صفحة بدائل' if is_hub else 'بديل', 'c': 'extra', 'id': clean_url(f),
                  's': name + ' ' + (d.group(1).strip() if d else '') + ' بديل بدائل alternatives'})

try:
    extra = json.load(io.open('data/search-extra.json', encoding='utf-8'))
    for x in extra.get('items', []):
        items.append({'t': x.get('title', ''), 'u': clean_url(x.get('url', '')), 'k': x.get('kind', ''), 'd': x.get('desc', ''),
                      'c': 'extra', 'id': clean_url(x.get('url', '')),
                      's': (x.get('title', '') + ' ' + x.get('desc', '') + ' ' + (x.get('kw') or ''))})
except Exception as e:
    print('warn: search-extra', e)


# البوتات
try:
    tb = json.load(io.open('data/telegram-bots.json', encoding='utf-8'))
    for b in tb.get('bots', []):
        items.append({'t': b['name'], 'u': 'bots#' + b['id'], 'k': 'بوت تيليجرام', 'c': 'bots', 'd': b['desc'],
                      'id': 'bot-' + b['id'], 's': b['name'] + ' ' + (b.get('name_en') or '') + ' ' + b['desc'] + ' ' + b['group']})
except Exception as e:
    print('warn: telegram-bots', e)


# أدوات المكتبة (فرع library) — بتظهر في الفهرس أول ما preview/data/library.json يوصل main
try:
    lib_path = 'preview/data/library.json'
    if os.path.exists(lib_path):
        lib = json.load(io.open(lib_path, encoding='utf-8'))
        arr = lib.get('tools') if isinstance(lib, dict) else lib
        for t in (arr or []):
            if not isinstance(t, dict):
                continue
            name = t.get('name_ar') or t.get('name') or t.get('title') or ''
            url = t.get('url') or t.get('page') or ''
            if not name or not url:
                continue
            s_text = ' '.join(str(x) for x in [name, t.get('name') or '', t.get('desc') or '',
                                               t.get('kw') or '', t.get('cat_label') or '',
                                               t.get('cat') or ''])
            items.append({'t': name, 'u': url, 'k': 'أداة مكتبة', 'c': 'library', 'd': t.get('desc', ''), 'g': t.get('cat_label', ''),
                          'id': t.get('slug') or url, 's': s_text})
except Exception as e:
    print('warn: library', e)

def dedupe_key(it):
    """مفتاح واحد لكل أداة: نفس الاسم = صف واحد، حتى لو الاستوديو والمكتبة عندهم نسختين.
    البوتات منفصلة عن الأدوات لأنها صفحات مختلفة."""
    k = it.get('k') or ''
    if k == 'بوت تيليجرام':
        return 'bot:' + (it.get('id') or it.get('t') or '')
    name = re.sub(r'\s+', ' ', (it.get('t') or '')).strip()
    return 'tool:' + name

_have_icons = set()
try:
    _have_icons = {os.path.basename(x)[:-5] for x in glob.glob('assets/tool-icons/*.webp')}
except Exception:
    pass

def _alive(u):
    """الرابط الداخلي لازم يبقى له ملف فعلًا وقت البناء — صفر 404 في البحث."""
    if not u or u.startswith('http') or u.startswith('mailto:'):
        return True
    return os.path.exists(u.split('#')[0])

seen, out = set(), []
_ids = set()
for it in items:
    key = dedupe_key(it)
    if not it['t'] or key in seen:
        continue
    if not _alive(it.get('u')):
        continue
    _i = it.get('id') or ''
    if _i:
        _base, _n = _i, 2
        while _i in _ids:
            _i = '%s-%d' % (_base, _n); _n += 1
        it['id'] = _i
        _ids.add(_i)
    seen.add(key)
    u = it.get('u') or ''
    mm = re.search(r'(?:tools/|tools/library/|studio/)([a-z0-9-]+?)(?:[.]html)?$', u)
    if mm and mm.group(1) in _have_icons:
        it['ic'] = 1
    out.append(it)

counts = Counter()
for it in out:
    for c in (it.get('c') or '').split(','):
        if c:
            counts[c] += 1
cats = [{'id': c, 'name': cat_names.get(c, c), 'n': n} for c, n in counts.most_common() if c not in ('extra', 'studio', 'bots', 'library')]

try:
    _lib = json.load(io.open('preview/data/library.json', encoding='utf-8'))
    tools_total = _lib.get('total') or len(_lib.get('tools', []))
except Exception:
    tools_total = sum(1 for it in out if it.get('k') in ('أداة', 'أداة مكتبة', 'أداة استوديو'))
data = {'count': len(out), 'cats': cats, 'tools_total': tools_total, 'items': out}
io.open('data/search-index.json', 'w', encoding='utf-8').write(
    json.dumps(data, ensure_ascii=False, separators=(',', ':')))
print('items:', len(out), '| cats:', len(cats))
print(cats[:4])

# مزامنة الأرقام المكتوبة في الصفحات مع الـregistry (عدد الأدوات والمجالات وأدوات الاستوديو)
import subprocess
subprocess.run(['python3', os.path.join('_scripts', 'sync-counts.py')], check=False)
