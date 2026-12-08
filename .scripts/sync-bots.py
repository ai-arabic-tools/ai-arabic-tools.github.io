#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يولّد أرقام صفحة البوتات من data/telegram-bots.json (مفيش رقم مكتوب بالإيد)."""
import io, json, re
D = json.load(io.open('data/telegram-bots.json', encoding='utf-8'))
vis = [b for b in D['bots'] if not b.get('hidden')]
n = len(vis)
AR = '٠١٢٣٤٥٦٧٨٩'
def ar(x): return ''.join(AR[int(c)] for c in str(x))
p = 'bots.html'
s = io.open(p, encoding='utf-8').read()
s = re.sub(r'<title>[^<]*</title>', '<title>بوتات تيليجرام — %s بوت تم اختبارها فعلًا</title>' % ar(n), s, count=1)
s = re.sub(r'(<meta name="description" content=")[^"]*(")',
           r'\g<1>بوتات تيليجرام مفيدة اتجربت فعلًا في تيليجرام وردّت (%s بوت) مقسومة بتسع أقسام: ذكاء اصطناعي، بحث وتلخيص، ترجمة، ملفات، صوت، إنتاجية، دين، تحميل وصور. كل بوت ليه وصف قصير وسبب استخدامه.\g<2>' % ar(n), s, count=1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*(")', r'\g<1>بوتات تيليجرام — %s بوت تم اختبارها فعلًا\g<2>' % ar(n), s, count=1)
s = s.replace('__BOTS__', ar(n))
s = re.sub(r'<b id="btested">[^<]*</b>', '<b id="btested">%s</b>' % ar(n), s)
io.open(p, 'w', encoding='utf-8').write(s)
print('bots visible:', n, '| total in data:', len(D['bots']), '| arabic:', ar(n))
