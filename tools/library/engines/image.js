/* أدوات الصور — canvas خالص جوه المتصفح، مفيش أي رفع */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var FILE = function (k, label, hint, multi, accept) { return { k: k, type: 'file', label: label, hint: hint || 'اسحب صورة أو اختار من جهازك', multi: !!multi, accept: accept || 'image/*', required: true }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var RANGE = function (k, label, val, min, max, step) { return { k: k, type: 'range', label: label, value: val, min: min || 1, max: max || 100, step: step || 1 }; };

  function loadImage(file) {
    return new Promise(function (res, rej) {
      if (!file) { rej(new Error('اختار صورة الأول.')); return; }
      if (!/^image\//.test(file.type) && !/\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name || '')) { rej(new Error('الملف مش صورة.')); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('مش قادر أقرا الصورة دي.')); };
      img.src = url;
    });
  }
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return c;
  }
  function toBlob(canvas, type, quality) {
    return new Promise(function (res) { canvas.toBlob(function (b) { res(b); }, type || 'image/png', quality); });
  }
  function bytes(n) { var u = ['بايت', 'ك.ب', 'م.ب'], i = 0; while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; } return (i ? n.toFixed(n < 10 ? 2 : 1) : Math.round(n)) + ' ' + u[i]; }
  function draw(img, w, h, bg) {
    var c = makeCanvas(w, h), ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  function typeOf(sel) { return sel === 'jpg' ? 'image/jpeg' : sel === 'webp' ? 'image/webp' : 'image/png'; }
  function extOf(sel) { return sel === 'jpg' ? '.jpg' : sel === 'webp' ? '.webp' : '.png'; }
  g.LIB_IMG = { loadImage: loadImage, makeCanvas: makeCanvas, toBlob: toBlob, draw: draw, bytes: bytes };

  t({
    slug: 'image-compress', cat: 'images', name: 'ضغط صورة', action: 'اضغط',
    desc: 'يقلّل حجم الصورة بجودة تختارها، ويوريك الحجم قبل وبعد.',
    kw: 'ضغط صورة حجم jpg webp',
    fields: [FILE('file', 'الصورة'), RANGE('quality', 'الجودة', 75, 10, 100), SEL('format', 'الصيغة', [['jpeg', 'JPEG'], ['webp', 'WebP']], 'jpeg')],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var c = draw(img, img.naturalWidth, img.naturalHeight);
        var type = typeOf(v.format === 'webp' ? 'webp' : 'jpg');
        return toBlob(c, type, Math.min(1, Math.max(0.1, v.quality / 100))).then(function (b) {
          var saved = Math.round((1 - b.size / v.file.size) * 100);
          return { blob: b, filename: 'compressed' + extOf(v.format === 'webp' ? 'webp' : 'jpg'), msg: bytes(v.file.size) + ' ← ' + bytes(b.size) + ' (' + (saved > 0 ? 'وفّرت ' + saved + '%' : 'كبرت ' + Math.abs(saved) + '%') + ')' };
        });
      });
    },
    tests: [{ kind: 'image', expect: { type: 'image/', maxW: 200, maxH: 100 } }]
  });

  t({
    slug: 'image-resize', cat: 'images', name: 'تغيير مقاس صورة', action: 'غيّر',
    desc: 'يغيّر العرض أو الارتفاع بالبكسل أو بنسبة، مع الحفاظ على التناسب.',
    kw: 'مقاس صورة resize تصغير تكبير',
    fields: [FILE('file', 'الصورة'), NUM('w', 'العرض (بكسل، 0 = تلقائي)', 0, 0), NUM('h', 'الارتفاع (بكسل، 0 = تلقائي)', 800, 0), NUM('pct', 'أو نسبة % (0 = تجاهل)', 0, 0, 400), CHK('keep', 'حافظ على التناسب', true)],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var W = img.naturalWidth, H = img.naturalHeight, w = W, h = H;
        if (v.pct > 0) { w = W * v.pct / 100; h = H * v.pct / 100; }
        else if (v.w > 0 && v.h > 0) { w = v.w; h = v.h; if (v.keep) { var k = Math.min(v.w / W, v.h / H); w = W * k; h = H * k; } }
        else if (v.w > 0) { w = v.w; h = H * (v.w / W); }
        else if (v.h > 0) { h = v.h; w = W * (v.h / H); }
        else return { error: 'حدد عرض أو ارتفاع أو نسبة.' };
        return { canvas: draw(img, w, h), msg: W + '×' + H + ' ← ' + Math.round(w) + '×' + Math.round(h) };
      });
    },
    tests: [{ kind: 'image', expect: { w: 1600, h: 800 } }]
  });

  t({
    slug: 'image-convert', cat: 'images', name: 'تحويل صيغة صورة', action: 'حوّل',
    desc: 'يحوّل بين PNG وJPEG وWebP بجودة تختارها.',
    kw: 'تحويل صيغة png jpg webp',
    fields: [FILE('file', 'الصورة'), SEL('format', 'إلى', [['png', 'PNG'], ['jpg', 'JPEG'], ['webp', 'WebP']], 'png'), RANGE('quality', 'الجودة (لـJPEG وWebP)', 90, 10, 100), CHK('bg', 'خلفية بيضاء للـJPEG', true)],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var c = draw(img, img.naturalWidth, img.naturalHeight, v.format === 'jpg' && v.bg ? '#ffffff' : null);
        var type = typeOf(v.format);
        return toBlob(c, type, Math.min(1, Math.max(0.1, v.quality / 100))).then(function (b) {
          return { blob: b, filename: 'converted' + extOf(v.format), msg: type + ' · ' + bytes(b.size) };
        });
      });
    },
    tests: [{ kind: 'image', expect: { type: 'image/png' } }]
  });

  t({
    slug: 'image-rotate', cat: 'images', name: 'تدوير وقلب صورة', action: 'دوّر',
    desc: 'لف الصورة ٩٠ أو ١٨٠ أو ٢٧٠ درجة، أو اقلبها أفقي ورأسي.',
    kw: 'تدوير قلب صورة rotate flip',
    fields: [FILE('file', 'الصورة'), SEL('angle', 'الزاوية', [['90', '٩٠°'], ['180', '١٨٠°'], ['270', '٢٧٠°']], '90'), CHK('flipH', 'قلب أفقي', false), CHK('flipV', 'قلب رأسي', false)],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var a = Number(v.angle) % 360, W = img.naturalWidth, H = img.naturalHeight;
        var swap = a === 90 || a === 270;
        var c = makeCanvas(swap ? H : W, swap ? W : H), ctx = c.getContext('2d');
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(a * Math.PI / 180);
        ctx.scale(v.flipH ? -1 : 1, v.flipV ? -1 : 1);
        ctx.drawImage(img, -W / 2, -H / 2);
        return { canvas: c, msg: 'المقاس الجديد: ' + c.width + '×' + c.height };
      });
    },
    tests: [{ kind: 'image', expect: { w: 100, h: 200 } }]
  });

  t({
    slug: 'image-crop', cat: 'images', name: 'قص صورة', action: 'اقصص',
    desc: 'قص من نقطة ومقاس محددين، أو قص مربع/نسبة من النص.',
    kw: 'قص صورة crop مربع',
    fields: [FILE('file', 'الصورة'), NUM('x', 'من اليسار (بكسل)', 0, 0), NUM('y', 'من فوق (بكسل)', 0, 0), NUM('w', 'العرض (0 = الكل)', 0, 0), NUM('h', 'الارتفاع (0 = الكل)', 0, 0),
      SEL('ratio', 'أو قص نسبة من النص', [['none', 'من غير قص نسبي'], ['1:1', 'مربع ١:١'], ['16:9', '١٦:٩'], ['4:3', '٤:٣'], ['9:16', 'ستوري ٩:١٦']], 'none')],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var W = img.naturalWidth, H = img.naturalHeight, x = v.x, y = v.y, w = v.w, h = v.h;
        if (v.ratio !== 'none') {
          var parts = v.ratio.split(':').map(Number), target = parts[0] / parts[1];
          if (W / H > target) { h = H; w = H * target; x = (W - w) / 2; y = 0; }
          else { w = W; h = W / target; x = 0; y = (H - h) / 2; }
        } else {
          if (!w) w = W - x; if (!h) h = H - y;
        }
        if (w <= 0 || h <= 0) return { error: 'المقاس غلط.' };
        var c = makeCanvas(w, h);
        c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, Math.round(w), Math.round(h));
        return { canvas: c, msg: 'القص: ' + Math.round(w) + '×' + Math.round(h) };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-grayscale', cat: 'images', name: 'صورة أبيض وأسود', action: 'حوّل',
    desc: 'يحوّل الصورة لتدرج رمادي.',
    kw: 'ابيض اسود رمادي grayscale',
    fields: [FILE('file', 'الصورة')],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var c = draw(img, img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        var d = ctx.getImageData(0, 0, c.width, c.height);
        for (var i = 0; i < d.data.length; i += 4) {
          var y = 0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2];
          d.data[i] = d.data[i + 1] = d.data[i + 2] = y;
        }
        ctx.putImageData(d, 0, 0);
        return { canvas: c };
      });
    },
    tests: [{ kind: 'image', expect: { gray: true } }]
  });

  t({
    slug: 'image-invert', cat: 'images', name: 'عكس ألوان صورة', action: 'اعكس',
    desc: 'يعكس ألوان الصورة (نيجاتيف).',
    kw: 'عكس الوان نيجاتيف invert',
    fields: [FILE('file', 'الصورة')],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var c = draw(img, img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        var d = ctx.getImageData(0, 0, c.width, c.height);
        for (var i = 0; i < d.data.length; i += 4) { d.data[i] = 255 - d.data[i]; d.data[i + 1] = 255 - d.data[i + 1]; d.data[i + 2] = 255 - d.data[i + 2]; }
        ctx.putImageData(d, 0, 0);
        return { canvas: c };
      });
    },
    tests: [{ kind: 'image', expect: { invert: true } }]
  });

  t({
    slug: 'image-blur', cat: 'images', name: 'تمويه صورة', action: 'موّه',
    desc: 'يضيف تمويه (blur) بمقدار تختاره.',
    kw: 'تمويه blur ضبابي',
    fields: [FILE('file', 'الصورة'), RANGE('px', 'مقدار التمويه (بكسل)', 6, 0, 40)],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var c = makeCanvas(img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        ctx.filter = 'blur(' + v.px + 'px)';
        ctx.drawImage(img, 0, 0);
        return { canvas: c, msg: 'تمويه ' + v.px + ' بكسل' };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-sepia', cat: 'images', name: 'فلتر سيبيا', action: 'طبّق',
    desc: 'يضيف فلتر سيبيا دافي للصورة.',
    kw: 'سيبيا sepia فلتر',
    fields: [FILE('file', 'الصورة')],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var c = draw(img, img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        var d = ctx.getImageData(0, 0, c.width, c.height);
        for (var i = 0; i < d.data.length; i += 4) {
          var r = d.data[i], g2 = d.data[i + 1], b = d.data[i + 2];
          d.data[i] = Math.min(255, 0.393 * r + 0.769 * g2 + 0.189 * b);
          d.data[i + 1] = Math.min(255, 0.349 * r + 0.686 * g2 + 0.168 * b);
          d.data[i + 2] = Math.min(255, 0.272 * r + 0.534 * g2 + 0.131 * b);
        }
        ctx.putImageData(d, 0, 0);
        return { canvas: c };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-watermark', cat: 'images', name: 'علامة مائية نصية', action: 'حط',
    desc: 'يكتب نص على الصورة بحجم ولون وشفافية ومكان تختارهم.',
    kw: 'علامة مائية واترمارك نص',
    fields: [FILE('file', 'الصورة'), { k: 'text', type: 'text', label: 'النص', value: 'ai-arabic-tools' }, RANGE('size', 'حجم الخط (بكسل)', 32, 8, 200), RANGE('opacity', 'الشفافية %', 60, 5, 100),
      SEL('pos', 'المكان', [['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['c', 'النص']], 'br'), { k: 'color', type: 'text', label: 'اللون (فاضي = تلقائي)', value: '', dir: 'ltr' }],
    run: function (v) {
      return loadArabicFont().then(function () { return loadImage(v.file); }).then(function (img) {
        var c = draw(img, img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        ctx.globalAlpha = v.opacity / 100;
        /* لو المستخدم مختارش لون: نختار لون يبان على الصورة (أسود على الفاتح، أبيض على الغامق) */
        var col = v.color;
        if (!col || !String(col).trim()) {
          var sample = ctx.getImageData(0, 0, c.width, c.height).data, sum = 0, cnt = 0;
          for (var i2 = 0; i2 < sample.length; i2 += 4 * 97) { sum += 0.299 * sample[i2] + 0.587 * sample[i2 + 1] + 0.114 * sample[i2 + 2]; cnt++; }
          col = (cnt ? sum / cnt : 255) > 140 ? '#111111' : '#ffffff';
        }
        ctx.fillStyle = col;
        ctx.font = '400 ' + v.size + 'px ' + AR_STACK;
        var rtl = arDir(v.text) === 'rtl';
        ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = rtl ? 'right' : 'left';
        ctx.textBaseline = 'middle';
        var pad = Math.round(v.size * 0.4), tw = ctx.measureText(v.text).width;
        var x;
        if (rtl) { x = v.pos === 'bl' || v.pos === 'tl' ? tw + pad : v.pos === 'c' ? (c.width + tw) / 2 : c.width - pad; }
        else { x = v.pos === 'bl' || v.pos === 'tl' ? pad : v.pos === 'c' ? (c.width - tw) / 2 : c.width - tw - pad; }
        var y = v.pos === 'tr' || v.pos === 'tl' ? pad + v.size / 2 : v.pos === 'c' ? c.height / 2 : c.height - pad - v.size / 2;
        ctx.fillText(v.text, x, y);
        return { canvas: c, msg: 'اتحطت العلامة المائية.' };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-merge', cat: 'images',name: 'دمج صور بترتيب مخصص', action: 'ادمج',
    desc: 'يجمع كذا صورة في صورة واحدة: فوق بعض، جنب بعض، أو شبكة.',
    kw: 'دمج صور merge تجميع',
    fields: [FILE('file', 'الصور', 'اسحب كذا صورة (٢ على الأقل)', true), SEL('layout', 'الترتيب', [['v', 'فوق بعض'], ['h', 'جنب بعض'], ['grid', 'شبكة']], 'v'), NUM('cols', 'عدد الأعمدة (للشبكة)', 2, 1, 8), { k: 'gap', type: 'number', label: 'المسافة بين الصور (بكسل)', value: 0, min: 0 }, { k: 'bg', type: 'text', label: 'لون الخلفية', value: '#ffffff', dir: 'ltr' }],
    run: function (v) {
      var files = v.file || [];
      if (!files.length || files.length < 1) return { error: 'اختار صورة واحدة على الأقل.' };
      return Promise.all(files.map(loadImage)).then(function (imgs) {
        var gap = Number(v.gap) || 0, cols = v.layout === 'grid' ? Math.max(1, Number(v.cols) || 2) : (v.layout === 'h' ? imgs.length : 1);
        var rows = v.layout === 'h' ? 1 : Math.ceil(imgs.length / cols);
        var colW = [], rowH = [];
        for (var ci = 0; ci < cols; ci++) colW[ci] = 0;
        for (var ri = 0; ri < rows; ri++) rowH[ri] = 0;
        imgs.forEach(function (img, i) {
          var c = i % cols, r = Math.floor(i / cols);
          colW[c] = Math.max(colW[c], img.naturalWidth);
          rowH[r] = Math.max(rowH[r], img.naturalHeight);
        });
        var W = colW.reduce(function (a, b) { return a + b; }, 0) + gap * (cols - 1);
        var H = rowH.reduce(function (a, b) { return a + b; }, 0) + gap * (rows - 1);
        var canvas = makeCanvas(W, H), ctx = canvas.getContext('2d');
        if (v.bg) { ctx.fillStyle = v.bg; ctx.fillRect(0, 0, W, H); }
        var x0 = 0;
        imgs.forEach(function (img, i) {
          var c = i % cols, r = Math.floor(i / cols);
          var x = 0;
          for (var k = 0; k < c; k++) x += colW[k] + gap;
          var y = 0;
          for (var k2 = 0; k2 < r; k2++) y += rowH[k2] + gap;
          ctx.drawImage(img, x, y);
        });
        return { canvas: canvas, msg: imgs.length + ' صورة في صورة واحدة (' + W + '×' + H + ')' };
      });
    },
    tests: [{ kind: 'image', multi: 2, expect: { w: 200, h: 200 } }]
  });

  t({
    slug: 'image-border', cat: 'images', name: 'إطار وحواف دائرية', action: 'طبّق',
    desc: 'يضيف إطار بلون وسمك، ويحوّل الحواف لدائرية.',
    kw: 'اطار حدود دائرية border radius',
    fields: [FILE('file', 'الصورة'), NUM('pad', 'سمك الإطار (بكسل)', 20, 0, 400), { k: 'color', type: 'text', label: 'لون الإطار', value: '#c9a227', dir: 'ltr' }, NUM('radius', 'استدارة الحواف (بكسل)', 0, 0, 400)],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var pad = Math.max(0, Number(v.pad) || 0), W = img.naturalWidth + pad * 2, H = img.naturalHeight + pad * 2;
        var c = makeCanvas(W, H), ctx = c.getContext('2d');
        ctx.fillStyle = v.color || '#000';
        ctx.fillRect(0, 0, W, H);
        var r = Math.max(0, Number(v.radius) || 0);
        ctx.save();
        if (r > 0) {
          ctx.beginPath();
          var x = pad, y = pad, w = img.naturalWidth, h = img.naturalHeight;
          r = Math.min(r, w / 2, h / 2);
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
          ctx.clip();
        }
        ctx.drawImage(img, pad, pad);
        ctx.restore();
        return { canvas: c, msg: W + '×' + H };
      });
    },
    tests: [{ kind: 'image', expect: { w: 240, h: 140 } }]
  });

  t({
    slug: 'image-thumbnail', cat: 'images', name: 'صورة مصغّرة', action: 'صغّر',
    desc: 'يطلع نسخة مصغّرة أكبر ضلع فيها بمقاس تحدده.',
    kw: 'مصغرة thumbnail تصغير',
    fields: [FILE('file', 'الصورة'), NUM('max', 'أكبر ضلع (بكسل)', 512, 16, 4096)],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var m = Math.max(16, Number(v.max) || 512);
        var k = Math.min(1, m / Math.max(img.naturalWidth, img.naturalHeight));
        var c = draw(img, img.naturalWidth * k, img.naturalHeight * k);
        return { canvas: c, msg: c.width + '×' + c.height };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-placeholder', cat: 'images', name: 'مولّد صورة نائبة', action: 'ولّد',
    desc: 'صورة بمقاس ولون ونص — للتصميم والتجربة.',
    kw: 'صورة نائبة placeholder تصميم',
    fields: [NUM('w', 'العرض', 1200, 1, 4000), NUM('h', 'الارتفاع', 630, 1, 4000), { k: 'color', type: 'text', label: 'اللون', value: '#1f5fd6', dir: 'ltr' }, { k: 'text', type: 'text', label: 'النص', value: '' }],
    run: function (v) {
      var w = Math.max(1, Math.min(4000, Number(v.w) || 1200)), h = Math.max(1, Math.min(4000, Number(v.h) || 630));
      return loadArabicFont().then(function () {
      var c = makeCanvas(w, h), ctx = c.getContext('2d');
      ctx.fillStyle = v.color || '#1f5fd6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.font = '400 ' + Math.max(12, Math.round(Math.min(w, h) / 8)) + 'px ' + AR_STACK;
      ctx.direction = arDir(v.text); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(v.text || (w + ' × ' + h), w / 2, h / 2);
      return { canvas: c, msg: w + '×' + h };
      });
    },
    tests: [{ kind: 'image', expect: { w: 1200, h: 630 } }]
  });

  t({
    slug: 'image-to-base64', cat: 'images', name: 'صورة ← Base64', action: 'حوّل',
    desc: 'يحوّل الصورة لـdata URL جاهز للصق في CSS أو HTML.',
    kw: 'صورة base64 data url',
    fields: [FILE('file', 'الصورة')],
    run: function (v) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { res({ out: String(fr.result), msg: 'الحجم: ' + bytes(v.file.size) }); };
        fr.onerror = function () { rej(new Error('مش قادر أقرا الملف.')); };
        fr.readAsDataURL(v.file);
      });
    },
    tests: [{ kind: 'image', expect: { out: 'data:image/' } }]
  });

  t({
    slug: 'image-metadata', cat: 'images', name: 'بيانات الصورة', action: 'اعرض',
    desc: 'المقاس والصيغة والحجم ونسبة الأبعاد ومعلومات الملف.',
    kw: 'معلومات صورة exif مقاس حجم',
    fields: [FILE('file', 'الصورة')],
    run: function (v) {
      return loadImage(v.file).then(function (img) {
        var W = img.naturalWidth, H = img.naturalHeight;
        var g2 = (function f(a, b) { return b ? f(b, a % b) : a; })(W, H);
        return {
          out: ['الملف: ' + v.file.name, 'الصيغة: ' + (v.file.type || 'غير معروف'), 'الحجم: ' + bytes(v.file.size), 'المقاس: ' + W + '×' + H,
            'النسبة: ' + (W / g2) + ':' + (H / g2), 'ميغابكسل: ' + (W * H / 1e6).toFixed(2), 'آخر تعديل: ' + (v.file.lastModified ? new Date(v.file.lastModified).toLocaleString('ar-EG') : '—')].join('\n')
        };
      });
    },
    tests: [{ kind: 'image', expect: { out: '200×100' } }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/image.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);

/* خط عربي مضمّن مع الموقع — نفس خط PDF، عشان العربي يظهر صح على أي جهاز */
var AR_FONT_URL = '../../vendor/fonts/noto-naskh-arabic-arabic-400-normal.woff2';
var AR_STACK = 'LibArabic, "Noto Naskh Arabic", Tahoma, Arial, sans-serif';
var arFontPromise = null;
function loadArabicFont() {
  if (arFontPromise) return arFontPromise;
  if (typeof document === 'undefined' || !document.fonts || typeof FontFace === 'undefined') return Promise.resolve(false);
  try {
    var ff = new FontFace('LibArabic', 'url(' + AR_FONT_URL + ')', { weight: '400' });
    arFontPromise = ff.load().then(function (f) { document.fonts.add(f); return document.fonts.ready.then(function () { return true; }); }).catch(function () { return false; });
  } catch (e) { arFontPromise = Promise.resolve(false); }
  return arFontPromise;
}
var AR_RE2 = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
function arDir(t) { return AR_RE2.test(String(t || '')) ? 'rtl' : 'ltr'; }
