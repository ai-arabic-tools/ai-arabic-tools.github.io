#!/usr/bin/env python3
"""Key-based i18n build.

Every visible string gets one stable key (k.<sha1 of the Arabic source>) and the
element that holds it is annotated with data-i18n="key|key". Translations live in
i18n/<code>.json as {key: text}; no page text is compared at runtime and no
user-facing string is written in JavaScript.

Steps (run with no arguments):
  annotate   add data-i18n / data-i18n-attr to every page, write i18n/ar.json + i18n/keys.json
  seed       fill i18n/<code>.json from the legacy dictionaries (Arabic source -> key)
  hreflang   rewrite rel=alternate hreflang for languages that are enabled
  audit      coverage per language -> i18n/audit.json, and i18n/langs.json enabled flags
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, '_scripts'))
from i18n_extract import scan, norm

I18N = os.path.join(ROOT, 'i18n')
CANON_HOST = 'https://ai-arabic-tools.pages.dev'

# code, native name, direction, font stack, when it was requested
LANGS = [
    ('ar', 'العربية',  'rtl', "'Cairo','IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif"),
    ('en', 'English',  'ltr', "'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
    ('de', 'Deutsch',  'ltr', "'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
    ('es', 'Español',  'ltr', "'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
    ('fr', 'Français', 'ltr', "'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
    ('ru', 'Русский',  'ltr', "'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
    ('tr', 'Türkçe',   'ltr', "'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
    ('nl', 'Nederlands','ltr',"'Inter','Segoe UI',system-ui,-apple-system,sans-serif"),
]

DIGITS = re.compile(r'[0-9\u0660-\u0669]+(?:[.,\u066B\u066C][0-9\u0660-\u0669]+)*')
# a whole token of digits, so brand names and versions keep their number:
# "184 أداة" gets a hole, "Base64" and "AES-256-GCM" and "mp3quran" do not.
COUNT_TOKEN = re.compile(r'^(?:[0-9\u0660-\u0669]+(?:[.,\u066B\u066C][0-9\u0660-\u0669]+)*[\u066A%]?)$')

def templ(s):
    """Counters change on every sync, so a count becomes a placeholder in the key:
    "184 أداة" and "214 أداة" share one key and one translation with a # hole."""
    out = []
    for tok in norm(s).split(' '):
        if COUNT_TOKEN.match(tok):
            out.append('#')
        else:
            out.append(tok)
    return ' '.join(out)

def key_of(s):
    return 'k.' + hashlib.sha1(templ(s).encode('utf-8')).hexdigest()[:10]

def pages():
    out = []
    for dp, dn, fn in os.walk(ROOT):
        rel = os.path.relpath(dp, ROOT)
        if rel.split(os.sep)[0] in ('.git', 'vendor', '_scripts') or 'node_modules' in rel:
            continue
        for f in fn:
            if f.endswith('.html'):
                out.append(os.path.join(dp, f))
    return sorted(out)

def annotate(html):
    """Insert data-i18n / data-i18n-attr. Returns (new_html, [(key, arabic)])."""
    clean = re.sub(r'\s+data-i18n(?:-attr)?="[^"]*"', '', html)
    els = scan(clean)
    edits = []   # (offset, text, keys)
    for e in els:
        texts = e['texts']
        attrs = e['attrs']
        parts = []
        if texts:
            parts.append('data-i18n="%s"' % '|'.join(key_of(t) for t in texts))
        if attrs:
            parts.append('data-i18n-attr="%s"' % ';'.join('%s:%s' % (a, key_of(v)) for a, v in attrs.items()))
        if not parts:
            continue
        off = e['offset']
        m = re.match(r'<([a-zA-Z][a-zA-Z0-9:-]*)', clean[off:off + 40])
        if not m:
            continue
        edits.append((off + m.end(), ' ' + ' '.join(parts)))
    out = clean
    for off, ins in sorted(edits, key=lambda x: -x[0]):
        out = out[:off] + ins + out[off:]
    keys = []
    for e in els:
        keys += [(key_of(t), t) for t in e['texts']]
        keys += [(key_of(v), v) for v in e['attrs'].values()]
    return out, keys

