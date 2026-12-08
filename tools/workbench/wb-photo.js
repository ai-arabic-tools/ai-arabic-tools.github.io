/* ==========================================================================
   محرر الصور — كل الحساب جوه المتصفح. مفيش أي رفع لأي سيرفر.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('wbStage'), canvas = $('wbCanvas'), ctx = canvas.getContext('2d');
  var emptyEl = $('wbEmpty');
  var measureCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  var S = {
    w: 0, h: 0,
    layers: [],
    sel: null,
    seq: 0,
    view: 1,            /* بكسل الشاشة لكل بكسل صورة */
    crop: null,
    cropAspect: 0,
    cropOn: false,
    fmt: 'image/png',
    quality: 0.92,
    xscale: 1,
    baseName: 'edited-image',
    drag: null,
<<<<<<< HEAD
=======
    pan: { x: 0, y: 0 },
    pin: false,
    fs: false,
>>>>>>> wb2
    history: [],
    future: [],
    ready: false
  };

<<<<<<< HEAD
=======
  var ICON = {
    eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.7-6.5 10-6.5S22 12 22 12s-3.7 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.2A11 11 0 0 1 12 5.5c6.3 0 10 6.5 10 6.5a18 18 0 0 1-3.5 4.3"/><path d="M6.4 8A17.7 17.7 0 0 0 2 12s3.7 6.5 10 6.5a11 11 0 0 0 4.2-.8"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 7.5-1.9"/></svg>'
  };

