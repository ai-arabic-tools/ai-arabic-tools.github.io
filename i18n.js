/* طبقة الترجمة — العربي افتراضي، وأي مفتاح مش موجود يفضل عربي */
(function () {
  'use strict';
  var LANGS = [
    { code: 'ar', name: 'العربية', dir: 'rtl' },
    { code: 'en', name: 'English', dir: 'ltr' },
    { code: 'es', name: 'Español', dir: 'ltr' },
    { code: 'ru', name: 'Русский', dir: 'ltr' },
    { code: 'tr', name: 'Türkçe', dir: 'ltr' },
    { code: 'fr', name: 'Français', dir: 'ltr' },
    { code: 'nl', name: 'Nederlands', dir: 'ltr' },
    { code: 'de', name: 'Deutsch', dir: 'ltr' }
  ];
  /* المبدّل مقفول لحد ما التغطية توصل ٩٥٪+ لكل لغة (قرار المستخدم). فعّله بتغيير القيمة لـ true. */
  var SWITCH_ON = true;
  var BLOCKS_ON = false; /* استبدال محتوى عنصر كامل بيمسح التنسيق جواه وبيخلط نصين؛ النصوص لوحدها أأمن */
  var MODAL_ON = false; /* نافذة أول زيارة: مقفولة، المبدّل في الهيدر كفاية */
  var STORE = 'ai_tools_lang', SEEN = 'ai_tools_lang_seen';
  var script = document.currentScript || [].slice.call(document.scripts).filter(function (s) { return /i18n\.js/.test(s.src); })[0];
  var BASE = script ? script.src.replace(/i18n\.js.*$/, '') : '/';
  var dict = null, current = 'ar';
  var textRecs = null, blockRecs = null, attrRecs = null;
  var origT = new WeakMap(), origA = new WeakMap();

  var GLOBE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>';
  function langByCode(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === c) return LANGS[i]; return null; }
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function urlLang() {
    try { var q = new URLSearchParams(location.search).get('lang'); return (q && langByCode(q)) ? q : null; } catch (e) { return null; }
  }
  function readLang() {
    var q = urlLang();
    if (q) return q;
    try { var s = localStorage.getItem(STORE); if (s && langByCode(s)) return s; } catch (e) {}
    return 'ar';
  }
  function saveLang(c) { try { localStorage.setItem(STORE, c); } catch (e) {} }

  function loadDict(code) {
    if (code === 'ar') return Promise.resolve({});
    if (dict && dict.__code === code) return Promise.resolve(dict);
    return fetch(BASE + 'data/i18n/' + code + '.json?v=2', { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('dict ' + r.status); return r.json(); })
      .then(function (j) { j.__code = code; dict = j; return j; })
      .catch(function () { return {}; });
  }

  /* ---------- تسجيل النصوص الأصلية مرة واحدة ---------- */
  function collect() {
    textRecs = []; blockRecs = []; attrRecs = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (/^[\s0-9٠١٢٣٤٥٦٧٨٩.,٪%]+$/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('.langmodal,.langswitch,#i18n-style')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      var o = origT.get(n);
      if (o === undefined) { o = n.nodeValue; origT.set(n, o); }
      textRecs.push({ node: n, orig: o });
    }

    var els = document.body.querySelectorAll('p,li,h1,h2,h3,b,span,div,a,button,label,td,th,figcaption');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest('.langmodal,.langswitch,#i18n-style')) continue;
      if (el.children.length > 3) continue;
      if (el.querySelector('.num')) continue;
      /* مايستبدلش محتوى عنصر جواه لينك أو زرار أو صورة أو أي عنصر تفاعلي */
      if (!BLOCKS_ON) continue;
      if (!blockSafe(el)) continue;
      var full = norm(el.textContent);
      if (full.length < 3 || full.length > 600) continue;
      blockRecs.push({ el: el, key: full, orig: el.innerHTML, bold: !!el.querySelector('b'), applied: false });
    }

    var attrs = ['placeholder', 'aria-label', 'title', 'alt'];
    var tagged = document.querySelectorAll('[placeholder],[aria-label],[title],[alt]');
    for (var t = 0; t < tagged.length; t++) {
      var seen = origA.get(tagged[t]) || {};
      origA.set(tagged[t], seen);
      for (var a = 0; a < attrs.length; a++) {
        var v = tagged[t].getAttribute(attrs[a]);
        if (!v) continue;
        if (seen[attrs[a]] === undefined) seen[attrs[a]] = v;
        attrRecs.push({ el: tagged[t], attr: attrs[a], orig: seen[attrs[a]] });
      }
    }
    var metas = document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[property="og:title"],meta[name="twitter:title"]');
    for (var m = 0; m < metas.length; m++) {
      var mv = metas[m].getAttribute('content') || '', mseen = origA.get(metas[m]) || {};
      if (mseen.content === undefined) mseen.content = mv;
      origA.set(metas[m], mseen);
      attrRecs.push({ el: metas[m], attr: 'content', orig: mseen.content });
    }
    var titleEl = document.querySelector('title');
    if (titleEl) {
      var tseen = origA.get(titleEl) || {};
      if (tseen.__text === undefined) tseen.__text = titleEl.textContent;
      origA.set(titleEl, tseen);
      attrRecs.push({ el: titleEl, attr: '__text', orig: tseen.__text });
    }
  }

  var OKTAG = /^(B|STRONG|I|EM|BR|SMALL)$/;
  function blockSafe(el) {
    var ch = el.children;
    for (var i = 0; i < ch.length; i++) {
      if (!OKTAG.test(ch[i].tagName)) return false;
      if (ch[i].className && /(^|\s)num(\s|$)/.test(ch[i].className)) return false;
    }
    return true;
  }

  /* الأرقام بتتغير مع البناء (عدّادات)، فبنطابق القالب اللي فيه # ونرجّع الرقم الأصلي */
  var DRE = /[0-9\u0660-\u0669]+(?:[.,\u066B\u066C][0-9\u0660-\u0669]+)*/g;
  var dictT = null, dictTFor = null;
  function templ(x) { return x.replace(DRE, '#'); }
  function buildTempl(d) {
    dictT = Object.create(null); dictTFor = d;
    var amb = Object.create(null), k, t;
    for (k in d) {
      DRE.lastIndex = 0;
      if (!DRE.test(k)) continue;
      DRE.lastIndex = 0;
      t = templ(norm(k));
      var tv = templ(d[k]);
      if (dictT[t] === undefined) dictT[t] = tv;
      else if (dictT[t] !== tv) amb[t] = 1;
    }
    for (t in amb) delete dictT[t];
  }
  function lookup(k) {
    var v = dict[k];
    if (typeof v === 'string') return v;
    DRE.lastIndex = 0;
    if (!DRE.test(k)) return undefined;
    DRE.lastIndex = 0;
    if (dictTFor !== dict) buildTempl(dict);
    var tv = dictT[templ(k)];
    if (typeof tv !== 'string') return undefined;
    var src = k.match(DRE) || [], holes = tv.split('#').length - 1;
    if (!src.length || holes !== src.length) return undefined;
    var i = 0;
    /* PLACEHOLDER GUARD: عدد الأرقام لازم يطابق، وإلا منترجمش (الأصل فيه أرقام الداتا الصح) */
    if ((tv.match(/#/g) || []).length !== src.length) return null;
    var out = tv.replace(/#/g, function () { return src[i++]; });
    /* لو الترجمة لاتينية، الأرقام العربية-الهندية بتتحول لاتينية */
    if (/[A-Za-z]/.test(out)) out = out.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      return String(ch.charCodeAt(0) - (ch.charCodeAt(0) >= 0x06F0 ? 0x06F0 : 0x0660));
    });
    return out;
  }

  function applyDict(d) {
    dict = d || {};
    var i, miss = 0, hit = 0, msample = [], covNum = 0, covDen = 0;
    /* الكتل الأول: عناصر نصها كله نص. اللي مالوش ترجمة بنسيبه زي ما هو،
       فتمر عليه مرحلة النصوص تحت وتترجم اللي جواه بدل ما ترجعه عربي تاني. */
    for (i = 0; i < blockRecs.length; i++) {
      var b = blockRecs[i], bv = lookup(b.key);
      if (typeof bv !== 'string') {
        if (b.applied) { b.el.innerHTML = b.orig; b.applied = false; }
        miss++;
        if (b.key.length > 2 && msample.length < 6000) msample.push(b.key);
        continue;
      }
      hit++;
      covDen += b.key.length; covNum += bv.length;
      var idx = bv.indexOf(':');
      if (b.bold && idx > 0 && idx < 40) b.el.innerHTML = '<b>' + bv.slice(0, idx + 1) + '</b> ' + bv.slice(idx + 1).trim();
      else b.el.textContent = bv;
      b.applied = true;
    }
    for (i = 0; i < textRecs.length; i++) {
      var r = textRecs[i];
      if (!r.node.isConnected) continue; /* جوه كتلة اتستبدلت خلاص */
      var k = norm(r.orig), v = lookup(k);
      covDen += k.length;
      if (typeof v !== 'string') { r.node.nodeValue = r.orig; if (k.length > 2) { miss++; if (msample.length < 6000) msample.push(k); } continue; }
      hit++; covNum += v.length;
      var lead = r.orig.match(/^\s*/)[0], tail = r.orig.match(/\s*$/)[0];
      r.node.nodeValue = lead + v + tail;
    }
    for (i = 0; i < attrRecs.length; i++) {
      var ar = attrRecs[i], av = lookup(norm(ar.orig));
      if (typeof av !== 'string' && norm(ar.orig).length > 2) miss++;
      if (ar.attr === '__text') ar.el.textContent = (typeof av === 'string') ? av : ar.orig;
      else ar.el.setAttribute(ar.attr, (typeof av === 'string') ? av : ar.orig);
    }
    window.__i18n = { code: current, changed: hit, missed: miss, keys: Object.keys(dict).length, blocks: blockRecs.length, attrs: attrRecs.length, sample: msample, covNum: covNum, covDen: covDen, cov: covDen ? Math.round(1000 * covNum / covDen) / 1000 : 1 };
    /* شريط «ناقص X مفتاح» داخلي بس — مش بيظهر للزائر */
  }

  function showMiss(code, n) {
    var old = document.getElementById('i18n-miss');
    if (old) old.remove();
    if (code === 'ar' || n <= 0) return;
    var el = document.createElement('div');
    el.id = 'i18n-miss';
    el.setAttribute('dir', 'auto');
    el.textContent = 'ناقص ' + n + ' مفتاح في الترجمة (' + (langByCode(code) || {}).name + ')';
    el.style.cssText = 'position:fixed;inset-inline-start:12px;bottom:12px;z-index:9998;background:#3a2a12;color:#ffd9a0;border:1px solid #7a5a22;border-radius:12px;padding:8px 12px;font:600 12.5px/1.4 system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.35)';
    document.body.appendChild(el);
  }

  var NOTR = {
    en: 'This page is not translated yet, so it is shown in Arabic.',
    de: 'Diese Seite ist noch nicht uebersetzt, deshalb zeigen wir sie auf Arabisch.',
    es: 'Esta pagina aun no esta traducida, por eso se muestra en arabe.',
    fr: "Cette page n'est pas encore traduite, elle s'affiche donc en arabe.",
    ru: 'Эта страница ещё не переведена, поэтому показываем её на арабском.',
    tr: 'Bu sayfa henüz çevrilmedi, Arapça gösteriliyor.',
    nl: 'Deze pagina is nog niet vertaald en wordt daarom in het Arabisch getoond.'
  };
  function notReadyToast(code) {
    var el = document.getElementById('i18n-notr');
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'i18n-notr';
    el.setAttribute('dir', 'auto');
    el.textContent = NOTR[code] || NOTR.en;
    el.style.cssText = 'position:fixed;inset-inline:12px;bottom:12px;z-index:9998;max-width:430px;margin:0 auto;background:#241a10;color:#ffd9a0;border:1px solid #7a5a22;border-radius:12px;padding:9px 13px;font:600 12.5px/1.5 system-ui,sans-serif;text-align:center;box-shadow:0 8px 22px rgba(0,0,0,.35)';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 7000);
  }

  function applyDir(code) {
    var l = langByCode(code) || LANGS[0];
    document.documentElement.setAttribute('lang', code);
    document.documentElement.setAttribute('dir', l.dir);
  }

  function setUrlLang(code) {
    try {
      var u = new URL(location.href);
      if (code === 'ar') u.searchParams.delete('lang'); else u.searchParams.set('lang', code);
      history.replaceState(null, '', u.toString());
    } catch (e) {}
  }

  function translatePage(code) {
    current = code;
    applyDir(code);
    if (!textRecs) collect();
    if (code === 'ar') { applyDict({}); return Promise.resolve(); }
    return loadDict(code).then(function (d) {
      applyDict(d);
      /* بعض العدّادات والقوالب بتترسم بالجافاسكريبت بعد الترجمة، فبنعيد مرة تانية بعد شوية */
      [900, 2200].forEach(function (ms) {
        setTimeout(function () {
          if (current !== code) return;
          collect();
          applyDict(d);
        }, ms);
      });
      var st = window.__i18n;
      /* صفحة نصها العربي لسه كتير: نرجّع العربي بدل صفحة عربي مقلوب لـLTR بنص لاتيني */
      if (st && st.covDen > 300 && st.cov < 0.6) {
        current = 'ar'; applyDir('ar');
        applyDict({});
        if (window.__i18n) window.__i18n.fallback = true;
        setUrlLang('ar');
        notReadyToast(code);
      }
    });
  }

  /* ---------- مبدّل اللغة ---------- */
  function buildSwitch() {
    var host = document.querySelector('header .wrap') || document.querySelector('header') ||
               document.querySelector('.qhead .wrap') || document.querySelector('.top') || document.body;
    var box = document.createElement('div');
    box.className = 'langswitch';
    box.innerHTML = '<button type="button" class="langbtn" aria-haspopup="listbox" aria-expanded="false">' +
      '<span class="langico">' + GLOBE + '</span><span class="langnow"></span></button>' +
      '<div class="langmenu" role="listbox" hidden></div>';
    var btn = box.querySelector('.langbtn'), menu = box.querySelector('.langmenu');
    menu.innerHTML = LANGS.map(function (l) {
      return '<button type="button" role="option" data-lang="' + l.code + '">' + l.name + '</button>';
    }).join('');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      btn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    document.addEventListener('click', function () { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]');
      if (!b) return;
      var code = b.getAttribute('data-lang');
      menu.hidden = true;
      saveLang(code); setUrlLang(code);
      translatePage(code).then(paintSwitch);
    });
    if (host.firstChild) host.insertBefore(box, host.firstChild); else host.appendChild(box);
  }
  function paintSwitch() {
    var now = document.querySelector('.langnow'), l = langByCode(current);
    if (now && l) now.textContent = l.name;
    var items = document.querySelectorAll('.langmenu [data-lang]');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('on', items[i].getAttribute('data-lang') === current);
  }

  /* ---------- نافذة أول زيارة ---------- */
  function firstVisitModal() {
    var seen = false;
    try { seen = localStorage.getItem(SEEN) === '1'; } catch (e) {}
    if (seen) return;
    /* يتسجّل من أول ما يظهر: يظهر مرة واحدة بس حتى لو المستخدم قفل التاب من غير ما يختار */
    try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    var ov = document.createElement('div');
    ov.className = 'langmodal';
    ov.innerHTML = '<div class="langcard" role="dialog" aria-modal="true" aria-labelledby="langtitle">' +
      '<h2 id="langtitle">اختار لغتك</h2>' +
      '<p class="langsub">الموقع بيشتغل بعربي أولًا. تقدر تغيّر اللغة في أي وقت من الزاوية.</p>' +
      '<div class="langgrid">' +
      LANGS.map(function (l) { return '<button type="button" data-lang="' + l.code + '" class="' + (l.code === 'ar' ? 'on' : '') + '">' + l.name + '</button>'; }).join('') +
      '</div><button type="button" class="langgo">المتابعة بالعربي</button></div>';
    document.body.appendChild(ov);
    function close() { try { localStorage.setItem(SEEN, '1'); } catch (e) {} ov.remove(); }
    ov.querySelector('.langgo').addEventListener('click', close);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]');
      if (!b) { if (e.target === ov) close(); return; }
      var code = b.getAttribute('data-lang');
      saveLang(code); setUrlLang(code);
      translatePage(code).then(function () { paintSwitch(); close(); });
    });
  }

  function injectCss() {
    var css = '' +
      '.langswitch{position:relative;display:inline-flex;align-items:center;margin-inline-start:8px;z-index:60}' +
      '.langbtn{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid var(--line,#333);background:var(--surface,#1b1533);color:inherit;font-family:inherit;font-size:13px;cursor:pointer}' +
      '.langbtn:hover{border-color:var(--accent,#c6ff3d)}' +
      '.langico{font-size:14px;line-height:1}' +
      '.langmenu{position:absolute;top:calc(100% + 6px);inset-inline-start:0;min-width:170px;padding:6px;border-radius:14px;border:1px solid var(--line,#333);background:var(--surface,#1b1533);box-shadow:0 12px 30px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:2px}' +
      '.langmenu[hidden]{display:none}' +
      '.langmenu button{text-align:start;padding:8px 10px;border:0;border-radius:10px;background:transparent;color:inherit;font-family:inherit;font-size:14px;cursor:pointer}' +
      '.langmenu button:hover,.langmenu button.on{background:var(--accent-soft,rgba(198,255,61,.15));color:var(--accent,#c6ff3d)}' +
      'html[dir="ltr"] body,html[dir="ltr"] main,html[dir="ltr"] .wrap,html[dir="ltr"] .results,html[dir="ltr"] .grid{text-align:left}' +
      'html[dir="ltr"] .jdock,html[dir="ltr"] .jdockwrap{direction:ltr}' +
      'html[dir="ltr"] .hero h1,html[dir="ltr"] .hero p,html[dir="ltr"] .hero{text-align:center}' +
      'html[dir="ltr"] .card,html[dir="ltr"] .card p,html[dir="ltr"] .card h2,html[dir="ltr"] .card h3{text-align:left}' +
      'html[dir="ltr"] .en{direction:ltr}' +
      '.langmodal{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(9,6,20,.72)}' +
      '.langcard{width:min(440px,100%);padding:22px;border-radius:20px;border:1px solid var(--line,#333);background:var(--bg,#120e24);color:var(--ink,#f4f2ff);font-family:inherit;text-align:center}' +
      '.langcard h2{margin:0 0 6px;font-size:20px}' +
      '.langsub{margin:0 0 16px;font-size:13px;line-height:1.7;color:var(--ink-2,#b9b3d4)}' +
      '.langgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px}' +
      '.langgrid button{padding:10px 8px;border-radius:12px;border:1px solid var(--line,#333);background:var(--surface,#1b1533);color:inherit;font-family:inherit;font-size:14px;cursor:pointer}' +
      '.langgrid button.on,.langgrid button:hover{border-color:var(--accent,#c6ff3d);color:var(--accent,#c6ff3d)}' +
      '.langgo{width:100%;padding:12px;border-radius:12px;border:0;background:var(--accent,#c6ff3d);color:#14101f;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer}';
    var st = document.createElement('style');
    st.id = 'i18n-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function start() {
    if (!SWITCH_ON) {
      if (urlLang()) translatePage(readLang());
      return;
    }
    injectCss();
    buildSwitch();
    var code = readLang();
    translatePage(code).then(paintSwitch);
    paintSwitch();
    if (urlLang()) { try { localStorage.setItem(SEEN, '1'); } catch (e) {} }
    else if (MODAL_ON && code === 'ar') firstVisitModal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
