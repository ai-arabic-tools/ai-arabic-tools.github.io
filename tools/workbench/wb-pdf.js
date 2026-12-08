/* ==========================================================================
   محرر PDF — دمج، ترتيب، توقيع، حجب، أرقام صفحات. كله جوه المتصفح.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

<<<<<<< HEAD
  if (!window.pdfjsLib || !window.PDFLib) {
    var box = $('wbPages');
    if (box) box.innerHTML = '<p class="wb-empty">مكتبات الـPDF ماحمّلتش. اتأكد إن النت شغال وجرّب تحديث الصفحة.</p>';
    return;
  }
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = '../../vendor/pdf.worker.min.js';
=======
  function fatal(msg) {
    var el = $('wbBootErr');
    if (!el) return;
    el.hidden = false;
    var sp = el.querySelector('span');
    if (sp) sp.textContent = msg;
  }

  if (!window.pdfjsLib || !window.PDFLib) {
    fatal('مكتبة عرض أو تعديل PDF ماحمّلتش من ملفات الموقع (vendor). حدّث الصفحة، ولو المشكلة كمّلت قولنا.');
    return;
  }

  /* مكتبات الموقع نفسه: مفيش أي CDN. الـworker من نفس الأصل. */
  var WORKER_SRC = new URL('vendor/pdf.worker.min.js', document.baseURI).href;
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_SRC;
  var workerOk = true;
  try {
    fetch(WORKER_SRC, { method: 'HEAD' }).then(function (r) {
      if (!r.ok) {
        workerOk = false;
        fatal('ملف معالجة الـPDF (pdf.worker) مش موجود جوه الموقع، فالصفحة مش هتقدر تعرض الملفات. حدّث الصفحة أو كلّمنا.');
      }
    }).catch(function () {
      workerOk = false;
      fatal('مش قادر أوصل لملف معالجة الـPDF (pdf.worker) جوه الموقع. حدّث الصفحة أو كلّمنا.');
    });
  } catch (e) {}

  /* كل عملية ليها سقف زمني: مفيش انتظار أبدي من غير رسالة */
  function withTimeout(p, ms, msg) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error(msg)); }, ms);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }

  function status(text, on) {
    var el = $('wbStatus');
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; el.classList.remove('on'); return; }
    el.hidden = false;
    el.textContent = text;
    el.classList.toggle('on', !!on);
  }
>>>>>>> wb2

  var PDFLib = window.PDFLib;
  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  var S = {
    docs: {},          /* id -> {name, bytes, pdf, size, lib} */
    pages: [],         /* {id, docId, index, rot, sigs:[], reds:[]} */
    sel: -1,
    seq: 0,
    history: [],
    future: [],
    sigs: [],          /* dataURLs محفوظة */
    activeSig: null,
    redactMode: false,
    secure: true,
    nums: { on: false, pos: 'bottom-center', fmt: '{n} / {N}', start: 1, size: 11, arabic: false, skipFirst: false, margin: 24 },
    vscale: 1, vw: 0, vh: 0,
    fileName: 'edited-document',
    renderToken: 0,
    padSized: false,
    padColor: '#111111',
    padWidth: 3
  };

  /* ---------------- مساعدات ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function fmtSize(b) {
    if (!b && b !== 0) return '—';
    var u = ['بايت', 'ك.ب', 'م.ب'], i = 0, n = b;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i === 0 ? Math.round(n) : n.toFixed(n < 10 ? 2 : 1)) + ' ' + u[i];
  }
  function say(el, text, kind) {
    if (!el) return;
    el.textContent = text || '';
    el.className = 'wb-msg' + (kind ? ' ' + kind : '');
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
  }
  function digits(n) {
    var s = String(n);
    if (!S.nums.arabic) return s;
    return s.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }
  function numberText(i) {
    return S.nums.fmt.replace('{n}', digits(S.nums.start + i)).replace('{N}', digits(S.pages.length));
  }

  /* ---------------- التاريخ ---------------- */
  function snap() {
    return {
      sel: S.sel,
      pages: S.pages.map(function (p) {
        return {
          id: p.id, docId: p.docId, index: p.index, rot: p.rot,
          sigs: p.sigs.map(function (s) { return { x: s.x, y: s.y, w: s.w, h: s.h, data: s.data }; }),
          reds: p.reds.map(function (r) { return { x: r.x, y: r.y, w: r.w, h: r.h }; })
        };
      }),
      nums: { on: S.nums.on, pos: S.nums.pos, fmt: S.nums.fmt, start: S.nums.start, size: S.nums.size, arabic: S.nums.arabic, skipFirst: S.nums.skipFirst, margin: S.nums.margin }
    };
  }
  function pushHistory() {
    S.history.push(snap());
    if (S.history.length > 25) S.history.shift();
    S.future.length = 0;
    syncBtns();
  }
  function restore(s) {
    S.pages = s.pages.map(function (p) {
      return { id: p.id, docId: p.docId, index: p.index, rot: p.rot, sigs: p.sigs.slice(), reds: p.reds.slice() };
    });
    S.sel = clamp(s.sel, 0, Math.max(0, S.pages.length - 1));
    S.nums = s.nums;
    syncNumControls();
    renderThumbs();
    renderPage();
  }
  function undo() {
    if (!S.history.length) return;
    S.future.push(snap());
    restore(S.history.pop());
  }
  function redo() {
    if (!S.future.length) return;
    S.history.push(snap());
    restore(S.future.pop());
  }

  /* ---------------- تحميل الملفات ---------------- */
  async function addFiles(files) {
    var list = Array.prototype.slice.call(files || []);
    var pdfs = list.filter(function (f) { return /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name); });
    if (!pdfs.length) { say($('wbPagesMsg'), 'اختار ملفات PDF بس.', 'err'); return; }