>>>>>>> wb2
  /* ---------------- أدوات مساعدة ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }

  function fmtSize(b) {
    if (!b && b !== 0) return '—';
    var u = ['بايت', 'ك.ب', 'م.ب'], i = 0, n = b;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i === 0 ? Math.round(n) : n.toFixed(n < 10 ? 2 : 1)) + ' ' + u[i];
  }

  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 3000);
  }

  function loadImage(url) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { rej(new Error('مش قادر أقرا الصورة')); };
      img.src = url;
    });
  }

  function say(el, text, kind) {
    if (!el) return;
    el.textContent = text || '';
    el.className = 'wb-msg' + (kind ? ' ' + kind : '');
  }

  /* ---------------- الفلاتر ---------------- */
  function sharpen(c, w, h, amount) {
    var src, out, data, i, x, y, ch, v, o;
    try { data = c.getImageData(0, 0, w, h); } catch (e) { return; }
    src = data.data;
    out = new Uint8ClampedArray(src.length);
    var a = amount * 1.15;
    var centre = 1 + 4 * a;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = (y * w + x) * 4;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
          out[i] = src[i]; out[i + 1] = src[i + 1]; out[i + 2] = src[i + 2]; out[i + 3] = src[i + 3];
          continue;
        }
        for (ch = 0; ch < 3; ch++) {
          v = src[i + ch] * centre
            - a * src[i - 4 + ch] - a * src[i + 4 + ch]
            - a * src[i - 4 * w + ch] - a * src[i + 4 * w + ch];
          out[i + ch] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
        out[i + 3] = src[i + 3];
      }
    }
    data.data.set(out);
    c.putImageData(data, 0, 0);
  }

  function bcs(c, w, h, bright, contrast, sat) {
    var d, p, i, l;
    try { d = c.getImageData(0, 0, w, h); } catch (e) { return; }
    p = d.data;
    for (i = 0; i < p.length; i += 4) {
      var r = p[i], g = p[i + 1], b = p[i + 2];
      r = (r - 128) * contrast + 128 + (bright - 1) * 120;
      g = (g - 128) * contrast + 128 + (bright - 1) * 120;
      b = (b - 128) * contrast + 128 + (bright - 1) * 120;
      l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      p[i] = clamp(l + (r - l) * sat, 0, 255);
      p[i + 1] = clamp(l + (g - l) * sat, 0, 255);
      p[i + 2] = clamp(l + (b - l) * sat, 0, 255);
    }
    c.putImageData(d, 0, 0);
  }

  /* بيرجّع كانفس الطبقة بعد الفلاتر. maxSide بيحدد دقة الحساب (المعاينة أرخص من التصدير). */
  function processed(l, maxSide) {
    if (l.type !== 'image' || !l.img) return null;
    var key = l.id + '|' + maxSide + '|' + l.f.b + ',' + l.f.c + ',' + l.f.s + ',' + l.f.sh;
    if (l._pk === key && l._pc) return l._pc;
    var iw = l.img.naturalWidth || l.img.width;
    var ih = l.img.naturalHeight || l.img.height;
    if (!iw || !ih) return null;
    var m = Math.min(1, maxSide / Math.max(iw, ih));
    var w = Math.max(1, Math.round(iw * m)), h = Math.max(1, Math.round(ih * m));
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d');
    var bright = Math.max(0, 1 + l.f.b / 100);
    var contrast = Math.max(0, 1 + l.f.c / 100);
    var sat = Math.max(0, 1 + l.f.s / 100);
    var css = 'brightness(' + bright + ') contrast(' + contrast + ') saturate(' + sat + ')';
    var used = false;
    try { x.filter = css; used = (x.filter === css); } catch (e) { used = false; }
    x.drawImage(l.img, 0, 0, w, h);
    if (!used) { x.filter = 'none'; bcs(x, w, h, bright, contrast, sat); }
    else { x.filter = 'none'; }
    if (l.f.sh > 0) sharpen(x, w, h, l.f.sh / 100);
    l._pk = key; l._pc = c;
    return c;
  }

  /* ---------------- الرسم ---------------- */
  function drawTextLayer(c, l) {
    var t = l.text;
    if (!t.value) return;
    c.font = t.weight + ' ' + t.size + 'px ' + t.font;
    c.textBaseline = 'top';
    c.direction = 'rtl';
    c.textAlign = t.align === 'left' ? 'left' : t.align === 'right' ? 'right' : 'center';
    var lines = String(t.value).split('\n');
    var lh = t.size * t.lineH;
    var y0 = -(lines.length * lh) / 2 + (lh - t.size) / 2;
    var ax = t.align === 'right' ? l.w / 2 : t.align === 'left' ? -l.w / 2 : 0;
    for (var i = 0; i < lines.length; i++) {
      var y = y0 + i * lh;
      if (t.stroke > 0) {
        c.lineWidth = t.stroke; c.strokeStyle = 'rgba(0,0,0,.82)';
        c.lineJoin = 'round'; c.strokeText(lines[i], ax, y);
      }
      c.fillStyle = t.color;
      c.fillText(lines[i], ax, y);
    }
  }

  function drawLayer(c, l, full) {
    if (!l.visible) return;
    var cx = l.x + l.w / 2, cy = l.y + l.h / 2;
    c.save();
    c.globalAlpha = l.opacity;
    c.translate(cx, cy);
    if (l.rot) c.rotate(l.rot * Math.PI / 180);
    if (l.flipX || l.flipY) c.scale(l.flipX ? -1 : 1, l.flipY ? -1 : 1);
    if (l.type === 'image') {
      var src = processed(l, full ? 6000 : 1200);
      if (src) c.drawImage(src, -l.w / 2, -l.h / 2, l.w, l.h);
    } else {
      drawTextLayer(c, l);
    }
    c.restore();
  }

  function drawSelection() {
    var l = selLayer();
    if (!l || S.cropOn) return;
    ctx.save();
<<<<<<< HEAD
    ctx.strokeStyle = 'rgba(198,242,78,.95)';
=======
    ctx.strokeStyle = l.locked ? 'rgba(255,255,255,.6)' : 'rgba(198,242,78,.95)';
>>>>>>> wb2
    ctx.lineWidth = 1.5 / S.view;
    ctx.setLineDash([6 / S.view, 4 / S.view]);
    ctx.translate(l.x + l.w / 2, l.y + l.h / 2);
    if (l.rot) ctx.rotate(l.rot * Math.PI / 180);
    ctx.strokeRect(-l.w / 2, -l.h / 2, l.w, l.h);
    ctx.restore();
  }

  function render() {
    if (!S.w || !S.h) return;
    canvas.width = Math.max(1, Math.round(S.w * S.view));
    canvas.height = Math.max(1, Math.round(S.h * S.view));
    canvas.style.width = canvas.width + 'px';
    canvas.style.height = canvas.height + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(S.view, S.view);
    for (var i = 0; i < S.layers.length; i++) drawLayer(ctx, S.layers[i], false);
    drawSelection();
    $('wbDims').textContent = S.w + ' × ' + S.h;
<<<<<<< HEAD
    $('wbZoomInfo').textContent = Math.round(S.view * 100) + '% من المقاس الأصلي';
    emptyEl.hidden = S.layers.length > 0;
=======
    emptyEl.hidden = S.layers.length > 0;
    clampPan();
    applyView();
  }

  function maxView() {
    return Math.min(6, 8192 / Math.max(1, S.w, S.h));
  }

  function applyView() {
    canvas.style.transform = 'translate3d(' + Math.round(S.pan.x) + 'px,' + Math.round(S.pan.y) + 'px,0)';
    var pct = Math.round(S.view * 100);
    $('wbZoomInfo').textContent = pct + '% من المقاس الأصلي';
    var zv = $('wbZoomVal');
    if (zv) zv.textContent = pct + '%';
  }

  function clampPan() {
    if (!S.w || !S.h) return;
    var sw = stage.clientWidth, sh = stage.clientHeight;
    var cw = S.w * S.view, ch = S.h * S.view;
    if (cw <= sw) S.pan.x = (sw - cw) / 2;
    else S.pan.x = clamp(S.pan.x, sw - cw, 0);
    if (ch <= sh) S.pan.y = (sh - ch) / 2;
    else S.pan.y = clamp(S.pan.y, sh - ch, 0);
  }

  /* زووم حوالين نقطة معيّنة (مركز الإصبعين أو الماوس) */
  function setZoom(v, ax, ay) {
    if (!S.w || !S.h) return;
    var sw = stage.clientWidth, sh = stage.clientHeight;
    if (ax === undefined) { ax = sw / 2; ay = sh / 2; }
    v = clamp(v, 0.02, maxView());
    var k = v / S.view;
    S.pan.x = ax - (ax - S.pan.x) * k;
    S.pan.y = ay - (ay - S.pan.y) * k;
    S.view = v;
    render();
    if (S.cropOn) drawCropBox();
>>>>>>> wb2
  }

  function fit() {
    if (!S.w || !S.h) return;
<<<<<<< HEAD
    var availW = Math.max(80, stage.clientWidth - 24);
    var availH = Math.max(80, stage.clientHeight - 24);
    var v = Math.min(availW / S.w, availH / S.h);
    v = Math.min(v, 2400 / Math.max(S.w, S.h));
    S.view = Math.max(0.02, v);
=======
    var sw = stage.clientWidth, sh = stage.clientHeight;
    var availW = Math.max(80, sw - 24);
    var availH = Math.max(80, sh - 24);
    S.view = clamp(Math.min(availW / S.w, availH / S.h), 0.02, maxView());
    S.pan.x = (sw - S.w * S.view) / 2;
    S.pan.y = (sh - S.h * S.view) / 2;
    render();
    if (S.cropOn) drawCropBox();
  }

  function fitWidth() {
    if (!S.w || !S.h) return;
    var sw = stage.clientWidth, sh = stage.clientHeight;
    S.view = clamp((sw - 24) / S.w, 0.02, maxView());
    S.pan.x = (sw - S.w * S.view) / 2;
    S.pan.y = (sh - S.h * S.view) / 2;
>>>>>>> wb2
    render();
    if (S.cropOn) drawCropBox();
  }

  /* ---------------- الطبقات ---------------- */
  function selLayer() {
    for (var i = 0; i < S.layers.length; i++) if (S.layers[i].id === S.sel) return S.layers[i];
    return null;
  }

  function measureText(l) {
    var t = l.text;
    var cx = l.x + l.w / 2, cy = l.y + l.h / 2;
    measureCtx.font = t.weight + ' ' + t.size + 'px ' + t.font;
    var lines = String(t.value || ' ').split('\n');
    var w = 0;
    for (var i = 0; i < lines.length; i++) {
      w = Math.max(w, measureCtx.measureText(lines[i] || ' ').width);
    }
    l.w = Math.max(24, Math.ceil(w + t.size * 0.35));
    l.h = Math.max(t.size, Math.ceil(lines.length * t.size * t.lineH));
    l.x = cx - l.w / 2; l.y = cy - l.h / 2;
  }

  function addImageLayer(img, fitToDoc) {
    var l = {
      id: 'L' + (++S.seq),
      type: 'image',
      name: img._name || ('صورة ' + S.seq),
      img: img,
      x: 0, y: 0, w: S.w, h: S.h,
      rot: 0, flipX: false, flipY: false,
      opacity: 1, visible: true,
      f: { b: 0, c: 0, s: 0, sh: 0 }
    };
    if (!fitToDoc) {
      var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      var k = Math.min(S.w / iw, S.h / ih) * 0.7;
      l.w = Math.round(iw * k); l.h = Math.round(ih * k);
      l.x = Math.round((S.w - l.w) / 2); l.y = Math.round((S.h - l.h) / 2);
    }
    S.layers.push(l);
    S.sel = l.id;
    return l;
  }

  function addTextLayer(value) {
    var size = clamp(Math.round(S.h * 0.07), 18, 160);
    var l = {
      id: 'L' + (++S.seq),
      type: 'text',
      name: 'نص',
      x: 0, y: 0, w: 100, h: size,
      rot: 0, flipX: false, flipY: false,
      opacity: 1, visible: true,
      text: {
        value: value || 'نص جديد',
        font: 'Cairo',
        size: size,
        weight: '800',
        color: '#ffffff',
        align: 'center',
        lineH: 1.35,
        stroke: 0
      }
    };
    measureText(l);
    l.x = Math.round((S.w - l.w) / 2);
    l.y = Math.round((S.h - l.h) / 2);
    S.layers.push(l);
    S.sel = l.id;
    return l;
  }

  function renderLayers() {
    var box = $('wbLayersList');
    box.innerHTML = '';
    if (!S.layers.length) {
      var e = document.createElement('p');
      e.className = 'wb-empty';
      e.textContent = 'مفيش طبقات لسه. افتح صورة الأول.';
      box.appendChild(e);
    }
    for (var i = S.layers.length - 1; i >= 0; i--) {
      (function (l) {
        var row = document.createElement('div');
<<<<<<< HEAD
        row.className = 'wb-layer' + (l.id === S.sel ? ' on' : '');
=======
        row.className = 'wb-layer' + (l.id === S.sel ? ' on' : '') + (l.locked ? ' locked' : '');
>>>>>>> wb2
        row.tabIndex = 0;
        row.setAttribute('role', 'button');
        row.setAttribute('aria-label', 'طبقة ' + l.name);

        var th = document.createElement('div');
        th.className = 'wb-layer-thumb';
        if (l.type === 'image' && l.img && l.img.src) th.style.backgroundImage = 'url("' + l.img.src + '")';
        else { th.style.display = 'flex'; th.style.alignItems = 'center'; th.style.justifyContent = 'center'; th.style.color = l.text ? l.text.color : '#fff'; th.style.fontWeight = '800'; th.textContent = 'T'; }

        var mid = document.createElement('div');
        var nm = document.createElement('div');
        nm.className = 'wb-layer-name';
        nm.textContent = l.type === 'text' ? ('نص: ' + String(l.text.value).slice(0, 18)) : l.name;
        var meta = document.createElement('div');
        meta.className = 'wb-layer-meta';
        if (l.type === 'text') {
          var s1 = document.createElement('span');
          s1.className = 'wb-ltr';
          s1.textContent = l.text.size + 'px';
          meta.appendChild(s1);
          meta.appendChild(document.createTextNode(' · ' + l.text.font.replace(/'/g, '')));
        } else {
          var s2 = document.createElement('span');
          s2.className = 'wb-ltr';
          s2.textContent = Math.round(l.w) + ' × ' + Math.round(l.h);
          meta.appendChild(s2);
          meta.appendChild(document.createTextNode(' · شفافية ' + Math.round(l.opacity * 100) + '%'));
        }
        mid.appendChild(nm); mid.appendChild(meta);

        var tools = document.createElement('div');
        tools.className = 'wb-layer-tools';
<<<<<<< HEAD
        var eye = document.createElement('button');
        eye.type = 'button';
        eye.className = 'wb-mini' + (l.visible ? '' : ' off');
        eye.textContent = l.visible ? '👁' : '🚫';
=======
        var lk = document.createElement('button');
        lk.type = 'button';
        lk.className = 'wb-mini' + (l.locked ? ' on' : '');
        lk.innerHTML = l.locked ? ICON.lock : ICON.unlock;
        lk.title = l.locked ? 'افتح القفل' : 'اقفل الطبقة (متتحركش بالسحب)';
        lk.setAttribute('aria-label', lk.title);
        lk.setAttribute('aria-pressed', l.locked ? 'true' : 'false');
        lk.addEventListener('click', function (ev) {
          ev.stopPropagation();
          pushHistory();
          l.locked = !l.locked;
          render(); renderLayers(); syncControls();
          hint(l.locked ? 'اتقفلت — مش هتتحرك بالسحب' : 'اتفتحت — تقدر تحرّكها');
        });
        var eye = document.createElement('button');
        eye.type = 'button';
        eye.className = 'wb-mini' + (l.visible ? '' : ' off');
        eye.innerHTML = l.visible ? ICON.eye : ICON.eyeoff;
>>>>>>> wb2
        eye.title = l.visible ? 'اخفِ الطبقة' : 'اظهر الطبقة';
        eye.setAttribute('aria-label', eye.title);
        eye.addEventListener('click', function (ev) {
          ev.stopPropagation();
          pushHistory();
          l.visible = !l.visible;
          render(); renderLayers();
        });
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'wb-mini';
        del.textContent = '×';
        del.title = 'امسح الطبقة';
        del.setAttribute('aria-label', 'امسح الطبقة');
        del.addEventListener('click', function (ev) { ev.stopPropagation(); removeLayer(l); });
<<<<<<< HEAD
        tools.appendChild(eye); tools.appendChild(del);
=======
        tools.appendChild(lk); tools.appendChild(eye); tools.appendChild(del);
>>>>>>> wb2

        row.appendChild(th); row.appendChild(mid); row.appendChild(tools);
        row.addEventListener('click', function () { select(l.id); });
        row.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(l.id); }
        });
        box.appendChild(row);
      })(S.layers[i]);
    }
    syncControls();
  }

  function select(id) {
    S.sel = id;
    renderLayers();
    render();
    syncControls();
  }

  function syncControls() {
    var l = selLayer();
    var has = !!l;
    $('wbLayerCtrl').hidden = !has;
    $('wbAddText').disabled = !S.w;
    $('wbAddText2').disabled = !S.w;
    $('wbExportBtn').disabled = !S.w;
    $('wbExportTop').disabled = !S.w;
    $('wbUndo').disabled = !S.history.length;
    $('wbRedo').disabled = !S.future.length;
    if (S.w) { $('wbDocW').value = S.w; $('wbDocH').value = S.h; }
<<<<<<< HEAD
    $('wbSelInfo').textContent = !has ? 'مفيش' : (l.type === 'text' ? 'نص' : l.name);
=======
    $('wbSelInfo').textContent = !has ? 'مفيش'
      : (l.type === 'text' ? 'نص' : l.name) + (l.locked ? ' (مقفولة)' : '');

    var nd = document.querySelectorAll('#wbNudge [data-nudge]');
    Array.prototype.forEach.call(nd, function (b) { b.disabled = !has || !!(has && l.locked); });
>>>>>>> wb2

    if (!has) return;
    $('wbOpacity').value = Math.round(l.opacity * 100);
    $('wbOpacityVal').textContent = Math.round(l.opacity * 100) + '%';
    var sc = l.type === 'text' ? Math.round(l.text.size) : Math.round(l.w / (l._baseW || l.w) * 100);
    $('wbScale').value = clamp(l._scale || 100, 5, 300);
    $('wbScaleVal').textContent = (l._scale || 100) + '%';
    $('wbRot').value = Math.round(l.rot);
    $('wbRotVal').textContent = Math.round(l.rot) + '°';

    var isText = l.type === 'text';
    $('wbTextValue').disabled = !isText;
    $('wbFont').disabled = !isText;
    $('wbTextSize').disabled = !isText;
    $('wbTextColor').disabled = !isText;
    $('wbTextStroke').disabled = !isText;
    if (isText) {
      $('wbTextValue').value = l.text.value;
      $('wbFont').value = l.text.font;
      $('wbTextSize').value = l.text.size;
      $('wbTextSizeVal').textContent = l.text.size;
      $('wbTextColor').value = l.text.color;
      $('wbTextStroke').value = String(l.text.stroke);
      segOn('wbTextWeight', 'data-w', String(l.text.weight));
      segOn('wbTextAlign', 'data-a', l.text.align);
    }
    if (!isText) {
      $('wbBright').value = l.f.b; $('wbBrightVal').textContent = l.f.b;
      $('wbContrast').value = l.f.c; $('wbContrastVal').textContent = l.f.c;
      $('wbSat').value = l.f.s; $('wbSatVal').textContent = l.f.s;
      $('wbSharp').value = l.f.sh; $('wbSharpVal').textContent = l.f.sh;
    }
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

  function removeLayer(l) {
    var i = S.layers.indexOf(l);
    if (i < 0) return;
    pushHistory();
    S.layers.splice(i, 1);
    if (S.sel === l.id) S.sel = S.layers.length ? S.layers[S.layers.length - 1].id : null;
    render(); renderLayers();
  }

  /* ---------------- التاريخ ---------------- */
  function snap() {
    return {
      w: S.w, h: S.h, sel: S.sel,
      layers: S.layers.map(function (l) {
        var o = {};
        for (var k in l) if (Object.prototype.hasOwnProperty.call(l, k)) o[k] = l[k];
        o._pc = null; o._pk = null;
        if (l.text) { o.text = {}; for (var t in l.text) o.text[t] = l.text[t]; }
        if (l.f) { o.f = { b: l.f.b, c: l.f.c, s: l.f.s, sh: l.f.sh }; }
        return o;
      })
    };
  }
  function pushHistory() {
    if (!S.ready) return;
    S.history.push(snap());
    if (S.history.length > 30) S.history.shift();
    S.future.length = 0;
    syncControls();
  }
  function restore(s) {
    S.w = s.w; S.h = s.h; S.sel = s.sel;
    S.layers = s.layers.map(function (l) {
      var o = {};
      for (var k in l) if (Object.prototype.hasOwnProperty.call(l, k)) o[k] = l[k];
      o._pc = null; o._pk = null;
      if (l.text) { o.text = {}; for (var t in l.text) o.text[t] = l.text[t]; }
      if (l.f) { o.f = { b: l.f.b, c: l.f.c, s: l.f.s, sh: l.f.sh }; }
      return o;
    });
    render(); renderLayers(); fit();
  }
  function undo() {
    if (!S.history.length) return;
    S.future.push(snap());
    restore(S.history.pop());
    say($('wbExportMsg'), '');
  }
  function redo() {
    if (!S.future.length) return;
    S.history.push(snap());
    restore(S.future.pop());
  }

  /* ---------------- فتح الملفات ---------------- */
  async function openFiles(files) {
    var list = Array.prototype.slice.call(files || []);
    var images = list.filter(function (f) { return /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(f.name); });
    if (!images.length) { say($('wbExportMsg'), 'اختار صورة (PNG أو JPG أو WebP).', 'err'); return; }
    for (var i = 0; i < images.length; i++) {
      var f = images[i];
      try {
        var url = URL.createObjectURL(f);
        var img = await loadImage(url);
        img._name = f.name.replace(/\.[^.]+$/, '');
        if (!S.w) {
          S.w = img.naturalWidth; S.h = img.naturalHeight;
          S.baseName = (f.name || 'image').replace(/\.[^.]+$/, '') || 'edited-image';
          $('wbName').value = S.baseName;
          $('wbFileTag').hidden = false;
          $('wbFileName').textContent = f.name;
          $('wbFileSize').textContent = fmtSize(f.size);
          S.ready = true;
          addImageLayer(img, true);
        } else {
          pushHistory();
          addImageLayer(img, false);
        }
      } catch (err) {
        say($('wbExportMsg'), 'ملف مش مقروء: ' + f.name, 'err');
      }
    }
    renderLayers(); fit(); syncControls();
    say($('wbExportMsg'), '');
  }

  /* ---------------- القص ---------------- */
  function cropBoxEl() { return $('wbCropBox'); }

  function startCrop() {
    if (!S.w) return;
    S.cropOn = true;
    S.crop = { x: Math.round(S.w * 0.08), y: Math.round(S.h * 0.08), w: Math.round(S.w * 0.84), h: Math.round(S.h * 0.84) };
    if (S.cropAspect) applyAspectToCrop('se');
    $('wbCrop').classList.add('on');
    $('wbCrop').setAttribute('aria-hidden', 'false');
    $('wbCropApply').disabled = false;
    $('wbCropStart').textContent = 'من جديد';
    drawCropBox(); render();
    say($('wbCropMsg'), 'حرّك المربع أو اسحب أركانه، وبعدين «طبّق القص».');
  }

  function endCrop() {
    S.cropOn = false; S.crop = null;
    $('wbCrop').classList.remove('on');
    $('wbCrop').setAttribute('aria-hidden', 'true');
    $('wbCropApply').disabled = true;
    $('wbCropStart').textContent = 'ابدأ القص';
    render();
  }

  function drawCropBox() {
    if (!S.cropOn || !S.crop) return;
    var cr = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var ox = cr.left - sr.left, oy = cr.top - sr.top;
    var s = cr.width / S.w;
    var box = cropBoxEl();
    box.style.left = (ox + S.crop.x * s) + 'px';
    box.style.top = (oy + S.crop.y * s) + 'px';
    box.style.width = (S.crop.w * s) + 'px';
    box.style.height = (S.crop.h * s) + 'px';
  }

  function applyAspectToCrop(handle) {
    if (!S.cropAspect || !S.crop) return;
    var c = S.crop;
    if (handle === 'nw' || handle === 'ne' || handle === 'sw' || handle === 'se') {
      c.h = Math.round(c.w / S.cropAspect);
      if (c.y + c.h > S.h) { c.h = S.h - c.y; c.w = Math.round(c.h * S.cropAspect); }
      if (c.x + c.w > S.w) { c.w = S.w - c.x; c.h = Math.round(c.w / S.cropAspect); }
    }
  }

  function applyCrop() {
    if (!S.cropOn || !S.crop) return;
    var c = S.crop;
    if (c.w < 8 || c.h < 8) { say($('wbCropMsg'), 'منطقة القص صغيرة أوي.', 'err'); return; }
    pushHistory();
    for (var i = 0; i < S.layers.length; i++) {
      S.layers[i].x -= c.x;
      S.layers[i].y -= c.y;
    }
    S.w = Math.round(c.w); S.h = Math.round(c.h);
    endCrop(); fit(); renderLayers();
    say($('wbCropMsg'), 'تم القص: ' + S.w + '×' + S.h, 'ok');
  }

  /* ---------------- تدوير وقلب ---------------- */
  function rotateDoc(cw) {
    if (!S.w) return;
    pushHistory();
    var oldW = S.w, oldH = S.h;
    for (var i = 0; i < S.layers.length; i++) {
      var l = S.layers[i];
      var cx = l.x + l.w / 2, cy = l.y + l.h / 2;
      var ncx = cw ? (oldH - cy) : cy;
      var ncy = cw ? cx : (oldW - cx);
      l.rot = ((l.rot + (cw ? 90 : -90)) % 360 + 360) % 360;
      l.x = ncx - l.w / 2; l.y = ncy - l.h / 2;
    }
    S.w = oldH; S.h = oldW;
    fit(); renderLayers();
  }

  function flipDoc(axis) {
    if (!S.w) return;
    pushHistory();
    for (var i = 0; i < S.layers.length; i++) {
      var l = S.layers[i];
      var cx = l.x + l.w / 2, cy = l.y + l.h / 2;
      l.rot = -l.rot;
      if (axis === 'h') {
        l.x = (S.w - cx) - l.w / 2;
        if (l.type === 'image') l.flipX = !l.flipX;
      } else {
        l.y = (S.h - cy) - l.h / 2;
        if (l.type === 'image') l.flipY = !l.flipY;
      }
    }
    fit();
  }

  function resizeDoc() {
    var nw = clamp(Math.round(num($('wbDocW').value)), 1, 12000);
    var nh = clamp(Math.round(num($('wbDocH').value)), 1, 12000);
    if (!S.w || !nw || !nh) return;
    pushHistory();
    var sx = nw / S.w, sy = nh / S.h;
    for (var i = 0; i < S.layers.length; i++) {
      var l = S.layers[i];
      l.x *= sx; l.y *= sy; l.w *= sx; l.h *= sy;
      if (l.type === 'text') {
        l.text.size = Math.max(6, Math.round(l.text.size * (sx + sy) / 2));
        measureText(l);
      }
    }
    S.w = nw; S.h = nh;
    fit(); renderLayers();
    say($('wbCropMsg'), 'المقاس بقى ' + nw + '×' + nh, 'ok');
  }

  /* ---------------- التصدير ---------------- */
  function exportImage() {
    if (!S.w) return;
    var s = S.xscale, fmt = S.fmt;
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(S.w * s));
    cv.height = Math.max(1, Math.round(S.h * s));
    var c = cv.getContext('2d');
    if (fmt === 'image/jpeg') { c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height); }
    c.scale(s, s);
    for (var i = 0; i < S.layers.length; i++) drawLayer(c, S.layers[i], true);
    var name = ($('wbName').value || 'edited-image').replace(/[\\/:*?"<>|]+/g, '-');
    var ext = fmt === 'image/jpeg' ? 'jpg' : fmt === 'image/webp' ? 'webp' : 'png';
    say($('wbExportMsg'), 'بنجهّز الملف…');
    cv.toBlob(function (blob) {
      if (!blob) { say($('wbExportMsg'), 'التصدير فشل، جرّب مقاس أصغر.', 'err'); return; }
      download(blob, name + '.' + ext);
      say($('wbExportMsg'), 'تم: ' + name + '.' + ext + ' — ' + cv.width + '×' + cv.height + ' · ' + fmtSize(blob.size), 'ok');
    }, fmt, S.quality);
  }

<<<<<<< HEAD
  /* ---------------- تفاعل الماوس على الصورة ---------------- */
  function toDoc(ev) {
    var r = canvas.getBoundingClientRect();
    var x = (ev.clientX - r.left) * (canvas.width / r.width) / S.view;
    var y = (ev.clientY - r.top) * (canvas.height / r.height) / S.view;
    return { x: x, y: y };
  }

=======
  /* ---------------- تفاعل الإصبع/الماوس على الصورة ---------------- */
  function toDoc(ev) {
    var r = stage.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left - S.pan.x) / S.view,
      y: (ev.clientY - r.top - S.pan.y) / S.view
    };
  }

  function hint(t) { var el = $('wbStageHint'); if (el) el.textContent = t || ''; }

