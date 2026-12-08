import io
import json

p = 'index.html'
s = io.open(p, encoding='utf-8').read()

ART = ('<img class="hero-art" src="/assets/jelly/img/hero-jelly.svg" alt="" '
       'width="520" height="503" loading="eager" decoding="async">')

if 'hero-art' not in s:
    marker = '<header class="hero jhero">\n  <div class="wrap">'
    assert marker in s, 'hero marker not found'
    s = s.replace(marker, marker + '\n    ' + ART, 1)

tasks = json.load(io.open('data/tasks.json', encoding='utf-8'))

ICONS = {
    'compress': 'M4 20h16M6 20v-7a6 6 0 0 1 12 0v7',
    'img2pdf': 'M6 3h8l4 4v14H6z',
    'bg': 'M4 20 20 4',
    'video2text': 'M9 3v11a3 3 0 0 0 6 0V3M5 11a7 7 0 0 0 14 0',
    'summarize': 'M4 6h16M4 12h16M4 18h10',
    'cv': 'M3 7h18v13H3zM9 7V5h6v2',
    'translate': 'M4 6h9M8 6v2c0 4-4 6-4 6M12 12c0 4 5 6 5 6',
    'ocr': 'M11 11m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M16 16l4 4',
    'tts': 'M4 12v-1M8 15V9M12 18V6M16 15V9M20 12v-1',
    'pdfops': 'M6 3h8l4 4v14H6zM9 13h6M9 17h4',
    'imgedit': 'M3 4h18v16H3zM8.5 9.5a1.6 1.6 0 1 0 0-.1M4 17l5-5 4 4 3-3 4 4',
    'datafmt': 'M4 5h16v14H4zM4 10h16M4 15h16M9 5v14',
}

cards = []
for t in tasks:
    link = (t.get('tools') or [''])[0]
    if not link:
        continue
    d = ICONS.get(t['id'], 'M4 12h16')
    cards.append(
        '<a class="task" href="' + link + '">'
        '<span class="em"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></span>'
        '<span class="t"><b>' + t['title'] + '</b><span>' + (t.get('hint') or '') + '</span></span>'
        '<span class="arw" aria-hidden="true">←</span></a>'
    )

section = (
    '\n<section class="section tight jelly-tasks">\n  <div class="wrap">\n'
    '    <div class="section-head">\n      <div>\n'
    '        <span class="kicker">ابدأ من هنا</span>\n'
    '        <h2 class="h2">مش عارف تبدأ منين؟ قول مشكلتك</h2>\n'
    '        <p>اختار المهمة اللي عندك، وإحنا نوديك على الأداة اللي بتخلصها على طول.</p>\n'
    '      </div>\n      <a class="btn btn-ghost btn-sm" href="tasks">كل المهام</a>\n    </div>\n'
    '    <div class="tasks">\n      ' + '\n      '.join(cards) + '\n    </div>\n  </div>\n</section>\n'
)

if 'jelly-tasks' not in s:
    assert '</header>' in s
    s = s.replace('</header>', '</header>' + section, 1)

io.open(p, 'w', encoding='utf-8').write(s)
print('hero-art + tasks inserted; tasks =', len(cards))
