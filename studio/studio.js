/* أدوات المتصفح — مساعدات مشتركة. كل الحساب جوه المتصفح، مفيش أي رفع لأي سيرفر. */
(function () {
  var S = {};
  function U(k, vars) {
    var lg = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
    var d = (window.I18N_UI && (window.I18N_UI[lg] || window.I18N_UI.ar)) || {};
    var v = d[k];
    if (v === undefined) v = (window.I18N_UI && window.I18N_UI.ar && window.I18N_UI.ar[k]) || '';
    if (vars && v) for (var x in vars) v = v.split('{' + x + '}').join(vars[x]);
    return v;
  }

  S.fmt = function (n) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    var u = (U('ui.byte_units') || 'بايت,ك.ب,م.ب,ج.ب').split(',');
    var i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i === 0 ? Math.round(n) : n.toFixed(n < 10 ? 2 : 1)) + ' ' + u[i];
  };

  S.saved = function (before, after) {
    if (!before || !after) return 0;
    return Math.round((1 - after / before) * 100);
  };

  S.download = function (blob, name) {
    /* مش بنحتفظ بالبايتس في الذاكرة — الوصف بس */
    S.lastMeta = { size: blob.size, type: blob.type, name: name };
    S.lastName = name;
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
  };

  S.el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  };

  S.baseName = function (name) { return String(name).replace(/\.[^.]+$/, '') || 'file'; };
  S.ext = function (name) { var m = String(name).match(/\.([^.]+)$/); return m ? m[1].toLowerCase() : ''; };
  S.isImage = function (f) { return /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|avif)$/i.test(f.name); };

  S.loadImage = function (blob) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); res(img); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('مش قادر أقرا الصورة')); };
      img.src = url;
    });
  };

  S.MAX_DIM = 8192;   /* سقف أبعاد الكانفس: أكبر من كده التبويب بيموت */

  S.toBlob = function (canvas, mime, quality) {
    return new Promise(function (res, rej) {
      if (canvas.toBlob) {
        canvas.toBlob(function (b) { if (b) res(b); else rej(new Error('التصدير فشل')); }, mime, quality);
      } else {
        var data = canvas.toDataURL(mime, quality);
        var bin = atob(data.split(',')[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        res(new Blob([arr], { type: mime }));
      }
    });
  };

  S.draw = function (img, w, h, bg) {
    var scale = Math.min(1, S.MAX_DIM / Math.max(1, w, h));
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    var ctx = c.getContext('2d');
    if (!ctx) throw new Error('الكانفس مش متاح في المتصفح ده');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c;
  };

  S.drop = function (zone, opts) {
    var input = opts.input;
    zone.addEventListener('click', function () { input.click(); });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });
    zone.setAttribute('tabindex', '0');
    zone.setAttribute('role', 'button');
    ['dragenter', 'dragover'].forEach(function (t) {
      zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.add('hot'); });
    });
    ['dragleave', 'drop'].forEach(function (t) {
      zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.remove('hot'); });
    });
    zone.addEventListener('drop', function (e) {
      var files = Array.prototype.slice.call(e.dataTransfer.files || []);
      if (files.length) opts.onFiles(files);
    });
    input.addEventListener('change', function () {
      var files = Array.prototype.slice.call(input.files || []);
      if (files.length) opts.onFiles(files);
      input.value = '';
    });
  };

  S.say = function (node, msg, ok) {
    if (!node) return;
    node.className = ok ? 'okmsg' : 'err';
    node.textContent = msg || '';
  };

  window.Studio = S;
})();