>>>>>>> wb2
  function hitTest(pt) {
    for (var i = S.layers.length - 1; i >= 0; i--) {
      var l = S.layers[i];
      if (!l.visible) continue;
      var cx = l.x + l.w / 2, cy = l.y + l.h / 2;
      var dx = pt.x - cx, dy = pt.y - cy;
      var a = -l.rot * Math.PI / 180;
      var rx = dx * Math.cos(a) - dy * Math.sin(a);
      var ry = dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(rx) <= l.w / 2 && Math.abs(ry) <= l.h / 2) return l;
    }
    return null;
  }

<<<<<<< HEAD
  canvas.addEventListener('pointerdown', function (ev) {
    if (!S.w || S.cropOn) return;
    var pt = toDoc(ev);
    var l = hitTest(pt);
    if (!l) { S.sel = null; renderLayers(); render(); return; }
    select(l.id);
    S.drag = { id: l.id, dx: pt.x - l.x, dy: pt.y - l.y, moved: false };
    pushHistory();
    canvas.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });

  canvas.addEventListener('pointermove', function (ev) {
    if (!S.drag) return;
    var l = selLayer();
    if (!l || l.id !== S.drag.id) return;
    var pt = toDoc(ev);
    l.x = pt.x - S.drag.dx;
    l.y = pt.y - S.drag.dy;
    S.drag.moved = true;
    render();
  });

  function endDrag(ev) {
    if (!S.drag) return;
    if (!S.drag.moved && S.history.length) S.history.pop();
    S.drag = null;
    try { canvas.releasePointerCapture(ev.pointerId); } catch (e) {}
    render();
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
=======
  /* إصبع واحد = تحريك الطبقة (لو مفتوحة ومختارة) أو تحريك الكانفس.
     إصبعين = زووم + تحريك الكانفس. لما العرض يبقى مثبّت مفيش أي حركة من الكانفس. */
  var ptrs = {}, gesture = null;

  function ptrArr() { var a = []; for (var k in ptrs) if (ptrs.hasOwnProperty(k)) a.push(ptrs[k]); return a; }

  stage.addEventListener('pointerdown', function (ev) {
    if (!S.w || S.cropOn) return;
    if (ev.target && ev.target.closest && ev.target.closest('.wb-stage-tools')) return;
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var n = ptrArr().length;
    if (S.pin) { hint('العرض مثبّت — فكّ التثبيت عشان تحرّك أو تزوّم'); return; }
    if (n === 2) {
      var a = ptrArr();
      gesture = {
        mode: 'pinch',
        d0: Math.max(1, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)),
        v0: S.view, px0: S.pan.x, py0: S.pan.y,
        mx0: (a[0].x + a[1].x) / 2, my0: (a[0].y + a[1].y) / 2
      };
      S.drag = null;
      hint('');
      try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault();
      return;
    }
    if (n === 1) {
      var pt = toDoc(ev);
      var l = hitTest(pt);
      if (l) {
        /* الطبقة بتتحرك بإصبع واحد بس لما تكون مختارة قبل اللمس ومفتوحة.
           أول لمسة بتختار بس، والكانفس هو اللي بيتحرك — عشان مفيش حركة بالغلط. */
        var wasSel = (l.id === S.sel);
        var mouse = ev.pointerType === 'mouse';
        select(l.id);
        if (l.locked) {
          gesture = { mode: 'pan', x0: ev.clientX, y0: ev.clientY, px0: S.pan.x, py0: S.pan.y };
          hint('الطبقة «' + (l.type === 'text' ? 'نص' : l.name) + '» مقفولة — افتح القفل من اللوحة عشان تحرّكها');
        } else if (!wasSel && !mouse) {
          gesture = { mode: 'pan', x0: ev.clientX, y0: ev.clientY, px0: S.pan.x, py0: S.pan.y };
          hint('اتختارت — اسحب تاني عشان تحرّكها، أو استخدم الأسهم في اللوحة');
        } else {
          S.drag = { id: l.id, dx: pt.x - l.x, dy: pt.y - l.y, moved: false };
          pushHistory();
          gesture = { mode: 'layer' };
          hint('');
        }
      } else {
        S.sel = null; renderLayers(); render();
        gesture = { mode: 'pan', x0: ev.clientX, y0: ev.clientY, px0: S.pan.x, py0: S.pan.y };
        hint('');
      }
      try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault();
    }
  });

  stage.addEventListener('pointermove', function (ev) {
    if (!ptrs[ev.pointerId]) return;
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    if (!gesture || S.pin) return;
    if (gesture.mode === 'pinch') {
      var a = ptrArr();
      if (a.length < 2) return;
      var d = Math.max(1, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y));
      var sr = stage.getBoundingClientRect();
      var mx = (a[0].x + a[1].x) / 2 - sr.left, my = (a[0].y + a[1].y) / 2 - sr.top;
      var v = clamp(gesture.v0 * (d / gesture.d0), 0.02, maxView());
      var kk = v / gesture.v0;
      S.pan.x = mx - (gesture.mx0 - sr.left - gesture.px0) * kk;
      S.pan.y = my - (gesture.my0 - sr.top - gesture.py0) * kk;
      S.view = v;
      render();
      if (S.cropOn) drawCropBox();
      ev.preventDefault();
      return;
    }
    if (gesture.mode === 'pan') {
      S.pan.x = gesture.px0 + (ev.clientX - gesture.x0);
      S.pan.y = gesture.py0 + (ev.clientY - gesture.y0);
      clampPan(); applyView();
      if (S.cropOn) drawCropBox();
      ev.preventDefault();
      return;
    }
    if (gesture.mode === 'layer' && S.drag) {
      var l = selLayer();
      if (!l || l.id !== S.drag.id || l.locked) return;
      var pt = toDoc(ev);
      l.x = pt.x - S.drag.dx;
      l.y = pt.y - S.drag.dy;
      S.drag.moved = true;
      render();
    }
  });

  function endDrag(ev) {
    if (ptrs[ev.pointerId]) delete ptrs[ev.pointerId];
    try { stage.releasePointerCapture(ev.pointerId); } catch (e) {}
    if (S.drag) {
      if (!S.drag.moved && S.history.length) S.history.pop();
      S.drag = null;
      render();
      syncControls();
    }
    if (ptrArr().length === 0) { gesture = null; return; }
    /* لو فضل إصبع واحد بعد الزووم، يبقى بيسحب الكانفس */
    var a = ptrArr();
    if (a.length === 1) gesture = { mode: 'pan', x0: a[0].x, y0: a[0].y, px0: S.pan.x, py0: S.pan.y };
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  /* عجلة الماوس = زووم على نقطة المؤشر */
  stage.addEventListener('wheel', function (ev) {
    if (!S.w || S.cropOn || S.pin) return;
    ev.preventDefault();
    var r = stage.getBoundingClientRect();
    setZoom(S.view * (ev.deltaY < 0 ? 1.12 : 1 / 1.12), ev.clientX - r.left, ev.clientY - r.top);
  }, { passive: false });

  /* ---------------- التثبيت وملء الشاشة والأقفال ---------------- */
  function setPin(on) {
    S.pin = !!on;
    var b = $('wbPin');
    b.classList.toggle('on', S.pin);
    b.setAttribute('aria-pressed', S.pin ? 'true' : 'false');
    stage.classList.toggle('is-pinned', S.pin);
    hint(S.pin ? 'العرض مثبّت — حرّك الطبقة من أسهم اللوحة' : '');
  }

  function setFull(on) {
    S.fs = !!on;
    var wrap = document.querySelector('.wb-stage-wrap');
    wrap.classList.toggle('fs', S.fs);
    document.body.classList.toggle('wb-fs', S.fs);
    var b = $('wbFull');
    b.classList.toggle('on', S.fs);
    b.setAttribute('aria-pressed', S.fs ? 'true' : 'false');
    setTimeout(function () { if (S.w) fit(); }, 60);
  }

  function lockAll(on) {
    if (!S.layers.length) { hint('مفيش طبقات لسه'); return; }
    pushHistory();
    for (var i = 0; i < S.layers.length; i++) S.layers[i].locked = !!on;
    render(); renderLayers(); syncControls();
    hint(on ? 'كل الطبقات مقفولة — مفيش حاجة بتتحرك بالسحب' : '');
  }

  function nudge(dx, dy) {
    var l = selLayer();
    if (!l) { hint('اختار طبقة الأول'); return; }
    if (l.locked) { hint('الطبقة مقفولة — افتح القفل عشان تحرّكها'); return; }
    pushHistory();
    var step = Math.max(1, Math.round(Math.max(S.w, S.h) * 0.01));
    l.x += dx * step; l.y += dy * step;
    render(); syncControls();
  }
>>>>>>> wb2

  /* ---------------- القص: سحب المربع والأركان ---------------- */
  var cropDrag = null;
  $('wbCrop').addEventListener('pointerdown', function (ev) {
    if (!S.cropOn || !S.crop) return;
    var handle = ev.target.getAttribute && ev.target.getAttribute('data-h');
    var cr = canvas.getBoundingClientRect();
    var s = cr.width / S.w;
    var px = (ev.clientX - cr.left) / s, py = (ev.clientY - cr.top) / s;
    cropDrag = {
      mode: handle || 'move',
      sx: px, sy: py,
      box: { x: S.crop.x, y: S.crop.y, w: S.crop.w, h: S.crop.h }
    };
    ev.preventDefault();
    $('wbCrop').setPointerCapture(ev.pointerId);
  });

  $('wbCrop').addEventListener('pointermove', function (ev) {
    if (!cropDrag || !S.crop) return;
    var cr = canvas.getBoundingClientRect();
    var s = cr.width / S.w;
    var px = (ev.clientX - cr.left) / s, py = (ev.clientY - cr.top) / s;
    var dx = px - cropDrag.sx, dy = py - cropDrag.sy;
    var b = cropDrag.box;
    var min = 20;
    if (cropDrag.mode === 'move') {
      S.crop.x = clamp(b.x + dx, 0, S.w - b.w);
      S.crop.y = clamp(b.y + dy, 0, S.h - b.h);
    } else {
      var x1 = b.x, y1 = b.y, x2 = b.x + b.w, y2 = b.y + b.h;
      if (cropDrag.mode === 'nw') { x1 = clamp(b.x + dx, 0, x2 - min); y1 = clamp(b.y + dy, 0, y2 - min); }
      if (cropDrag.mode === 'ne') { x2 = clamp(b.x + b.w + dx, x1 + min, S.w); y1 = clamp(b.y + dy, 0, y2 - min); }
      if (cropDrag.mode === 'sw') { x1 = clamp(b.x + dx, 0, x2 - min); y2 = clamp(b.y + b.h + dy, y1 + min, S.h); }
      if (cropDrag.mode === 'se') { x2 = clamp(b.x + b.w + dx, x1 + min, S.w); y2 = clamp(b.y + b.h + dy, y1 + min, S.h); }
      S.crop = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
      if (S.cropAspect) {
        S.crop.h = Math.round(S.crop.w / S.cropAspect);
        if (S.crop.y + S.crop.h > S.h) {
          S.crop.h = S.h - S.crop.y;
          S.crop.w = Math.round(S.crop.h * S.cropAspect);
        }
      }
    }
    drawCropBox();
  });

  function endCropDrag(ev) {
    cropDrag = null;
    try { $('wbCrop').releasePointerCapture(ev.pointerId); } catch (e) {}
  }
  $('wbCrop').addEventListener('pointerup', endCropDrag);
  $('wbCrop').addEventListener('pointercancel', endCropDrag);

  /* ---------------- التابات ---------------- */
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
    });
  });

  /* ---------------- ربط الأزرار ---------------- */
  $('wbFile').addEventListener('change', function (e) { openFiles(e.target.files); e.target.value = ''; });
  $('wbFile2').addEventListener('change', function (e) { openFiles(e.target.files); e.target.value = ''; });

  function addText() {
    if (!S.w) return;
    pushHistory();
    var l = addTextLayer('نص جديد');
    render(); renderLayers();
    var tab = document.querySelector('.wb-tab[data-tab="text"]');
    if (tab) tab.click();
    $('wbTextValue').focus();
    $('wbTextValue').select();
  }
  $('wbAddText').addEventListener('click', addText);
  $('wbAddText2').addEventListener('click', addText);
  $('wbUndo').addEventListener('click', undo);
  $('wbRedo').addEventListener('click', redo);
  $('wbExportTop').addEventListener('click', function () {
    var t = document.querySelector('.wb-tab[data-tab="export"]');
    if (t) t.click();
    $('wbExportBtn').focus();
  });

  $('wbOpacity').addEventListener('input', function () {
    var l = selLayer(); if (!l) return;
    l.opacity = num(this.value) / 100;
    $('wbOpacityVal').textContent = this.value + '%';
    render();
  });
  $('wbOpacity').addEventListener('change', function () { renderLayers(); });

  $('wbScale').addEventListener('input', function () {
    var l = selLayer(); if (!l) return;
    var v = num(this.value);
    if (!l._scale) l._scale = 100;
    var k = v / l._scale;
    if (l.type === 'text') {
      l.text.size = clamp(Math.round(l.text.size * k), 6, 600);
      measureText(l);
      $('wbTextSize').value = l.text.size;
      $('wbTextSizeVal').textContent = l.text.size;
    } else {
      var cx = l.x + l.w / 2, cy = l.y + l.h / 2;
      l.w *= k; l.h *= k;
      l.x = cx - l.w / 2; l.y = cy - l.h / 2;
    }
    l._scale = v;
    $('wbScaleVal').textContent = v + '%';
    render();
  });
  $('wbScale').addEventListener('change', function () { renderLayers(); });

  $('wbRot').addEventListener('input', function () {
    var l = selLayer(); if (!l) return;
    l.rot = num(this.value);
    $('wbRotVal').textContent = Math.round(l.rot) + '°';
    render();
  });

  $('wbLayerUp').addEventListener('click', function () {
    var l = selLayer(); if (!l) return;
    var i = S.layers.indexOf(l);
    if (i < S.layers.length - 1) {
      pushHistory();
      S.layers.splice(i, 1); S.layers.splice(i + 1, 0, l);
      render(); renderLayers();
    }
  });
  $('wbLayerDown').addEventListener('click', function () {
    var l = selLayer(); if (!l) return;
    var i = S.layers.indexOf(l);
    if (i > 0) {
      pushHistory();
      S.layers.splice(i, 1); S.layers.splice(i - 1, 0, l);
      render(); renderLayers();
    }
  });
  $('wbLayerDup').addEventListener('click', function () {
    var l = selLayer(); if (!l) return;
    pushHistory();
    var o = {};
    for (var k in l) if (Object.prototype.hasOwnProperty.call(l, k)) o[k] = l[k];
    o.id = 'L' + (++S.seq);
    o._pc = null; o._pk = null;
    if (l.text) { o.text = {}; for (var t in l.text) o.text[t] = l.text[t]; }
    if (l.f) { o.f = { b: l.f.b, c: l.f.c, s: l.f.s, sh: l.f.sh }; }
    o.x += 18; o.y += 18;
    S.layers.push(o);
    S.sel = o.id;
    render(); renderLayers();
  });
  $('wbLayerDel').addEventListener('click', function () {
    var l = selLayer(); if (l) removeLayer(l);
  });

  /* فلاتر */
  function bindFilter(id, key, out) {
    var el = $(id);
    el.addEventListener('input', function () {
      var l = selLayer();
      if (!l || l.type !== 'image') { say($('wbFilterMsg'), 'اختار طبقة صورة الأول.', 'err'); return; }
      l.f[key] = num(this.value);
      $(out).textContent = this.value;
      say($('wbFilterMsg'), '');
      render();
    });
    el.addEventListener('change', function () { renderLayers(); });
  }
  bindFilter('wbBright', 'b', 'wbBrightVal');
  bindFilter('wbContrast', 'c', 'wbContrastVal');
  bindFilter('wbSat', 's', 'wbSatVal');
  bindFilter('wbSharp', 'sh', 'wbSharpVal');

  var PRESETS = {
    reset: { b: 0, c: 0, s: 0, sh: 0 },
    vivid: { b: 6, c: 14, s: 32, sh: 18 },
    soft: { b: 8, c: -12, s: -6, sh: 0 },
    bw: { b: 0, c: 10, s: -100, sh: 12 },
    crisp: { b: 2, c: 22, s: 8, sh: 55 }
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (b) {
    b.addEventListener('click', function () {
      var l = selLayer();
      if (!l || l.type !== 'image') { say($('wbFilterMsg'), 'اختار طبقة صورة الأول.', 'err'); return; }
      var p = PRESETS[b.getAttribute('data-preset')];
      if (!p) return;
      pushHistory();
      l.f = { b: p.b, c: p.c, s: p.s, sh: p.sh };
      syncControls();
      render(); renderLayers();
      say($('wbFilterMsg'), 'تم تطبيق الفلتر.', 'ok');
    });
  });

  /* نص */
  var textTimer = null;
  function bindText() {
    $('wbTextValue').addEventListener('input', function () {
      var l = selLayer(); if (!l || l.type !== 'text') return;
      l.text.value = this.value;
      measureText(l);
      clearTimeout(textTimer);
      textTimer = setTimeout(function () { render(); renderLayers(); }, 90);
    });
    $('wbFont').addEventListener('change', function () {
      var l = selLayer(); if (!l || l.type !== 'text') return;
      pushHistory();
      l.text.font = this.value;
<<<<<<< HEAD
      document.fonts.load(l.text.weight + ' ' + l.text.size + 'px ' + this.value).then(function () {
=======
      fontReady(l.text.weight + ' ' + l.text.size + 'px ' + this.value).then(function () {
>>>>>>> wb2
        measureText(l); render(); renderLayers();
      });
    });
    $('wbTextSize').addEventListener('input', function () {
      var l = selLayer(); if (!l || l.type !== 'text') return;
      l.text.size = num(this.value);
      $('wbTextSizeVal').textContent = this.value;
      measureText(l); render();
    });
    $('wbTextSize').addEventListener('change', function () { renderLayers(); });
    $('wbTextColor').addEventListener('input', function () {
      var l = selLayer(); if (!l || l.type !== 'text') return;
      l.text.color = this.value;
      render(); renderLayers();
    });
    $('wbTextStroke').addEventListener('change', function () {
      var l = selLayer(); if (!l || l.type !== 'text') return;
      pushHistory();
      l.text.stroke = num(this.value);
      render();
    });
    $('wbTextWeight').addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var l = selLayer(); if (!l || l.type !== 'text') return;
      pushHistory();
      l.text.weight = b.getAttribute('data-w');
      segOn('wbTextWeight', 'data-w', l.text.weight);
<<<<<<< HEAD
      document.fonts.load(l.text.weight + ' ' + l.text.size + 'px ' + l.text.font).then(function () {
=======
      fontReady(l.text.weight + ' ' + l.text.size + 'px ' + l.text.font).then(function () {
>>>>>>> wb2
        measureText(l); render(); renderLayers();
      });
    });
    $('wbTextAlign').addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var l = selLayer(); if (!l || l.type !== 'text') return;
      l.text.align = b.getAttribute('data-a');
      segOn('wbTextAlign', 'data-a', l.text.align);
      render(); renderLayers();
    });
  }
  bindText();

  /* قص وتدوير */
  $('wbCropStart').addEventListener('click', startCrop);
  $('wbCropApply').addEventListener('click', applyCrop);
  $('wbRotL').addEventListener('click', function () { rotateDoc(false); });
  $('wbRotR').addEventListener('click', function () { rotateDoc(true); });
  $('wbFlipH').addEventListener('click', function () { flipDoc('h'); });
  $('wbFlipV').addEventListener('click', function () { flipDoc('v'); });
  $('wbResizeApply').addEventListener('click', resizeDoc);
  $('wbAspect').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.cropAspect = num(b.getAttribute('data-aspect'));
    segOn('wbAspect', 'data-aspect', b.getAttribute('data-aspect'));
    if (S.cropOn) { applyAspectToCrop('se'); drawCropBox(); }
  });

  /* تصدير */
  $('wbFormat').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.fmt = b.getAttribute('data-fmt');
    segOn('wbFormat', 'data-fmt', S.fmt);
    $('wbQuality').disabled = S.fmt === 'image/png';
  });
  $('wbQuality').addEventListener('input', function () {
    S.quality = num(this.value) / 100;
    $('wbQualityVal').textContent = this.value + '%';
  });
  $('wbExportScale').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    S.xscale = num(b.getAttribute('data-scale')) || 1;
    segOn('wbExportScale', 'data-scale', b.getAttribute('data-scale'));
  });
  $('wbExportBtn').addEventListener('click', exportImage);

