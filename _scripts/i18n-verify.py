#!/usr/bin/env python3
"""Check the annotated pages: every key exists, maps back to the same Arabic,
and the key count matches the number of visible strings the runtime will see."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, '_scripts'))
from i18n_extract import scan

ar = json.load(open(os.path.join(ROOT, 'i18n', 'ar.json'), encoding='utf-8'))
bad = 0; pages = 0; keys_seen = 0
for dp, dn, fn in os.walk(ROOT):
    rel = os.path.relpath(dp, ROOT)
    if rel.split(os.sep)[0] in ('.git', 'vendor', '_scripts'):
        continue
    for f in sorted(fn):
        if not f.endswith('.html'):
            continue
        p = os.path.join(dp, f); pages += 1
        html = open(p, encoding='utf-8').read()
        for e in scan(html):
            tag_at = html[e['offset']:e['offset'] + 900]
            m = re.match(r'<[a-zA-Z][a-zA-Z0-9:-]*', tag_at)
            end = tag_at.find('>')
            tagtxt = tag_at[:end if end > 0 else len(tag_at)]
            ki = re.search(r'data-i18n="([^"]*)"', tagtxt)
            keys = ki.group(1).split('|') if ki else []
            if len(keys) != len(e['texts']):
                print('COUNT', os.path.relpath(p, ROOT), 'texts', len(e['texts']), 'keys', len(keys), e['texts'][:2]); bad += 1; continue
            for k, t in zip(keys, e['texts']):
                keys_seen += 1
                if ar.get(k) != t:
                    print('MISMATCH', os.path.relpath(p, ROOT), k, repr(t)[:60], repr(ar.get(k))[:60]); bad += 1
            ai = re.search(r'data-i18n-attr="([^"]*)"', tagtxt)
            pairs = dict(x.split(':', 1) for x in ai.group(1).split(';')) if ai else {}
            if set(pairs) != set(e['attrs']):
                print('ATTRS', os.path.relpath(p, ROOT), set(pairs), set(e['attrs'])); bad += 1
            for a, k in pairs.items():
                keys_seen += 1
                if ar.get(k) != e['attrs'].get(a):
                    print('ATTR-MISMATCH', os.path.relpath(p, ROOT), a, k, repr(e['attrs'].get(a))[:60]); bad += 1
print('pages %d, keyed strings %d, problems %d' % (pages, keys_seen, bad))
