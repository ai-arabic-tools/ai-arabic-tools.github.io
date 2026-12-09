#!/usr/bin/env python3
"""Browser check: render pages with headless Chrome and count what a visitor
actually sees. Reads the data-i18n-stats attribute the runtime publishes and
counts Arabic runs left in the visible text.

  python3 _scripts/i18n-check.py --lang en --pages index.html tools/2short.html
  python3 _scripts/i18n-check.py --lang en --sample 25
"""
import argparse, functools, http.server, json, os, re, socketserver, subprocess, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR = re.compile(r'[\u0600-\u06FF]{2,}')

def serve(port):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', port), handler)
    httpd.RequestHandlerClass.log_message = lambda *a, **k: None
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd

def dump(url, budget=4000):
    cmd = ['google-chrome', '--headless', '--disable-gpu', '--no-sandbox',
           '--hide-scrollbars', '--virtual-time-budget=%d' % budget, '--dump-dom', url]
    return subprocess.run(cmd, capture_output=True, text=True, timeout=120).stdout

def visible_text(html):
    html = re.sub(r'(?is)<script.*?</script>|<style.*?</style>', ' ', html)
    html = re.sub(r'(?s)<[^>]+>', ' ', html)
    return re.sub(r'\s+', ' ', html)

def check(port, page, lang):
    url = 'http://127.0.0.1:%d/%s?lang=%s' % (port, page, lang)
    dom = dump(url)
    m = re.search(r'data-i18n-stats=\'([^\']+)\'', dom) or re.search(r'data-i18n-stats="([^"]+)"', dom)
    stats = json.loads(m.group(1).replace('&quot;', '"')) if m else None
    txt = visible_text(dom)
    runs = AR.findall(txt)
    return {'page': page, 'stats': stats, 'arabic_runs': len(runs),
            'arabic_samples': list(dict.fromkeys(runs))[:12]}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lang', default='en')
    ap.add_argument('--pages', nargs='*')
    ap.add_argument('--sample', type=int, default=0)
    ap.add_argument('--port', type=int, default=8123)
    ap.add_argument('--out', default='')
    a = ap.parse_args()
    pages = a.pages or []
    if a.sample:
        allp = []
        for dp, dn, fn in os.walk(ROOT):
            rel = os.path.relpath(dp, ROOT)
            if rel.split(os.sep)[0] in ('.git', 'vendor', '_scripts'):
                continue
            for f in sorted(fn):
                if f.endswith('.html'):
                    allp.append(os.path.relpath(os.path.join(dp, f), ROOT).replace(os.sep, '/'))
        allp.sort(key=lambda p: (p.count('/'), p))
        step = max(1, len(allp) // a.sample)
        pages = allp[::step][:a.sample]
    httpd = serve(a.port)
    rows = []
    try:
        for p in pages:
            r = check(a.port, p, a.lang)
            rows.append(r)
            st = r['stats'] or {}
            print('%-42s strings %4s translated %4s untranslated %4s skipped %2s | arabic runs %4d %s' % (
                p[:42], st.get('strings', '?'), st.get('translated', '?'), st.get('untranslated', '?'),
                st.get('skipped', '?'), r['arabic_runs'],
                ('e.g. ' + ' / '.join(r['arabic_samples'][:3])) if r['arabic_runs'] else ''))
    finally:
        httpd.shutdown()
    if a.out:
        json.dump(rows, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
