#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني data/search-extra.json اللي بيغذّي «كمان في الموقع» في بحث الصفحة الرئيسية.

بياخد كل مدخلات فهرس البحث ما عدا كروت الدليل (اللي بتترسم كروت أصلًا في الصفحة)
ويحوّلها للشكل اللي index.html بيقراه: url / title / desc / kw / kind.

التشغيل بعد أي تحديث للفهرس: python3 _scripts/build-search-extra.py
"""
import io
import json
from collections import Counter

# أقسام كروت الدليل — دول بيتعرضوا كروت في الرئيسية، مش محتاجين مدخل هنا
CARD_CATS = {
    'chat', 'audio', 'devops', 'images', 'automation', 'code', 'video', 'bots', 'design',
    'data', 'marketing', 'health', 'research', 'money', 'pdf', 'edu', 'docs', 'security',
    'editing', 'writing', 'travel', 'translate', 'cv', 'kids', 'music', 'threed', 'bg',
    'enhance', 'productivity', 'images,bg,design',
}
KIND = {'library': 'أداة مكتبة', 'studio': 'أداة استوديو', 'prompt': 'قالب برومبت', 'extra': 'صفحة'}


def main():
    idx = json.load(io.open('data/search-index.json', encoding='utf-8'))
    try:
        old = json.load(io.open('data/search-extra.json', encoding='utf-8'))['items']
    except Exception:
        old = []
    oldkind = {x['url']: x['kind'] for x in old}

    items = []
    for it in idx['items']:
        url = it['u']
        cat = it.get('c') or ''
        if cat in CARD_CATS and not url.startswith(('tools/library/', 'studio/', 'prompts/')):
            continue
        items.append({
            'url': url,
            'title': it['t'],
            'desc': it.get('d', ''),
            'kw': it.get('k', '') or (it.get('s', '') or '')[:120],
            'kind': oldkind.get(url) or KIND.get(cat, 'صفحة'),
        })

    # أي مدخل قديم مش موجود في الفهرس يفضل زي ما هو
    seen = {x['url'] for x in items}
    for x in old:
        if x['url'] not in seen:
            items.append(x)

    json.dump({'items': items}, io.open('data/search-extra.json', 'w', encoding='utf-8'),
              ensure_ascii=False, indent=0)
    print('search-extra:', len(items), 'items |', Counter(x['kind'] for x in items).most_common())


if __name__ == '__main__':
    main()
