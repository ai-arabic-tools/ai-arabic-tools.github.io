#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يقصّر عناوين الصفحات (≤٦٥ حرف) وأوصافها (≤١٦٥ حرف) من غير ما يقطع كلمة.

بيتشرّح بعد أي بناء: python3 _scripts/fix-seo-lengths.py
"""
import glob
import html
import io
import re

TITLE_MAX = 65
DESC_MAX = 165
SUFFIX = ' — حدود الخطة المجانية'


def shorten(text, limit, ellipsis=''):
    """يقصّر النص عند آخر مسافة قبل الحد، ويضيف علامة لو اتقص."""
    text = text.strip()
    if len(text) <= limit:
        return text
    cut = text[:limit - len(ellipsis)].rstrip()
    space = cut.rfind(' ')
    if space > limit * 0.55:
        cut = cut[:space]
    return cut.rstrip(' —-،,:') + ellipsis


def fix_title(title):
    t = html.unescape(title).strip()
    if len(t) <= TITLE_MAX:
        return None
    if t.endswith(SUFFIX):
        t2 = t[:-len(SUFFIX)].strip()
        if len(t2) >= 15:
            t = t2
    if len(t) > TITLE_MAX and ' — ' in t:
        head = t.rsplit(' — ', 1)[0].strip()
        if len(head) >= 15:
            t = head
    t = shorten(t, TITLE_MAX)
    return t if t != html.unescape(title).strip() else None


def fix_desc(desc):
    d = html.unescape(desc).strip()
    if len(d) <= DESC_MAX:
        return None
    return shorten(d, DESC_MAX, '…')


def main():
    n_t = n_d = 0
    for path in sorted(glob.glob('**/*.html', recursive=True)):
        if path.startswith('_scripts/') or path.startswith('google'):
            continue
        src = io.open(path, encoding='utf-8', errors='ignore').read()
        out = src

        m = re.search(r'<title>(.*?)</title>', out, re.S)
        if m:
            new = fix_title(m.group(1))
            if new:
                out = out[:m.start(1)] + html.escape(new, quote=False) + out[m.end(1):]
                n_t += 1

        m = re.search(r'<meta name="description" content="(.*?)"', out, re.S)
        if m:
            new = fix_desc(m.group(1))
            if new:
                out = out[:m.start(1)] + html.escape(new, quote=False) + out[m.end(1):]
                n_d += 1

        if out != src:
            io.open(path, 'w', encoding='utf-8').write(out)

    print('titles shortened:', n_t, '| descriptions shortened:', n_d)


if __name__ == '__main__':
    main()
