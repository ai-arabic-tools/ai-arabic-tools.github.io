#!/usr/bin/env python3
"""يحوّل أقسام فهرس الهوم (index.html) لأكورديون <details> مقفول — نفس نمط مركز المكتبة.

<section class="group" data-cat="chat"><h2>…<span class="n">34</span></h2><div class="grid">…</div></section>
  ↓
<details class="group hsec" data-cat="chat"><summary class="hsum"><h2>…</h2></summary><div class="grid">…</div></details>

الاستخدام:  python3 _scripts/home-sections.py --apply
            python3 _scripts/home-sections.py --validate
"""
import io, re, sys

PATH = 'index.html'
SEC = re.compile(r'<section class="group" data-cat="([^"]+)"><h2>(.*?)</h2><div class="grid">(.*?)</div></section>', re.S)
DET = re.compile(r'<details class="group hsec" data-cat="([^"]+)"><summary class="hsum"><h2>(.*?)</h2></summary><div class="grid">(.*?)</div></details>', re.S)


def transform(s):
    return SEC.subn(lambda m: '<details class="group hsec" data-cat="%s"><summary class="hsum"><h2>%s</h2></summary><div class="grid">%s</div></details>' % (m.group(1), m.group(2), m.group(3)), s)


def validate(s, before_cards):
    problems = []
    n_det = len(DET.findall(s))
    n_sec = len(SEC.findall(s))
    n_cards = s.count('<article class="card')
    if n_sec:
        problems.append('لسه فيه %d <section class="group">' % n_sec)
    if n_det == 0:
        problems.append('مفيش <details class="group hsec">')
    if n_cards != before_cards:
        problems.append('عدد الكروت اتغيّر: %d → %d' % (before_cards, n_cards))
    if s.count('</details>') < n_det:
        problems.append('</details> ناقص')
    if '<summary class="hsum"><h2>' not in s:
        problems.append('مفيش summary/h2')
    return n_det, n_cards, problems


def main():
    s = io.open(PATH, encoding='utf-8').read()
    before_cards = s.count('<article class="card')
    if '--apply' in sys.argv:
        out, n = transform(s)
        if n == 0:
            print('مفيش أقسام تتحوّل (يمكن متحوّلة قبل كده)')
        else:
            io.open(PATH, 'w', encoding='utf-8').write(out)
            print('اتحوّل %d قسم' % n)
        s = io.open(PATH, encoding='utf-8').read()
    n_det, n_cards, problems = validate(s, before_cards)
    print('أقسام details: %d | كروت: %d | مشاكل: %d' % (n_det, n_cards, len(problems)))
    for p in problems:
        print('  -', p)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
