#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بيولّد أرقام صفحة /sections/ من نفس مصدر الأرقام (كروت index.html).

الاستخدام: python3 _scripts/sync-sections.py
"""
import io, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

index = io.open('index.html', encoding='utf-8').read()

# عدد الكروت لكل مجال
counts = {}
for m in re.finditer(r'<article class="card"[^>]*data-cats="([^"]+)"', index):
    for c in m.group(1).split():
        counts[c] = counts.get(c, 0) + 1

# أسماء المجالات وترتيبها من أقسام الصفحة الرئيسية
order, names = [], {}
for m in re.finditer(r'<section class="group" data-cat="([^"]+)">\s*<h2>(.*?)<span', index, re.S):
    cat, name = m.group(1), re.sub(r'<[^>]+>', '', m.group(2)).strip()
    order.append(cat)
    names[cat] = name

# أسماء الملفات في sections/ بتختلف عن مفاتيح الداتا
ALIAS = {
    'background': 'bg', 'video-gen': 'video', 'video-edit': 'editing',
    'audio-enhance': 'enhance', 'documents': 'docs', 'study': 'edu',
    'resume': 'cv', 'finance': 'money',
}

def cat_count(slug):
    return counts.get(ALIAS.get(slug, slug), 0)

def label_for(n):
    # العربي: ٣–١٠ جمع (أدوات)، وما بعدها مفرد (أداة)
    if n == 0:
        return 'قسم جديد'
    return ('%d أدوات' % n) if 3 <= n <= 10 else ('%d أداة' % n)

tools = len(re.findall(r'<article class="card"', index))
cats = len(order)
print('registry: %d tools / %d cats' % (tools, cats))

path = 'sections/index.html'
s = io.open(path, encoding='utf-8').read()
orig = s

# ١) الأرقام العامة في العنوان والوصف والمقدمة
s = re.sub(r'\(\d+ مجال\)', '(%d مجال)' % cats, s)
s = re.sub(r'\d+ مجال، و\d+ أداة', '%d مجال، و%d أداة' % (cats, tools), s)
s = re.sub(r'(\d+) مجال من ال', r'%d مجال من ال' % cats, s)

# ٢) عدّاد كل مجال موجود
def fix_small(m):
    href = m.group(1)
    return "%s<small>%s</small>" % (m.group(0).split('<small>')[0], label_for(cat_count(href)))

s = re.sub(r"<li><b><a href='([^']+)'>(.*?)</a></b><small>[^<]*</small>", fix_small, s, flags=re.S)

# ٣) المجالات الناقصة تتضاف في آخر القائمة
present = set(re.findall(r"<li><b><a href='([^']+)'", s))
covered = set(ALIAS.get(p, p) for p in present)
missing = [c for c in order if c not in covered and os.path.exists('sections/%s.html' % c)]
if missing:
    items = []
    for c in missing:
        label = label_for(counts.get(c, 0))
        items.append(
            "<li><b><a href='%s'>أدوات %s</a></b><small>%s</small>"
            "<p>أدوات %s المجانية، بحدود الخطة المجانية الحقيقية لكل أداة ومصدرها الرسمي.</p></li>"
            % (c, names.get(c, c), label, names.get(c, c)))
    s = s.replace('</ul>', '\n'.join(items) + '\n</ul>', 1)

if s != orig:
    io.open(path, 'w', encoding='utf-8').write(s)
    print('sections updated: %d cats fixed, %d added (%s)' % (len(present), len(missing), ', '.join(missing) or '-'))
else:
    print('sections: nothing changed')
