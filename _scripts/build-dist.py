#!/usr/bin/env python3
"""بيبني مجلد dist اللي بيتنشر على Cloudflare Pages: ملفات الموقع بس.

بيتستثنى: _scripts/ و .git و .github و dist نفسه و node_modules
وأي ملف/مجلد بيبدأ بنقطة أو شرطة سفلية، وأي *.template*.

الاستخدام:  python3 _scripts/build-dist.py
"""
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')

SKIP_DIRS = {'_scripts', '.git', '.github', 'dist', 'node_modules', '.wrangler'}
SKIP_FILES = {'.gitignore', '.nojekyll'}


def skip_dir(name):
    return name in SKIP_DIRS or name.startswith('.') or name.startswith('_')


def skip_file(name):
    if name in SKIP_FILES:
        return True
    return '.template' in name or name.endswith('.py') or name.endswith('.mjs')


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    copied = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if not skip_dir(d))
        rel = os.path.relpath(dirpath, ROOT)
        out = DIST if rel == '.' else os.path.join(DIST, rel)
        os.makedirs(out, exist_ok=True)
        for f in sorted(filenames):
            if skip_file(f):
                continue
            shutil.copy2(os.path.join(dirpath, f), os.path.join(out, f))
            copied += 1
    size = sum(
        os.path.getsize(os.path.join(dp, f))
        for dp, _, fs in os.walk(DIST) for f in fs
    )
    print(f'dist: {copied} ملف، {size / 1048576:.1f} م.ب')
    for bad in ('_scripts', '.git', 'node_modules', 'dist'):
        if os.path.exists(os.path.join(DIST, bad)):
            print(f'خطأ: {bad} اتنسخ لـdist', file=sys.stderr)
            return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