<<<<<<< HEAD
    var added = 0, failed = [];
    for (var i = 0; i < pdfs.length; i++) {
      var f = pdfs[i];
      try {
        var buf = new Uint8Array(await f.arrayBuffer());
        var doc = await window.pdfjsLib.getDocument({ data: buf.slice(0) }).promise;
=======
    if (!workerOk) {
      status('ملف معالجة الـPDF مش موجود جوه الموقع — مش هقدر أفتح الملف.', false);
      return;
    }
    var added = 0, failed = [], lastErr = null;
    for (var i = 0; i < pdfs.length; i++) {
      var f = pdfs[i];
      try {
        status('بنفتح ' + f.name + ' (' + fmtSize(f.size) + ')…', true);
        var buf = new Uint8Array(await withTimeout(f.arrayBuffer(), 20000, 'قراءة الملف خدت وقت طويل'));
        var doc = await withTimeout(
          window.pdfjsLib.getDocument({ data: buf.slice(0) }).promise,
          30000,
          'فتح الملف خد أكتر من ٣٠ ثانية'
        );
>>>>>>> wb2
        var id = 'D' + (++S.seq);
        S.docs[id] = { id: id, name: f.name, bytes: buf, pdf: doc, size: f.size, lib: null };
        var first = S.pages.length;
        for (var n = 1; n <= doc.numPages; n++) {
          S.pages.push({ id: 'P' + (++S.seq), docId: id, index: n - 1, rot: 0, sigs: [], reds: [] });
        }
        added += doc.numPages;
        if (S.sel < 0) S.sel = first;
        if (!S.fileName || S.fileName === 'edited-document') {
          S.fileName = (f.name || 'document').replace(/\.pdf$/i, '') || 'document';
          $('wbName').value = S.fileName;
        }
      } catch (err) {
        failed.push(f.name);
<<<<<<< HEAD
      }
    }
=======
        lastErr = err;
      }
    }
    status('');
>>>>>>> wb2
    if (added) {
      $('wbFileTag').hidden = false;
      $('wbFileName').textContent = pdfs.length > 1 ? (pdfs.length + ' ملفات') : pdfs[0].name;
      $('wbFilePages').textContent = added + ' صفحة';
      $('wbEmpty').hidden = true;
      S.history.length = 0; S.future.length = 0;
      syncBtns();
      renderThumbs();
      renderPage();
      say($('wbPagesMsg'), 'تم فتح ' + added + ' صفحة.', 'ok');
    }
<<<<<<< HEAD
    if (failed.length) say($('wbPagesMsg'), 'مش قادر أفتح: ' + failed.join('، ') + ' (يمكن محمي بكلمة سر).', 'err');
=======
    if (failed.length) {
      var why = lastErr && /password/i.test((lastErr.name || '') + (lastErr.message || ''))
        ? ' (محمي بكلمة سر)'
        : (lastErr && lastErr.message ? ' (' + lastErr.message + ')' : ' (الملف تالف أو مش PDF سليم)');
      var m = 'مش قادر أفتح: ' + failed.join('، ') + why;
      say($('wbPagesMsg'), m, 'err');
      status(m, false);
    }
