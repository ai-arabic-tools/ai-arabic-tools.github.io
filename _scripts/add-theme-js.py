#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يتأكد إن كل صفحة HTML بتحمّل theme.js (مبدّل الثيم + الزرار).
الصفحات اللي مبنيّة على قالب tool-shell القديم بتاخده من assets/js/tool-shell.js،
والسكربت ده بيغطّي الباقي (prompts / about / contact / privacy / terms …).

الاستخدام: python3 _scripts/add-theme-js.py [--apply]
"""
import glob, io, os, re, sys

TAG = '<script src="%stheme.js?v=67" defer></script>'


def prefix_for(path):
    return '../' * path.count('/')


def main():
    apply = '--apply' in sys.argv
    missing, fixed = [], 0
    for path in sorted(glob.glob('**/*.html', recursive=True)):
        t = io.open(path, encoding='utf-8', errors='ignore').read()
        if 'theme.js' in t:
            continue
        missing.append(path)
        if not apply:
            continue
        tag = TAG % prefix_for(path)
        if '</body>' in t:
            t = t.replace('</body>', tag + '\n</body>', 1)
        else:
            t = t + '\n' + tag + '\n'
        io.open(path, 'w', encoding='utf-8').write(t)
        fixed += 1
    print(('applied: %d' % fixed) if apply else ('missing: %d' % len(missing)))
    for m in missing[:8]:
        print('  ', m)
    return 0


if __name__ == '__main__':
    sys.exit(main())
