/* مشغّل مكتبة الأدوات — كل الحساب جوه المتصفح، مفيش أي رفع لأي سيرفر. */
(function () {
  var REG = window.LIB_REG || (window.LIB_REG = []);
  var bySlug = {};
  function index() { bySlug = {}; for (var i = 0; i < REG.length; i++) bySlug[REG[i].slug] = REG[i]; }
  index();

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
    var label = el('label', null, f.label); label.setAttribute('for', id);
    wrap.appendChild(label);
    var inp;
    if (f.type === 'textarea') {
      inp = el('textarea'); inp.rows = f.rows || 8;
    } else if (f.type === 'select') {
      inp = el('select');
      (f.options || []).forEach(function (o) {
        var op = el('option', null, o.label); op.value = o.value;
        if (String(o.value) === String(f.value)) op.selected = true;
        inp.appendChild(op);
      });
    } else {
      inp = el('input');
      inp.type = f.type || 'text';
      if (f.min !== undefined) inp.min = f.min;
      if (f.max !== undefined) inp.max = f.max;
      if (f.step !== undefined) inp.step = f.step;
      if (f.value !== undefined) inp.value = f.value;
      if (f.dir) inp.dir = f.dir;
    }
    inp.id = id;
    if (f.placeholder) inp.placeholder = f.placeholder;
    if (!inp.dir) inp.dir = f.dir || 'auto';
    /* عيّنة جاهزة في الحقل عشان الأداة تبان شغالة أول ما الصفحة تفتح */
    if (inp.value === '' && f.type !== 'date') {
      var demo = f.demo !== undefined ? f.demo : f.placeholder;
      if (demo && demo.indexOf('…') === -1 && !/^(اكتب|الصق)/.test(demo)) inp.value = demo;
    }
    if (f.dir) inp.dir = f.dir;
    if (f.mono) inp.style.fontFamily = 'ui-monospace,SFMono-Regular,Menlo,monospace';
    wrap.appendChild(inp);
    wrap._input = inp;
    return wrap;
  }

  function valuesOf(fields, wraps) {
    var v = {};
    fields.forEach(function (f, i) {
      var inp = wraps[i]._input;
      if (f.type === 'checkbox') v[f.k] = inp.checked;
      else if (inp.type === 'number') v[f.k] = inp.value === '' ? '' : Number(inp.value);
      else v[f.k] = inp.value;
    });
    return v;
  }

  function mount(slug) {
    REG = window.LIB_REG || REG;
    index();  /* ملفات المحرّكات بتتحمّل بعد الملف ده، فالترتيب بيتحدّث هنا */
    var tool = bySlug[slug];
    var root = document.getElementById('tool');
    if (!root) return;
    if (!tool) {
      root.appendChild(el('p', 'err', 'الأداة مش موجودة في المكتبة.'));
      return;
    }
    var pane = el('section', 'pane');
    var fields = tool.fields || [];
    var wraps = [];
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
    var out = el('textarea');
    out.readOnly = true; out.spellcheck = false; out.rows = tool.outRows || 10;
    out.className = 'library-out';
    outWrap.appendChild(out);
    var htmlOut = el('div', 'library-out library-html');
    htmlOut.hidden = true;
    outWrap.appendChild(htmlOut);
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

    var last = '';
    function say(text, ok) { msg.className = ok ? 'okmsg' : 'note'; msg.textContent = text || ''; }

    function run() {
      var v = valuesOf(fields, wraps);
      var r;
      try { r = tool.run(v); } catch (e) { out.value = ''; htmlOut.hidden = true; say('خطأ: ' + (e && e.message ? e.message : 'مدخل غير صالح'), false); return; }
      if (r && typeof r.then === 'function') {
        r.then(apply, function (e) { out.value = ''; say('خطأ: ' + (e && e.message ? e.message : 'مدخل غير صالح'), false); });
      } else apply(r);
    }
    function apply(r) {
      r = r || {};
      if (r.error) { out.value = ''; htmlOut.hidden = true; say(r.error, false); return; }
      if (r.html !== undefined) { htmlOut.innerHTML = r.html; htmlOut.hidden = false; out.hidden = true; }
      else { htmlOut.hidden = true; out.hidden = false; }
      if (r.out !== undefined) { out.value = String(r.out); last = String(r.out); }
      else if (r.html !== undefined) last = htmlOut.textContent || '';
      say(r.msg || '', r.msg ? true : false);
      if (!r.msg) { msg.textContent = ''; msg.className = 'note'; }
    }

    runBtn.addEventListener('click', run);
    var timer = null;
    wraps.forEach(function (w) {
      var ev = w._input.tagName === 'SELECT' || w._input.type === 'checkbox' ? 'change' : 'input';
      w._input.addEventListener(ev, function () {
        clearTimeout(timer);
        timer = setTimeout(run, tool.live === false ? 400 : 120);
      });
    });
    copyBtn.addEventListener('click', function () {
      copyText(last).then(function () { say('اتنسخ.', true); }, function () { say('انسخ النص بإيدك من الصندوق.', false); });
    });
    dlBtn.addEventListener('click', function () {
      if (!last) { say('مفيش نتيجة تتحمّل لسه.', false); return; }
      var name = (tool.download || slug) + (tool.ext || '.txt');
      download(new Blob([last], { type: 'text/plain;charset=utf-8' }), name);
    });
    run();
    var first = wraps[0] && wraps[0]._input;
    if (first && fields[0] && fields[0].type !== 'select') { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }

  window.LIB = { mount: mount, tools: REG, find: function (s) { return bySlug[s] || null; }, copy: copyText, download: download, el: el };
})();
