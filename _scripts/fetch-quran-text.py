#!/usr/bin/env python3
"""بينزّل نصوص المصحف (رسم عثماني) والترجمة الإنجليزية جوه data/quran/.

وقت البناء بس — صفحة المصحف بتقرأ من data/quran/NNN.json ومابتدعيش أي API وقت الفتح.

    python3 _scripts/fetch-quran-text.py
"""

import json
import os
import urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(REPO, 'data', 'quran')
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read())


def main():
    ar = get('https://api.alquran.cloud/v1/quran/quran-uthmani')['data']['surahs']
    en = get('https://api.alquran.cloud/v1/quran/en.sahih')['data']['surahs']
    os.makedirs(OUT, exist_ok=True)
    for a, e in zip(ar, en):
        n = a['number']
        obj = {
            'ar': {'number': n, 'name': a['name'], 'englishName': a['englishName'],
                   'englishNameTranslation': a['englishNameTranslation'],
                   'revelationType': a['revelationType'], 'numberOfAyahs': len(a['ayahs']),
                   'ayahs': [{'numberInSurah': x['numberInSurah'], 'text': x['text']} for x in a['ayahs']]},
            'en': {'number': n,
                   'ayahs': [{'numberInSurah': x['numberInSurah'], 'text': x['text']} for x in e['ayahs']]},
        }
        with open(os.path.join(OUT, '%03d.json' % n), 'w', encoding='utf-8') as f:
            f.write(json.dumps(obj, ensure_ascii=False, separators=(',', ':')))
    print('quran: 114 files ->', OUT)


if __name__ == '__main__':
    main()
