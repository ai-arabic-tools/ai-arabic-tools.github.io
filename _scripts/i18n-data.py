#!/usr/bin/env python3
"""Data-layer catalog: strings that scripts paint into the page at runtime
(search-index.json, telegram-bots.json, the library page data, UI strings in JS).
Keyed by the Arabic source string (whitespace-collapsed; a whole-token number
becomes #). Output: i18n/data.<code>.json. Translations live in i18n/data-src/<code>.json
(hand written) and data/i18n/<code>.json (older catalog, used where it has the string)."""
import json, re, sys, os, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
AR = re.compile('[\u0600-\u06FF]')
LONGAR = re.compile('[\u0600-\u06FF]{2,}')
NUM = re.compile(r'^[0-9\u0660-\u0669]+(?:[.,\u066B\u066C][0-9\u0660-\u0669]+)*[\u066A%]?$')
def norm(s): return ' '.join(s.split())
def templ(s): return ' '.join('#' if NUM.match(t) else t for t in norm(s).split(' '))

def sources():
    S = {}
    def add(s, src):
        if s and AR.search(s): S.setdefault(norm(s), set()).add(src)
    d = json.load(open('data/search-index.json'))
    for it in d['items']:
        for f in 't', 'd', 'g', 'k': add(it.get(f), 'idx.' + f)
    for c in d['cats']: add(c['name'], 'idx.cat')
    bt = json.load(open('data/telegram-bots.json'))
    for x in bt['bots']:
        for f in ('name', 'desc', 'limits', 'free_label', 'group'): add(x[f], 'bot.' + f)
        for t in x['tasks']: add(t, 'bot.task')
    for g in bt['groups']: add(g, 'bot.group')
    h = open('tools/library/index.html', encoding='utf8').read()
    lt = json.loads(re.search(r'window\.LIB_TOOLS = (\[.*?\]);\s*\n', h, re.S).group(1))
    lc = json.loads(re.search(r'window\.LIB_CATS = (\[.*?\]);', h, re.S).group(1))
    for t in lt: add(t['n'], 'lib.n'); add(t['d'], 'lib.d')
    for c in lc: add(c['label'], 'lib.cat')
    return S

def build(code):
    S = sources()
    legacy = json.load(open('data/i18n/%s.json' % code)) if os.path.exists('data/i18n/%s.json' % code) else {}
    legacy = {norm(k): v for k, v in legacy.items() if isinstance(v, str)}
    import glob
    mine = {}
    for srcp in sorted(glob.glob('i18n/data-src/%s.json' % code) + glob.glob('i18n/data-src/%s-*.json' % code)):
        mine.update(json.load(open(srcp)))
    mine = {norm(k): v for k, v in mine.items()}
    out, missing = {}, []
    for s in S:
        v = mine.get(s) or legacy.get(s)
        if v and not LONGAR.search(v): out[templ(s)] = v
        else: missing.append(s)
    for s, v in mine.items():  # UI strings and patterns not in the data files
        if v and not LONGAR.search(v): out[templ(s)] = v
    json.dump(out, open('i18n/data.%s.json' % code, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    return len(S), len(out), missing

if __name__ == '__main__':
    code = sys.argv[1] if len(sys.argv) > 1 else 'en'
    n, k, miss = build(code)
    print('data strings %d, catalog entries %d, missing %d' % (n, k, len(miss)))
    for s in miss[:int(sys.argv[2]) if len(sys.argv) > 2 else 0]: print('  ', s[:100])
