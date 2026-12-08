/* تنظيف ?theme= من الرابط */
(function () {
  try {
    var u = new URL(location.href);
    if (u.searchParams.has('theme')) {
      u.searchParams.delete('theme');
      var clean = u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash;
      history.replaceState(null, '', clean);
    }
  } catch (e) {}
})();
(function () {
  var KEY = 'ai_tools_theme';
  var THEMES = [
    ['jelly', 'الجيلي'],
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

  var current = fromURL() || 'jelly';
  function apply(t, persist) {
    if (t === 'auto') t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    current = t;
    if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
    if (persist) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    var hero = document.querySelector('.hero');
    if (hero) { hero.style.backgroundColor = 'var(--surface)'; hero.style.backgroundImage = 'none'; }
    var btn = document.querySelector('.themebtn .tlabel');
    if (btn) {
      var name = (THEMES.filter(function (x) { return x[0] === t; })[0] || ['', 'تلقائي'])[1];
      btn.textContent = 'الثيم: ' + name;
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

  /* مبدّل الثيم اتشال: الجيلي هو الثيم الوحيد */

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

/* ===== الجيلي: حركة وتفاصيل ===== */
document.documentElement.classList.add('js');
(function(){
  var cards=[].slice.call(document.querySelectorAll('.card'));
  cards.forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect();
      c.style.setProperty('--mx',(e.clientX-r.left)+'px');
      c.style.setProperty('--my',(e.clientY-r.top)+'px');
    });
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'150px'});
    cards.forEach(function(c){ io.observe(c); });
  } else { cards.forEach(function(c){ c.classList.add('in'); }); }
  ['#stat-tools','#stat-cats'].forEach(function(sel){
    var el=document.querySelector(sel); if(!el) return;
    var target=parseInt(el.textContent,10)||0, t0=null;
    function step(t){ if(t0===null) t0=t; var p=Math.min(1,(t-t0)/900);
      el.textContent=Math.round(target*(0.25+0.75*p));
      if(p<1) requestAnimationFrame(step); else el.textContent=target; }
    requestAnimationFrame(step);
  });
})();

/* ====== بوب أب الأذكار ====== */
(function () {
  var KEY = 'adhkar_dismissed';
  try { if (sessionStorage.getItem(KEY) === '1') return; } catch (e) {}
  var ADH = [
    ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', 'تسبيح · متفق عليه'],
    ['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 'تسبيح · متفق عليه'],
    ['سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ', 'تسبيح · صحيح مسلم'],
    ['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', 'استغفار · متفق عليه'],
    ['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 'الصلاة على النبي'],
    ['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', 'أذكار الصباح · صحيح مسلم'],
    ['اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', 'أذكار الصباح · صحيح الترمذي'],
    ['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', 'أذكار المساء · صحيح مسلم'],
    ['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'أذكار النوم · صحيح البخاري'],
    ['اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَجْمَعُ عِبَادَكَ', 'أذكار النوم · صحيح الترمذي'],
    ['حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', 'ذكر · سنن أبي داود'],
    ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'ذكر · متفق عليه']
  ];
  var box = null, last = 0, i = Math.floor(Math.random() * ADH.length);
  function busy() {
    if (document.querySelector('.studio, .grid-cards, #gridpane')) return true;
    // الكارت بقى داخل تدفّق الصفحة (مش عائم)، فمش محتاج يختبي عند عمود البحث أو الفوتر
    var f = document.querySelectorAll('input[type=file]');
    for (var k = 0; k < f.length; k++) { if (f[k].files && f[k].files.length) return true; }
    if (document.querySelector('[data-tool-busy="1"]')) return true;
    return false;
  }

  function hide() {
    if (!box) return;
    var b = box; box = null; b.classList.remove('in');
    b.style.maxHeight = '0px'; b.style.marginBottom = '0px'; b.style.paddingTop = '0px'; b.style.paddingBottom = '0px';
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 220);
  }
  function close() {
    hide();
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }
  function show() {
      if (box || busy()) return;
    if (Date.now() - last < 60000) return;
    last = Date.now();
    i = (i + 1 + Math.floor(Math.random() * (ADH.length - 1))) % ADH.length;
    var d = ADH[i];
    box = document.createElement('aside');
    box.className = 'adhkar';
    box.setAttribute('role', 'status');
    box.innerHTML = '<button type="button" class="adhkar-x" aria-label="إغلاق">×</button>' +
      '<p class="adhkar-t"></p><span class="adhkar-s"></span>';
    box.querySelector('.adhkar-t').textContent = d[0];
    box.querySelector('.adhkar-s').textContent = d[1];
    box.querySelector('.adhkar-x').addEventListener('click', close);
    var host = document.querySelector('main') || document.querySelector('.wrap');
    box.className = 'adhkar adhkar-inline';
    if (host) {
      var anchor = host.querySelector('.results, #grid, .card, article, .caps, .recs');
      if (anchor) host.insertBefore(box, anchor); else host.insertBefore(box, host.firstChild);
    } else { document.body.appendChild(box); }
    var shown = box;
    requestAnimationFrame(function () { if (shown) shown.classList.add('in'); });
    setTimeout(function () { if (box === shown) hide(); }, 7200);
  }
  function next() {
    var wait = 10 * 60000;
    setTimeout(function () { show(); next(); }, wait);
  }
  // لو المستخدم لمس البحث أو الفلاتر، الكارت يختفي فورًا
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#searchbar, .side, #q')) hide();
  }, true);
  document.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#searchbar, .side, #q')) hide();
  }, true);
  setTimeout(show, 5000);
  next();
  var navE = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  var origURL = (navE && navE.name) || location.href;
  if (/[?&]adhkar=1/.test(origURL) || location.hash === '#adhkar') setTimeout(show, 1000);
})();

/* ====== دوك متحرك ====== */
(function () {
  var d = document.querySelector('.jdock');
  if (!d || d.getAttribute('data-dup')) return;
  if (window.innerWidth <= 899) {   // الموبايل: الدوك بيزحف باللمس، مفيش تكرار ولا ماركي
    var act = d.querySelector('.jpill.on');
    var center = function () {
      if (!act || d.scrollWidth <= d.clientWidth + 2) return;
      try { act.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', center); else center();
    window.addEventListener('load', center);
    return;
  }
  var n = d.children.length;
  var clone = d.cloneNode(true);
  for (var i = 0; i < clone.children.length; i++) {
    clone.children[i].setAttribute('aria-hidden', 'true');
    clone.children[i].setAttribute('tabindex', '-1');
  }
  while (clone.firstChild) d.appendChild(clone.firstChild);
  d.setAttribute('data-dup', '1');
  d.setAttribute('data-n', n);
})();