def cmd_annotate():
    ar, usage, changed = {}, {}, 0
    for p in pages():
        raw = open(p, encoding='utf-8').read()
        new, keys = annotate(raw)
        rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
        for k, s in keys:
            ar.setdefault(k, templ(s))
            u = usage.setdefault(k, {'pages': 0, 'occ': 0})
            u['occ'] += 1
        for k in {k for k, _ in keys}:
            usage[k]['pages'] += 1
        if new != raw:
            open(p, 'w', encoding='utf-8').write(new)
            changed += 1
    os.makedirs(I18N, exist_ok=True)
    json.dump(dict(sorted(ar.items())), open(os.path.join(I18N, 'ar.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1, sort_keys=True)
    json.dump(usage, open(os.path.join(I18N, 'keys.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('annotate: pages changed %d, keys %d' % (changed, len(ar)))
    # every key must be unique to one Arabic string
    rev = {}
    for k, s in ar.items():
        if s in rev:
            print('  COLLISION', k, rev[s], s)
        rev[s] = k

def cmd_wire():
    """Link i18n.css and bust the i18n.js cache on every page."""
    css_tag = '<link rel="stylesheet" href="/i18n.css?v=1">'
    n = 0
    for p in pages():
        raw = open(p, encoding='utf-8').read()
        new = raw
        if 'i18n.css' not in new:
            new = new.replace('</head>', css_tag + '\n</head>', 1)
        new = re.sub(r'i18n\.js\?v=\d+', 'i18n.js?v=11', new)
        if 'i18n/ui.js' not in new:
            new = re.sub(r'(<script src="[^"]*theme\.js[^"]*")', '<script src="i18n/ui.js?v=1"></script>\n' + r'\1', new, count=1)
        if new != raw:
            open(p, 'w', encoding='utf-8').write(new)
            n += 1
    print('wire: pages updated %d' % n)


def cmd_ui():
    """Merge i18n/ui.json (switcher labels, notices) into every catalog."""
    ui = json.load(open(os.path.join(I18N, 'ui.json'), encoding='utf-8'))
    ar = json.load(open(os.path.join(I18N, 'ar.json'), encoding='utf-8'))
    for k, by in ui.items():
        ar[k] = by['ar']
    json.dump(dict(sorted(ar.items())), open(os.path.join(I18N, 'ar.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1, sort_keys=True)
    usage = json.load(open(os.path.join(I18N, 'keys.json'), encoding='utf-8'))
    for k in ui:
        usage.setdefault(k, {'pages': 1, 'occ': 1})
    json.dump(usage, open(os.path.join(I18N, 'keys.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    for code, *_ in LANGS:
        if code == 'ar':
            continue
        p = os.path.join(I18N, code + '.json')
        cur = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
        for k, by in ui.items():
            if by.get(code):
                cur[k] = by[code]
        json.dump(dict(sorted(cur.items())), open(p, 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1, sort_keys=True)
    js = ['/* generated by _scripts/i18n-build.py from i18n/ui.json - do not edit */',
          'window.I18N_UI = {']
    for code, *_ in LANGS:
        vals = {k: (v['ar'] if code == 'ar' else v.get(code, v['ar'])) for k, v in ui.items()}
        js.append('  %s: %s,' % (code, json.dumps(vals, ensure_ascii=False)))
    js.append('};')
    js.append('(function(){')
    js.append('  var L = "ar";')
    js.append('  try { var q = new URLSearchParams(location.search).get("lang"); var pv = null; try { if (!/[?&]preview=0(&|$)/.test(location.search) && sessionStorage.getItem("ai_tools_preview") === "1") pv = sessionStorage.getItem("ai_tools_preview_lang"); } catch (e2) {} L = q || pv || localStorage.getItem("ai_tools_lang") || "ar"; } catch (e) {}')
    js.append('  if (!window.I18N_UI[L]) L = "ar";')
    js.append('  window.I18N = window.I18N || {};')
    js.append('  window.I18N.uiLang = L;')
    js.append('  window.I18N.t = function (k, vars) {')
    js.append('    var d = window.I18N_UI[L] || {}, v = d[k];')
    js.append('    if (v === undefined) v = (window.I18N_UI.ar || {})[k] || "";')
    js.append('    if (vars) for (var x in vars) v = v.split("{" + x + "}").join(vars[x]);')
    js.append('    return v;')
    js.append('  };')
    js.append('})();')
    open(os.path.join(I18N, 'ui.js'), 'w', encoding='utf-8').write('\n'.join(js) + '\n')
    print('ui: %d keys merged into %d catalogs, wrote i18n/ui.js' % (len(ui), len(LANGS)))


def cmd_seed():
    ar = json.load(open(os.path.join(I18N, 'ar.json'), encoding='utf-8'))
    by_src = {norm(v): k for k, v in ar.items()}
    for code, *_ in LANGS:
        if code == 'ar':
            continue
        legacy_path = os.path.join(ROOT, 'data', 'i18n', code + '.json')
        legacy = json.load(open(legacy_path, encoding='utf-8')) if os.path.exists(legacy_path) else {}
        out_path = os.path.join(I18N, code + '.json')
        cur = json.load(open(out_path, encoding='utf-8')) if os.path.exists(out_path) else {}
        added = 0
        for src, val in legacy.items():
            k = by_src.get(norm(src))
            if not k or k in cur or not isinstance(val, str) or not val.strip():
                continue
            cur[k] = norm(val)
            added += 1
        json.dump(dict(sorted(cur.items())), open(out_path, 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1, sort_keys=True)
        print('seed %s: +%d (total %d)' % (code, added, len(cur)))

def coverage():
    ar = json.load(open(os.path.join(I18N, 'ar.json'), encoding='utf-8'))
    usage = json.load(open(os.path.join(I18N, 'keys.json'), encoding='utf-8'))
    report = {}
    for code, name, d, font in LANGS:
        if code == 'ar':
            tr = ar
        else:
            p = os.path.join(I18N, code + '.json')
            tr = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
        have = {k for k in ar if isinstance(tr.get(k), str) and tr.get(k).strip()}
        miss = [k for k in ar if k not in have]
        occ_hit = sum(usage[k]['occ'] for k in have)
        occ_all = sum(u['occ'] for u in usage.values())
        report[code] = {
            'name': name, 'dir': d, 'font': font,
            'keys_total': len(ar), 'keys_done': len(have), 'keys_missing': len(miss),
            'occ_total': occ_all, 'occ_done': occ_hit,
            'coverage_keys': round(100.0 * len(have) / len(ar), 2),
            'coverage_occ': round(100.0 * occ_hit / occ_all, 2),
            'missing': sorted(miss, key=lambda k: -usage[k]['occ'])[:400],
            'enabled': False,
        }
        if code == 'ar':
            report[code]['enabled'] = True
        else:
            report[code]['enabled'] = len(miss) == 0 and code not in HOLD
    return report

# languages kept out of the switcher by hand even at 100% of the catalog
# (script-rendered text not finished): list them in i18n/hold.json
HOLD = set(json.load(open(os.path.join(I18N, 'hold.json')))) if os.path.exists(os.path.join(I18N, 'hold.json')) else set()

def cmd_audit():
    rep = coverage()
    json.dump(rep, open(os.path.join(I18N, 'audit.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    langs = []
    for code, name, d, font in LANGS:
        r = rep[code]
        langs.append({'code': code, 'name': name, 'dir': d, 'font': font,
                      'enabled': r['enabled'], 'coverage': r['coverage_occ']})
    json.dump({'languages': langs, 'default': 'ar'},
              open(os.path.join(I18N, 'langs.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    for code in [l[0] for l in LANGS]:
        r = rep[code]
        print('%-3s keys %5d/%5d (%6.2f%%)  occurrences %6.2f%%  %s' % (
            code, r['keys_done'], r['keys_total'], r['coverage_keys'],
            r['coverage_occ'], 'ENABLED' if r['enabled'] else 'hidden'))

def cmd_hreflang():
    langs = json.load(open(os.path.join(I18N, 'langs.json'), encoding='utf-8'))['languages']
    on = [l for l in langs if l['enabled']]
    n = 0
    for p in pages():
        raw = open(p, encoding='utf-8').read()
        m = re.search(r'<link rel="canonical" href="([^"]+)"', raw)
        if not m:
            continue
        base = m.group(1)
        block = ['<link rel="canonical" href="%s">' % base]
        for l in on:
            href = base if l['code'] == 'ar' else '%s?lang=%s' % (base, l['code'])
            block.append('<link rel="alternate" hreflang="%s" href="%s">' % (l['code'], href))
        block.append('<link rel="alternate" hreflang="x-default" href="%s">' % base)
        new = re.sub(r'<link rel="canonical" href="[^"]+">(?:\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+">)+',
                     '\n'.join(block), raw, count=1)
        if new != raw:
            open(p, 'w', encoding='utf-8').write(new)
            n += 1
    print('hreflang: pages updated %d for %s' % (n, ','.join(l['code'] for l in on)))

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if cmd in ('annotate', 'all'): cmd_annotate()
    if cmd in ('wire', 'all'): cmd_wire()
    if cmd in ('ui', 'all'): cmd_ui()
    if cmd in ('seed', 'all'): cmd_seed()
    if cmd in ('audit', 'all'): cmd_audit()
    if cmd in ('hreflang', 'all'): cmd_hreflang()
