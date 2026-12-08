# -*- coding: utf-8 -*-
"""يبني data/search-index.json من كروت الصفحة الرئيسية + أدوات الاستوديو + المهام والمقارنات والوصفات."""
import io, json, os, re
from collections import Counter, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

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
    items.append({'t': name, 'u': 'tools/%s.html' % tool_id if tool_id else '', 'k': 'أداة',
                  'c': a('cats'), 'id': tool_id, 's': a('search')})

for m in re.finditer(r'<a class="jpill[^"]*" href="(studio/#[a-z0-9-]+)">(?:<span class="jd"></span>)?([^<]+)</a>', html):
    items.append({'t': m.group(2).strip(), 'u': m.group(1), 'k': 'أداة استوديو',
                  'c': 'studio', 'id': m.group(1).split('#')[-1],
                  's': m.group(2).strip() + ' أداة داخل الصفحة studio'})

# أدوات الاستوديو من صفحة الاستوديو نفسها
studio = io.open('studio/index.html', encoding='utf-8').read()
for m in re.finditer('<a class="tile" href="([a-z0-9-]+[.]html)"><b>(?:<span class="ticon"[^>]*>[^<]*</span>)?([^<]+)</b><span>([^<]*)</span>', studio):
    items.append({'t': m.group(2).strip(), 'u': 'studio/' + m.group(1), 'k': 'أداة استوديو',
                  'c': 'studio', 'id': m.group(1), 's': m.group(2).strip() + ' ' + m.group(3).strip() + ' أداة داخل الصفحة'})

try:
    extra = json.load(io.open('data/search-extra.json', encoding='utf-8'))
    for x in extra.get('items', []):
        items.append({'t': x.get('title', ''), 'u': x.get('url', ''), 'k': x.get('kind', ''),
                      'c': 'extra', 'id': x.get('url', ''),
                      's': (x.get('title', '') + ' ' + x.get('desc', '') + ' ' + (x.get('kw') or ''))})
except Exception as e:
    print('warn: search-extra', e)


# البوتات
try:
    tb = json.load(io.open('data/telegram-bots.json', encoding='utf-8'))
    for b in tb.get('bots', []):
        items.append({'t': b['name'], 'u': 'bots.html#' + b['id'], 'k': 'بوت تيليجرام', 'c': 'bots',
                      'id': b['id'], 's': b['name'] + ' ' + (b.get('name_en') or '') + ' ' + b['desc'] + ' ' + b['group']})
except Exception as e:
    print('warn: telegram-bots', e)


# أدوات المكتبة (فرع library) — بتظهر في الفهرس أول ما preview/data/library.json يوصل main
try:
    lib_path = 'preview/data/library.json'
    if os.path.exists(lib_path):
        lib = json.load(io.open(lib_path, encoding='utf-8'))
        if isinstance(lib, list):
            arr = lib
        else:
            arr = lib.get('tools') or lib.get('items') or lib.get('library') or lib.get('data') or []
        for t in arr:
            if not isinstance(t, dict):
                continue
            name = t.get('name') or t.get('title') or t.get('ar') or ''
            tid = t.get('id') or t.get('slug') or ''
            url = t.get('url') or t.get('href') or t.get('path') or ('tools/%s.html' % tid if tid else '')
            if not name or not url:
                continue
            s_text = ' '.join([str(name), str(t.get('name_en') or t.get('en') or ''),
                               str(t.get('desc') or t.get('description') or ''),
                               str(t.get('group') or t.get('cat') or t.get('category') or '')])
            items.append({'t': name, 'u': url, 'k': 'أداة مكتبة',
                          'c': t.get('cats') or t.get('cat') or t.get('category') or 'library',
                          'id': tid or url, 's': s_text})
except Exception as e:
    print('warn: library', e)

seen, out = set(), []
for it in items:
    key = (it['t'], it['u'])
    if not it['t'] or key in seen:
        continue
    seen.add(key)
    out.append(it)

counts = Counter()
for it in out:
    for c in (it.get('c') or '').split(','):
        if c:
            counts[c] += 1
cats = [{'id': c, 'name': cat_names.get(c, c), 'n': n} for c, n in counts.most_common() if c not in ('extra', 'studio', 'bots')]

data = {'count': len(out), 'cats': cats, 'items': out}
io.open('data/search-index.json', 'w', encoding='utf-8').write(
    json.dumps(data, ensure_ascii=False, separators=(',', ':')))
print('items:', len(out), '| cats:', len(cats))
print(cats[:4])
