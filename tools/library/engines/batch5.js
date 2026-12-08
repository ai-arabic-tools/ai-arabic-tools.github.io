/* دفعة ٥: صور متقدمة + PDF إضافي + نصوص/بيانات */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var RANGE = function (k, label, val, min, max) { return { k: k, type: 'range', label: label, value: val, min: min, max: max }; };
  var IMG = function (k, label, multi) { return { k: k, type: 'file', label: label, hint: 'اسحب صورة أو اختار من جهازك', accept: 'image/*', multi: !!multi, required: true }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var I = g.LIB_IMG;

  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  /* ---------- صور ---------- */
  t({
    slug: 'image-favicon', cat: 'images', name: 'مولّد أيقونة موقع', action: 'ولّد',
    desc: 'يحوّل صورة لأيقونة مربعة جاهزة للفافيكون بمقاس تحدده.',
    kw: 'فافيكون ايقونة favicon',
    fields: [IMG('file', 'الصورة'), SEL('size', 'المقاس', [['32', '32×32'], ['180', '180×180 (آيفون)'], ['192', '192×192'], ['512', '512×512']], '512'), NUM('pad', 'هامش %', 10, 0, 40), TXT('bg', 'لون الخلفية', '#ffffff')],
    run: function (v) {
      return I.loadImage(v.file).then(function (img) {
        var size = Number(v.size) || 512, pad = size * (Number(v.pad) || 0) / 100;
        var c = cv(size, size), ctx = c.getContext('2d');
        ctx.fillStyle = v.bg || '#ffffff';
        ctx.fillRect(0, 0, size, size);
        var box = size - pad * 2, k = Math.min(box / img.naturalWidth, box / img.naturalHeight);
        var w = img.naturalWidth * k, h = img.naturalHeight * k;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        return { canvas: c, msg: 'أيقونة ' + size + '×' + size };
      });
    },
    tests: [{ kind: 'image', expect: { w: 512, h: 512 } }]
  });

  t({
    slug: 'image-grid', cat: 'images',name: 'دمج صور في شبكة', action: 'ادمج',
    desc: 'يرتّب كذا صورة في شبكة بأعمدة ومسافات محددة.',
    kw: 'شبكة صور grid دمج',
    fields: [IMG('file', 'الصور', true), NUM('cols', 'عدد الأعمدة', 2, 1, 8), NUM('cell', 'مقاس الخلية (px)', 200, 32, 2000), NUM('gap', 'المسافة (px)', 8, 0, 100), TXT('bg', 'الخلفية', '#ffffff')],
    run: function (v) {
      var files = Array.isArray(v.file) ? v.file : (v.file ? [v.file] : []);
      if (!files.length) return { error: 'اختار صورة واحدة على الأقل.' };
      return Promise.all(files.map(I.loadImage)).then(function (imgs) {
        var cols = Math.max(1, Number(v.cols) || 2), cell = Math.max(32, Number(v.cell) || 200), gap = Number(v.gap) || 0;
        var rows = Math.ceil(imgs.length / cols);
        var W = cols * cell + (cols - 1) * gap, H = rows * cell + (rows - 1) * gap;
        var c = cv(W, H), ctx = c.getContext('2d');
        ctx.fillStyle = v.bg || '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.imageSmoothingQuality = 'high';
        imgs.forEach(function (img, i) {
          var x = (i % cols) * (cell + gap), y = Math.floor(i / cols) * (cell + gap);
          var k = Math.min(cell / img.naturalWidth, cell / img.naturalHeight);
          var w = img.naturalWidth * k, h = img.naturalHeight * k;
          ctx.drawImage(img, x + (cell - w) / 2, y + (cell - h) / 2, w, h);
        });
        return { canvas: c, msg: imgs.length + ' صورة في شبكة ' + cols + '×' + rows };
      });
    },
    tests: [{ kind: 'image', multi: 2, expect: { w: 408, h: 200 } }]
  });

  t({
    slug: 'image-flip', cat: 'images', name: 'قلب صورة', action: 'اقلب',
    desc: 'يقلب الصورة أفقي أو رأسي من غير تدوير.',
    kw: 'قلب صورة افقي رأسي flip',
    fields: [IMG('file', 'الصورة'), SEL('dir', 'الاتجاه', [['h', 'أفقي'], ['v', 'رأسي'], ['both', 'الاتنين']], 'h')],
    run: function (v) {
      return I.loadImage(v.file).then(function (img) {
        var c = cv(img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        ctx.translate(v.dir === 'v' ? 0 : c.width, v.dir === 'v' ? c.height : 0);
        ctx.scale(v.dir === 'v' ? 1 : -1, v.dir === 'h' ? 1 : -1);
        ctx.drawImage(img, 0, 0);
        return { canvas: c };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-pixelate', cat: 'images', name: 'تبكيس الصورة', action: 'بكّس',
    desc: 'يخفي التفاصيل بتبكيس الصورة (مناسب لإخفاء الوشوش).',
    kw: 'تبكيس pixelate اخفاء',
    fields: [IMG('file', 'الصورة'), NUM('block', 'حجم البلوك (px)', 10, 2, 100)],
    run: function (v) {
      return I.loadImage(v.file).then(function (img) {
        var b = Math.max(2, Number(v.block) || 10);
        var small = cv(img.naturalWidth / b, img.naturalHeight / b);
        small.getContext('2d').drawImage(img, 0, 0, small.width, small.height);
        var c = cv(img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, c.width, c.height);
        return { canvas: c, msg: 'بلوك ' + b + ' بكسل' };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-adjust', cat: 'images', name: 'تعديل إضاءة وألوان', action: 'عدّل',
   desc: 'يظبط السطوع والتباين والتشبّع والدرجة اللونية.',
    kw: 'سطوع تباين تشبع صورة تعديل',
    fields: [IMG('file', 'الصورة'), RANGE('bright', 'السطوع %', 110, 20, 200), RANGE('contrast', 'التباين %', 110, 20, 200), RANGE('sat', 'التشبّع %', 100, 0, 300), RANGE('gray', 'تدرّج رمادي %', 0, 0, 100)],
    run: function (v) {
      return I.loadImage(v.file).then(function (img) {
        var c = cv(img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        ctx.filter = 'brightness(' + v.bright + '%) contrast(' + v.contrast + '%) saturate(' + v.sat + '%) grayscale(' + v.gray + '%)';
        ctx.drawImage(img, 0, 0);
        return { canvas: c };
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  t({
    slug: 'image-circle', cat: 'images', name: 'قص دائري', action: 'اقصص',
    desc: 'يقص الصورة دايرة بخلفية شفافة — مناسبة لصور البروفايل.',
    kw: 'قص دايرة بروفايل صورة',
    fields: [IMG('file', 'الصورة'), NUM('size', 'المقاس (px)', 400, 32, 2000)],
    run: function (v) {
      return I.loadImage(v.file).then(function (img) {
        var s = Math.max(32, Number(v.size) || 400);
        var c = cv(s, s), ctx = c.getContext('2d');
        ctx.save();
        ctx.beginPath();
        ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        var k = Math.max(s / img.naturalWidth, s / img.naturalHeight);
        var w = img.naturalWidth * k, h = img.naturalHeight * k;
        ctx.drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
        ctx.restore();
        return { canvas: c, msg: 'دايرة ' + s + '×' + s };
      });
    },
    tests: [{ kind: 'image', expect: { w: 400, h: 400 } }]
  });

  t({
    slug: 'image-remove-exif', cat: 'images', name: 'شيل بيانات الصورة (EXIF)', action: 'نظّف',
    desc: 'يعيد ترميز الصورة عشان يشيل بيانات الكاميرا والموقع.',
    kw: 'exif بيانات موقع خصوصية صور',
    fields: [IMG('file', 'الصورة'), SEL('format', 'الصيغة', [['image/jpeg', 'JPEG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], 'image/jpeg')],
    run: function (v) {
      return I.loadImage(v.file).then(function (img) {
        var c = cv(img.naturalWidth, img.naturalHeight);
        var ctx = c.getContext('2d');
        if (v.format === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0);
        return I.toBlob(c, v.format, 0.92).then(function (b) {
          return { blob: b, filename: 'clean' + (v.format === 'image/png' ? '.png' : v.format === 'image/webp' ? '.webp' : '.jpg'), msg: 'اتعاد ترميزها — كل بيانات EXIF اتشالت.' };
        });
      });
    },
    tests: [{ kind: 'image', expect: { w: 200, h: 100 } }]
  });

  /* ---------- PDF ---------- */
  function lib() { var L = g.PDFLib; if (!L) throw new Error('مكتبة PDF لسه بتتحمّل.'); return L; }
  function bytesOf(f) {
    if (!f) return Promise.reject(new Error('اختار ملف.'));
    if (f instanceof Uint8Array) return Promise.resolve(f);
    return f.arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function outPdf(bytes, name) { return { blob: new Blob([bytes], { type: 'application/pdf' }), filename: name }; }

  t({
    slug: 'pdf-images-to-pdf', cat: 'pdf', name: 'صور ← PDF', action: 'حوّل',
    desc: 'يحوّل صورك لملف PDF، كل صورة في صفحة بمقاسها.',
    kw: 'صور pdf تحويل',
    fields: [{ k: 'file', type: 'file', label: 'الصور', hint: 'اسحب الصور (JPG أو PNG)', accept: 'image/png,image/jpeg', multi: true, required: true }, NUM('margin', 'هامش (نقطة)', 0, 0, 100), SEL('orient', 'اتجاه الصفحة', [['auto', 'حسب الصورة'], ['p', 'رأسي A4'], ['l', 'أفقي A4']], 'auto')],
    run: function (v) {
      var L = lib(), files = Array.isArray(v.file) ? v.file : (v.file ? [v.file] : []);
      if (!files.length) return { error: 'اختار صورة واحدة على الأقل.' };
      return L.PDFDocument.create().then(function (doc) {
        return files.reduce(function (chain, f) {
          return chain.then(function () {
            return f.arrayBuffer().then(function (buf) {
              var bytes = new Uint8Array(buf);
              var isPng = (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) || /png/i.test(f.type || '') || /\.png$/i.test(f.name || '');
              var embed = isPng ? doc.embedPng(bytes) : doc.embedJpg(bytes);
              return embed.then(function (img) {
                var m = Number(v.margin) || 0;
                var pw, ph;
                if (v.orient === 'p') { pw = 595.28; ph = 841.89; }
                else if (v.orient === 'l') { pw = 841.89; ph = 595.28; }
                else { pw = img.width + m * 2; ph = img.height + m * 2; }
                var page = doc.addPage([pw, ph]);
                var k = Math.min((pw - m * 2) / img.width, (ph - m * 2) / img.height, 1);
                var w = img.width * k, h = img.height * k;
                page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
              });
            });
          });
        }, Promise.resolve()).then(function () {
          return doc.save().then(function (b) { return outPdf(b, 'images.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf-images' }]
  });

  t({
    slug: 'pdf-reverse', cat: 'pdf', name: 'عكس ترتيب صفحات PDF', action: 'اعكس',
    desc: 'يقلب ترتيب الصفحات من الآخر للأول.',
    kw: 'عكس ترتيب صفحات pdf',
    fields: [{ k: 'file', type: 'file', label: 'ملف PDF', hint: 'اسحب ملف PDF', accept: 'application/pdf', required: true }],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (src) {
          return L.PDFDocument.create().then(function (doc) {
            var idx = src.getPageIndices().slice().reverse();
            return doc.copyPages(src, idx).then(function (pages) {
              pages.forEach(function (p) { doc.addPage(p); });
              return doc.save().then(function (b) { return outPdf(b, 'reversed.pdf'); });
            });
          });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-duplicate-page', cat: 'pdf', name: 'تكرار صفحة في PDF', action: 'كرّر',
    desc: 'يضيف نسخة من صفحة محددة بعدها أو بعد آخر صفحة.',
    kw: 'تكرار صفحة pdf duplicate',
    fields: [{ k: 'file', type: 'file', label: 'ملف PDF', hint: 'اسحب ملف PDF', accept: 'application/pdf', required: true }, NUM('page', 'رقم الصفحة', 1, 1, 1000), NUM('times', 'عدد النسخ', 1, 1, 50)],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          var n = doc.getPageCount(), at = Math.min(Math.max(1, Number(v.page) || 1), n), times = Math.max(1, Math.min(50, Number(v.times) || 1));
          return doc.copyPages(doc, Array(times).fill(at - 1)).then(function (pages) {
            pages.forEach(function (p, i) { doc.insertPage(at + i, p); });
            return doc.save().then(function (b) { return outPdf(b, 'duplicated.pdf'); });
          });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-add-blank-pages', cat: 'pdf',name: 'إضافة صفحات فاضية لنهاية PDF', action: 'ضيف',
    desc: 'يضيف عدد صفحات فاضية في آخر الملف.',
    kw: 'صفحات فاضية pdf اضافة',
    fields: [{ k: 'file', type: 'file', label: 'ملف PDF', hint: 'اسحب ملف PDF', accept: 'application/pdf', required: true }, NUM('count', 'عدد الصفحات', 1, 1, 100)],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          var n = Math.max(1, Math.min(100, Number(v.count) || 1));
          for (var i = 0; i < n; i++) doc.addPage([595.28, 841.89]);
          return doc.save().then(function (b) { return outPdf(b, 'blank-pages.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-odd-even', cat: 'pdf', name: 'صفحات فردية أو زوجية', action: 'استخرج',
    desc: 'يطلع ملف فيه الصفحات الفردية بس أو الزوجية بس.',
    kw: 'فردي زوجي صفحات pdf',
    fields: [{ k: 'file', type: 'file', label: 'ملف PDF', hint: 'اسحب ملف PDF', accept: 'application/pdf', required: true }, SEL('which', 'النوع', [['odd', 'الفردية'], ['even', 'الزوجية']], 'odd')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (src) {
          var n = src.getPageCount(), idx = [];
          for (var i = 1; i <= n; i++) {
            var odd = i % 2 === 1;
            if ((v.which === 'odd') === odd) idx.push(i - 1);
          }
          if (!idx.length) return { error: 'مفيش صفحات من النوع ده.' };
          return L.PDFDocument.create().then(function (doc) {
            return doc.copyPages(src, idx).then(function (pages) {
              pages.forEach(function (p) { doc.addPage(p); });
              return doc.save().then(function (b) { return outPdf(b, 'odd-even.pdf'); });
            });
          });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  /* ---------- نصوص / بيانات ---------- */
  t({
    slug: 'arabic-normalize', cat: 'text', name: 'توحيد الحروف العربية', action: 'وحّد',
    desc: 'يظبط الهمزات والألف المقصورة والتاء المربوطة والحروف الفارسية.',
    kw: 'همزات الف مقصورة تاء مربوطة توحيد عربي',
    fields: [TXT('text', 'النص', 'إسمك أحمد، وأنت فى القاهرة؟ هذه مُشكلة', 4), CHK('hamza', 'وحّد الهمزات (أ إ آ ← ا)', true), CHK('ya', 'ى ← ي', true), CHK('ta', 'ة ← ه', false), CHK('farsi', 'ك/ي الفارسية ← عربية', true)],
    run: function (v) {
      var s = String(v.text || '');
      if (v.hamza) s = s.replace(/[أإآٱ]/g, 'ا');
      if (v.ya) s = s.replace(/ى/g, 'ي');
      if (v.ta) s = s.replace(/ة/g, 'ه');
      if (v.farsi) s = s.replace(/ك/g, 'ك').replace(/ي/g, 'ي').replace(/[پچژگ]/g, function (c) { return ({ 'پ': 'ب', 'چ': 'ج', 'ژ': 'ز', 'گ': 'ك' })[c]; });
      return { out: s };
    },
    tests: [{ in: { text: 'أحمد', hamza: true, ya: true, ta: false, farsi: true }, out: 'احمد' }]
  });

  t({
    slug: 'detect-script', cat: 'text', name: 'كشف نوع الحروف', action: 'افحص',
    desc: 'يقول نسبة العربي والإنجليزي والأرقام والرموز في النص.',
    kw: 'كشف لغة حروف نص',
    fields: [TXT('text', 'النص', 'مرحبا hello 123 !', 4)],
    run: function (v) {
      var s = String(v.text || ''), total = 0, ar = 0, lat = 0, dig = 0, other = 0;
      Array.from(s).forEach(function (c) {
        if (/\s/.test(c)) return;
        total++;
        if (/[\u0600-\u06FF]/.test(c)) ar++;
        else if (/[A-Za-z]/.test(c)) lat++;
        else if (/[0-9٠-٩]/.test(c)) dig++;
        else other++;
      });
      if (!total) return { error: 'النص فاضي.' };
      var pct = function (n) { return Math.round(n / total * 100) + '%'; };
      return { out: 'عربي: ' + pct(ar) + ' (' + ar + ')\nإنجليزي: ' + pct(lat) + ' (' + lat + ')\nأرقام: ' + pct(dig) + ' (' + dig + ')\nرموز: ' + pct(other) + ' (' + other + ')' };
    },
    tests: [{ in: { text: 'مرحبا' }, has: 'عربي: 100%' }]
  });

  t({
    slug: 'text-similarity', cat: 'text', name: 'نسبة تشابه نصين', action: 'احسب',
    desc: 'يقارن نصين ويطلع نسبة التشابه بينهم.',
    kw: 'تشابه مقارنة نصين',
    fields: [TXT('a', 'النص الأول', 'القطة تجري في الحديقة', 3), TXT('b', 'النص التاني', 'القطة بتجري في الجنينة', 3)],
    run: function (v) {
      function grams(s) {
        var t = String(s || '').replace(/\s+/g, ' ').trim(), out = {};
        for (var i = 0; i < t.length - 1; i++) { var k = t.slice(i, i + 2); out[k] = (out[k] || 0) + 1; }
        return out;
      }
      var A = grams(v.a), B = grams(v.b), inter = 0, na = 0, nb = 0;
      Object.keys(A).forEach(function (k) { na += A[k]; if (B[k]) inter += Math.min(A[k], B[k]); });
      Object.keys(B).forEach(function (k) { nb += B[k]; });
      var score = na + nb ? Math.round(2 * inter / (na + nb) * 100) : 0;
      return { out: 'التشابه: ' + score + '%\n\n' + (score > 80 ? 'النصين قريبين جدًا.' : score > 50 ? 'فيهم تشابه واضح.' : 'النصين مختلفين.') };
    },
    tests: [{ in: { a: 'hello world', b: 'hello world' }, has: '100%' }]
  });

  t({
    slug: 'remove-zero-width', cat: 'text', name: 'شيل الحروف المخفية', action: 'نظّف',
    desc: 'يشيل الحروف الصفرية وعلامات الاتجاه المخفية اللي بتلخبط النصوص.',
    kw: 'حروف مخفية zero width اتجاه',
    fields: [TXT('text', 'النص', 'كلام\u200bفيه\u200fحروف مخفية', 4)],
    run: function (v) {
      var before = String(v.text || '').length;
      var out = String(v.text || '').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g, '');
      return { out: out, msg: 'اتشال ' + (before - out.length) + ' حرف مخفي' };
    },
    tests: [{ in: { text: 'a\u200bb' }, out: 'ab' }]
  });

  t({
    slug: 'json-to-html-table', cat: 'data', name: 'JSON ← جدول HTML', action: 'حوّل',
    desc: 'يحوّل مصفوفة كائنات JSON لجدول HTML بعناوين.',
    kw: 'json html جدول تحويل',
    fields: [TXT('text', 'JSON', '[{"name":"أسامة","age":22},{"name":"سارة","age":30}]', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data) || !data.length) return { error: 'لازم مصفوفة فيها عناصر.' };
      var cols = [];
      data.forEach(function (r) { Object.keys(r || {}).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
      var out = ['<table>', '  <thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead>', '  <tbody>'];
      data.forEach(function (r) {
        out.push('    <tr>' + cols.map(function (c) { return '<td>' + (r[c] == null ? '' : String(r[c])) + '</td>'; }).join('') + '</tr>');
      });
      out.push('  </tbody>', '</table>');
      return { out: out.join('\n'), lang: 'html' };
    },
    tests: [{ in: { text: '[{"a":1,"b":2}]' }, has: '<th>a</th>' }]
  });

  t({
    slug: 'yaml-to-json', cat: 'data', name: 'YAML ← JSON', action: 'حوّل',
    desc: 'يحوّل YAML بسيط (مفاتيح وقوايم) لكائن JSON.',
    kw: 'yaml json تحويل',
    fields: [TXT('text', 'YAML', 'name: أسامة\ncity: القاهرة\nskills:\n  - js\n  - css', 6)],
    run: function (v) {
      var root = {}, stack = [{ indent: -1, obj: root }];
      var ok = true;
      lines(v.text).forEach(function (raw) {
        if (!raw.trim() || /^\s*#/.test(raw)) return;
        var indent = raw.match(/^\s*/)[0].length;
        var line = raw.trim();
        while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
        var parent = stack[stack.length - 1].obj;
        if (/^-\s+/.test(line)) {
          var val = line.replace(/^-\s+/, '').trim();
          if (!Array.isArray(parent.__arr)) { ok = false; return; }
          parent.__arr.push(/^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val);
          return;
        }
        var i = line.indexOf(':');
        if (i < 0) { ok = false; return; }
        var key = line.slice(0, i).trim(), rest = line.slice(i + 1).trim();
        if (!rest) {
          var arr = [];
          var holder = { __arr: arr };
          parent[key] = arr;
          stack.push({ indent: indent, obj: holder });
        } else {
          parent[key] = /^-?\d+(\.\d+)?$/.test(rest) ? Number(rest) : rest.replace(/^["']|["']$/g, '');
        }
      });
      return { out: JSON.stringify(root, null, 2), lang: 'json', msg: ok ? '' : 'فيه سطور مش مفهومة واتخطّت.' };
    },
    tests: [{ in: { text: 'a: 1\nb: two' }, out: '{\n  "a": 1,\n  "b": "two"\n}' }]
  });

  t({
    slug: 'sql-in-list', cat: 'data', name: 'قايمة ← IN SQL', action: 'ولّد',
    desc: 'يحوّل سطور لقايمة SQL جاهزة لجوه IN (...) مع علامات اقتباس.',
    kw: 'sql in قايمة قيم',
    fields: [TXT('text', 'القيم (سطر لكل قيمة)', 'أسامة\nسارة\nمنى', 6), SEL('type', 'النوع', [['string', 'نص'], ['number', 'رقم']], 'string')],
    run: function (v) {
      var vals = lines(v.text).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!vals.length) return { error: 'مفيش قيم.' };
      var out = vals.map(function (x) {
        return v.type === 'number' ? (isNaN(Number(x)) ? 'NULL' : String(Number(x))) : "'" + x.replace(/'/g, "''") + "'";
      });
      return { out: '(' + out.join(', ') + ')', msg: vals.length + ' قيمة' };
    },
    tests: [{ in: { text: "a\nb'c", type: 'string' }, out: "('a', 'b''c')" }]
  });

  t({
    slug: 'csv-columns', cat: 'data', name: 'تحليل أعمدة CSV', action: 'حلّل',
    desc: 'يعرض أعمدة الجدول ونوع كل عمود وعدد القيم الفاضية.',
    kw: 'csv اعمدة تحليل انواع',
    fields: [TXT('text', 'CSV', 'الاسم,العمر\nأسامة,22\nسارة,\nمنى,27', 6)],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (rows.length < 2) return { error: 'محتاج صف عناوين وصف بيانات على الأقل.' };
      var head = rows[0], body = rows.slice(1), out = [];
      head.forEach(function (h, i) {
        var vals = body.map(function (r) { return (r[i] || '').trim(); });
        var empty = vals.filter(function (x) { return !x; }).length;
        var nums = vals.filter(function (x) { return x && !isNaN(Number(x)); }).length;
        var type = nums === vals.length - empty && nums > 0 ? 'رقم' : 'نص';
        out.push(h.trim() + ' → النوع: ' + type + ' · القيم: ' + vals.length + ' · فاضي: ' + empty);
      });
      return { out: out.join('\n'), msg: head.length + ' عمود' };
    },
    tests: [{ in: { text: 'a,b\n1,x\n2,y' }, has: 'a → النوع: رقم' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch5.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
