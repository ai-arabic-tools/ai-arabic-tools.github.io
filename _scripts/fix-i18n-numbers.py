# -*- coding: utf-8 -*-
"""يخلّي الأرقام المتغيرة تيجي من الداتا مش من قاموس الترجمة."""
import io, json, re, os

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AR = '٠١٢٣٤٥٦٧٨٩'
DRE = re.compile(r'[0-9' + AR + r']+')

# ١) حماية في i18n.js: لو عدد الـ# في الترجمة مش مطابق لعدد الأرقام في الأصل، ارجع للأصل
p = 'i18n.js'
h = io.open(p, encoding='utf-8').read()
if 'PLACEHOLDER GUARD' not in h:
    old = "    var out = tv.replace(/#/g, function () { return src[i++]; });"
    new = ("    /* PLACEHOLDER GUARD: عدد الأرقام لازم يطابق، وإلا منترجمش (الأصل فيه أرقام الداتا الصح) */\n"
           "    if ((tv.match(/#/g) || []).length !== src.length) return null;\n"
           "    var out = tv.replace(/#/g, function () { return src[i++]; });")
    assert old in h, 'lookup line missing'
    h = h.replace(old, new, 1)
    # ٢) متترجمش نص عبارة عن أرقام لوحده
    old2 = "        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;"
    new2 = ("        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;\n"
            "        if (/^[\\s0-9" + AR + ".,٪%]+$/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;")
    assert old2 in h, 'collect line missing'
    h = h.replace(old2, new2, 1)
    io.open(p, 'w', encoding='utf-8').write(h)
    print('i18n.js patched')

# ٣) تنضيف القواميس: أي رقم في الترجمة يتحول لـ# لو العدد مطابق، وإلا الحدف
for lang in ['en', 'de', 'fr', 'es', 'tr', 'ru', 'nl']:
    path = 'data/i18n/%s.json' % lang
    d = json.load(io.open(path, encoding='utf-8'))
    fixed = dropped = 0
    for k in list(d.keys()):
        v = d[k]
        if not isinstance(v, str):
            continue
        kd = DRE.findall(k)
        if not kd:
            continue
        vd = DRE.findall(v)
        hsh = v.count('#')
        if hsh == len(kd):
            continue
        if vd and len(vd) == len(kd):
            d[k] = DRE.sub('#', v)
            fixed += 1
        elif vd or hsh:
            del d[k]
            dropped += 1
    json.dump(d, io.open(path, 'w', encoding='utf-8'), ensure_ascii=False)
    print(lang, 'fixed:', fixed, 'dropped:', dropped, 'keys:', len(d))
