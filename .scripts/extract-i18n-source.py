#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يطلع كل نصوص الواجهة الثابتة في الموقع في ملف واحد للمترجمين."""
import glob, io, json, os, re, html
from collections import defaultdict

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LANGS = ['en','es','tr','ru','fr','nl','de']
dicts = {}
for l in LANGS:
    p = 'data/i18n/%s.json' % l
    dicts[l] = json.load(io.open(p, encoding='utf-8')) if os.path.exists(p) else {}

def norm(s):
    return re.sub(r'\s+', ' ', html.unescape(s or '')).strip()

def where_of(path):
    if path == 'index.html': return 'home'
    if path.startswith('sections/'): return 'section'
    if path.startswith('tools/library/'): return 'library'
    if path.startswith('tools/'): return 'tool'
    if path.startswith('studio/'): return 'studio'
    if path.startswith('alternatives/') or path.startswith('compare/'): return 'comparison'
    if path == 'start.html': return 'start'
    if path.startswith('vs/'): return 'vs'
    return 'other'

files = [f for f in glob.glob('**/*.html', recursive=True)
         if not f.startswith(('preview/', 'vendor/', 'node_modules/'))]
pages = defaultdict(set)          # text -> set(pages)
loc = defaultdict(set)            # text -> set(where)
for f in files:
    s = io.open(f, encoding='utf-8').read()
    s = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', s, flags=re.S | re.I)
    body = re.search(r'<body[^>]*>(.*)</body>', s, re.S)
    if not body: continue
    body = body.group(1)
    # افصل الهيدر والفوتر عشان نوسم مكانهم صح
    head_html = body
    foot = re.search(r'<footer.*?</footer>', body, re.S)
    foot_html = foot.group(0) if foot else ''
    for m in re.finditer(r'>([^<>]+)<', body):
        t = norm(m.group(1))
        if len(t) < 2 or t.startswith('&') or re.fullmatch(r'[\d\s.,%←→↑·—–-]+', t): continue
        pages[t].add(f)
        w = where_of(f)
        if t in foot_html: w = 'footer'
        elif '<nav' in body[:body.find(t)] if body.find(t) > 0 else False: pass
        loc[t].add(w)
    # nav العلوي: أول 2000 حرف بعد <body> غالبًا الهيدر
    for m in re.finditer(r'>([^<>]+)<', body[:2500]):
        t = norm(m.group(1))
        if len(t) >= 2: loc[t].add('header')
    for m in re.finditer(r'>([^<>]+)<', foot_html):
        t = norm(m.group(1))
        if len(t) >= 2: loc[t].add('footer')
    for m in re.finditer(r'(?:placeholder|aria-label|title|alt)="([^"]{2,120})"', body):
        t = norm(m.group(1))
        if len(t) >= 2: loc[t].add('attr:' + where_of(f))

# نصوص الواجهة = متكررة على ٣ صفحات أو أكتر، أو من الهيدر/الفوتر
ui = []
for t, pgs in pages.items():
    ws = loc[t]
    is_chrome = ('header' in ws) or ('footer' in ws)
    if len(pgs) >= 3 or is_chrome:
        ui.append(t)
ui.sort(key=lambda x: (-len(pages[x]), x))

out = []
for t in ui:
    where = sorted(w for w in loc[t] if not w.startswith('attr:'))
    if not where: where = sorted(loc[t])[:1]
    missing = [l for l in LANGS if t not in dicts[l]]
    out.append({'key': t, 'ar': t, 'where': '|'.join(where[:3]),
                'pages': len(pages[t]), 'missing_in': missing})

res = {'generated_from': 'كل صفحات الموقع (%d صفحة)' % len(files),
       'total': len(out),
       'untranslated_any_lang': sum(1 for x in out if len(x['missing_in']) == len(LANGS)),
       'partial': sum(1 for x in out if 0 < len(x['missing_in']) < len(LANGS)),
       'items': out}
io.open('data/i18n-source.json', 'w', encoding='utf-8').write(json.dumps(res, ensure_ascii=False, indent=1))
print('pages', len(files), 'keys', res['total'], 'never translated', res['untranslated_any_lang'], 'partial', res['partial'])
