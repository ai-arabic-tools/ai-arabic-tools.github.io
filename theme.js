(function () {
  var KEY = 'ai_tools_theme';
  var THEMES = [
    ['gold', 'أسود وذهبي'],
    ['light', 'فاتح'],
    ['dark', 'غامق'],
    ['midnight', 'أزرق داكن'],
    ['forest', 'أخضر هادي'],
    ['violet', 'بنفسجي']
  ];
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}

  function fromURL() {
    try {
      var t = new URLSearchParams(location.search).get('theme');
      return t && THEMES.some(function (x) { return x[0] === t; }) ? t : null;
    } catch (e) { return null; }
  }

  var current = fromURL() || saved || 'gold';
  function apply(t, persist) {
    if (t === 'auto') t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    current = t;
    if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
    if (persist) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    try {
      var u = new URL(location.href);
      if (t) u.searchParams.set('theme', t); else u.searchParams.delete('theme');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } catch (e) {}
    var hero = document.querySelector('.hero');
    if (hero) { hero.style.backgroundColor = 'var(--surface)'; hero.style.backgroundImage = 'none'; }
    var btn = document.querySelector('.themebtn .tlabel');
    if (btn) {
      var name = (THEMES.filter(function (x) { return x[0] === t; })[0] || ['', 'تلقائي'])[1];
      btn.textContent = name;
    }
    document.querySelectorAll('.themepanel .titem').forEach(function (b) {
      b.setAttribute('aria-checked', b.dataset.theme === (t || '') ? 'true' : 'false');
    });
  }
  apply(current, false);

  function build() {
    var toggle = document.createElement('div');
    toggle.className = 'themetoggle';
    toggle.innerHTML =
      '<button type="button" class="themebtn" aria-haspopup="true" aria-expanded="false">' +
      '<span class="dot"></span><span class="tlabel">الثيم</span><span aria-hidden="true">▾</span></button>' +
      '<div class="themepanel" role="menu" hidden>' +
      THEMES.map(function (t) {
        return '<button type="button" class="titem" role="menuitemradio" data-theme="' + t[0] + '" aria-checked="false">' +
          '<span class="sw ' + t[0] + '"></span><span>' + t[1] + '</span></button>';
      }).join('') +
      '<button type="button" class="titem" role="menuitemradio" data-theme="auto" aria-checked="false">' +
      '<span class="sw" style="background:linear-gradient(135deg,#f6f5f2 50%,#0d1015 50%)"></span><span>تلقائي (حسب النظام)</span></button>' +
      '</div>';
    var top = document.querySelector('.top') || document.querySelector('.sitenav');
    if (top) {
      toggle.style.marginInlineStart = 'auto';
      top.appendChild(toggle);
    } else {
      toggle.style.position = 'fixed';
      toggle.style.insetInlineEnd = '16px';
      toggle.style.top = '64px';
      toggle.style.zIndex = '130';
      document.body.appendChild(toggle);
    }
    var btn = toggle.querySelector('.themebtn');
    var panel = toggle.querySelector('.themepanel');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('.titem');
      if (!b) return;
      apply(b.dataset.theme || null, true);
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.themetoggle')) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
    apply(current, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  /* إظهار تدريجي للكروت */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '120px 0px' });
    setTimeout(function () {
      document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 2.2) el.classList.add('in');
      });
    }, 900);
    function arm() {
      document.querySelectorAll('.grid > .card, .idx > a, .reclist > *').forEach(function (el, i) {
        if (el.classList.contains('reveal')) return;
        el.classList.add('reveal');
        el.style.transitionDelay = Math.min(i % 12, 8) * 28 + 'ms';
        io.observe(el);
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
    setTimeout(arm, 1200);
  }

  // mobile filter drawer: collapse chips + selects behind one button
  (function () {
    if (window.innerWidth > 640) return;
    var side = document.querySelector('.side');
    var chips = side && side.querySelector('#chips');
    var f2 = side && side.querySelector('.filters2');
    if (!side || !chips || !f2) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filterbtn';
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'فلتر';
    side.insertBefore(btn, chips);
    side.classList.add('collapsed');
    btn.addEventListener('click', function () {
      var open = side.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  })();
})();