<<<<<<< HEAD
=======
  /* العرض: زووم، تثبيت، ملء الشاشة، أقفال، تحريك بالأسهم */
  $('wbZoomIn').addEventListener('click', function () { setZoom(S.view * 1.25); });
  $('wbZoomOut').addEventListener('click', function () { setZoom(S.view / 1.25); });
  $('wbZoomFitW').addEventListener('click', fitWidth);
  $('wbZoomFitAll').addEventListener('click', fit);
  $('wbZoom50').addEventListener('click', function () { setZoom(0.5); });
  $('wbZoom100').addEventListener('click', function () { setZoom(1); });
  $('wbPin').addEventListener('click', function () { setPin(!S.pin); });
  $('wbFull').addEventListener('click', function () { setFull(!S.fs); });
  $('wbLockAll').addEventListener('click', function () { lockAll(true); });
  $('wbUnlockAll').addEventListener('click', function () { lockAll(false); });
  $('wbNudge').addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-nudge]') : null;
    if (!b || b.disabled) return;
    var v = String(b.getAttribute('data-nudge')).split(',');
    nudge(num(v[0]), num(v[1]));
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && S.fs) setFull(false);
  });

>>>>>>> wb2
  /* سحب وإفلات على المساحة */
  ['dragenter', 'dragover'].forEach(function (t) {
    stage.addEventListener(t, function (e) { e.preventDefault(); stage.style.outline = '2px dashed var(--accent)'; });
  });
  ['dragleave', 'drop'].forEach(function (t) {
    stage.addEventListener(t, function (e) { e.preventDefault(); stage.style.outline = ''; });
  });
  stage.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) openFiles(e.dataTransfer.files);
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && S.sel) {
      var l = selLayer();
      if (l) { e.preventDefault(); removeLayer(l); }
    }
  });

  window.addEventListener('resize', function () { if (S.w) fit(); });

  /* ---------------- التشغيل ---------------- */
<<<<<<< HEAD
  document.fonts.ready.then(function () {
    if (S.layers.length) { render(); }
  });
  renderLayers();
  syncControls();
  S.ready = true;
  try { window.__wb = S; } catch (e) {}
=======
  function fontReady(spec) {
    var t = new Promise(function (res) { setTimeout(res, 800); });
    var f = (document.fonts && document.fonts.load) ? document.fonts.load(spec) : Promise.resolve();
    return Promise.race([f, t]);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (S.layers.length) render(); });
  }
  renderLayers();
  syncControls();
  S.ready = true;
  try { window.__wb = S; window.__wbReady = true; } catch (e) {}
>>>>>>> wb2
})();
