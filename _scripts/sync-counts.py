#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مصدر واحد للأرقام: بيقرأ الكروت والـtiles ويصلّح كل رقم مكتوب في الصفحات.

الاستخدام: python3 _scripts/sync-counts.py
"""
import io, json, os, re, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return ''.join(AR[int(d)] for d in str(n))

index = io.open('index.html', encoding='utf-8').read()
tools = len(re.findall(r'<article class="card"', index))
cats = len(re.findall(r'<(?:section|details) class="group[^"]*" data-cat=', index))
studio = len(re.findall(r'class="tile"', io.open('studio/index.html', encoding='utf-8').read()))
print('registry: tools=%d cats=%d studio=%d' % (tools, cats, studio))
if not (tools and cats and studio):
    raise SystemExit('registry read failed, nothing written')

changed = []
def patch(path, subs):
    s = io.open(path, encoding='utf-8').read()
    orig = s
    for pat, rep in subs:
        s = re.sub(pat, rep, s)
    if s != orig:
        io.open(path, 'w', encoding='utf-8').write(s)
        changed.append(path)

footer_num = (r'<span class="num">\d+</span> أداة في <span class="num">\d+</span> مجال',
              '<span class="num">%d</span> أداة في <span class="num">%d</span> مجال' % (tools, cats))

LIB = json.load(io.open('preview/data/library.json', encoding='utf-8'))['total'] if os.path.exists('preview/data/library.json') else 0
INPAGE = LIB + studio

meta_rules = [
    (r'\d+ أداة ذكاء اصطناعي مجانية في \d+ مجالًا', '%d أداة ذكاء اصطناعي مجانية في %d مجالًا' % (tools, cats)),
    (r'لـ\d+ أداة ذكاء اصطناعي', 'لـ%d أداة ذكاء اصطناعي' % tools),
    (r'<span class="num">\d+</span> أداة داخل الصفحة', '<span class="num">%d</span> أداة داخل الصفحة' % LIB),
    (r'<h1><span class="num">\d+</span> أداة عربية — من غير رفع ولا حساب', '<h1><span class="num">%d</span> أداة عربية — من غير رفع ولا حساب' % (tools + LIB + studio)),
    (r'كل الأدوات \(\d+ أداة\)', 'كل الأدوات (%d أداة)' % tools),
    (r'<p id="count" class="count">\d+ أداة في الدليل</p>', '<p id="count" class="count">%d أداة في الدليل</p>' % tools),
    (r'<p class="sub"><span class="num">\d+</span> أداة بتشتغل جوه المتصفح · <span class="num">\d+</span> أداة خارجية مجانية · <span class="num">\d+</span> في الاستوديو</p>',
     '<p class="sub"><span class="num">%d</span> أداة بتشتغل جوه المتصفح · <span class="num">%d</span> أداة خارجية مجانية · <span class="num">%d</span> في الاستوديو</p>' % (LIB, tools, studio)),
    (r'<span class="num">\d+</span> أداة بتشتغل <span class="jlime">جوه المتصفح</span>', '<span class="num">%d</span> أداة بتشتغل <span class="jlime">جوه المتصفح</span>' % LIB),
    (r'<span class="num">\d+</span> أداة في المكتبة', '<span class="num">%d</span> أداة في المكتبة' % LIB),
    (r'<span class="num">\d+</span> أداة في الاستوديو', '<span class="num">%d</span> أداة في الاستوديو' % studio),
    # deck-split-count
    (r'(<span class="num">)\d+(</span> في الاستوديو)', '\\g<1>%d\\g<2>' % studio),
    (r'<b id="stat-tools">\d+</b>', '<b id="stat-tools">%d</b>' % tools),
    (r'<b id="stat-cats">\d+</b>', '<b id="stat-cats">%d</b>' % cats),
    (r'<b id="stat-library">\d+</b>', '<b id="stat-library">%d</b>' % LIB),
    (r'<b id="stat-studio">\d+</b>', '<b id="stat-studio">%d</b>' % studio),
    (r'أدوات جاهزة \(\d+\)', 'أدوات جاهزة (%d)' % studio),
    (r'دليل عربي لـ<span class="num">\d+</span> أداة ذكاء اصطناعي في <span class="num">\d+</span> مجال',
     'دليل عربي لـ<span class="num">%d</span> أداة ذكاء اصطناعي في <span class="num">%d</span> مجال' % (all_tools, cats)),
]

for p in glob.glob('**/*.html', recursive=True):
    if p.startswith(('preview/', 'vendor/')):
        continue
    patch(p, meta_rules + [footer_num,
              (r'\b\d+ أداة ذكاء اصطناعي مجانية في \d+ مجالًا',
               '%d أداة ذكاء اصطناعي مجانية في %d مجالًا' % (tools, cats))])

patch('index.html', [
    (r'<b id="stat-tools">\d+</b>', '<b id="stat-tools">%d</b>' % tools),
    (r'<b id="stat-cats">\d+</b>', '<b id="stat-cats">%d</b>' % cats),
    (r'<span id="footer-count">\d+</span>', '<span id="footer-count">%d</span>' % tools),
    (r'<span id="footer-cats">\d+</span>', '<span id="footer-cats">%d</span>' % cats),
    (r'لـ\d+ أداة ذكاء اصطناعي', 'لـ%d أداة ذكاء اصطناعي' % tools),
    (r'وفهرس [٠-٩\d]+ أداة', 'وفهرس %s أداة' % ar(tools)),
    (r'(<p class="deck-label"><span class="num">)[٠-٩]+(</span> أداة داخل الصفحة)', '\\g<1>%s\\g<2>' % ar(studio)),
    (r'(دليل أدوات AI خارجية — <span class="num">)[\d٠-٩]+(</span> أداة في <span class="num">)[\d٠-٩]+(</span> مجال)', '\\g<1>%d\\g<2>%d\\g<3>' % (tools, cats)),
    (r'كل الـ ?[٠-٩]+ أداة', 'كل الـ %s أداة' % ar(studio)),
])

patch('studio/index.html', [
    (r'<title>[٠-٩]+ أداة', '<title>%s أداة' % ar(studio)),
    (r'content="[٠-٩]+ أداة', 'content="%s أداة' % ar(studio)),
    (r'<h1>[٠-٩]+ أداة', '<h1>%s أداة' % ar(studio)),
    (r'<h2>[٠-٩]+ أداة', '<h2>%s أداة' % ar(studio)),
])

# قسم المكتبة في الرئيسية بيتزامن مع preview/data/library.json (سجل المكتبة)
lib_path = 'preview/data/library.json'
if os.path.exists(lib_path):
    reg = json.load(io.open(lib_path, encoding='utf-8'))
    lib_total = reg.get('total') or len(reg.get('tools', []))
    chips = ''.join('<a class="chip2" href="tools/library/#%s">%s (%d)</a>' % (c['slug'], c['label'], c['n'])
                    for c in reg.get('categories', []))
    patch('index.html', [
        (r'(<h1><span class="num">)[\d٠-٩]+(</span> أداة بتشتغل <span class="jlime">)', '\\g<1>%d\\g<2>' % lib_total),
        (r'(<div class="library-cats">).*?(</div>)', '\\g<1>' + chips + '\\g<2>'),
    ])
    print('library:', lib_total, 'tools /', len(reg.get('categories', [])), 'cats')

# مكتبة قوالب البرومبت — العدد من data/prompts.json
try:
    pr = json.load(io.open('data/prompts.json', encoding='utf-8'))
    pcats = len(set(x['cat'] for x in pr))
    patch('index.html', [(r'(<span class="num">)[\d٠-٩]+(</span> قالب برومبت جاهز للنسخ في <span class="num">)[\d٠-٩]+(</span> قسم)',
                          '\\g<1>%d\\g<2>%d\\g<3>' % (len(pr), pcats))])
    patch('prompts/index.html', [(r'(<span id="pcount">)[\d٠-٩]+(</span> قالب برومبت جاهز للنسخ في <span class="num">)[\d٠-٩]+(</span> قسم)',
                                  '\\g<1>%d\\g<2>%d\\g<3>' % (len(pr), pcats))])
    print('prompts:', len(pr), 'in', pcats, 'cats')
except Exception as e:
    print('warn: prompts', e)

# رقم واحد للأدوات كلها (دليل + مكتبة + استوديو) بيتكتب في theme.js (بار البحث وعدّاد النافذة)
try:
    lib_total = 0
    if os.path.exists('preview/data/library.json'):
        lib_total = json.load(io.open('preview/data/library.json', encoding='utf-8')).get('total') or 0
    all_tools = tools + studio + lib_total
    pr_count = 0
    try:
        pr_count = len(json.load(io.open('data/prompts.json', encoding='utf-8')))
    except Exception:
        pass
    # الهيرو في الرئيسية: الرقم بيتكتب من الداتا مش بالإيد
    patch('index.html', [(r'(<h1><span class="num">)[\d٠-٩]+(</span> أداة عربية)', '\\g<1>%d\\g<2>' % all_tools)])
    try:
        idx_n = len(json.load(io.open('data/search-index.json', encoding='utf-8'))['items'])
    except Exception:
        idx_n = all_tools + pr_count
    tjs = io.open('theme.js', encoding='utf-8').read()
    # الرقم العام الوحيد: كل الأدوات (دليل + مكتبة + استوديو) = 1512، في الهيدر والبار
    new_tjs = re.sub(r"var TOOLS_TOTAL = \d+, BAR_TEXT = '[^']*';",
                     "var TOOLS_TOTAL = %d, BAR_TEXT = 'ابحث في %d عنصر…';" % (all_tools, all_tools), tjs)
    if new_tjs != tjs:
        io.open('theme.js', 'w', encoding='utf-8').write(new_tjs)
        changed.append('theme.js')
    print('all tools:', all_tools, '| + prompts:', pr_count)
except Exception as e:
    print('warn: theme.js count', e)


# صفحة /tools/ بتعدّ كروتها هي، وعنوانها وفقترها بياخدوا نفس الرقم
try:
    tp = 'tools/index.html'
    ts = io.open(tp, encoding='utf-8').read()
    tcards = len(re.findall(r"<li class=['\"]tcard['\"][^>]*>", ts))
    # cross-check against the data file the site indexes from: library, studio and
    # prompt entries are not tools in this directory, everything else is
    try:
        _d = json.load(io.open('data/search-index.json', encoding='utf-8'))
        _tools = [x for x in _d.get('items', []) if str(x.get('c', '')) not in ('library', 'studio', 'prompt', 'bots', 'extra')]
        print('tools page: %d cards on the page, %d tool entries in data/search-index.json' % (tcards, len(_tools)))
        if len(_tools) != tcards:
            print('WARN: the page and the data file disagree by %d tools' % abs(len(_tools) - tcards))
    except Exception as e:
        print('warn: data cross-check', e)
    if tcards:
        ts2 = re.sub(r'<h1[^>]*>أدوات الدليل \([\d٠-٩,]+\)', '<h1 data-i18n="k.84a8e28510">أدوات الدليل (%d)' % tcards + '</h1>', ts)
        ts2 = re.sub(r'(<span class="num">)[\d٠-٩,]+(</span> أداة في )', '\\g<1>%d\\g<2>' % tcards, ts2, count=1)
        # نفس الرقم في JSON-LD breadcrumb عشان جوجل ماياخدش رقمين
        ts2 = re.sub(r'"name": "أدوات الدليل \(\d+ أداة\)"', '"name": "أدوات الدليل (%d أداة)"' % tcards, ts2)
        # عنوان قسم الاستوديو جوه الصفحة يعدّ كروته المعروضة
        msec = re.search(r'(<h2 class="studioidx-h">أدوات جاهزة \\()(\\d+)(\\))', ts2)
        if msec:
            tail = ts2[msec.end():].split('</ul>')[0]
            shown = len(re.findall(r"<li class=['\"]tcard['\"][^>]*>", tail))
            if shown:
                ts2 = ts2[:msec.start(2)] + str(shown) + ts2[msec.end(2):]
        if ts2 != ts:
            io.open(tp, 'w', encoding='utf-8').write(ts2)
            changed.append(tp)
        print('tools page cards:', tcards)
except Exception as e:
    print('warn: tools page', e)


# قاعدة أخيرة: رقم صفحة دليل الأدوات لازم يساوي عدد الكروت المعروضة فيها بالظبط
# (580 أداة خارجية + كروت الاستوديو اللي بتظهر جوه نفس الصفحة)، مش رقم الريجستري.
try:
    tp = 'tools/index.html'
    ts = io.open(tp, encoding='utf-8').read()
    cards = len(re.findall(r"<li class=['\"]tcard['\"][^>]*>", ts))
    if cards:
        ts2 = re.sub(r'(<h1[^>]*>)أدوات الدليل \([\d٠-٩,]+\)', r'\g<1>أدوات الدليل (%d)' % cards, ts)
        ts2 = re.sub(r'"name": "أدوات الدليل \(\d+ أداة\)"', '"name": "أدوات الدليل (%d أداة)"' % cards, ts2)
        # سطر الوصف: الأرقام كلها مولّدة (كروت الصفحة، الخارجية، كروت الاستوديو المعروضة، المكتبة، الاستوديو، الإجمالي)
        shown = len(re.findall(r"<li class=['\"]tcard['\"][^>]*>\s*<a href=['\"]\.\./studio/", ts2))
        total = tools + LIB + studio
        desc = ('دليل أدوات الذكاء الاصطناعي المجانية — %d أداة في الدليل (%d خارجية و%d من الاستوديو)، '
                'و%d أداة في المكتبة و%d في الاستوديو — الإجمالي %d أداة.' % (cards, tools, shown, LIB, studio, total))
        ts2 = re.sub(r'(<p data-i18n="k\.ff67b7da37">)[^<]*(</p>)', lambda m: m.group(1) + desc + m.group(2), ts2)
        if ts2 != ts:
            io.open(tp, 'w', encoding='utf-8').write(ts2)
            if tp not in changed:
                changed.append(tp)
        print('tools page final: %d cards -> h1, JSON-LD and the description line' % cards)
except Exception as e:
    print('warn: tools page final', e)

print('files updated:', len(changed))
