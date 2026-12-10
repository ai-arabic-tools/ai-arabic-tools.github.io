/* i18n runtime — key based.
   Pages carry keys: data-i18n="k.aaaa|k.bbbb" (one key per visible text node, in
   order) and data-i18n-attr="placeholder:k.cccc;title:k.dddd". Translations live
   in i18n/<code>.json. Nothing here compares page text, and no visitor-facing
   string is written in this file: UI wording comes from the catalogs too.
   A language is offered in the switcher only when the build marked it enabled,
   which it does only at 100% coverage. */
(function () {
  'use strict';
  var DEFAULT = 'ar';
  var STORE = 'ai_tools_lang';
  /* letters only, the same rule the build used (JS \w is ASCII, so use a Unicode
     property escape and fall back to script ranges on engines without it) */
  var LETTER;
  try { LETTER = new RegExp('[\\p{L}]', 'u'); }
  catch (e) { LETTER = /[a-zA-Z\u00c0-\u024f\u0370-\u03ff\u0400-\u04ff\u0590-\u06ff]/; }
  var BASE = (function () {
    var s = document.currentScript || [].slice.call(document.scripts).filter(function (x) { return /i18n\.js/.test(x.src); })[0];
    return s ? s.src.replace(/i18n\.js.*$/, '') : '/';
  })();

  var NUMTOK = /^[0-9\u0660-\u0669]+(?:[.,\u066B\u066C][0-9\u0660-\u0669]+)*[\u066A%]?$/;
  var DIGITS = /[0-9\u0660-\u0669]+(?:[.,\u066B\u066C][0-9\u0660-\u0669]+)*/g;
  var state = { lang: DEFAULT, dir: 'rtl', dict: {}, langs: [], ready: false };
  var origText = new WeakMap(), origAttr = new WeakMap(), nodes = null;

  function hasLetter(s) { LETTER.lastIndex = 0; return LETTER.test(s || ''); }
  function langByCode(c) { for (var i = 0; i < state.langs.length; i++) if (state.langs[i].code === c) return state.langs[i]; return null; }
  function enabled(c) { var l = langByCode(c); return !!l && l.enabled !== false; }

  /* ---------- catalogs ---------- */
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }
  function loadDict(code) {
    if (code === DEFAULT) return Promise.resolve(null);
    if (state.dict && state.dict.__code === code) return Promise.resolve(state.dict);
    return getJSON(BASE + 'i18n/' + code + '.json?v=1').then(function (d) {
      d.__code = code; state.dict = d; return d;
    }).catch(function () { state.dict = { __code: code }; return state.dict; });
  }

  function t(key, vars) {
    var d = state.dict || {}, v = d[key];
    if (typeof v !== 'string') v = '';
    if (vars) for (var k in vars) v = v.split('{' + k + '}').join(vars[k]);
    return v;
  }

  /* ---------- collecting keyed nodes ---------- */
  function collect() {
    nodes = []; state.skipped = 0;
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], keys = el.getAttribute('data-i18n').split('|'), kids = [];
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && hasLetter(n.nodeValue)) kids.push(n);
      }
      /* the build wrote one key per visible text node; a mismatch means the page
         changed under us, so leave that element alone rather than misplace text */
      if (kids.length !== keys.length) { state.skipped++; continue; }
      if (!origText.has(el)) {
        var rec = [];
        for (var j = 0; j < kids.length; j++) rec.push({ node: kids[j], orig: kids[j].nodeValue });
        origText.set(el, rec);
      }
      nodes.push({ el: el, keys: keys, rec: origText.get(el) });
    }
    var attrEls = document.querySelectorAll('[data-i18n-attr]');
    for (var a = 0; a < attrEls.length; a++) {
      var el2 = attrEls[a], pairs = el2.getAttribute('data-i18n-attr').split(';');
      if (!origAttr.has(el2)) {
        var store = {};
        for (var p = 0; p < pairs.length; p++) {
          var bits = pairs[p].split(':');
          if (bits.length === 2) store[bits[0]] = el2.getAttribute(bits[0]);
        }
        origAttr.set(el2, store);
      }
      nodes.push({ el: el2, pairs: pairs, orig: origAttr.get(el2) });
    }
  }

  /* a translation with # holes takes the numbers from the page itself, so a
     counter that changes on the next sync keeps its translation */
  function fill(v, raw) {
    if (typeof v !== 'string' || !v) return null;
    if (v.indexOf('#') < 0) return v;
    var nums = raw.split(/\s+/).filter(function (w) { return NUMTOK.test(w); }), holes = v.split('#').length - 1;
    if (!nums.length) return v;
    if (holes > nums.length) return null;
    /* numbers lifted from an Arabic page arrive as Arabic-Indic digits; an
       English page shows Latin ones */
    var i = 0, out = v.replace(/#/g, function () {
      return String(nums[i++]).replace(/\u066A/g, '%').replace(/\u066C/g, ',').replace(/\u066B/g, '.')
        .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
        .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
    });
    if (!/[\u0600-\u065F\u066E-\u06FF]/.test(out)) out = out.replace(/[\u0660-\u0669]/g, function (ch) {
      return String(ch.charCodeAt(0) - 0x0660);
    });
    return out;
  }

  function paint(dict) {
    if (!nodes) collect();
    var hit = 0, miss = 0;
    for (var i = 0; i < nodes.length; i++) {
      var rec = nodes[i];
      if (rec.keys) {
        for (var j = 0; j < rec.rec.length; j++) {
          var item = rec.rec[j], v = dict[rec.keys[j]];
          var raw = item.orig;
          var lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0];
          var out = fill(v, raw);
          if (out !== null) { hit++; } else { miss++; }
          item.node.nodeValue = (out !== null) ? lead + out + tail : raw;
        }
      } else if (rec.pairs) {
        for (var p = 0; p < rec.pairs.length; p++) {
          var bits = rec.pairs[p].split(':');
          if (bits.length !== 2) continue;
          var orig = rec.orig[bits[0]], val = dict[bits[1]];
          if (orig === null || orig === undefined) continue;
          if (typeof val === 'string' && val) { hit++; } else { miss++; }
          rec.el.setAttribute(bits[0], (typeof val === 'string' && val) ? val : orig);
        }
      }
    }
    state.stats = { lang: state.lang, dir: state.dir, keys: Object.keys(dict || {}).length,
                    strings: hit + miss, translated: hit, untranslated: miss, skipped: state.skipped || 0 };
    document.documentElement.setAttribute('data-i18n-stats', JSON.stringify(state.stats));
  }

  function applyDir(code) {
    var l = langByCode(code) || { dir: 'rtl' };
    state.dir = l.dir || 'ltr';
    document.documentElement.setAttribute('lang', code);
    document.documentElement.setAttribute('dir', state.dir);
  }

  function setUrlLang(code) {
    try {
      var u = new URL(location.href);
      if (code === DEFAULT) u.searchParams.delete('lang'); else u.searchParams.set('lang', code);
      history.replaceState(null, '', u.toString());
    } catch (e) {}
  }

  function note(key) {
    var old = document.querySelector('.langnote');
    if (old) old.remove();
    var txt = t(key);
    if (!txt) return;
    var el = document.createElement('div');
    el.className = 'langnote';
    el.setAttribute('role', 'status');
    el.setAttribute('dir', 'auto');
    el.textContent = txt;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 7000);
  }


  /* ---------- text that scripts paint after load (data layer) ----------
     Tool cards, bot cards and library rows are rendered from Arabic data files.
     Their catalog is i18n/data.<code>.json, keyed by the Arabic source string
     with whole-token numbers as #. A string with no entry is left alone, so
     Arabic content that must stay Arabic is never touched. */
  var AR_RE = /[\u0600-\u06FF]/;
  /* a number written in Arabic-Indic digits carries no Arabic letter, so it
     is not a translation key, but an English page should still show it in
     Latin digits. */
  var NUM_AR = /[\u0660-\u0669\u06F0-\u06F9]/;
  function latinDigits(s) {
    return String(s)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/\u066C/g, ',').replace(/\u066B/g, '.');
  }
  var DATTR = ['placeholder', 'title', 'aria-label', 'alt', 'value'];
  var dyn = { dict: null, obs: null, timer: 0, seen: [], busy: false };

  /* result text built by a script: "label: value" lines. Whole string first,
     then line by line, then the label before the first colon. A piece with no
     entry stays as it is. */
  /* "label: value" lines. The label is matched with its colon first, then
     without it, so a catalog entry stored either way both work. A value that is
     a known string is translated too. A trailing . ؟ ! ، is carried over, so
     "القياس مش بديل عن رأي دكتور." matches the entry stored without the period. */
  var TRAIL = /^([\s\S]*?)([.\u061F!\u060C]+)$/;
  function dataLookup1p(raw) {
    var v = dataLookup1(raw);
    if (v !== null) return v;
    var m = raw.match(TRAIL);
    if (!m) return null;
    var w = dataLookup1(m[1].trim());
    return w === null ? null : w + m[2];
  }
  function dataLabel(t) {
    var i = t.indexOf(':');
    if (i <= 0) return null;
    var v = dataLookup1(t.slice(0, i + 1).trim());
    if (v === null) {
      var bare = dataLookup1(t.slice(0, i).trim());
      if (bare === null) return null;
      v = bare + ':';
    }
    var rest = t.slice(i + 1), rs = rest.trim();
    if (rs && AR_RE.test(rs)) {
      var r2 = dataLookup1p(rs);
      if (r2 === null) r2 = dataUnit(rs);
      if (r2 !== null) return v + ' ' + r2;
    }
    return v + rest;
  }
  function dataLookup(raw) {
    var whole = dataLookup1p(raw);
    if (whole !== null) return whole;
    var lines = raw.split('\n'), changed = false;
    if (lines.length > 1) {
      for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        if (!AR_RE.test(ln)) continue;
        var lead = ln.match(/^\s*/)[0], t = ln.trim();
        var out = dataLookup1p(t);
        if (out === null) out = dataLabel(t);
        if (out === null) out = dataUnit(t);
        if (out !== null) { lines[i] = lead + out; changed = true; }
      }
      return changed ? lines.join('\n') : null;
    }
    var lab = dataLabel(raw.trim());
    if (lab !== null) return lab;
    return dataUnit(raw.trim());
  }
  /* result lines are built as a label plus a number plus a unit ("12 " + "ساعة").
     Translate a unit only when the line is just a number and one short word, so
     text a tool returns (Arabic it was asked to transform) is never rewritten. */
  var UNIT_LINE = /^([-+]?[0-9][0-9.,\s%\u00B0\u2013\u2014\u0660-\u0669-]*)?\s*([\u0600-\u06FF][\u0600-\u06FF \t]*)$/;
  function dataUnit(t) {
    var m = t.match(UNIT_LINE);
    if (!m) return null;
    var v = dataLookup1(m[2].trim());
    if (v === null) return null;
    return (m[1] || '') + (m[1] ? ' ' : '') + v;
  }
  function dataLookup1(raw) {
    var words = raw.split(/\s+/).filter(Boolean), key = [], nums = [];
    for (var i = 0; i < words.length; i++) {
      if (NUMTOK.test(words[i])) { key.push('#'); nums.push(words[i]); } else key.push(words[i]);
    }
    var v = dyn.dict[key.join(' ')];
    if (typeof v === 'string') return fill(v, nums.join(' '));
    /* a number can sit inside a word ("لـ2", "و2", "×1.5"), so only ASCII
       letters and digits block it, not the Arabic letters around it */
    var nums2 = [], k2 = raw.replace(/(^|[^0-9A-Za-z\u0660-\u0669\u06F0-\u06F9])([0-9\u0660-\u0669\u06F0-\u06F9]+(?:[.,][0-9\u0660-\u0669\u06F0-\u06F9]+)?)(?=$|[^0-9A-Za-z\u0660-\u0669\u06F0-\u06F9])/g, function (m, pre, n) {
      nums2.push(n); return pre + '#';
    }).split(/\s+/).filter(Boolean).join(' ');
    v = dyn.dict[k2];
    if (typeof v !== 'string') {
      /* token pass: parentheticals and units inside a line ("(الخميس)",
         "(8 ساعات)"). Only accepted when every Arabic word resolves, so a
         line is never left half translated. */
      var parts = raw.split(/(\s+)/), out = [], hit = 0, miss = 0;
      for (var i3 = 0; i3 < parts.length; i3++) {
        var w = parts[i3];
        if (!w || /^\s+$/.test(w)) { out.push(w); continue; }
        var core = w.replace(/^[(\[\u00AB"'\u201C\u2018]+/, '').replace(/[)\]\u00BB"'\u201D\u2019]+$/, '');
        var pre = w.slice(0, w.indexOf(core)), post = w.slice(w.indexOf(core) + core.length);
        var r3 = core ? dyn.dict[core] : undefined;
        if (typeof r3 === 'string' && AR_RE.test(core)) { out.push(pre + r3 + post); hit++; }
        else if (AR_RE.test(w)) { miss++; out.push(w); }
        else out.push(w);
      }
      if (hit && !miss) return out.join('');
      return null;
    }
    return fill(v, nums2.join(' '));
  }
  /* exact-match fallback against the UI catalog: pages whose inline script runs
     before ui.js load their default field values in Arabic, so translate those
     live values once the language catalog is in hand */
  var uirev = null, uirevLang = '';
  /* the value a field carried before any translation pass ran */
  /* a field the visitor has typed in is theirs: its text is never translated.
     Everything else (including results a script writes into a field) is fair. */
  var touched = typeof WeakSet === 'function' ? new WeakSet() : null;
  if (touched) {
    try {
      /* only real keyboard/paste input marks a field as the visitor's: a tool
         that writes its result into a field must still be translated */
      var mark = function (ev) { if (ev.target) touched.add(ev.target); };
      document.addEventListener('keydown', mark, true);
      document.addEventListener('beforeinput', mark, true);
      document.addEventListener('paste', mark, true);
    } catch (e) {}
  }
  function initOf(el) { return touched && touched.has(el) ? null : el.value; }

  /* last resort for a field value (a sample the visitor did not type): replace
     the Arabic words we know in place, so a JSON or HTML sample reads English
     even when the whole string has no single entry. */
  function valueTokens(raw) {
    if (!dyn.dict || !AR_RE.test(raw)) return null;
    var parts = raw.split(/(\s+)/), hit = 0, out = [];
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w || /^\s+$/.test(w) || !AR_RE.test(w)) { out.push(w); continue; }
      var core = w.replace(/^[^\u0600-\u06FF]+/, '').replace(/[^\u0600-\u06FF]+$/, '');
      var pre = w.slice(0, w.indexOf(core)), post = w.slice(w.indexOf(core) + core.length);
      var r = dyn.dict[core];
      if (typeof r === 'string' && r && !AR_RE.test(r)) { out.push(pre + r + post); hit++; }
      else out.push(w);
    }
    if (!hit) return null;
    var res = out.join('');
    if (!/[؀-ٟٮ-ۿ]/.test(res)) res = res.replace(/[٠-٩]/g, function (c) {
      return String(c.charCodeAt(0) - 0x0660);
    });
    return res;
  }
  function uiLookup(t) {
    var lg = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
    if (lg === 'ar' || !window.I18N_UI || !window.I18N_UI.ar) return null;
    if (!uirev || uirevLang !== lg) {
      var src = window.I18N_UI.ar, dst = window.I18N_UI[lg] || {}, m = {};
      for (var k in src) {
        var a = src[k], b = dst[k];
        if (typeof a === 'string' && typeof b === 'string' && b && a !== b) m[a] = b;
      }
      uirev = m; uirevLang = lg;
    }
    return Object.prototype.hasOwnProperty.call(uirev, t) ? uirev[t] : null;
  }

  function dynScan(root) {
    if (!dyn.dict || dyn.busy) return;
    dyn.busy = true;
    try {
      var w = document.createTreeWalker(root || document.body, 4, null), n, todo = [];
      while ((n = w.nextNode())) {
        var p = n.parentNode, tag = p && p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'NOSCRIPT') continue;
        if (AR_RE.test(n.nodeValue) || NUM_AR.test(n.nodeValue)) todo.push(n);
      }
      for (var i = 0; i < todo.length; i++) {
        var node = todo[i], raw = node.nodeValue, lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0];
        var core = raw.trim();
        var out = AR_RE.test(core) ? dataLookup(core) : latinDigits(core);
        if (out === null && AR_RE.test(core)) out = uiLookup(core);
        if (out !== null && out !== core) { dyn.seen.push({ node: node, orig: raw }); node.nodeValue = lead + out + tail; }
      }
      /* a textarea's text is its value, not an attribute: translate the live
         value of the field, which is what the visitor actually reads */
      var flds = (root || document.body).querySelectorAll('textarea,input');
      for (var q = 0; q < flds.length; q++) {
        var cur = flds[q].value;
        /* only a field still holding the value it had when the page loaded:
           text the visitor typed is theirs and is never translated */
        if (cur && AR_RE.test(cur) && initOf(flds[q]) === cur) {
          var o3 = dataLookup(cur.trim());
          if (o3 === null) o3 = uiLookup(cur.trim());
          if (o3 === null) o3 = valueTokens(cur.trim());
          if (o3 !== null && o3 !== cur) flds[q].value = o3;
        }
      }
      var els = (root || document.body).querySelectorAll('[placeholder],[title],[aria-label],[alt],[value]');
      for (var e = 0; e < els.length; e++) {
        for (var a = 0; a < DATTR.length; a++) {
          if (DATTR[a] === 'value') continue;
          var val = els[e].getAttribute(DATTR[a]);
          if (val && AR_RE.test(val)) {
            var o2 = dataLookup(val.trim());
            if (o2 === null) o2 = uiLookup(val.trim());
            if (o2 !== null) { dyn.seen.push({ el: els[e], attr: DATTR[a], orig: val }); els[e].setAttribute(DATTR[a], o2); }
          }
        }
      }
    } finally { dyn.busy = false; }
  }
  function dynSchedule() {
    if (dyn.timer) return;
    dyn.timer = setTimeout(function () { dyn.timer = 0; dynScan(); }, 40);
  }
  function dynStart(dict) {
    dyn.dict = dict;
    dynScan();
    /* a tool fills its result after the page loads without touching the DOM,
       so the first pass can miss it: look again shortly after */
    setTimeout(function () { try { dynScan(); } catch (e) {} }, 600);
    setTimeout(function () { try { dynScan(); } catch (e) {} }, 1500);
    if (!dyn.obs && window.MutationObserver) {
      dyn.obs = new MutationObserver(function () { if (!dyn.busy) { dynSchedule(); resSchedule(); } });
      dyn.obs.observe(document.body, { childList: true, subtree: true, characterData: true,
                                       attributes: true, attributeFilter: DATTR });
    }
    resWatch();
    resSchedule();
  }
  /* النتيجة بتتكتب في textarea بعد ما اللغة توصل، ومحتوى الـtextarea مش عقدة
     نص فمفيش mutation بيلتقطه: نراقب صناديق النتيجة المقروءة بس ونترجمها.
     مراقب + مؤقت خفيف، ومن غير ما نلمس أي حقل بيكتب فيه الزائر. */
  var RES_SEL = 'textarea[readonly],textarea.library-out,[data-shell-copy="1"]';
  var RES_ELS = '#say,#res,#out,#r,#d,#rl,#dl,[data-i18n-result],.library-msg';
  var AR_CH = /[\u0600-\u06FF]/;
  var resTimer = 0, resBusy = false;
  function resPass() {
    if (!dyn.dict || resBusy) return;
    resBusy = true;
    try {
      var els = document.querySelectorAll(RES_SEL);
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.tagName !== 'TEXTAREA' && el.tagName !== 'INPUT') continue;
        var v = el.value;
        if (!v || !AR_CH.test(v)) continue;
        var lines = v.split('\n'), out = [];
        for (var j = 0; j < lines.length; j++) {
          var raw = lines[j], t = raw.trim();
          if (!t) { out.push(raw); continue; }
          var tr = dataLookup(t);
          out.push(tr && tr !== t ? raw.replace(t, tr) : raw);
        }
        var nv = out.join('\n');
        if (nv !== v) el.value = nv;
      }
      var nodes = document.querySelectorAll(RES_ELS);
      for (var k = 0; k < nodes.length; k++) {
        var e2 = nodes[k];
        if (e2.tagName === 'TEXTAREA' || e2.tagName === 'INPUT') continue;
        if (e2.children && e2.children.length) continue;
        var tv = e2.textContent;
        if (!tv || !AR_CH.test(tv)) continue;
        var ls = tv.split('\n'), o2 = [], ch = false;
        for (var m = 0; m < ls.length; m++) {
          var rr = ls[m], tt = rr.trim();
          if (!tt) { o2.push(rr); continue; }
          var tr2 = dataLookup(tt);
          if (tr2 && tr2 !== tt) { o2.push(rr.replace(tt, tr2)); ch = true; } else { o2.push(rr); }
        }
        if (ch) e2.textContent = o2.join('\n');
      }
    } finally { resBusy = false; }
  }
  function resSchedule() {
    if (resTimer) return;
    resTimer = setTimeout(function () { resTimer = 0; try { resPass(); } catch (e) {} }, 120);
  }
  function resWatch() {
    if (dyn.resIv) return;
    dyn.resIv = setInterval(resSchedule, 250);
    document.addEventListener('click', resSchedule, true);
    document.addEventListener('keyup', resSchedule, true);
    document.addEventListener('change', resSchedule, true);
  }
  function resUnwatch() {
    if (dyn.resIv) { clearInterval(dyn.resIv); dyn.resIv = 0; }
    document.removeEventListener('click', resSchedule, true);
    document.removeEventListener('keyup', resSchedule, true);
    document.removeEventListener('change', resSchedule, true);
  }
  function dynStop() {
    dyn.dict = null;
    resUnwatch();
    if (dyn.obs) { dyn.obs.disconnect(); dyn.obs = null; }
    for (var i = dyn.seen.length - 1; i >= 0; i--) {
      var r = dyn.seen[i];
      if (r.node) r.node.nodeValue = r.orig; else if (r.el) r.el.setAttribute(r.attr, r.orig);
    }
    dyn.seen = [];
  }
  /* script-built text (reciter rows, counters) asks for one fragment at a time;
     a page re-renders itself when the language lands. */
  window.i18nT = function (s) { return dyn.dict ? (dataLookup(String(s)) || s) : s; };
  function langEvent(code) {
    try { document.dispatchEvent(new CustomEvent('i18n:lang', { detail: { lang: code } })); } catch (e) {}
  }

  function loadData(code) {
    return getJSON(BASE + 'i18n/data.' + code + '.json?v=14').catch(function () { return null; });
  }

  function translate(code) {
    state.lang = code;
    applyDir(code);
    if (code === DEFAULT) {
      dynStop();
      paint({});
      state.ready = true;
      toolRelease(false);
      langEvent(code);
      gateOff();
      return Promise.resolve();
    }
    return Promise.all([loadDict(code), loadData(code)]).then(function (r) {
      var d = r[0];
      dynStop();
      paint(d || {});
      if (r[1]) dynStart(r[1]);
      state.ready = true;
      toolRelease(true);
      langEvent(code);
      gateOff();
      /* late-rendered blocks (counters, lazy cards) get one more pass */
      [400, 1400].forEach(function (ms) {
        setTimeout(function () { if (state.lang === code) { collect(); paint(d || {}); } }, ms);
      });
    });
  }

  /* ---------- switcher ---------- */
  var GLOBE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>';

  function buildSwitch() {
    var shown = state.langs.filter(function (l) { return l.enabled; });
    if (shown.length < 2) return;
    var host = document.querySelector('header .wrap') || document.querySelector('header') ||
               document.querySelector('.qhead .wrap') || document.querySelector('.top') || document.body;
    var box = document.createElement('div');
    box.className = 'langswitch';
    box.setAttribute('dir', 'ltr');
    box.innerHTML = '<button type="button" class="langbtn" aria-haspopup="listbox" aria-expanded="false">' +
      '<span class="langico">' + GLOBE + '</span><span class="langnow"></span></button>' +
      '<div class="langmenu" role="listbox" hidden></div>';
    var btn = box.querySelector('.langbtn'), menu = box.querySelector('.langmenu');
    for (var i = 0; i < shown.length; i++) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'option');
      b.setAttribute('data-lang', shown[i].code);
      b.textContent = shown[i].name;
      menu.appendChild(b);
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      btn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    document.addEventListener('click', function () { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]');
      if (!b) return;
      menu.hidden = true;
      pick(b.getAttribute('data-lang'));
    });
    if (host.firstChild) host.insertBefore(box, host.firstChild); else host.appendChild(box);
    var l = langByCode(state.lang) || shown[0];
    box.querySelector('.langnow').textContent = l.name;
    btn.setAttribute('title', t('ui.switch_open'));
    btn.setAttribute('aria-label', t('ui.switch_open'));
    paintSwitch();
    /* labels come from the catalogs, so repaint them after every switch */
    state._switch = box;
  }

  function paintSwitch() {
    var box = state._switch;
    if (!box) return;
    var btn = box.querySelector('.langbtn');
    if (btn) { btn.setAttribute('title', t('ui.switch_open')); btn.setAttribute('aria-label', t('ui.switch_open')); }
    var now = box.querySelector('.langnow'), l = langByCode(state.lang);
    if (now && l) now.textContent = l.name;
    var items = box.querySelectorAll('[data-lang]');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('on', items[i].getAttribute('data-lang') === state.lang);
  }

  function pick(code) {
    if (!enabled(code)) {
      loadDict(code).then(function (d) {
        state.dict = d; note('ui.lang_not_ready');
      });
      return;
    }
    try { localStorage.setItem(STORE, code); } catch (e) {}
    setUrlLang(code);
    translate(code).then(paintSwitch);
  }

  /* a hidden language can be checked with ?lang=xx&preview=1; visitors never land on it */
  /* a hidden language can be previewed with ?preview=1&lang=xx. The flag is kept
     in sessionStorage so it survives moving between pages; ?preview=0 clears it. */
  var PREVIEW_KEY = 'ai_tools_preview';
  var LANG_KEY = 'ai_tools_preview_lang';
  function PREVIEW() {
    var on = /[?&]preview=1(&|$)/.test(location.search);
    var off = /[?&]preview=0(&|$)/.test(location.search);
    try {
      if (off) { sessionStorage.removeItem(PREVIEW_KEY); sessionStorage.removeItem(LANG_KEY); return false; }
      if (on) { sessionStorage.setItem(PREVIEW_KEY, '1'); return true; }
      return sessionStorage.getItem(PREVIEW_KEY) === '1';
    } catch (e) { return on; }
  }

  /* a library tool calculates its first result while the page is still
     parsing, so that result is painted in Arabic. Hold the result area back
     until the language is in, then run the tool once more. */
  var toolHoldTimer = 0;
  function wantNonDefault() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q) return q !== DEFAULT;
      if (PREVIEW()) {
        var p = sessionStorage.getItem(LANG_KEY);
        if (p) return p !== DEFAULT;
      }
      var s = localStorage.getItem(STORE);
      return !!s && s !== DEFAULT;
    } catch (e) { return false; }
  }
  function toolHold() {
    if (!document.getElementById('tool')) return;
    var st = document.createElement('style');
    st.textContent = '.i18n-wait #tool .ctl,.i18n-wait #tool #msg{visibility:hidden}';
    document.head.appendChild(st);
    document.documentElement.classList.add('i18n-wait');
    toolHoldTimer = setTimeout(function () { toolRelease(false); }, 3000);
  }
  function toolRelease(again) {
    if (toolHoldTimer) { clearTimeout(toolHoldTimer); toolHoldTimer = 0; }
    document.documentElement.classList.remove('i18n-wait');
    if (!again) return;
    var btn = document.querySelector('#tool .pane button.btn-primary');
    if (!btn) return;
    try { btn.click(); } catch (e) { return; }
    if (dyn.dict) dynScan();
  }

  function readLang() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q && langByCode(q) && (enabled(q) || PREVIEW())) {
        try { if (!enabled(q)) sessionStorage.setItem(LANG_KEY, q); } catch (e) {}
        return q;
      }
      if (PREVIEW()) {
        var p = sessionStorage.getItem(LANG_KEY);
        if (p && langByCode(p) && !enabled(p)) return p;
      }
      var s = localStorage.getItem(STORE);
      if (s && langByCode(s) && enabled(s)) return s;
      /* first visit: follow the browser; any Arabic variant stays Arabic */
      var n = '';
      try { n = (navigator.languages && navigator.languages[0]) || navigator.language || ''; } catch (e) {}
      if (n) {
        var low = String(n).toLowerCase();
        if (low.indexOf('ar') === 0) return DEFAULT;
        var base = low.split('-')[0];
        if (langByCode(low) && enabled(low)) return low;
        if (langByCode(base) && enabled(base)) return base;
      }
    } catch (e) {}
    return DEFAULT;
  }

  /* English visitors should not see Arabic first: start the dictionary while
     langs.json is still in flight. Other languages join this list once they are
     enabled in i18n/langs.json. */
  function earlyCode() {
    var c = '';
    try { c = new URLSearchParams(location.search).get('lang') || ''; } catch (e) {}
    if (!c) { try { c = localStorage.getItem(STORE) || ''; } catch (e) {} }
    if (!c) {
      var n = '';
      try { n = (navigator.languages && navigator.languages[0]) || navigator.language || ''; } catch (e) {}
      c = n;
    }
    c = String(c).toLowerCase();
    if (!c || c.indexOf('ar') === 0) return '';
    return c.split('-')[0] === 'en' ? 'en' : '';
  }

  /* a non-Arabic visitor should not see the Arabic page flash before the
     catalog lands: hide the body until the language is painted. The safety
     release is short (1.2s): a late catalog should show the page as-is and
     swap the text when it arrives, not leave the visitor on a blank page. */
  var GATE = 'i18n-wait';
  function gateOn() {
    try { document.documentElement.classList.add(GATE); } catch (e) {}
    setTimeout(gateOff, 1200);
  }
  function gateOff() {
    try { document.documentElement.classList.remove(GATE); } catch (e) {}
  }

  function start() {
    if (wantNonDefault()) toolHold();
    var e0 = earlyCode();
    if (e0) { gateOn(); loadDict(e0); }
    getJSON(BASE + 'i18n/langs.json?v=1').then(function (j) {
      state.langs = (j && j.languages) || [];
      return translate(readLang());
    }).catch(function () {
      state.langs = [{ code: 'ar', name: 'العربية', dir: 'rtl', enabled: true }];
      return translate(DEFAULT);
    }).then(function () {
      buildSwitch();
      paintSwitch();
      var q = null;
      try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
      if (q && !enabled(q) && !PREVIEW()) loadDict(q).then(function (d) { state.dict = d; note('ui.lang_not_ready'); paintSwitch(); });
    });
  }

  window.I18N = {
    t: t,
    apply: function () { collect(); paint(state.dict || {}); },
    stats: function () { return state.stats || null; },
    setLang: pick,
    get lang() { return state.lang; },
    get dir() { return state.dir; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
