/* i18n helper — لازم يكون متاح لكل الأجزاء: أجزاء البحث السريع والأذكار كانت بتنادي T من غير تعريف فبترمي ReferenceError */
function T(k, vars) { return (window.I18N && window.I18N.t) ? window.I18N.t(k, vars) : ''; }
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
  /* every visible label comes from the catalog (i18n/ui.json), never from this file */
  function T(k, vars) { return (window.I18N && window.I18N.t) ? window.I18N.t(k, vars) : ''; }
  var THEMES = [
    ['jelly', 'theme.jelly'],
    ['gold', 'theme.gold'],
    ['light', 'theme.light'],
    ['dark', 'theme.dark'],
    ['midnight', 'theme.midnight'],
    ['forest', 'theme.forest'],
    ['violet', 'theme.violet']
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

  /* الترتيب: ?theme= في الرابط، بعدين اللي اتحفظ في المتصفح، بعدين الجيلي */
  var validSaved = saved && THEMES.some(function (x) { return x[0] === saved; }) ? saved : null;
  var current = fromURL() || validSaved || 'jelly';
  function apply(t, persist) {
    if (t === 'auto') t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    current = t;
    if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
    /* تبديل فوري: نوقف الانتقالات لحظة التغيير عشان مفيش عنصر يفضل بلون الثيم القديم */
    root.classList.add('theme-swap');
    void root.offsetWidth;
    clearTimeout(window.__themeSwapT);
    window.__themeSwapT = setTimeout(function () { root.classList.remove('theme-swap'); }, 240);
    if (persist) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    var hero = document.querySelector('.hero');
    if (hero) { hero.style.backgroundColor = 'var(--surface)'; hero.style.backgroundImage = 'none'; }
    var btn = document.querySelector('.themebtn .tlabel');
    if (btn) {
      var tk = (THEMES.filter(function (x) { return x[0] === t; })[0] || ['', 'theme.auto'])[1];
      btn.textContent = T('theme.button', { name: T(tk) });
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
      '<span class="dot"></span><span class="tlabel">' + T('theme.label') + '</span><span aria-hidden="true">▾</span></button>' +
      '<div class="themepanel" role="menu" hidden>' +
      '<div class="tp-head"><b>' + T('theme.label') + '</b><button type="button" class="tp-close" aria-label="' + T('theme.close') + '">×</button></div>' +
      THEMES.map(function (t) {
        return '<button type="button" class="titem" role="menuitemradio" data-theme="' + t[0] + '" aria-checked="false">' +
          '<span class="sw ' + t[0] + '"></span><span>' + T(t[1]) + '</span></button>';
      }).join('') +
      '<button type="button" class="titem" role="menuitemradio" data-theme="auto" aria-checked="false">' +
      '<span class="sw" style="background:linear-gradient(135deg,#f6f5f2 50%,#0d1015 50%)"></span><span>' + T('theme.auto_system') + '</span></button>' +
      '</div>';
    var top = document.querySelector('.top') || document.querySelector('.sitenav') || document.querySelector('.jtop');
    var mob = window.matchMedia && window.matchMedia('(max-width:760px)').matches;
    function placeInHead(){
      var ls = document.querySelector('.langswitch');
      var host = (ls && ls.parentNode) || document.querySelector('header .wrap') || document.querySelector('header') || document.querySelector('.qhead .wrap');
      if (!host) return false;
      toggle.classList.add('inhead');
      if (ls && ls.parentNode === host) host.insertBefore(toggle, ls); else host.appendChild(toggle);
      return true;
    }
    if (mob && placeInHead()) {
      [600, 1800].forEach(function(ms){ setTimeout(function(){ if (document.querySelector('.langswitch')) placeInHead(); }, ms); });
    } else if (top) {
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
    var PP = ['position','inset-inline-start','inset-inline-end','top','left','right','width','min-width','max-width','max-height','overflow-y'];
    function placePanel(){
      if (!mob) { PP.forEach(function(k){ panel.style.removeProperty(k); }); return; }
      var r = btn.getBoundingClientRect();
      var vh = window.innerHeight || 640;
      var top = Math.max(8, Math.round(r.bottom) + 8);
      panel.style.setProperty('position', 'fixed', 'important');
      panel.style.setProperty('inset-inline-start', '16px', 'important');
      panel.style.setProperty('inset-inline-end', '16px', 'important');
      panel.style.setProperty('left', '16px', 'important');
      panel.style.setProperty('right', '16px', 'important');
      panel.style.setProperty('top', top + 'px', 'important');
      panel.style.setProperty('width', 'auto', 'important');
      panel.style.setProperty('min-width', '0', 'important');
      panel.style.setProperty('max-width', 'calc(100vw - 32px)', 'important');
      panel.style.setProperty('max-height', Math.max(180, vh - top - 24) + 'px', 'important');
      panel.style.setProperty('overflow-y', 'auto', 'important');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.hidden;
      if (open) placePanel();
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var closeBtn = panel.querySelector('.tp-close');
    if (closeBtn) closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      try { btn.focus(); } catch (err) {}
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

  /* نداء البناء: بيضيف زر الثيمات في .top (أو ثابت لو مفيش نافبار) */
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
    btn.textContent = T('ui.filter');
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
    var target=parseInt(el.textContent,10)||0, t0=null, done=false;
    function finish(){ if(done) return; done=true; el.textContent=target; }
    var reduce=false;
    try{ reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
    if(reduce||!window.requestAnimationFrame){ finish(); return; }
    function step(t){ if(done) return; if(t0===null) t0=t; var p=Math.min(1,(t-t0)/900);
      el.textContent=Math.round(target*(0.25+0.75*p));
      if(p<1) requestAnimationFrame(step); else finish(); }
    setTimeout(finish,1200);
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
  /* switching to another language drops a card that is already on the page */
  document.addEventListener('i18n:lang', function (ev) {
    var c = String((ev.detail && ev.detail.lang) || '').toLowerCase();
    if (c && c.indexOf('ar') !== 0 && box && box.parentNode) { box.parentNode.removeChild(box); box = null; }
  });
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
    /* the remembrance card is Arabic scripture: it is not shown on other languages */
    if (window.I18N && window.I18N.uiLang && window.I18N.uiLang !== 'ar') return;
    if (!(window.I18N && window.I18N.uiLang)) {
      /* pages that do not load i18n/ui.js: read the language from the page itself */
      var lg = '';
      try { lg = new URLSearchParams(location.search).get('lang') || localStorage.getItem('ai_tools_lang') || ''; } catch (e) {}
      if (!lg) { try { lg = document.documentElement.getAttribute('lang') || ''; } catch (e) {} }
      if (lg && String(lg).toLowerCase().indexOf('ar') !== 0) return;
    }
    if (Date.now() - last < 60000) return;
    last = Date.now();
    i = (i + 1 + Math.floor(Math.random() * (ADH.length - 1))) % ADH.length;
    var d = ADH[i];
    box = document.createElement('aside');
    box.className = 'adhkar';
    box.setAttribute('role', 'status');
    box.innerHTML = '<button type="button" class="adhkar-x" aria-label="' + T('theme.close') + '">×</button>' +
      '<p class="adhkar-t"></p><span class="adhkar-s"></span>';
    box.querySelector('.adhkar-t').textContent = d[0];
    box.querySelector('.adhkar-s').textContent = d[1];
    box.querySelector('.adhkar-x').addEventListener('click', close);
    var host = document.querySelector('main') || document.querySelector('.wrap');
    box.className = 'adhkar adhkar-inline';
    if (host) {
      var anchor = host.querySelector('.results, #grid, .card, article, .caps, .recs');
      var guard = 0;
      while (anchor && anchor.parentElement && guard++ < 4) {
        var pd = getComputedStyle(anchor.parentElement).display || '';
        if (pd.indexOf('grid') === -1 && pd.indexOf('flex') === -1) break;
        anchor = anchor.parentElement;
      }
      var narrow = window.matchMedia && window.matchMedia('(max-width:760px)').matches;
      if (narrow) { host.appendChild(box); }
      else if (anchor && anchor !== host && anchor.parentNode === host) host.insertBefore(box, anchor);
      else if (host.firstChild) host.insertBefore(box, host.firstChild);
      else host.appendChild(box);
    } else { document.body.appendChild(box); }
    var shown = box;
    requestAnimationFrame(function () { if (shown) shown.classList.add('in'); });
  }
  function next() { /* مفيش إعادة ظهور تلقائية ولا إخفاء مؤقت: الكارت بيفضل لحد ما الزائر يقفله */ }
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

/* ====== بحث سريع Ctrl+K ====== */
(function(){
  var seg = location.pathname.replace(/\/[^/]*$/, '').split('/').filter(Boolean);
  var ROOT = new Array(seg.length + 1).join('../');
  var REC = 'cmdk_recent_v1';
  var FAV = 'ai_tools_favs';
  var IDX = null, IDXFULL = null, CATS = [], loading = false, el = null, input = null, list = null, cur = -1, rows = [];
  var TOOLS_TOTAL = 1512, BAR_TEXT = T('ui.search_bar', { n: 1512 }) || 'ابحث في 1512 عنصر…';

  function N(s){
    return (s || '').toString()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0660-\u0669]/g, function(d){ return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); })
      .replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
      .replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }
  var PH = [
    ['شيل الخلفيه', ['ازاله الخلفيه', 'خلفيه', 'background']],
    ['نص من صوت', ['تحويل الصوت الي نص', 'تفريغ', 'transcrib']],
    ['قص فيديو', ['تحرير فيديو', 'مونتاج', 'فيديو', 'capcut', 'descript']],
    ['سي في', ['سيره ذاتيه', 'cv', 'resume']],
    ['لوجو', ['لوجو', 'شعار', 'logo']],
    ['ضغط صوره', ['ضغط الصور', 'compress']],
    ['ضغط بي دي اف', ['ضغط pdf', 'pdf']],
    ['ترجمه', ['ترجمه', 'translate']],
    ['تلخيص', ['تلخيص', 'summar']]
  ];
  function terms(q){
    var nq = N(q), out = [nq];
    for (var i = 0; i < PH.length; i++) if (nq.indexOf(N(PH[i][0])) !== -1) out = out.concat(PH[i][1].map(N));
    return out.filter(Boolean);
  }
  function has(text, t){
    // مصطلح متعدد الكلمات لازم يبدأ من أول كلمة، مش جوه كلمة
    if (t.indexOf(' ') !== -1){
      return new RegExp('(^|\\s)' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(text);
    }
    if (t.length <= 3 && /^[a-z0-9]+$/.test(t)){
      return new RegExp('(^|[^a-z0-9])' + t + '([^a-z0-9]|$)').test(text);
    }
    return text.indexOf(t) !== -1;
  }
  function score(it, ts){
    var name = it._n, body = it._s, best = 0;
    for (var i = 0; i < ts.length; i++){
      var t = ts[i];
      var shortLatin = t.length <= 3 && /^[a-z0-9]+$/.test(t);
      var sc = name.indexOf(t) === 0 ? 12 : (name.indexOf(t) !== -1 ? 9 : (shortLatin ? 0 : (has(body, t) ? 3 : 0)));
      if (sc > best) best = sc;
    }
    return best;
  }
  function readLS(key, def){
    var fallback;
    try { fallback = JSON.parse(def); } catch(e){ fallback = def; }
    try {
      var v = JSON.parse(localStorage.getItem(key) || def);
      return v === null || v === undefined ? fallback : v;
    } catch(e){ return fallback; }
  }
  function recent(){ var r = readLS(REC, '[]'); return Array.isArray(r) ? r : []; }
  function remember(it){
    try {
      var r = recent().filter(function(x){ return x.u !== it.u; });
      r.unshift({t: it.t, u: it.u, k: it.k});
      localStorage.setItem(REC, JSON.stringify(r.slice(0, 6)));
    } catch(e){}
  }
  function build(){
    el = document.createElement('div');
    el.className = 'cmdk';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', T('cmdk.label'));
    el.innerHTML = '<div class="cmdk-box">' +
      '<div class="cmdk-logo"><img src="' + ROOT + 'assets/logo/logo-a.svg" alt="" width="22" height="22"><b>' + T('cmdk.brand') + '</b><span>' + T('cmdk.count', { n: TOOLS_TOTAL }) + '</span>' +
        '<button type="button" class="cmdk-x" aria-label="' + T('cmdk.close') + '">✕</button></div>' +
      '<div class="cmdk-top"><input class="cmdk-q" type="search" autocomplete="off" aria-label="' + T('cmdk.label') + '">' +
      '<span class="cmdk-k">Ctrl K</span></div>' +
      '<div class="cmdk-list" role="listbox"></div>' +
      '<div class="cmdk-foot"><span>' + T('cmdk.nav') + '</span><span>' + T('cmdk.open') + '</span><span>' + T('cmdk.esc') + '</span></div></div>';
    document.body.appendChild(el);
    input = el.querySelector('.cmdk-q');
    list = el.querySelector('.cmdk-list');
    el.addEventListener('click', function(e){ if (e.target === el) close(); });
    var xb = el.querySelector('.cmdk-x');
    if (xb) xb.addEventListener('click', function(e){ e.preventDefault(); close(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function(e){
      if (e.key === 'ArrowDown'){ e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); move(-1); }
      else if (e.key === 'Enter'){ e.preventDefault(); var r = rows[cur] || rows[0]; if (r) go(r); }
      else if (e.key === 'Escape'){ e.preventDefault(); close(); }
    });
  }
  var ENGINE = null, ENGP = null, BYU = {}, EFAILED = false, IDXREADY = false, IDXLOADING = false;
  var SEARCH_V = '14';
  function searchFiles(){
    return Promise.all([
      fetch(ROOT + 'data/search-normalize.json?v=' + SEARCH_V).then(function(r){ return r.json(); }),
      fetch(ROOT + 'data/search-intents.json?v=' + SEARCH_V).then(function(r){ return r.json(); }),
      import(new URL(ROOT + 'assets/js/search-match.js?v=' + SEARCH_V, location.href).href)
    ]);
  }
  /* بنشارك تحميل الصفحة الرئيسية لو موجود، وبعد 8 ثواني بنكمّل بتحميلنا
     عشان البحث ما يفضلش واقف على «بندوّر» لو التحميل المشترك اتعلّق */
  function shared(p, own){
    return new Promise(function(res){
      var done = false;
      var t = setTimeout(function(){
        if (done) return; done = true;
        own().then(res, function(){ res(null); });
      }, 8000);
      p.then(function(v){ if (done) return; done = true; clearTimeout(t); res(v); },
             function(){ if (done) return; done = true; clearTimeout(t); own().then(res, function(){ res(null); }); });
    });
  }
  function engine(){
    if (ENGINE) return Promise.resolve(ENGINE);
    if (ENGP) return ENGP;
    /* الرئيسية بتحمّل نفس الملفات — بنشارك نفس الـPromise بدل ما نكرّر التحميل */
    var base = window.__SEARCHFILES ? shared(window.__SEARCHFILES, searchFiles) : searchFiles();
    ENGP = base.then(function(a){
      if (!a || !a[2]) throw new Error('search files');
      ENGINE = a[2].createSearch(IDXFULL || {items: IDX}, a[0], a[1], {inPageBonus: 0.25});
      (IDX || []).forEach(function(x){ BYU[x.u] = x; });
      return ENGINE;
    }).catch(function(){ EFAILED = true; ENGP = null; return null; });
    return ENGP;
  }
  /* التحميل بقى على مرحلتين: أول ما الفهرس يوصل بنعرض نتايج، ولما المحرك يخلص بنرتّبها من جديد */
  function load(cb){
    cb = cb || function(){};
    if (IDX && ENGINE) return cb();
    if (IDX) { engine().then(function(){ cb(); }); return; }
    if (IDXLOADING) return;
    IDXLOADING = true;
    /* الصفحة الرئيسية بتحمّل نفس الفهرس لبحثها الداخلي — بنستعمل نفس التحميل بدل ما نكرّره (776 كيلو) */
    var own = function(){
      return fetch(ROOT + 'data/search-index.json?v=' + SEARCH_V, {cache: 'force-cache'})
        .then(function(r){ return r.ok ? r.json() : null; });
    };
    var src;
    if (window.__IDX) src = Promise.resolve(window.__IDX);
    else if (window.__IDX_P) src = shared(window.__IDX_P.then(function(){ return window.__IDX || null; }), own);
    else src = own();
    src
      .then(function(j){
        if (!j && window.__IDX_P) { window.__IDX_P = null; IDXLOADING = false; return load(cb); }
        CATS = (j && j.cats) || [];
        IDXFULL = j;
        IDX = ((j && j.items) || []).map(function(x){
          return {t: x.t, u: x.u, k: x.k, c: x.c, d: x.d, g: x.g, ic: x.ic, id: x.id, s: x.s,
                  _n: N(x.t), _s: N((x.s || '') + ' ' + (x.k || ''))};
        });
        IDXREADY = true;
        IDXLOADING = false;
        cb();
        engine().then(function(){ cb(); });
      })
      .catch(function(){ IDXLOADING = false; IDX = []; IDXREADY = true; cb(); });
  }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hue(s){ var h = 0; s = String(s || 'x'); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function catName(r){
    if (r.g) return r.g;
    var c = String(r.c || '').split(',')[0];
    if (c === 'studio') return T('cmdk.cat_studio');
    if (c === 'library') return T('cmdk.cat_library');
    if (c === 'bots') return T('cmdk.cat_bots');
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === c) return CATS[i].name;
    return r.k || '';
  }
  function slugOf(u){ try { return String(u||'').split('/').pop().replace(/\.html.*$/,''); } catch(e){ return ''; } }
  function rowHTML(r, i){
    var h = hue(r.g || r.c || r.k || 'x');
    return '<a class="cmdk-row' + (i === 0 ? ' on' : '') + '" role="option" data-i="' + i + '" href="' + esc(ROOT + r.u) + '">' +
      (r.ic ? '<span class="icw"><img class="ci" src="' + ROOT + 'assets/tool-icons/' + esc(slugOf(r.u)) + '.webp" alt="" width="26" height="26" loading="lazy" decoding="async"></span>'
            : '<i class="cmdk-ic" style="--h:' + h + '">' + esc(String(r.t || '').trim().charAt(0)) + '</i>') +
      '<span class="cmdk-txt"><b>' + esc(r.t) + '</b>' + (r.d ? '<small>' + esc(r.d) + '</small>' : '') + '</span>' +
      '<em class="cmdk-badge" style="--h:' + h + '">' + esc(catName(r)) + '</em></a>';
  }
  function section(title){
    return '<p class="cmdk-sec">' + title + '</p>';
  }
  function render(){
    var q = input.value.trim();
    if (!q){
      var html = '', idx = 0, rec = recent();
      var favIds = readLS(FAV, '[]');
      var byId = {};
      (IDX || []).forEach(function(x){ if (x.id) byId[x.id] = x; });
      var favs = favIds.map(function(id){ return byId[id]; }).filter(Boolean).slice(0, 6);
      rows = [];
      if (rec.length){
        html += section(T('cmdk.recent'));
        rec.forEach(function(x){
          rows.push({t: x.t, u: x.u, k: x.k, c: x.c, d: x.d, g: x.g, ic: x.ic});
          html += rowHTML(x, rows.length - 1);
        });
      }
      if (favs.length){
        html += section(T('cmdk.favs'));
        favs.forEach(function(x){
          rows.push({t: x.t, u: x.u, k: x.k, c: x.c, d: x.d, g: x.g, ic: x.ic});
          html += rowHTML(x, rows.length - 1);
        });
      }
      if (CATS.length){
        html += section(T('cmdk.sections'));
        html += '<div class="cmdk-cats">' + CATS.map(function(c){
          return '<a class="cmdk-cat" href="' + (ROOT || './') + '?cat=' + c.id + '"><span>' + c.name + '</span><i>' + c.n + '</i></a>';
        }).join('') + '</div>';
      }
      html += section(T('cmdk.settings'));
      html += '<div class="cmdk-cats">' +
        '<a class="cmdk-cat" href="' + (ROOT || './') + '"><span>' + T('cmdk.all') + '</span><i>' + TOOLS_TOTAL + '</i></a>' +
        '<a class="cmdk-cat" href="' + ROOT + 'about"><span>' + T('cmdk.about') + '</span></a>' +
        '<a class="cmdk-cat" href="' + ROOT + 'privacy"><span>' + T('cmdk.privacy') + '</span></a>' +
        '<a class="cmdk-cat" href="' + ROOT + 'terms"><span>' + T('cmdk.terms') + '</span></a>' +
        '<a class="cmdk-cat" href="' + ROOT + 'contact"><span>' + T('cmdk.contact') + '</span></a>' +
        '</div>';
      cur = rows.length ? 0 : -1;
      list.innerHTML = html;
    } else if (!ENGINE && !IDXREADY && !EFAILED){
      /* لازم نضمن إن الفهرس اتحمّل الأول — قبل كده كان المحرك بيتبني على فهرس فاضي */
      load(render);
      list.innerHTML = '<p class="cmdk-empty">' + T('cmdk.preparing') + '</p>';
      return;
    } else if (!ENGINE){
      var ts0 = terms(q);
      var out0 = (IDX || []).map(function(x){ return {x: x, sc: score(x, ts0)}; })
        .filter(function(o){ return o.sc > 0; })
        .sort(function(a, b){ return b.sc - a.sc; })
        .slice(0, 14)
        .map(function(o){ return {t: o.x.t, u: o.x.u, k: o.x.k, c: o.x.c, d: o.x.d, g: o.x.g, ic: o.x.ic}; });
      rows = out0; cur = out0.length ? 0 : -1;
      if (!out0.length){ list.innerHTML = '<p class="cmdk-empty">' + T('cmdk.empty') + '</p>'; return; }
      list.innerHTML = out0.map(rowHTML).join('');
      Array.prototype.forEach.call(list.querySelectorAll('.cmdk-row'), function(a){
        a.addEventListener('click', function(){ remember(rows[+a.dataset.i]); });
      });
      var f0 = list.querySelector('.cmdk-row'); if (f0) f0.classList.add('on');
      return;
    } else {
      var out = ENGINE.search(q, 14).map(function(r){
        var x = BYU[r.url] || {};
        return {t: r.title, u: r.url, k: r.kind, c: r.cat, d: r.desc, g: x.g, ic: x.ic};
      });
      rows = out; cur = out.length ? 0 : -1;
      if (!out.length){ list.innerHTML = '<p class="cmdk-empty">' + T('cmdk.empty') + '</p>'; return; }
      list.innerHTML = out.map(rowHTML).join('');
    }
    Array.prototype.forEach.call(list.querySelectorAll('.cmdk-row'), function(a){
      a.addEventListener('click', function(){ remember(rows[+a.dataset.i]); });
    });
    var first = list.querySelector('.cmdk-row');
    if (first) first.classList.add('on');
  }
  function move(d){
    if (!rows.length) return;
    cur = (cur + d + rows.length) % rows.length;
    Array.prototype.forEach.call(list.querySelectorAll('.cmdk-row'), function(a, i){
      a.classList.toggle('on', i === cur);
      if (i === cur && a.scrollIntoView) a.scrollIntoView({block: 'nearest'});
    });
  }
  function go(r){
    remember(r);
    location.href = ROOT + r.u;
  }
  var LAST_FOCUS = null, PUSHED = false;
  function open(){
    if (!el) build();
    if (el.classList.contains('in')) return;
    LAST_FOCUS = document.activeElement;
    el.classList.add('in');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    input.placeholder = T('ui.search_bar', { n: 1512 }) || BAR_TEXT;
    load(function(){ render(); });
    render();
    setTimeout(function(){ input.focus(); }, 30);
    try { history.pushState({cmdk: 1}, ''); PUSHED = true; } catch(e){}
  }
  function hide(){
    if (!el || !el.classList.contains('in')) return;
    el.classList.remove('in');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    input.value = '';
    try { input.blur(); } catch(e){}
    if (LAST_FOCUS && LAST_FOCUS.focus) { try { LAST_FOCUS.focus(); } catch(e){} }
  }
  function close(){
    if (!el || !el.classList.contains('in')) return;
    if (PUSHED) { PUSHED = false; history.back(); }
    else hide();
  }
  window.addEventListener('popstate', function(){ PUSHED = false; hide(); });
  document.addEventListener('keydown', function(e){
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k'){ e.preventDefault(); el && el.classList.contains('in') ? close() : open(); return; }
    if (k === 'escape' && el && el.classList.contains('in')){ close(); return; }
    if (el && el.classList.contains('in')) return;
    if (!e.key || e.key.length !== 1 || e.key === ' ' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = ((t && t.tagName) || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
    open();
    setTimeout(function(){ input.value = e.key; render(); input.setSelectionRange(1, 1); }, 40);
  });
  window.adhkarCmdK = open;

  /* تسخين الفهرس في وقت الفراغ: أول Ctrl+K يطلع نتايج على طول */
  function warmSearch(){
    var c = navigator.connection || {};
    if (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')) return;
    load();
  }
  if ('requestIdleCallback' in window) requestIdleCallback(warmSearch, {timeout: 4000});
  else setTimeout(warmSearch, 2500);

  /* بار البحث الظاهر في كل صفحة */
  function pageHasOwnSearch(){
    if (document.querySelector('#tsearch, #q, #pq')) return true;
    var ins = document.querySelectorAll('main input[type=text], main input[type=search], main input:not([type])');
    for (var i = 0; i < ins.length; i++){
      var el = ins[i];
      if (el.closest && el.closest('#tool, .pane, .studio')) continue;
      var ph = el.getAttribute('placeholder') || '';
      if (/ابحث|search/i.test(ph)) return true;
    }
    return false;
  }
  function injectBar(){
    if (document.querySelector('.qbar')) return;
    if (pageHasOwnSearch()) return;
    var bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'qbar';
    bar.setAttribute('aria-label', T('ui.search_tools'));
    bar.innerHTML = '<svg class="qbar-ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
      '<span class="qbar-t">' + (T('ui.search_bar', { n: 1512 }) || BAR_TEXT) + '</span><kbd class="qbar-k" dir="ltr">⌘K</kbd>';
    bar.addEventListener('click', function(){ open(); });
    var h1 = document.querySelector('.jhero h1, header h1, main h1, h1');
    var host = (h1 && h1.parentNode) || document.querySelector('main') || document.body;
    if (h1) host.insertBefore(bar, h1.nextSibling);
    else host.insertBefore(bar, host.firstChild);
    paintBar();
  }
  /* النص بيتبني قبل ما قاموس اللغة يوصل، فبينضبط تاني لما اللغة تتغيّر */
  function paintBar(){
    var t = document.querySelector('.qbar-t');
    if (!t) return;
    t.textContent = T('ui.search_bar', { n: 1512 }) || BAR_TEXT;
    if (t.parentNode && t.parentNode.setAttribute) t.parentNode.setAttribute('aria-label', T('ui.search_tools') || '');
  }
  document.addEventListener('i18n:lang', paintBar);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectBar);
  else injectBar();

  /* أي كارت في صفحة أداة مفيهوش محتوى غير العنوان بيتشال */
  function dropEmptyCards(){
    var cards = document.querySelectorAll('.card.in, .card');
    Array.prototype.forEach.call(cards, function(k){
      var h2 = k.querySelector('h2');
      if (!h2) return;
      var body = (k.textContent || '').replace(h2.textContent || '', '').replace(/\s+/g, '');
      if (!body || body === '-' || body === '—') k.parentNode.removeChild(k);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dropEmptyCards);
  else dropEmptyCards();
})();

/* ====== أماكن إعلانات (مقفولة دلوقتي — مفيش أي سكربت إعلانات) ====== */
(function(){
  var ADS_ON = false;            // ← تتحول true لما يبقى فيه كود إعلانات معتمد
  if (!ADS_ON) return;
  document.documentElement.setAttribute('data-ads', 'on');
  function slot(kind){
    var d = document.createElement('div');
    d.className = 'adslot ad-' + kind;
    d.setAttribute('aria-hidden', 'true');
    return d;
  }
  function ready(){
    // ١) تحت الهيرو، عرض كامل (ديسكتوب فقط)
    var hero = document.querySelector('header.hero, header.jhero, .jhero');
    if (hero && !document.querySelector('.ad-leader')) {
      var s = slot('leader');
      if (hero.parentNode) hero.parentNode.insertBefore(s, hero.nextSibling);
    }
    // ٢) جوه شبكة الأدوات بعد أول ٦ كروت
    var grid = document.querySelector('#grid .grid') || document.querySelector('#grid');
    if (grid && !document.querySelector('.ad-rect')) {
      var cards = grid.querySelectorAll('.card');
      var s2 = slot('rect');
      if (cards.length > 6 && cards[5].parentNode) cards[5].parentNode.insertBefore(s2, cards[6]);
      else if (grid.parentNode) grid.parentNode.appendChild(s2);
    }
    // ٣) في صفحة الأداة: بعد المحتوى وقبل الفوتر
    var main = document.querySelector('main.wrap');
    var foot = document.querySelector('footer.sitefoot, footer');
    if (main && foot && !document.querySelector('.ad-foot') && /\/tools\//.test(location.pathname)) {
      var s3 = slot('foot');
      if (foot.parentNode) foot.parentNode.insertBefore(s3, foot);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();

/* ====== service worker (الملف نفسه بيعمله وكيل المكتبة) ====== */
(function(){
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function(){
    try {
      navigator.serviceWorker.register('/sw.js').catch(function(){});
    } catch (e) {}
  });
})();

/* ====== رابط تخطّي للبحث: أول عنصر في ترتيب الفوكس على كل صفحة ====== */
(function(){
  function addSkip(){
    if (!document.body || document.querySelector('.skiplink')) return;
    var a = document.createElement('a');
    a.className = 'skiplink';
    a.href = '#q';
    a.textContent = T('ui.skip_search');
    a.addEventListener('click', function(e){
      var q = document.getElementById('q');
      if (q){ e.preventDefault(); q.focus(); if (q.select) q.select(); }
    });
    document.body.insertBefore(a, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSkip);
  else addSkip();
})();

/* شريط البحث: النص بيتظبط بعد ما الترجمة توصل (كان بيفضل عربي في النسخة الإنجليزية) */
(function(){
  function sync(){
    var s=(window.I18N && window.I18N.t) ? window.I18N.t('ui.search_bar', { n: 1512 }) : '';
    if(!s) return;
    var el=document.querySelector('.qbar-t');
    if(el && el.textContent!==s) el.textContent=s;
  }
  [300,900,1800,3000].forEach(function(ms){ setTimeout(sync, ms); });
})();

/* لابل زر الثيم وبنود اللوحة بيتحسبوا قبل ما اللغة تتحمّل، فبنعيد رسمهم بعد ما الترجمة توصل */
(function(){
  var KEYS = {jelly:'theme.jelly', gold:'theme.gold', light:'theme.light', dark:'theme.dark', midnight:'theme.midnight', forest:'theme.forest', violet:'theme.violet'};
  function sync(){
    if(!(window.I18N && window.I18N.t)) return;
    var t = document.documentElement.getAttribute('data-theme') || 'jelly';
    var btn = document.querySelector('.themebtn .tlabel');
    var s = window.I18N.t('theme.button', { name: window.I18N.t(KEYS[t] || 'theme.auto') });
    if (btn && s && btn.textContent !== s) btn.textContent = s;
    var head = document.querySelector('.themepanel .tp-head b');
    var hs = window.I18N.t('theme.label');
    if (head && hs && head.textContent !== hs) head.textContent = hs;
    var close = document.querySelector('.themepanel .tp-close');
    var cs = window.I18N.t('theme.close');
    if (close && cs) close.setAttribute('aria-label', cs);
    document.querySelectorAll('.themepanel .titem').forEach(function(b){
      var th = b.dataset.theme;
      var key = th === 'auto' ? 'theme.auto_system' : KEYS[th];
      if (!key) return;
      var span = b.querySelector('span:last-child');
      var v = window.I18N.t(key);
      if (span && v && span.textContent !== v) span.textContent = v;
    });
  }
  [300,900,1800,3000].forEach(function(ms){ setTimeout(sync, ms); });
})();
