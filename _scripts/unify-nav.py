#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يوحّد شريط التنقل في كل صفحات الموقع: نفس اللينكات ونفس التسميات.
بيحافظ على شعار البراند الموجود، وبيعلّم الصفحة الحالية بـ class="on".
"""
import glob, io, os, re, sys

ITEMS = [
    ('كل الأدوات',      '',                  'home'),
    ('فهرس الأدوات',    'tools/',            'tools'),
    ('المكتبة',         'tools/library/',    'library'),
    ('الاستوديو',       'studio/',           'studio'),
    ('الورشة',          'tools/workbench/',  'workbench'),
    ('مقارنات',         'compare',           'compare'),
    ('وصفات',           'recipes',           'recipes'),
    ('مهام',            'tasks',             'tasks'),
    ('بوتات تيليجرام',  'bots',              'bots'),
    ('المصحف',          'quran',             'quran'),
    ('قوالب برومبت',    'prompts',           'prompts'),
    ('من نحن',          'about',             'about'),
]

def current_key(path):
    p = path.replace('\\', '/')
    if p == 'index.html': return 'home'
    if p.startswith('tools/library/'): return 'library'
    if p.startswith('tools/workbench/'): return 'workbench'
    if p.startswith('tools/'): return 'tools'
    for key in ('compare', 'recipes', 'tasks', 'studio', 'prompts', 'quran'):
        if p.startswith(key + '/') or p.startswith(key + '.html'): return key
    if p.startswith('bots'): return 'bots'
    if p.startswith('about'): return 'about'
    return None

def prefix_for(path):
    depth = path.count('/')
    return '../' * depth

def nav_links(prefix, cur):
    out = []
    for label, href, key in ITEMS:
        h = (prefix + href) or './'
        if key == cur:
            out.append('<a href="%s" class="on" aria-current="page">%s</a>' % (h, label))
        else:
            out.append('<a href="%s">%s</a>' % (h, label))
    return out

BRAND = re.compile(r'<a class="(?:brandlink|jbrand)"[^>]*>.*?</a>', re.S)

def rebuild(inner, prefix, cur):
    brand = BRAND.search(inner)
    links = nav_links(prefix, cur)
    if brand:
        return brand.group(0) + '\n' + '\n'.join(links)
    return '\n'.join(links)

def process(path, apply):
    t = io.open(path, encoding='utf-8', errors='ignore').read()
    orig = t
    prefix = prefix_for(path)
    cur = current_key(path)
    hits = 0
    def top_sub(m):
        nonlocal hits; hits += 1
        return m.group(1) + '\n' + rebuild(m.group(2), prefix, cur) + '\n' + m.group(3)
    t = re.sub(r'(<div class="top">)(.*?)(</div>)', top_sub, t, count=1, flags=re.S)
    def nav_sub(m):
        nonlocal hits; hits += 1
        return m.group(1) + '\n' + rebuild(m.group(2), prefix, cur) + '\n' + m.group(3)
    t = re.sub(r'(<nav class="sitenav[^"]*"[^>]*>)(.*?)(</nav>)', nav_sub, t, count=1, flags=re.S)
    t = re.sub(r'(<nav class="top"[^>]*>)(.*?)(</nav>)', nav_sub, t, count=1, flags=re.S)
    def jnav_sub(m):
        nonlocal hits; hits += 1
        return m.group(1) + '\n' + '\n'.join(nav_links(prefix, cur)) + '\n' + m.group(3)
    t = re.sub(r'(<nav class="jnav"[^>]*>)(.*?)(</nav>)', jnav_sub, t, count=1, flags=re.S)
    t = re.sub(r'(<nav class="topnav"[^>]*>)(.*?)(</nav>)', nav_sub, t, count=1, flags=re.S)
    if t != orig and apply:
        io.open(path, 'w', encoding='utf-8').write(t)
    return hits

def validate():
    bad = []
    for path in glob.glob('**/*.html', recursive=True):
        t = io.open(path, encoding='utf-8', errors='ignore').read()
        blocks = re.findall(r'<div class="top">(.*?)</div>', t, re.S) or re.findall(r'<nav class="(?:sitenav[^"]*|jnav|topnav|top)"[^>]*>(.*?)</nav>', t, re.S)
        if not blocks:
            if re.match(r'^(404|start|google|quran)', path): continue
            bad.append((path, 'no nav')); continue
        inner = blocks[0]
        anchors = re.findall(r'<a href="([^"]+)"[^>]*>(.*?)</a>', inner, re.S)
        labels = [a[1] for a in anchors]
        missing = [l for l, _, _ in ITEMS if l not in labels]
        if missing:
            bad.append((path, 'missing: ' + ','.join(missing)))
            continue
        base = os.path.dirname(path)
        for href, _lab in anchors:
            if href.startswith(('http', '#', 'mailto:', 'tel:')): continue
            target = os.path.normpath(os.path.join(base, href))
            if target in ('.', ''): continue
            if not (os.path.exists(target) or os.path.exists(target + '.html') or os.path.exists(os.path.join(target, 'index.html'))):
                bad.append((path, 'dead href: ' + href)); break
    return bad

if __name__ == '__main__':
    apply = '--apply' in sys.argv
    total = 0; files = 0
    for path in glob.glob('**/*.html', recursive=True):
        n = process(path, apply)
        if n: files += 1; total += n
    print(('applied' if apply else 'dry-run'), '| files:', files, '| nav blocks:', total)
    if apply:
        bad = validate()
        print('validation problems:', len(bad))
        for b in bad[:12]: print('  ', b[0], '->', b[1])
