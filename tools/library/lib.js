/* مشغّل مكتبة الأدوات — كل الحساب جوه المتصفح، مفيش أي رفع لأي سيرفر. */
(function () {
  var REG = window.LIB_REG || (window.LIB_REG = []);
  var bySlug = {};
  function index() { bySlug = {}; for (var i = 0; i < REG.length; i++) bySlug[REG[i].slug] = REG[i]; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = el('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); res(); } catch (e) { rej(e); }
      ta.remove();
    });
  }
  function bytes(n) {
    if (n === null || n === undefined) return '—';
    var u = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'], i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i === 0 ? Math.round(n) : n.toFixed(n < 10 ? 2 : 1)) + ' ' + u[i];
  }

  function buildField(f) {
    var wrap = el('div', 'ctl');
    var id = 'f_' + f.k;
    if (f.type === 'checkbox') {
      var lab = el('label', 'check');
      var cb = el('input'); cb.type = 'checkbox'; cb.id = id; cb.checked = !!f.value;
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + f.label));
      wrap.appendChild(lab);
      wrap._input = cb;
      return wrap;
    }
    if (f.type === 'file') {
      wrap.appendChild(el('label', null, f.label));
      var box = el('div', 'drop');
      var big = el('p', 'big', f.hint || 'اسحب الملف هنا');
      var hint = el('p', 'note', f.accept ? 'الصيغ: ' + f.accept : 'أي صيغة');
      box.appendChild(big); box.appendChild(hint);
      var inp = el('input');
      inp.type = 'file'; inp.id = id; inp.className = 'srfile';
      if (f.accept) inp.accept = f.accept;
      if (f.multi) inp.multiple = true;
      wrap.appendChild(box); wrap.appendChild(inp);
      var names = el('p', 'note'); wrap.appendChild(names);
      wrap._input = inp;
      wrap._files = names;
      wrap._box = box;
      wrap._big = big;
      box.setAttribute('tabindex', '0');
      box.setAttribute('role', 'button');
      box.addEventListener('click', function () { inp.click(); });
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
      ['dragenter', 'dragover'].forEach(function (t) { box.addEventListener(t, function (e) { e.preventDefault(); box.classList.add('hot'); }); });
      ['dragleave', 'drop'].forEach(function (t) { box.addEventListener(t, function (e) { e.preventDefault(); box.classList.remove('hot'); }); });
      box.addEventListener('drop', function (e) {
        var files = Array.prototype.slice.call(e.dataTransfer.files || []);
        if (files.length) { inp.files = e.dataTransfer.files; inp.dispatchEvent(new Event('change')); }
      });
      inp.addEventListener('change', function () {
        var files = Array.prototype.slice.call(inp.files || []);
        names.textContent = files.length ? files.map(function (f2) { return f2.name + ' (' + bytes(f2.size) + ')'; }).join(' · ') : '';
        big.textContent = files.length ? 'تم اختيار ' + files.length + ' ملف' : (f.hint || 'اسحب الملف هنا');
      });
      return wrap;
    }
    var label = el('label', null, f.label); label.setAttribute('for', id);
    wrap.appendChild(label);
    var input;
    if (f.type === 'textarea') { input = el('textarea'); input.rows = f.rows || 8; input.value = f.value != null ? String(f.value) : ''; }
    else if (f.type === 'select') {
      input = el('select');
      (f.options || []).forEach(function (o) {
        var op = el('option', null, o.label); op.value = o.value;
        if (String(o.value) === String(f.value)) op.selected = true;
        input.appendChild(op);
      });
    } else {
      input = el('input');
      input.type = f.type || 'text';
      if (f.min !== undefined) input.min = f.min;
      if (f.max !== undefined) input.max = f.max;
      if (f.step !== undefined) input.step = f.step;
      if (f.value !== undefined) input.value = f.value;
      if (f.type === 'range') {
        var val = el('span', 'val', String(f.value || ''));
        val.style.marginInlineStart = '8px';
        input.addEventListener('input', function () { val.textContent = input.value; });
        wrap.appendChild(val);
      }
    }
    input.id = id;
    if (f.placeholder) input.placeholder = f.placeholder;
    if (!input.dir) input.dir = f.dir || 'auto';
    if (f.mono) input.style.fontFamily = 'ui-monospace,SFMono-Regular,Menlo,monospace';
    if (input.value === '' && f.type !== 'date' && f.type !== 'range') {
      var demo = f.demo !== undefined ? f.demo : f.placeholder;
      if (demo && demo.indexOf('…') === -1 && !/^(اكتب|الصق)/.test(demo)) input.value = demo;
    }
    wrap.appendChild(input);
    wrap._input = input;
    return wrap;
  }

  function valuesOf(fields, wraps) {
    var v = {};
    fields.forEach(function (f, i) {
      var inp = wraps[i]._input;
      if (f.type === 'checkbox') v[f.k] = inp.checked;
      else if (f.type === 'file') v[f.k] = f.multi ? Array.prototype.slice.call(inp.files || []) : (inp.files && inp.files[0]) || null;
      else if (inp.type === 'number' || inp.type === 'range') v[f.k] = inp.value === '' ? '' : Number(inp.value);
      else v[f.k] = inp.value;
    });
    return v;
  }

  function mount(slug) {
    /* عدّاد استخدام محلي: بيمشي مع المستخدم على جهازه بس (بيغذّي قسم «الأكثر استخدامًا») */
    try {
      var om = JSON.parse(localStorage.getItem('lib-opens') || '{}');
      om[slug] = (om[slug] || 0) + 1;
      om.__t = Date.now();
      localStorage.setItem('lib-opens', JSON.stringify(om));
    } catch (e) {}
    REG = window.LIB_REG || REG;
    index();
    var tool = bySlug[slug];
    var root = document.getElementById('tool');
    if (!root) return;
    /* المحتوى الاستاتيكي (للزوار ومحركات البحث) بيتشال لما التطبيق يشتغل */
    var pre = document.getElementById('prerender');
    if (pre) pre.remove();
    if (!tool) { root.appendChild(el('p', 'err', 'الأداة مش موجودة في المكتبة.')); return; }

    var pane = el('section', 'pane');
    var fields = tool.fields || [], wraps = [];
    var controls = el('div', 'controls');
    fields.forEach(function (f) { var w = buildField(f); wraps.push(w); controls.appendChild(w); });
    if (fields.length) pane.appendChild(controls);

    var actions = el('div', 'actions');
    var runBtn = el('button', 'btn btn-primary', tool.action || 'نفّذ');
    runBtn.type = 'button';
    actions.appendChild(runBtn);
    pane.appendChild(actions);

    var outWrap = el('div', 'ctl');
    outWrap.style.marginTop = 'var(--s4)';
    outWrap.appendChild(el('label', null, tool.outLabel || 'النتيجة'));
    var out = el('textarea'); out.setAttribute('aria-label', 'النتيجة');
    out.readOnly = true; out.spellcheck = false; out.rows = tool.outRows || 10;
    out.className = 'library-out';
    outWrap.appendChild(out);
    var htmlOut = el('div', 'library-out library-html');
    htmlOut.hidden = true;
    outWrap.appendChild(htmlOut);
    var preview = el('div', 'library-out library-preview');
    preview.hidden = true;
    outWrap.appendChild(preview);
    pane.appendChild(outWrap);

    var after = el('div', 'actions');
    var copyBtn = el('button', 'btn btn-ghost', 'نسخ');
    copyBtn.type = 'button';
    var dlBtn = el('button', 'btn btn-ghost', 'تحميل');
    dlBtn.type = 'button';
    after.appendChild(copyBtn); after.appendChild(dlBtn);
    pane.appendChild(after);
    var msg = el('p', 'note'); msg.id = 'msg';
    pane.appendChild(msg);
    root.appendChild(pane);

    var lastText = '', lastBlob = null, lastName = '', busy = false;
    function say(text, ok) { msg.className = ok ? 'okmsg' : 'note'; msg.textContent = text || ''; }

    function run() {
      if (busy) return;
      var v = valuesOf(fields, wraps);
      var missing = fields.filter(function (f) { return f.type === 'file' && f.required && !v[f.k] && !(v[f.k] || []).length; });
      if (missing.length) { say('اختار ملف الأول: ' + missing[0].label, false); return; }
      busy = true;
      var r;
      try { r = tool.run(v); }
      catch (e) { busy = false; out.value = ''; say('خطأ: ' + (e && e.message ? e.message : 'مدخل غير صالح'), false); return; }
      if (r && typeof r.then === 'function') {
        r.then(function (res) { busy = false; apply(res); }, function (e) { busy = false; out.value = ''; say('خطأ: ' + (e && e.message ? e.message : 'مدخل غير صالح'), false); });
      } else { busy = false; apply(r); }
    }

    function apply(r) {
      r = r || {};
      if (r.error) { out.value = ''; htmlOut.hidden = true; preview.hidden = true; say(r.error, false); return; }
      lastBlob = null; lastName = '';
      if (r.canvas) {
        preview.innerHTML = '';
        r.canvas.style.maxWidth = '100%';
        r.canvas.style.height = 'auto';
        preview.appendChild(r.canvas);
        preview.hidden = false; out.hidden = true; htmlOut.hidden = true;
        lastBlob = null; lastName = (tool.download || slug) + '.png';
        preview._canvas = r.canvas;
      } else if (r.blob) {
        preview.innerHTML = '';
        if (r.preview !== false && /^image\//.test(r.blob.type)) {
          var img = el('img');
          img.src = URL.createObjectURL(r.blob);
          img.style.maxWidth = '100%'; img.style.height = 'auto';
          preview.appendChild(img);
          preview.hidden = false; out.hidden = true; htmlOut.hidden = true;
        } else { preview.hidden = true; }
        lastBlob = r.blob; lastName = r.filename || ((tool.download || slug) + '.bin');
        if (r.out !== undefined) { out.hidden = false; out.value = String(r.out); lastText = String(r.out); }
      } else if (r.html !== undefined) {
        htmlOut.innerHTML = r.html; htmlOut.hidden = false; out.hidden = true; preview.hidden = true;
        lastText = htmlOut.textContent || '';
      } else {
        htmlOut.hidden = true; preview.hidden = true; out.hidden = false;
        if (r.out !== undefined) { out.value = String(r.out); lastText = String(r.out); }
      }
      say(r.msg || '', !!r.msg);
    }

    runBtn.addEventListener('click', run);
    var timer = null;
    wraps.forEach(function (w) {
      var ev = (w._input.tagName === 'SELECT' || w._input.type === 'checkbox' || w._input.type === 'file') ? 'change' : 'input';
      w._input.addEventListener(ev, function () {
        clearTimeout(timer);
        timer = setTimeout(run, tool.live === false ? 500 : 140);
      });
    });
    copyBtn.addEventListener('click', function () {
      var text = lastText || (preview._canvas ? 'صورة — استخدم زر التحميل' : '');
      if (!text) { say('مفيش نص يتنسخ. النتيجة صورة، حمّلها.', false); return; }
      copyText(text).then(function () { say('اتنسخ.', true); }, function () { say('انسخ النص بإيدك من الصندوق.', false); });
    });
    dlBtn.addEventListener('click', function () {
      if (lastBlob) return download(lastBlob, lastName);
      if (preview._canvas && preview._canvas.toBlob) {
        return preview._canvas.toBlob(function (b) { download(b, lastName || (slug + '.png')); }, 'image/png');
      }
      if (!lastText) { say('مفيش نتيجة تتحمّل لسه.', false); return; }
      download(new Blob([lastText], { type: 'text/plain;charset=utf-8' }), (tool.download || slug) + (tool.ext || '.txt'));
    });
    run();
    var first = wraps[0] && wraps[0]._input;
    if (first && fields[0] && fields[0].type !== 'select' && fields[0].type !== 'file') { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }


  /* تحميل باقي صفحات المكتبة في الخلفية بعد ما الصفحة تخلص — أول زيارة تفضل سريعة */
  try {
    if ('serviceWorker' in navigator && !sessionStorage.getItem('aat-warm')) {
      var warm = function () {
        var sw = navigator.serviceWorker.controller;
        if (!sw) return;
        sessionStorage.setItem('aat-warm', '1');
        sw.postMessage({ type: 'warm-library' });
      };
      if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 5000 });
      else setTimeout(warm, 4000);
    }
  } catch (e) { /* التخزين مقفول — مش مشكلة */ }

  window.LIB = { mount: mount, tools: REG, find: function (s) { return bySlug[s] || null; }, copy: copyText, download: download, el: el, bytes: bytes };
})();
