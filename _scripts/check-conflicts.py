#!/usr/bin/env python3
"""يفحص الموقع كله عن علامات تعارض ميرج اتكمّتت بالغلط.

بيشتغل قبل كل پوش:  python3 _scripts/check-conflicts.py
بيرجع بكود 1 لو لقى أي علامة، وبيكتب الملف ورقم السطر.
علامات التعارض بتتكتب في أول السطر، فمش بنلمس أي نص عادي فيه شرطات أو «HEAD».
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTS = ('.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.md', '.py', '.webmanifest')
SKIP_DIRS = {'.git', 'node_modules', 'vendor', 'preview'}
START = re.compile(r'^<{7}(\s|$)')
MID = re.compile(r'^={7}\s*$')
END = re.compile(r'^>{7}(\s|$)')
BRANCHY = re.compile(r'^(?:<{7}|>{7})\s*\S+')


def scan():
    hits = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            if not name.endswith(EXTS):
                continue
            path = os.path.join(dirpath, name)
            rel = os.path.relpath(path, ROOT)
            try:
                with open(path, encoding='utf-8', errors='replace') as fh:
                    for no, line in enumerate(fh, 1):
                        line = line.rstrip('\n')
                        if START.match(line) or MID.match(line) or END.match(line):
                            hits.append((rel, no, line[:60]))
            except OSError as exc:
                print('تحذير: مش قادر أقرا %s (%s)' % (rel, exc))
    return hits


def main():
    hits = scan()
    if not hits:
        print('تمام: مفيش أي علامة تعارض ميرج في الموقع.')
        return 0
    print('لقيت %d علامة تعارض:' % len(hits))
    for rel, no, text in hits:
        print('  %s:%d  %s' % (rel, no, text))
    return 1


if __name__ == '__main__':
    sys.exit(main())
