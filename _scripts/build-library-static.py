# -*- coding: utf-8 -*-
"""يحوّل كروت مكتبة الأدوات لستاتيك HTML وقت البناء (٨٠٥ لينك في الخام)، مع الحفاظ على الفلترة والبحث."""
import io, json, re, html, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
P = 'tools/library/index.html'
h = io.open(P, encoding='utf-8').read()

mt = re.search(r'window\.LIB_TOOLS = (\[.*?\]);\s*\n', h, re.S)
mc = re.search(r'window\.LIB_CATS = (\[.*?\]);\s*\n', h, re.S)
tools = json.loads(mt.group(1))
cats = json.loads(mc.group(1))
label = {c['slug']: c['label'] for c in cats}


def esc(s):
    return html.escape(s or '', quote=True)


cards = []
for t in tools:
    lab = label.get(t.get('c'), t.get('c', ''))
    cards.append(
        '<a class="library-card" href="%s" data-s="%s"><b>%s</b><span>%s</span>'
        '<span class="library-badge">%s</span>'
        '<button type="button" class="btn btn-ghost btn-sm" style="margin-top:var(--s2)" data-fav="%s">☆ ضيف للمفضلة</button></a>'
        % (esc(t['s']), esc(t['s']), esc(t['n']), esc(t['d']), esc(lab), esc(t['s'])))
static = '\n'.join(cards)

# 1) اكتب الكروت جوه #grid
h = re.sub(r'(<div class="library-grid" id="grid">)(.*?)(</div>)',
           lambda m: m.group(1) + '\n' + static + '\n  ' + m.group(3), h, count=1, flags=re.S)

# 2) عدّل render عشان مايمسحش الستاتيك أول مرة
h = h.replace("var cat = 'all', favOnly = false;",
              "var cat = 'all', favOnly = false, painted = false;", 1)
old_render = """  function render() {
    var needle = q.value.trim();
    var list = tools.filter(function (t) { return (cat === 'all' || t.c === cat) && (!favOnly || isFav(t.s)) && match(t, needle); });
    grid.innerHTML = '';
    list.forEach(function (t) { grid.appendChild(card(t)); });"""
new_render = """  function render(force) {
    var needle = q.value.trim();
    var list = tools.filter(function (t) { return (cat === 'all' || t.c === cat) && (!favOnly || isFav(t.s)) && match(t, needle); });
    if (force || painted || needle || cat !== 'all' || favOnly) {
      grid.innerHTML = '';
      list.forEach(function (t) { grid.appendChild(card(t)); });
    } else {
      [].forEach.call(grid.querySelectorAll('[data-fav]'), function (b) {
        b.textContent = isFav(b.getAttribute('data-fav')) ? '★ في المفضلة' : '☆ ضيف للمفضلة';
      });
    }
    painted = true;"""
assert old_render in h, 'render block not found'
h = h.replace(old_render, new_render, 1)

# 3) المفضلة تعيد الرسم فورًا
h = h.replace("else favs.push(s); save('lib-fav', favs); render(); }",
              "else favs.push(s); save('lib-fav', favs); render(true); }", 1)

# 4) مستمع واحد على الشبكة للكروت الستاتيك (تسجيل الفتح + المفضلة)
anchor = "  function buildCats() {"
listener = """  grid.addEventListener('click', function (e) {
    var fav = e.target.closest ? e.target.closest('[data-fav]') : null;
    if (fav) { e.preventDefault(); e.stopPropagation(); toggleFav(fav.getAttribute('data-fav')); return; }
    var a = e.target.closest ? e.target.closest('a.library-card') : null;
    if (a) rec(a.getAttribute('data-s') || a.getAttribute('href'));
  });
"""
assert anchor in h
h = h.replace(anchor, listener + anchor, 1)

io.open(P, 'w', encoding='utf-8').write(h)
print('tools:', len(tools), '| static links in file:', h.count('<a class="library-card"'))