>>>>>>> wb2
  }

  /* ---------------- الصور المصغرة ---------------- */
  var thumbCache = {};
  function paintThumb(p, cv) {
    var key = p.docId + ':' + p.index + ':' + p.rot;
    if (thumbCache[key]) {
      cv.width = thumbCache[key].width;
      cv.height = thumbCache[key].height;
      cv.getContext('2d').drawImage(thumbCache[key], 0, 0);
      return;
    }
    var d = S.docs[p.docId];
    if (!d) return;
    d.pdf.getPage(p.index + 1).then(function (page) {
      var rot = (page.rotate + p.rot) % 360;
      var vp1 = page.getViewport({ scale: 1, rotation: rot });
      var scale = 88 / vp1.width;
      var vp = page.getViewport({ scale: scale, rotation: rot });
      var off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(vp.width));
      off.height = Math.max(1, Math.round(vp.height));
      var c = off.getContext('2d');
      c.fillStyle = '#fff'; c.fillRect(0, 0, off.width, off.height);
      page.render({ canvasContext: c, viewport: vp }).promise.then(function () {
        thumbCache[key] = off;
        cv.width = off.width; cv.height = off.height;
        cv.getContext('2d').drawImage(off, 0, 0);
      }).catch(function () {});
    }).catch(function () {});
  }

  function renderThumbs() {
    var box = $('wbPages');
    box.innerHTML = '';
    if (!S.pages.length) return;
    S.pages.forEach(function (p, i) {
      var d = document.createElement('div');
      d.className = 'wb-page' + (i === S.sel ? ' on' : '');
      d.setAttribute('data-i', i);
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', '0');
      d.setAttribute('aria-label', 'صفحة ' + (i + 1));

      var cv = document.createElement('canvas');
      cv.width = 88; cv.height = 120;
      d.appendChild(cv);

      var n = document.createElement('span');
      n.className = 'wb-page-num';
      n.textContent = i + 1;
      d.appendChild(n);

      var tools = document.createElement('div');
      tools.className = 'wb-page-tools';
      var rot = document.createElement('button');
      rot.type = 'button'; rot.className = 'wb-mini'; rot.textContent = '↻';
      rot.title = 'لف الصفحة'; rot.setAttribute('aria-label', 'لف الصفحة ' + (i + 1));
      rot.addEventListener('click', function (ev) {
        ev.stopPropagation();
        pushHistory();
        p.rot = (p.rot + 90) % 360;
        renderThumbs(); if (S.sel === i) renderPage();
      });
      var del = document.createElement('button');
      del.type = 'button'; del.className = 'wb-mini'; del.textContent = '×';
      del.title = 'امسح الصفحة'; del.setAttribute('aria-label', 'امسح الصفحة ' + (i + 1));
      del.addEventListener('click', function (ev) { ev.stopPropagation(); deletePage(i); });
      tools.appendChild(rot); tools.appendChild(del);
      d.appendChild(tools);

      box.appendChild(d);
      paintThumb(p, cv);
    });
    syncBtns();
  }

  /* ---------------- ترتيب بالسحب ---------------- */
  var drag = null;
  $('wbPages').addEventListener('pointerdown', function (ev) {
    if (ev.target.closest('.wb-mini')) return;
    var el = ev.target.closest('.wb-page');
    if (!el) return;
    drag = { from: +el.getAttribute('data-i'), x: ev.clientX, y: ev.clientY, moved: false, to: null, el: el };
    ev.preventDefault();
  });

  document.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    if (!drag.moved && Math.abs(ev.clientX - drag.x) + Math.abs(ev.clientY - drag.y) < 8) return;
    drag.moved = true;
    drag.el.classList.add('drag');
    var to = targetIndex(ev.clientX, ev.clientY);
    var els = $('wbPages').querySelectorAll('.wb-page');
    Array.prototype.forEach.call(els, function (e) { e.classList.remove('dropbefore', 'dropafter'); });
    if (to !== null && to !== drag.from && to !== drag.from + 1) {
      var ref = els[to > drag.from ? to - 1 : to];
      if (ref) ref.classList.add(to > drag.from ? 'dropafter' : 'dropbefore');
      drag.to = to;
    } else {
      drag.to = null;
    }
  });

  var suppressClick = 0;
  document.addEventListener('pointerup', function () {
    if (!drag) return;
    var d = drag; drag = null;
    d.el.classList.remove('drag');
    var els = $('wbPages').querySelectorAll('.wb-page');
    Array.prototype.forEach.call(els, function (e) { e.classList.remove('dropbefore', 'dropafter'); });
    if (!d.moved) { selectPage(d.from); return; }
    suppressClick = Date.now();
    if (d.to === null) return;
    pushHistory();
    var from = d.from, to = d.to;
    var item = S.pages.splice(from, 1)[0];
    if (to > from) to--;
    S.pages.splice(to, 0, item);
    S.sel = to;
    renderThumbs(); renderPage();
  });

  function targetIndex(x, y) {
    var els = $('wbPages').querySelectorAll('.wb-page');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (y >= r.top - 6 && y <= r.bottom + 6 && x >= r.left - 6 && x <= r.right + 6) {
        return x > r.left + r.width / 2 ? i : i + 1;
      }
    }
    return null;
  }

  $('wbPages').addEventListener('click', function (ev) {
    if (Date.now() - suppressClick < 350) return;
    if (ev.target.closest('.wb-mini')) return;
    var el = ev.target.closest('.wb-page');
    if (!el) return;
    var i = +el.getAttribute('data-i');
    if (i !== S.sel) selectPage(i);
  });

  $('wbPages').addEventListener('keydown', function (ev) {
    var el = ev.target.closest('.wb-page');
    if (!el) return;
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectPage(+el.getAttribute('data-i')); }
  });

  /* ---------------- معاينة الصفحة ---------------- */
  function selectPage(i) {
    if (i < 0 || i >= S.pages.length) return;
    S.sel = i;
    var els = $('wbPages').querySelectorAll('.wb-page');
    Array.prototype.forEach.call(els, function (e, k) { e.classList.toggle('on', k === i); });
    syncBtns();
    renderPage();
  }

  async function renderPage() {
    var token = ++S.renderToken;
    var p = S.pages[S.sel];
    if (!p) {
      $('wbPageInfo').textContent = '—';
      $('wbPageDims').textContent = '—';
      $('wbOverlay').innerHTML = '';
      return;
    }
    var d = S.docs[p.docId];
    if (!d) return;
    try {
<<<<<<< HEAD
      var page = await d.pdf.getPage(p.index + 1);
=======
      var page = await withTimeout(d.pdf.getPage(p.index + 1), 20000, 'عرض الصفحة خد وقت طويل');
>>>>>>> wb2
      if (token !== S.renderToken) return;
      var rot = (page.rotate + p.rot) % 360;
      var vp1 = page.getViewport({ scale: 1, rotation: rot });
      var stageBox = $('wbStagePdf');
      var availW = Math.max(140, stageBox.clientWidth - 34);
      var availH = Math.max(180, stageBox.clientHeight - 34);
      var scale = Math.min(availW / vp1.width, availH / vp1.height, 2.2);
      var vp = page.getViewport({ scale: scale, rotation: rot });
      var cv = $('wbPageCanvas');
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(vp.width * dpr));
      cv.height = Math.max(1, Math.round(vp.height * dpr));
      cv.style.width = Math.round(vp.width) + 'px';
      cv.style.height = Math.round(vp.height) + 'px';
      var c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = '#fff';
      c.fillRect(0, 0, vp.width, vp.height);
      await page.render({ canvasContext: c, viewport: vp }).promise;
      if (token !== S.renderToken) return;
      S.vscale = scale;
      S.vw = vp1.width;
      S.vh = vp1.height;
      $('wbPageInfo').textContent = (S.sel + 1) + ' من ' + S.pages.length;
      $('wbPageDims').textContent = Math.round(S.vw) + ' × ' + Math.round(S.vh) + ' نقطة';
      $('wbZoomInfo').textContent = Math.round(scale * 100) + '%';
      $('wbEmpty').hidden = true;
      $('wbPageView').hidden = false;
      drawOverlay();
    } catch (err) {
<<<<<<< HEAD
      say($('wbExportMsg'), 'مش قادر أعرض الصفحة دي.', 'err');
=======
      var m2 = 'مش قادر أعرض الصفحة دي: ' + (err && err.message ? err.message : 'خطأ');
      say($('wbExportMsg'), m2, 'err');
      status(m2, false);
>>>>>>> wb2
    }
  }

  /* ---------------- طبقة التعليقات ---------------- */
  function drawOverlay() {
    var ov = $('wbOverlay');
    ov.innerHTML = '';
    var p = S.pages[S.sel];
    if (!p) return;
    var s = S.vscale;

    p.reds.forEach(function (r, idx) {
      var d = document.createElement('div');
      d.className = 'wb-anno wb-anno-red';
      d.style.left = (r.x * s) + 'px';
      d.style.top = (r.y * s) + 'px';
      d.style.width = (r.w * s) + 'px';
      d.style.height = (r.h * s) + 'px';
      var x = document.createElement('button');
      x.type = 'button'; x.className = 'wb-anno-x'; x.textContent = '×';
      x.title = 'شيل المستطيل'; x.setAttribute('aria-label', 'شيل مستطيل الحجب');
      x.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      x.addEventListener('click', function (ev) {
        ev.stopPropagation();
        pushHistory();
        p.reds.splice(idx, 1);
        drawOverlay();
      });
      d.appendChild(x);
      var rz = document.createElement('span');
      rz.className = 'wb-anno-resize';
      d.appendChild(rz);
      attachMove(d, rz, r, function () { return { w: S.vw, h: S.vh }; }, function () { drawOverlay(); });
      ov.appendChild(d);
    });

    p.sigs.forEach(function (sig, idx) {
      var d = document.createElement('div');
      d.className = 'wb-anno';
      d.style.left = (sig.x * s) + 'px';
      d.style.top = (sig.y * s) + 'px';
      d.style.width = (sig.w * s) + 'px';
      d.style.height = (sig.h * s) + 'px';
      var img = document.createElement('img');
      img.src = sig.data; img.alt = 'توقيع';
      d.appendChild(img);
      var x = document.createElement('button');
      x.type = 'button'; x.className = 'wb-anno-x'; x.textContent = '×';
      x.title = 'شيل التوقيع'; x.setAttribute('aria-label', 'شيل التوقيع');
      x.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      x.addEventListener('click', function (ev) {
        ev.stopPropagation();
        pushHistory();
        p.sigs.splice(idx, 1);
        drawOverlay();
      });
      d.appendChild(x);
      var rz = document.createElement('span');
      rz.className = 'wb-anno-resize';
      d.appendChild(rz);
      attachMove(d, rz, sig, function () { return { w: S.vw, h: S.vh }; }, function () { drawOverlay(); }, true);
      ov.appendChild(d);
    });

    if (S.nums.on && !(S.nums.skipFirst && S.sel === 0)) {
      var t = document.createElement('div');
      t.className = 'wb-anno-num';
      t.textContent = numberText(S.sel);
      var fs = Math.max(6, S.nums.size * s);
      t.style.fontSize = fs + 'px';
      t.style.color = '#111';
      var m = S.nums.margin * s;
      var w = t.textContent.length * fs * 0.62;
      var pos = S.nums.pos;
      var yTop = pos.indexOf('top') === 0;
      t.style.top = yTop ? (m + 'px') : '';
      if (!yTop) t.style.bottom = m + 'px';
      if (pos.indexOf('center') > -1) { t.style.left = '50%'; t.style.transform = 'translateX(-50%)'; }
      else if (pos.indexOf('right') > -1) { t.style.right = m + 'px'; }
      else { t.style.left = m + 'px'; }
      if (!w) t.style.display = 'none';
      ov.appendChild(t);
    }

    if (S.redactMode) {
      var layer = document.createElement('div');
      layer.className = 'wb-drawlayer';
      ov.appendChild(layer);
      layer.addEventListener('pointerdown', function (ev) { startRedact(ev, layer, p); });
    }
  }

  function attachMove(el, resizeEl, obj, bounds, done, keepAspect) {
    var s = S.vscale;
    var start = null;
    el.addEventListener('pointerdown', function (ev) {
      if (ev.target === resizeEl) return;
      if (ev.target.closest('.wb-anno-x')) return;
      start = { x: ev.clientX, y: ev.clientY, ox: obj.x, oy: obj.y };
      el.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    });
    el.addEventListener('pointermove', function (ev) {
      if (!start) return;
      var b = bounds();
      obj.x = clamp(start.ox + (ev.clientX - start.x) / s, -obj.w * 0.5, b.w - obj.w * 0.5);
      obj.y = clamp(start.oy + (ev.clientY - start.y) / s, -obj.h * 0.5, b.h - obj.h * 0.5);
      el.style.left = (obj.x * s) + 'px';
      el.style.top = (obj.y * s) + 'px';
    });
    el.addEventListener('pointerup', function (ev) {
      if (!start) return;
      start = null;
      try { el.releasePointerCapture(ev.pointerId); } catch (e) {}
      pushHistory();
      done && done();
    });

    var rs = null;
    resizeEl.addEventListener('pointerdown', function (ev) {
      rs = { x: ev.clientX, y: ev.clientY, w: obj.w, h: obj.h, ratio: obj.h / obj.w };
      resizeEl.setPointerCapture(ev.pointerId);
      ev.preventDefault(); ev.stopPropagation();
    });
    resizeEl.addEventListener('pointermove', function (ev) {
      if (!rs) return;
      var b = bounds();
      var nw = clamp(rs.w + (ev.clientX - rs.x) / s, 12, b.w);
      var nh = keepAspect ? nw * rs.ratio : clamp(rs.h + (ev.clientY - rs.y) / s, 12, b.h);
      obj.w = nw; obj.h = nh;
      el.style.width = (nw * s) + 'px';
      el.style.height = (nh * s) + 'px';
    });
    resizeEl.addEventListener('pointerup', function (ev) {
      if (!rs) return;
      rs = null;
      try { resizeEl.releasePointerCapture(ev.pointerId); } catch (e) {}
      pushHistory();
      done && done();
    });
  }

  /* ---------------- الحجب ---------------- */
  function startRedact(ev, layer, p) {
    var rect = $('wbPageView').getBoundingClientRect();
    var s = S.vscale;
    var sx = (ev.clientX - rect.left) / s, sy = (ev.clientY - rect.top) / s;
    var ghost = document.createElement('div');
    ghost.className = 'wb-anno wb-anno-red';
    layer.appendChild(ghost);
    layer.setPointerCapture(ev.pointerId);

    function move(e) {
      var x = clamp((e.clientX - rect.left) / s, 0, S.vw);
      var y = clamp((e.clientY - rect.top) / s, 0, S.vh);
      var left = Math.min(sx, x), top = Math.min(sy, y);
      var w = Math.abs(x - sx), h = Math.abs(y - sy);
      ghost.style.left = (left * s) + 'px';
      ghost.style.top = (top * s) + 'px';
      ghost.style.width = (w * s) + 'px';
      ghost.style.height = (h * s) + 'px';
      ghost._r = { x: left, y: top, w: w, h: h };
    }
    function up(e) {
      layer.removeEventListener('pointermove', move);
      layer.removeEventListener('pointerup', up);
      var r = ghost._r;
      ghost.remove();
      if (r && r.w > 6 && r.h > 6) {
        pushHistory();
        p.reds.push(r);
        say($('wbRedactMsg'), 'اتضاف مستطيل حجب. تقدر تحرّكه أو تكبّره.', 'ok');
      }
      drawOverlay();
    }
    layer.addEventListener('pointermove', move);
    layer.addEventListener('pointerup', up);
    move(ev);
  }

  function updateRedactCount() {
    var p = S.pages[S.sel];
    var n = p ? p.reds.length : 0;
    $('wbRedactCount').textContent = n ? ('فيه ' + n + ' مستطيل حجب على الصفحة دي.') : 'مفيش مستطيلات على الصفحة دي.';
  }

  /* ---------------- لوحة التوقيع ---------------- */
  var pad = $('wbPad'), pctx = pad.getContext('2d', { willReadFrequently: true });
  var drawing = false, lastPt = null, prevMid = null;

  function sizePad() {
    var r = pad.getBoundingClientRect();
    if (!r.width) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var img = null;
    try { if (pad.width > 2 && pad.height > 2) img = pad; } catch (e) {}
    pad.width = Math.round(r.width * dpr);
    pad.height = Math.round(r.height * dpr);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pctx.lineCap = 'round';
    pctx.lineJoin = 'round';
    pctx.strokeStyle = S.padColor;
    pctx.lineWidth = S.padWidth;
    S.padSized = true;
  }

  function padPoint(ev) {
    var r = pad.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  pad.addEventListener('pointerdown', function (ev) {
    if (!S.padSized) sizePad();
    drawing = true;
    lastPt = padPoint(ev);
    prevMid = lastPt;
    pctx.strokeStyle = S.padColor;
    pctx.lineWidth = S.padWidth;
    pctx.beginPath();
    pctx.moveTo(lastPt.x, lastPt.y);
    pctx.lineTo(lastPt.x + 0.1, lastPt.y + 0.1);
    pctx.stroke();
    pad.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  pad.addEventListener('pointermove', function (ev) {
    if (!drawing) return;
    var p = padPoint(ev);
    var mx = (lastPt.x + p.x) / 2, my = (lastPt.y + p.y) / 2;
    pctx.beginPath();
    pctx.moveTo(prevMid.x, prevMid.y);
    pctx.quadraticCurveTo(lastPt.x, lastPt.y, mx, my);
    pctx.stroke();
    prevMid = { x: mx, y: my };
    lastPt = p;
  });
  function padEnd(ev) {
    if (!drawing) return;
    drawing = false;
    try { pad.releasePointerCapture(ev.pointerId); } catch (e) {}
  }
  pad.addEventListener('pointerup', padEnd);
  pad.addEventListener('pointercancel', padEnd);

  function padClear() {
    pctx.save();
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.clearRect(0, 0, pad.width, pad.height);
    pctx.restore();
  }

  function padEmpty() {
    try {
      var d = pctx.getImageData(0, 0, pad.width, pad.height).data;
      for (var i = 3; i < d.length; i += 4) if (d[i] > 8) return false;
      return true;
    } catch (e) { return false; }
  }

  function padToDataUrl() {
    /* قص المساحة الفاضية حوالين التوقيع */
    var w = pad.width, h = pad.height;
    var data, minX = w, minY = h, maxX = 0, maxY = 0;
    try { data = pctx.getImageData(0, 0, w, h).data; } catch (e) { return pad.toDataURL('image/png'); }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return null;
    var pad2 = 8;
    minX = Math.max(0, minX - pad2); minY = Math.max(0, minY - pad2);
    maxX = Math.min(w - 1, maxX + pad2); maxY = Math.min(h - 1, maxY + pad2);
    var cw = maxX - minX + 1, ch = maxY - minY + 1;
    var out = document.createElement('canvas');
    out.width = cw; out.height = ch;
    out.getContext('2d').drawImage(pad, minX, minY, cw, ch, 0, 0, cw, ch);
    return out.toDataURL('image/png');
  }

  function renderSigList() {
    var box = $('wbSigList');
    box.innerHTML = '';
    S.sigs.forEach(function (d, i) {
      var c = document.createElement('div');
      c.className = 'wb-sigchip' + (S.activeSig === i ? ' on' : '');
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-label', 'توقيع محفوظ رقم ' + (i + 1));
      var img = document.createElement('img');
      img.src = d; img.alt = '';
      c.appendChild(img);
      c.addEventListener('click', function () {
        S.activeSig = i;
        renderSigList();
        $('wbSigPlace').disabled = false;
        $('wbSigPlaceAll').disabled = false;
      });
      box.appendChild(c);
    });
    if (!S.sigs.length) {
      var e = document.createElement('p');
      e.className = 'wb-note';
      e.style.margin = '0';
      e.textContent = 'لسه مفيش توقيع محفوظ.';
      box.appendChild(e);
    }
  }

  function savePad() {
    if (!S.padSized) sizePad();
    if (padEmpty()) { say($('wbSignMsg'), 'اللوحة فاضية، ارسم التوقيع الأول.', 'err'); return; }
    var d = padToDataUrl();
    if (!d) { say($('wbSignMsg'), 'مش لاقي رسم على اللوحة.', 'err'); return; }
    S.sigs.push(d);
    S.activeSig = S.sigs.length - 1;
    renderSigList();
    $('wbSigPlace').disabled = false;
    $('wbSigPlaceAll').disabled = false;
    say($('wbSignMsg'), 'اتحفظ التوقيع. اضغط «حطّه على الصفحة».', 'ok');
  }

  function placeSig(allPages) {
    var data = S.sigs[S.activeSig];
    if (!data || S.sel < 0) return;
    var img = new Image();
    img.onload = function () {
      pushHistory();
      var targets = allPages ? S.pages.slice() : [S.pages[S.sel]];
      targets.forEach(function (p) {
        var w = S.vw * 0.30;
        var h = w * (img.naturalHeight / img.naturalWidth);
        if (h > S.vh * 0.22) { h = S.vh * 0.22; w = h * (img.naturalWidth / img.naturalHeight); }
        p.sigs.push({ x: Math.round((S.vw - w) / 2), y: Math.round(S.vh - h - S.vh * 0.10), w: Math.round(w), h: Math.round(h), data: data });
      });
      drawOverlay();
      say($('wbSignMsg'), allPages ? 'التوقيع اتحط على كل الصفحات.' : 'التوقيع اتحط على الصفحة دي. اسحبه مكان ما تحب.', 'ok');
    };
    img.src = data;
  }

  /* ---------------- أرقام الصفحات ---------------- */
  function syncNumControls() {
    $('wbNumPos').value = S.nums.pos;
    $('wbNumFmt').value = S.nums.fmt;
    $('wbNumStart').value = S.nums.start;
    $('wbNumSize').value = S.nums.size;
    segOn('wbNumOn', 'data-on', S.nums.on ? '1' : '0');
    segOn('wbNumArabic', 'data-ar', S.nums.arabic ? '1' : '0');
    segOn('wbNumSkip', 'data-skip', S.nums.skipFirst ? '1' : '0');
  }

  function segOn(id, attr, val) {
    var box = $(id);
    if (!box) return;
    var btns = box.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute(attr) === val;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ---------------- التصدير ---------------- */
  async function getLib(docId) {
    var d = S.docs[docId];
    if (!d) throw new Error('missing doc');
    if (!d.lib) d.lib = await PDFLib.PDFDocument.load(d.bytes, { ignoreEncryption: true });
    return d.lib;
  }

  async function rasterPage(p, scale) {
    var d = S.docs[p.docId];
    var page = await d.pdf.getPage(p.index + 1);
    var rot = (page.rotate + p.rot) % 360;
    var vp = page.getViewport({ scale: scale, rotation: rot });
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(vp.width));
    cv.height = Math.max(1, Math.round(vp.height));
    var c = cv.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: c, viewport: vp }).promise;
    return cv;
  }

  var measureCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function numberStrip(text, sizePt) {
    var dpr = 4;
    var font = '700 ' + (sizePt * dpr) + 'px Cairo, Tahoma, sans-serif';
    measureCtx.font = font;
    var tw = Math.ceil(measureCtx.measureText(text).width);
    var w = tw + Math.round(sizePt * dpr * 0.9);
    var h = Math.ceil(sizePt * dpr * 1.7);
    var cv = document.createElement('canvas');
    cv.width = Math.max(8, w); cv.height = Math.max(8, h);
    var c = cv.getContext('2d');
    c.font = font;
    c.fillStyle = '#111111';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.direction = 'rtl';
    c.fillText(text, cv.width / 2, cv.height / 2);
    return { canvas: cv, w: cv.width / dpr, h: cv.height / dpr };
  }

  async function buildPdf(list) {
    var out = await PDFLib.PDFDocument.create();
    var imgCache = {};
    for (var k = 0; k < list.length; k++) {
      var p = list[k];
      var src = await getLib(p.docId);
      var sp = src.getPage(p.index);
      var base = (sp.getRotation && sp.getRotation().angle) || 0;
      var rot = ((base + p.rot) % 360 + 360) % 360;
      var pw = sp.getWidth(), ph = sp.getHeight();
      var dw = (rot % 180 === 0) ? pw : ph;
      var dh = (rot % 180 === 0) ? ph : pw;
      var np, c, i;
      var raster = S.secure && p.reds.length > 0;

      if (raster) {
        var cv = await rasterPage(p, 2);
        c = cv.getContext('2d');
        for (i = 0; i < p.reds.length; i++) {
          var r = p.reds[i];
          c.fillStyle = '#000000';
          c.fillRect(r.x * 2, r.y * 2, r.w * 2, r.h * 2);
        }
        var png = cv.toDataURL('image/png');
        var embImg = await out.embedPng(png);
        np = out.addPage([dw, dh]);
        np.drawImage(embImg, { x: 0, y: 0, width: dw, height: dh });
      } else {
        np = out.addPage([dw, dh]);
        var emb = await out.embedPage(sp);
        var cfg = { x: 0, y: 0, width: pw, height: ph, rotate: PDFLib.degrees(0) };
        if (rot === 90) { cfg.x = 0; cfg.y = ph; cfg.rotate = PDFLib.degrees(270); }
        else if (rot === 180) { cfg.x = pw; cfg.y = ph; cfg.rotate = PDFLib.degrees(180); }
        else if (rot === 270) { cfg.x = ph; cfg.y = 0; cfg.rotate = PDFLib.degrees(90); }
        np.drawPage(emb, cfg);
        for (i = 0; i < p.reds.length; i++) {
          var rr = p.reds[i];
          np.drawRectangle({
            x: rr.x, y: dh - rr.y - rr.h, width: rr.w, height: rr.h,
            color: PDFLib.rgb(0, 0, 0), borderWidth: 0
          });
        }
      }

      for (i = 0; i < p.sigs.length; i++) {
        var sig = p.sigs[i];
        var key = sig.data.length + ':' + sig.data.slice(-24);
        var img = imgCache[key];
        if (!img) { img = await out.embedPng(sig.data); imgCache[key] = img; }
        np.drawImage(img, { x: sig.x, y: dh - sig.y - sig.h, width: sig.w, height: sig.h });
      }

      if (S.nums.on && !(S.nums.skipFirst && k === 0)) {
        var txt = S.nums.fmt.replace('{n}', digits(S.nums.start + k)).replace('{N}', digits(list.length));
        var strip = numberStrip(txt, S.nums.size);
        var simg = await out.embedPng(strip.canvas.toDataURL('image/png'));
        var m = S.nums.margin;
        var x = 0, y = m;
        var pos = S.nums.pos;
        if (pos.indexOf('center') > -1) x = (dw - strip.w) / 2;
        else if (pos.indexOf('right') > -1) x = dw - m - strip.w;
        else x = m;
        if (pos.indexOf('top') === 0) y = dh - m - strip.h;
        np.drawImage(simg, { x: x, y: y, width: strip.w, height: strip.h });
      }
    }
    return await out.save();
  }

  function busy(on, msg) {
<<<<<<< HEAD
=======
    if (!on) status('');
>>>>>>> wb2
    $('wbExportBtn').disabled = on || !S.pages.length;
    $('wbExtract').disabled = on || !S.pages.length;
    $('wbSplitAll').disabled = on || !S.pages.length;
    if (msg) say($('wbExportMsg'), msg);
  }

  async function exportPdf() {
    if (!S.pages.length) return;
    busy(true, 'بنجهّز الملف… استنى شوية.');
    try {
<<<<<<< HEAD
      var bytes = await buildPdf(S.pages);
=======
      var bytes = await withTimeout(buildPdf(S.pages), 180000, 'التصدير خد أكتر من ٣ دقايق');
>>>>>>> wb2
      var name = ($('wbName').value || 'edited-document').replace(/[\\/:*?"<>|]+/g, '-');
      download(new Blob([bytes], { type: 'application/pdf' }), name + '.pdf');
      say($('wbExportMsg'), 'تم: ' + name + '.pdf — ' + S.pages.length + ' صفحة · ' + fmtSize(bytes.length), 'ok');
      showStats(bytes.length);
    } catch (err) {
<<<<<<< HEAD
      say($('wbExportMsg'), 'التصدير فشل: ' + (err && err.message ? err.message : 'خطأ غير متوقع'), 'err');
=======
      var em = 'التصدير فشل: ' + (err && err.message ? err.message : 'خطأ غير متوقع');
      say($('wbExportMsg'), em, 'err');
      status(em, false);
>>>>>>> wb2
    }
    busy(false);
  }

  function showStats(size) {
    var el = $('wbStats');
    var pages = S.pages.length;
    var sigs = S.pages.reduce(function (a, p) { return a + p.sigs.length; }, 0);
    var reds = S.pages.reduce(function (a, p) { return a + p.reds.length; }, 0);
    el.hidden = false;
    el.innerHTML = '<div class="wb-stat"><b>' + pages + '</b><span>صفحة</span></div>' +
      '<div class="wb-stat"><b>' + sigs + '</b><span>توقيع</span></div>' +
      '<div class="wb-stat"><b>' + reds + '</b><span>حجب</span></div>' +
      '<div class="wb-stat"><b>' + fmtSize(size) + '</b><span>حجم الملف</span></div>';
  }

  async function extractRange() {
    if (!S.pages.length) return;
    var from = clamp(Math.round(num($('wbFrom').value)), 1, S.pages.length);
    var to = clamp(Math.round(num($('wbTo').value)), 1, S.pages.length);
    if (from > to) { var t = from; from = to; to = t; }
    busy(true, 'بنستخرج الصفحات…');
    try {
<<<<<<< HEAD
      var bytes = await buildPdf(S.pages.slice(from - 1, to));
=======
      var bytes = await withTimeout(buildPdf(S.pages.slice(from - 1, to)), 180000, 'الاستخراج خد أكتر من ٣ دقايق');
>>>>>>> wb2
      var name = ($('wbName').value || 'document').replace(/[\\/:*?"<>|]+/g, '-');
      download(new Blob([bytes], { type: 'application/pdf' }), name + '-pages-' + from + '-' + to + '.pdf');
      say($('wbPagesMsg'), 'تم: ' + (to - from + 1) + ' صفحة · ' + fmtSize(bytes.length), 'ok');
    } catch (err) {
      say($('wbPagesMsg'), 'الاستخراج فشل: ' + (err && err.message ? err.message : 'خطأ'), 'err');
    }
    busy(false);
  }

  async function splitAll() {
    if (!S.pages.length) return;
    if (!window.JSZip) { say($('wbPagesMsg'), 'مكتبة الضغط ماحمّلتش، جرّب تحديث الصفحة.', 'err'); return; }
    busy(true, 'بنفصل الصفحات…');
    try {
      var zip = new window.JSZip();
      var name = ($('wbName').value || 'document').replace(/[\\/:*?"<>|]+/g, '-');
      for (var i = 0; i < S.pages.length; i++) {
<<<<<<< HEAD
        var bytes = await buildPdf([S.pages[i]]);
=======
        var bytes = await withTimeout(buildPdf([S.pages[i]]), 180000, 'الفصل خد أكتر من ٣ دقايق');
>>>>>>> wb2
        zip.file(name + '-page-' + (i + 1) + '.pdf', bytes);
      }
      var blob = await zip.generateAsync({ type: 'blob' });
      download(blob, name + '-pages.zip');
      say($('wbPagesMsg'), 'تم: ' + S.pages.length + ' ملف · ' + fmtSize(blob.size), 'ok');
    } catch (err) {
      say($('wbPagesMsg'), 'الفصل فشل: ' + (err && err.message ? err.message : 'خطأ'), 'err');
    }
    busy(false);
  }

  /* ---------------- أزرار الصفحات ---------------- */
  function deletePage(i) {
    if (i < 0 || i >= S.pages.length) return;
    pushHistory();
    S.pages.splice(i, 1);
    if (S.sel >= S.pages.length) S.sel = S.pages.length - 1;
    renderThumbs(); renderPage();
  }
  function movePage(dir) {
    var i = S.sel, j = i + dir;
    if (j < 0 || j >= S.pages.length) return;
    pushHistory();
    var it = S.pages.splice(i, 1)[0];
    S.pages.splice(j, 0, it);
    S.sel = j;
    renderThumbs(); renderPage();
  }

  function syncBtns() {
    var has = S.pages.length > 0 && S.sel >= 0;
    $('wbUndo').disabled = !S.history.length;
    $('wbRedo').disabled = !S.future.length;
    $('wbExportBtn').disabled = !has;
    $('wbExportTop').disabled = !has;
    $('wbPageDel').disabled = !has;
    $('wbPageDup').disabled = !has;
    $('wbPageUp').disabled = !has || S.sel === 0;
    $('wbPageDown').disabled = !has || S.sel === S.pages.length - 1;
    $('wbExtract').disabled = !has;
    $('wbSplitAll').disabled = !has;
    $('wbFrom').max = S.pages.length || 1;
    $('wbTo').max = S.pages.length || 1;
    if (has) {
      if (num($('wbTo').value) > S.pages.length || num($('wbTo').value) < 1) $('wbTo').value = S.pages.length;
      if (num($('wbFrom').value) < 1) $('wbFrom').value = 1;
    }
    updateRedactCount();
  }

  /* ---------------- ربط الأحداث ---------------- */
  $('wbFile').addEventListener('change', function (e) { addFiles(e.target.files); e.target.value = ''; });
  $('wbFile2').addEventListener('change', function (e) { addFiles(e.target.files); e.target.value = ''; });
  $('wbUndo').addEventListener('click', undo);
  $('wbRedo').addEventListener('click', redo);
  $('wbExportTop').addEventListener('click', function () {
    var t = document.querySelector('.wb-tab[data-tab="export"]');
    if (t) t.click();
    $('wbExportBtn').focus();
  });
  $('wbPageDel').addEventListener('click', function () { deletePage(S.sel); });
  $('wbPageUp').addEventListener('click', function () { movePage(-1); });
  $('wbPageDown').addEventListener('click', function () { movePage(1); });
  $('wbPageRot').addEventListener('click', function () {
    var p = S.pages[S.sel]; if (!p) return;
    pushHistory();
    p.rot = (p.rot + 90) % 360;
    renderThumbs(); renderPage();
  });
  $('wbPageDup').addEventListener('click', function () {
    var p = S.pages[S.sel]; if (!p) return;
    pushHistory();
    S.pages.splice(S.sel + 1, 0, {
      id: 'P' + (++S.seq), docId: p.docId, index: p.index, rot: p.rot,
      sigs: p.sigs.map(function (s) { return { x: s.x, y: s.y, w: s.w, h: s.h, data: s.data }; }),
      reds: p.reds.map(function (r) { return { x: r.x, y: r.y, w: r.w, h: r.h }; })
    });
    S.sel = S.sel + 1;
    renderThumbs(); renderPage();
  });
  $('wbExtract').addEventListener('click', extractRange);
  $('wbSplitAll').addEventListener('click', splitAll);
  $('wbExportBtn').addEventListener('click', exportPdf);

  $('wbPadClear').addEventListener('click', function () { padClear(); say($('wbSignMsg'), ''); });
  $('wbPadSave').addEventListener('click', savePad);
  $('wbSigPlace').addEventListener('click', function () { placeSig(false); });
  $('wbSigPlaceAll').addEventListener('click', function () { placeSig(true); });
  $('wbPen').addEventListener('input', function () {
    S.padWidth = num(this.value);
    pctx.lineWidth = S.padWidth;
    $('wbPenVal').textContent = this.value;
  });
  $('wbPenColor').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.padColor = b.getAttribute('data-c');
    pctx.strokeStyle = S.padColor;
    segOn('wbPenColor', 'data-c', S.padColor);
  });

  $('wbRedactDraw').addEventListener('click', function () {
    if (S.sel < 0) return;
    S.redactMode = !S.redactMode;
    this.textContent = S.redactMode ? 'خلصت — وقف الرسم' : 'ارسم مستطيل حجب';
    this.classList.toggle('wb-btn-accent', S.redactMode);
    say($('wbRedactMsg'), S.redactMode ? 'اسحب على الصفحة وارسم مستطيل.' : '');
    drawOverlay();
  });
  $('wbSecure').addEventListener('change', function () {
    S.secure = this.value === '1';
  });

  $('wbNumOn').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.nums.on = b.getAttribute('data-on') === '1';
    segOn('wbNumOn', 'data-on', S.nums.on ? '1' : '0');
    drawOverlay();
  });
  $('wbNumArabic').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.nums.arabic = b.getAttribute('data-ar') === '1';
    segOn('wbNumArabic', 'data-ar', S.nums.arabic ? '1' : '0');
    drawOverlay();
  });
  $('wbNumSkip').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.nums.skipFirst = b.getAttribute('data-skip') === '1';
    segOn('wbNumSkip', 'data-skip', S.nums.skipFirst ? '1' : '0');
    drawOverlay();
  });
  $('wbNumPos').addEventListener('change', function () { S.nums.pos = this.value; drawOverlay(); });
  $('wbNumFmt').addEventListener('change', function () { S.nums.fmt = this.value; drawOverlay(); });
  $('wbNumStart').addEventListener('change', function () { S.nums.start = clamp(Math.round(num(this.value)), 0, 9999); drawOverlay(); });
  $('wbNumSize').addEventListener('change', function () { S.nums.size = clamp(Math.round(num(this.value)), 6, 48); drawOverlay(); });

  /* التابات */
  var tabs = document.querySelectorAll('.wb-tab');
  Array.prototype.forEach.call(tabs, function (t) {
    t.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs, function (x) {
        x.classList.toggle('on', x === t);
        x.setAttribute('aria-selected', x === t ? 'true' : 'false');
      });
      var panes = document.querySelectorAll('.wb-pane');
      Array.prototype.forEach.call(panes, function (p) {
        p.classList.toggle('on', p.getAttribute('data-pane') === t.getAttribute('data-tab'));
      });
      if (t.getAttribute('data-tab') === 'sign' && !S.padSized) {
        setTimeout(sizePad, 30);
      }
    });
  });

  /* سحب وإفلات */
  var stageBox = $('wbStagePdf');
  ['dragenter', 'dragover'].forEach(function (t) {
    stageBox.addEventListener(t, function (e) { e.preventDefault(); stageBox.style.outline = '2px dashed var(--accent)'; });
  });
  ['dragleave', 'drop'].forEach(function (t) {
    stageBox.addEventListener(t, function (e) { e.preventDefault(); stageBox.style.outline = ''; });
  });
  stageBox.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    }
    if (e.key === 'Escape' && S.redactMode) {
      S.redactMode = false;
      var b = $('wbRedactDraw');
      b.textContent = 'ارسم مستطيل حجب';
      b.classList.remove('wb-btn-accent');
      drawOverlay();
    }
  });

  var rt = null;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (S.pages.length) renderPage();
      if (S.padSized && document.querySelector('.wb-pane[data-pane="sign"]').classList.contains('on')) sizePad();
    }, 160);
  });

  /* ---------------- التشغيل ---------------- */
  renderSigList();
  syncNumControls();
  syncBtns();
  $('wbEmpty').hidden = S.pages.length > 0;
  $('wbPageView').hidden = S.pages.length === 0;
<<<<<<< HEAD
  try { window.__wb = S; } catch (e) {}
=======
  try { window.__wb = S; window.__wbReady = true; } catch (e) {}
>>>>>>> wb2
})();
