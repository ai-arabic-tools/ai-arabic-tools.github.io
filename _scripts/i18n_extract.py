#!/usr/bin/env python3
"""Shared extraction rules for the key-based i18n build and audit.

A "string" is a text node or an attribute value a visitor can read. These rules
are the single source of truth: i18n-build.py annotates pages with them,
i18n-audit.py measures coverage with them, and i18n.js applies keys using the
same filters (empty and symbol-only nodes carry no key).
"""
import re
from html.parser import HTMLParser

VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
SKIP_TAGS = {'script','style','noscript','textarea','pre','code','kbd','samp','svg'}
SKIP_CLASS = {'langswitch','langmodal','no-i18n'}
TRANSLATABLE_ATTRS = ('placeholder','aria-label','title','alt')
META_KEYS = (('meta','name','description'),('meta','property','og:description'),
             ('meta','property','og:title'),('meta','name','twitter:title'))
LETTER = re.compile(r'[^\W\d_]', re.UNICODE)

def norm(s):
    return re.sub(r'\s+', ' ', s or '').strip()

def translatable(s):
    return bool(s) and bool(LETTER.search(s))

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.line_off = [0]
        self.open = []      # indices of open elements
        self.elements = []  # {'tag','attrs','offset','texts','skip'}
        self._raw = ''

    def feed_page(self, raw):
        self._raw = raw
        off = [0]
        for line in raw.splitlines(keepends=True):
            off.append(off[-1] + len(line))
        self.line_off = off
        self.feed(raw)
        self.close()
        return self

    def _abs(self, pos):
        line, col = pos
        return self.line_off[line - 1] + col

    def _skipping(self):
        return any(self.elements[i]['skip'] for i in self.open)

    def _push(self, tag, attrs):
        d = dict(attrs)
        cls = set((d.get('class') or '').split())
        skip = tag in SKIP_TAGS or bool(cls & SKIP_CLASS) or 'data-no-i18n' in d
        # opt-in: a <pre> that holds a page's own body text (prompt templates) is
        # translatable on purpose, so it is not skipped like code samples are
        if 'data-i18n-body' in d:
            skip = False
        idx = len(self.elements)
        self.elements.append({'tag': tag, 'attrs': attrs, 'offset': self._abs(self.getpos()),
                              'texts': [], 'skip': self._skipping() or skip})
        if tag not in VOID:
            self.open.append(idx)

    def handle_starttag(self, tag, attrs):
        self._push(tag, attrs)

    def handle_startendtag(self, tag, attrs):
        self._push(tag, attrs)
        if tag not in VOID and self.open and self.elements[self.open[-1]]['tag'] == tag:
            self.open.pop()

    def handle_endtag(self, tag):
        for i in range(len(self.open) - 1, -1, -1):
            if self.elements[self.open[i]]['tag'] == tag:
                del self.open[i:]
                return

    def handle_data(self, data):
        if not self.open:
            return
        e = self.elements[self.open[-1]]
        if e['skip']:
            return
        t = norm(data)
        if translatable(t):
            e['texts'].append(t)

def scan(html):
    """Elements carrying translatable strings, in document order."""
    p = Page().feed_page(html)
    out = []
    for e in p.elements:
        if e['skip']:
            continue
        d = dict(e['attrs'])
        texts = list(e['texts'])
        attrs = {}
        for a in TRANSLATABLE_ATTRS:
            v = d.get(a)
            if v and translatable(norm(v)):
                attrs[a] = norm(v)
        for tag, ak, av in META_KEYS:
            if e['tag'] == tag and d.get(ak) == av and d.get('content') and translatable(norm(d['content'])):
                attrs['content'] = norm(d['content'])
        if texts or attrs:
            out.append({'tag': e['tag'], 'offset': e['offset'], 'texts': texts, 'attrs': attrs})
    return out

def strings_of(html):
    out = []
    for e in scan(html):
        out += [('text', t) for t in e['texts']]
        out += [(a, v) for a, v in e['attrs'].items()]
    return out
