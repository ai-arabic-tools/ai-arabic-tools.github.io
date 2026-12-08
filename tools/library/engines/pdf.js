/* أدوات PDF — pdf-lib محلي (vendor/pdf-lib.min.js)، كل حاجة جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var PDF = function (k, label, multi) { return { k: k, type: 'file', label: label, hint: 'اسحب ملف PDF أو اختار من جهازك', accept: 'application/pdf', multi: !!multi, required: true }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var TXT = function (k, label, val) { return { k: k, type: 'text', label: label, value: val || '' }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };

  function lib() {
    var L = g.PDFLib;
    if (!L) throw new Error('مكتبة PDF لسه بتتحمّل، جرّب تاني.');
    return L;
  }
  function bytesOf(f) {
    if (!f) return Promise.reject(new Error('اختار ملف PDF الأول.'));
    if (f instanceof Uint8Array || f instanceof ArrayBuffer) return Promise.resolve(new Uint8Array(f));
    if (typeof f.arrayBuffer === 'function') return f.arrayBuffer().then(function (b) { return new Uint8Array(b); });
    return Promise.reject(new Error('مش قادر أقرا الملف.'));
  }
  function listOf(v) { return Array.isArray(v) ? v.filter(Boolean) : (v ? [v] : []); }
  function outBlob(bytes, name) {
    return { blob: new Blob([bytes], { type: 'application/pdf' }), filename: name || 'output.pdf' };
  }
  function parsePages(spec, n) {
    var out = [], s = String(spec || '').replace(/\s/g, '');
    if (!s || s === 'all' || s === 'الكل') { for (var i = 0; i < n; i++) out.push(i); return out; }
    s.split(',').forEach(function (part) {
      if (!part) return;
      var m = part.match(/^(\d+)(?:-(\d+))?$/);
      if (!m) return;
      var a = parseInt(m[1], 10), b = m[2] ? parseInt(m[2], 10) : a;
      if (a > b) { var tmp = a; a = b; b = tmp; }
      for (var p = a; p <= b; p++) if (p >= 1 && p <= n && out.indexOf(p - 1) < 0) out.push(p - 1);
    });
    return out;
  }
  function hex(c) {
    var m = String(c || '#000000').replace('#', '');
    if (m.length === 3) m = m.split('').map(function (x) { return x + x; }).join('');
    return m.toUpperCase();
  }
  function rgb(L, c) { var h = hex(c); return L.rgb(parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255); }
  function arabicSafe(txt) { return String(txt == null ? '' : txt).replace(/[\u0600-\u06FF]/g, function (ch) { return ch; }); }
  function hasArabic(t) { return /[\u0600-\u06FF]/.test(String(t || '')); }
  /* النص العربي بيتكتب على canvas (بيعمل تشكيل الحروف واتجاه RTL صح) وبعدين يتحول صورة PNG تتحط في الـPDF */
  /* خط عربي مضمّن مع الموقع — مش بنعتمد على خطوط جهاز المستخدم */
  var AR_FONT_URL = '../../vendor/fonts/noto-naskh-arabic-arabic-400-normal.woff2';
  var arFontPromise = null;
  function loadArabicFont() {
    if (arFontPromise) return arFontPromise;
    if (typeof document === 'undefined' || !document.fonts || typeof FontFace === 'undefined') return Promise.resolve(false);
    try {
      var ff = new FontFace('LibArabic', 'url(' + AR_FONT_URL + ')', { weight: '400', style: 'normal' });
      arFontPromise = ff.load().then(function (f) {
        document.fonts.add(f);
        return document.fonts.ready.then(function () { return true; });
      }).catch(function () { return false; });
    } catch (e) { arFontPromise = Promise.resolve(false); }
    return arFontPromise;
  }
  var AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  function hasArabic(t) { return AR_RE.test(String(t || '')); }
  /* دالة مشتركة لرسم نص عربي على كانفس: اتجاه تلقائي + خط مضمّن + رسم مرة واحدة */
  function drawArabicText(ctx, text, opts) {
    opts = opts || {};
    var size = opts.size || 24;
    var weight = opts.bold ? '700' : '400';
    ctx.save();
    ctx.font = weight + ' ' + size + 'px LibArabic, "Noto Naskh Arabic", Tahoma, Arial, sans-serif';
    ctx.direction = hasArabic(text) ? 'rtl' : 'ltr';
    ctx.textAlign = opts.align || (hasArabic(text) ? 'right' : 'left');
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.color || '#000000';
    if (opts.opacity != null) ctx.globalAlpha = opts.opacity;
    var x = opts.x == null ? (ctx.direction === 'rtl' ? ctx.canvas.width - 5 : 5) : opts.x;
    ctx.fillText(String(text || ''), x, opts.y == null ? ctx.canvas.height / 2 : opts.y);
    ctx.restore();
    return true;
  }
  function textPng(text, size, color) {
    if (typeof document === 'undefined') return Promise.reject(new Error('رسم النص العربي محتاج متصفح.'));
    var txt = String(text || '');
    return loadArabicFont().then(function () {
      var c = document.createElement('canvas'), ctx = c.getContext('2d');
      var font = '400 ' + size + 'px LibArabic, "Noto Naskh Arabic", Tahoma, Arial, sans-serif';
      ctx.font = font;
      var w = Math.ceil(ctx.measureText(txt).width) + 14, h = Math.ceil(size * 1.9);
      c.width = Math.max(4, w); c.height = Math.max(4, h);
      ctx = c.getContext('2d');
      drawArabicText(ctx, txt, { size: size, color: color || '#000000' });
      return new Promise(function (res, rej) {
        c.toBlob(function (b) {
          if (!b) { rej(new Error('مش قادر أرسم النص.')); return; }
          b.arrayBuffer().then(function (buf) { res({ bytes: new Uint8Array(buf), w: c.width, h: c.height }); }, rej);
        }, 'image/png');
      });
    });
  }
  /* يرسم نص على صفحة: لو فيه عربي يستخدم صورة، وإلا خط قياسي */
  function drawAny(L, doc, page, text, opts) {
    var size = opts.size, x = opts.x, y = opts.y;
    if (hasArabic(text)) {
      return textPng(text, size, opts.colorHex || '#555555').then(function (img) {
        return doc.embedPng(img.bytes).then(function (png) {
          var w = img.w * (size / (size * 1.6)) * 1.0, h = size * 1.0;
          var scale = size / img.h;
          page.drawImage(png, { x: x, y: y - (img.h * scale - size) / 2, width: img.w * scale, height: img.h * scale, opacity: opts.opacity == null ? 1 : opts.opacity });
        });
      });
    }
    return doc.embedFont(opts.bold ? L.StandardFonts.HelveticaBold : L.StandardFonts.Helvetica).then(function (font) {
      page.drawText(text, { x: x, y: y, size: size, font: font, color: L.rgb(0.33, 0.33, 0.33), opacity: opts.opacity == null ? 1 : opts.opacity });
    });
  }

  t({
    slug: 'pdf-merge', cat: 'pdf', name: 'دمج ملفات PDF', action: 'ادمج',
    desc: 'يجمع كذا ملف PDF في ملف واحد بترتيب اختيارك.',
    kw: 'دمج pdf ملفات merge',
    fields: [PDF('file', 'ملفات PDF', true)],
    run: function (v) {
      var L = lib(), files = listOf(v.file);
      if (!files.length) return { error: 'اختار ملف واحد على الأقل.' };
      return Promise.all(files.map(bytesOf)).then(function (all) {
        return all.reduce(function (p, bytes) {
          return p.then(function (doc) {
            return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (src) {
              return doc.copyPages(src, src.getPageIndices()).then(function (pages) {
                pages.forEach(function (pg) { doc.addPage(pg); });
                return doc;
              });
            });
          });
        }, L.PDFDocument.create());
      }).then(function (doc) {
        return doc.save().then(function (bytes) { return outBlob(bytes, 'merged.pdf'); });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-info', cat: 'pdf', name: 'بيانات ملف PDF', action: 'اعرض',
    desc: 'عدد الصفحات والمقاسات والنسخة والبيانات الوصفية وحالة التشفير.',
    kw: 'معلومات pdf صفحات بيانات',
    fields: [PDF('file', 'ملف PDF')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }).then(function (doc) {
          var pages = doc.getPages();
          var sizes = {};
          pages.forEach(function (p) {
            var b = p.getSize();
            var k = Math.round(b.width) + '×' + Math.round(b.height);
            sizes[k] = (sizes[k] || 0) + 1;
          });
          var lines = [
            'عدد الصفحات: ' + pages.length,
            'المقاسات: ' + Object.keys(sizes).map(function (k) { return k + ' (' + sizes[k] + ' صفحة)'; }).join('، '),
            'العنوان: ' + (doc.getTitle() || '—'),
            'المؤلف: ' + (doc.getAuthor() || '—'),
            'المنشئ: ' + (doc.getCreator() || '—'),
            'البرنامج: ' + (doc.getProducer() || '—'),
            'تاريخ الإنشاء: ' + (doc.getCreationDate() ? doc.getCreationDate().toISOString().slice(0, 10) : '—'),
            'حجم الملف: ' + (v.file && v.file.size ? (v.file.size / 1024).toFixed(1) + ' ك.ب' : '—')
          ];
          return { out: lines.join('\n') };
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-extract-pages', cat: 'pdf', name: 'استخراج صفحات من PDF', action: 'استخرج',
    desc: 'تطلع نسخة فيها صفحات محددة بس، زي 1-3,7.',
    kw: 'استخراج صفحات pdf قص',
    fields: [PDF('file', 'ملف PDF'), TXT('pages', 'الصفحات (مثال: 1-3,7)', '1')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (src) {
          var idx = parsePages(v.pages, src.getPageCount());
          if (!idx.length) return { error: 'مفيش صفحات مطابقة للمدى ده.' };
          return L.PDFDocument.create().then(function (doc) {
            return doc.copyPages(src, idx).then(function (pages) {
              pages.forEach(function (p) { doc.addPage(p); });
              return doc.save().then(function (b) { return outBlob(b, 'pages.pdf'); });
            });
          });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-delete-pages', cat: 'pdf', name: 'حذف صفحات من PDF', action: 'احذف',
    desc: 'يشيل صفحات محددة من الملف ويسيب الباقي.',
    kw: 'حذف صفحات pdf remove',
    fields: [PDF('file', 'ملف PDF'), TXT('pages', 'الصفحات اللي تتشال (مثال: 2,5-6)', '1')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          var n = doc.getPageCount(), drop = parsePages(v.pages, n);
          if (!drop.length) return { error: 'مفيش صفحات مطابقة للمدى ده.' };
          if (drop.length >= n) return { error: 'مينفعش تشيل كل الصفحات.' };
          drop.sort(function (a, b) { return b - a; }).forEach(function (i) { doc.removePage(i); });
          return doc.save().then(function (b) { return outBlob(b, 'trimmed.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-rotate', cat: 'pdf', name: 'تدوير صفحات PDF', action: 'دوّر',
    desc: 'يلف الصفحات ٩٠ أو ١٨٠ أو ٢٧٠ درجة، للكل أو لصفحات محددة.',
    kw: 'تدوير pdf rotate صفحات',
    fields: [PDF('file', 'ملف PDF'), SEL('angle', 'الزاوية', [['90', '٩٠°'], ['180', '١٨٠°'], ['270', '٢٧٠°']], '90'), TXT('pages', 'الصفحات (فاضي = الكل)', '')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          var pages = doc.getPages(), idx = parsePages(v.pages || 'all', pages.length), a = Number(v.angle) || 90;
          idx.forEach(function (i) {
            var p = pages[i], cur = p.getRotation().angle || 0;
            p.setRotation(L.degrees((cur + a) % 360));
          });
          return doc.save().then(function (b) { return outBlob(b, 'rotated.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-page-numbers', cat: 'pdf', name: 'ترقيم صفحات PDF', action: 'رقّم',
    desc: 'يحط أرقام صفحات في مكان تختاره بصيغة زي "صفحة 3 من 12".',
    kw: 'ارقام صفحات pdf ترقيم',
    fields: [PDF('file', 'ملف PDF'), TXT('template', 'الصيغة ({n} رقم الصفحة، {total} الإجمالي)', 'صفحة {n} من {total}'),
      SEL('pos', 'المكان', [['bc', 'تحت في النص'], ['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['tc', 'فوق في النص']], 'bc'), NUM('size', 'حجم الخط', 14, 4, 40)],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          return doc.embedFont(L.StandardFonts.Helvetica).then(function (font) {
          var pages = doc.getPages(), total = pages.length;
          return pages.reduce(function (chain, p, i) {
            return chain.then(function () {
              var label = String(v.template || '{n}/{total}').replace(/\{n\}/g, String(i + 1)).replace(/\{total\}/g, String(total));
              var w = font.widthOfTextAtSize(label.replace(/[\u0600-\u06FF]/g, ''), v.size) || label.length * v.size * 0.5;
              var pw = p.getSize().width, ph = p.getSize().height, pad = 18;
              var x = v.pos === 'br' ? pw - w - pad : v.pos === 'bl' ? pad : (pw - w) / 2;
              var y = v.pos === 'tc' ? ph - v.size - pad : pad;
              return drawAny(L, doc, p, label, { size: v.size, x: x, y: y, colorHex: '#595959' });
            });
          }, Promise.resolve()).then(function () {
          return doc.save().then(function (b) { return outBlob(b, 'numbered.pdf'); });
          });
        });
      });
      });
    },
    tests: [{ kind: 'pdf-browser' }]
  });

  t({
    slug: 'pdf-watermark', cat: 'pdf', name: 'علامة مائية على PDF', action: 'حط',
    desc: 'يكتب نص مائل على كل صفحة بشفافية تختارها.',
    kw: 'علامة مائية pdf واترمارك',
    fields: [PDF('file', 'ملف PDF'), TXT('text', 'النص', 'سري'), NUM('size', 'حجم الخط', 48, 8, 160), NUM('opacity', 'الشفافية %', 40, 2, 100), SEL('angle', 'الميل', [['45', '٤٥°'], ['0', 'بدون ميل'], ['-45', '‎-٤٥°']], '45')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          return doc.embedFont(L.StandardFonts.HelveticaBold).then(function (font) {
          var text = String(v.text || ''), size = Number(v.size) || 48, angle = Number(v.angle) || 0;
          var op = Math.min(1, Math.max(0.02, v.opacity / 100));
          return doc.getPages().reduce(function (chain, p) {
            return chain.then(function () {
              var pw = p.getSize().width, ph = p.getSize().height;
              if (hasArabic(text)) {
                return textPng(text, size, '#999999').then(function (img) {
                  return doc.embedPng(img.bytes).then(function (png) {
                    var scale = size / (size * 1.6);
                    var w = img.w * scale, h = img.h * scale;
                    p.drawImage(png, { x: pw / 2 - (w / 2) * Math.cos(angle * Math.PI / 180), y: ph / 2 - (h / 2) * Math.sin(angle * Math.PI / 180), width: w, height: h, opacity: op, rotate: L.degrees(angle) });
                  });
                });
              }
              var tw = font.widthOfTextAtSize(text, size);
              p.drawText(text, {
                x: pw / 2 - (tw / 2) * Math.cos(angle * Math.PI / 180),
                y: ph / 2 - (tw / 2) * Math.sin(angle * Math.PI / 180),
                size: size, font: font, color: L.rgb(0.6, 0.6, 0.6), opacity: op, rotate: L.degrees(angle)
              });
            });
          }, Promise.resolve()).then(function () {
          return doc.save().then(function (b) { return outBlob(b, 'watermarked.pdf'); });
          });
        });
      });
      });
    },
    tests: [{ kind: 'pdf-browser' }]
  });

  t({
    slug: 'pdf-metadata', cat: 'pdf', name: 'تعديل بيانات PDF', action: 'احفظ',
    desc: 'يغيّر العنوان والمؤلف والموضوع والكلمات المفتاحية.',
    kw: 'بيانات وصفية pdf metadata عنوان مؤلف',
    fields: [PDF('file', 'ملف PDF'), TXT('title', 'العنوان', ''), TXT('author', 'المؤلف', ''), TXT('subject', 'الموضوع', ''), TXT('keywords', 'كلمات مفتاحية', '')],
    run: function (v) {
      var L = lib();
      if (!String(v.title || '').trim() && !String(v.author || '').trim() && !String(v.subject || '').trim() && !String(v.keywords || '').trim()) return { error: 'اكتب قيمة واحدة على الأقل (العنوان مثلًا).' };
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          if (v.title) doc.setTitle(v.title);
          if (v.author) doc.setAuthor(v.author);
          if (v.subject) doc.setSubject(v.subject);
          if (v.keywords) doc.setKeywords(String(v.keywords).split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean));
          doc.setModificationDate(new Date());
          return doc.save().then(function (b) { return outBlob(b, 'metadata.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-insert-blank', cat: 'pdf',name: 'إدراج صفحة فاضية بـPDF', action: 'ضيف',
    desc: 'يحط صفحة فاضية قبل أو بعد صفحة تحددها.',
    kw: 'صفحة فاضية pdf اضافة',
    fields: [PDF('file', 'ملف PDF'), NUM('after', 'بعد صفحة رقم', 1, 1, 500), SEL('where', 'المكان', [['after', 'بعدها'], ['before', 'قبلها']], 'after')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          var n = doc.getPageCount(), at = Math.min(Math.max(1, Number(v.after) || 1), n);
          var idx = v.where === 'before' ? at - 1 : at;
          doc.insertPage(Math.min(idx, n), [595.28, 841.89]);
          return doc.save().then(function (b) { return outBlob(b, 'blank.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-reorder', cat: 'pdf', name: 'ترتيب صفحات PDF', action: 'رتّب',
    desc: 'يعيد ترتيب الصفحات بالترتيب اللي تكتبه، زي 3,1,2.',
    kw: 'ترتيب صفحات pdf reorder',
    fields: [PDF('file', 'ملف PDF'), TXT('order', 'الترتيب (أرقام الصفحات)', '1,2,3')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (src) {
          var n = src.getPageCount();
          var order = String(v.order || '').split(/[,\s]+/).map(function (x) { return parseInt(x, 10); })
            .filter(function (x) { return x >= 1 && x <= n; }).map(function (x) { return x - 1; });
          if (!order.length) return { error: 'الترتيب مش مفهوم.' };
          return L.PDFDocument.create().then(function (doc) {
            return doc.copyPages(src, order).then(function (pages) {
              pages.forEach(function (p) { doc.addPage(p); });
              return doc.save().then(function (b) { return outBlob(b, 'reordered.pdf'); });
            });
          });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-crop', cat: 'pdf', name: 'قص هوامش PDF', action: 'اقصص',
    desc: 'يشيل هوامش بمقاس تحدده من كل صفحة.',
    kw: 'هوامش pdf قص crop',
    fields: [PDF('file', 'ملف PDF'), NUM('top', 'من فوق (نقطة)', 0, 0), NUM('right', 'من اليمين', 0, 0), NUM('bottom', 'من تحت', 0, 0), NUM('left', 'من الشمال', 0, 0)],
    run: function (v) {
      var L = lib();
      if (!(Number(v.top) || 0) && !(Number(v.bottom) || 0) && !(Number(v.left) || 0) && !(Number(v.right) || 0)) return { error: 'حدّد هامش واحد على الأقل (مثال: ٢٠ نقطة من كل ناحية).' };
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          doc.getPages().forEach(function (p) {
            var b = p.getMediaBox();
            var x = b.x + (Number(v.left) || 0), y = b.y + (Number(v.bottom) || 0);
            var w = b.width - (Number(v.left) || 0) - (Number(v.right) || 0);
            var h = b.height - (Number(v.top) || 0) - (Number(v.bottom) || 0);
            if (w > 20 && h > 20) p.setCropBox(x, y, w, h);
          });
          return doc.save().then(function (b2) { return outBlob(b2, 'cropped.pdf'); });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-fit-a4', cat: 'pdf', name: 'تحويل لمقاس A4', action: 'حوّل',
    desc: 'يظبط كل الصفحات على مقاس A4 (رأسي أو أفقي) مع الحفاظ على التناسب.',
    kw: 'a4 مقاس pdf تصغير',
    fields: [PDF('file', 'ملف PDF'), SEL('orient', 'الاتجاه', [['p', 'رأسي'], ['l', 'أفقي']], 'p')],
    run: function (v) {
      var L = lib();
      var W = v.orient === 'l' ? 841.89 : 595.28, H = v.orient === 'l' ? 595.28 : 841.89;
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (src) {
          return L.PDFDocument.create().then(function (doc) {
            return doc.copyPages(src, src.getPageIndices()).then(function (pages) {
              pages.forEach(function (p) {
                var size = p.getSize();
                var k = Math.min(W / size.width, H / size.height);
                p.setSize(W, H);
                p.scaleContent(k, k);
                p.translateContent((W - size.width * k) / 2, (H - size.height * k) / 2);
                doc.addPage(p);
              });
              return doc.save().then(function (b) { return outBlob(b, 'a4.pdf'); });
            });
          });
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  t({
    slug: 'pdf-header-footer', cat: 'pdf', name: 'هيدر وفوتر نصي', action: 'حط',
    desc: 'يكتب نص ثابت فوق وتحت كل صفحة.',
    kw: 'هيدر فوتر pdf راس تذييل',
    fields: [PDF('file', 'ملف PDF'), TXT('header', 'نص فوق', ''), TXT('footer', 'نص تحت', ''), NUM('size', 'حجم الخط', 9, 4, 30)],
    run: function (v) {
      var L = lib();
      if (!String(v.header || '').trim() && !String(v.footer || '').trim()) return { error: 'اكتب نص الهيدر أو الفوتر الأول.' };
      return bytesOf(v.file).then(function (bytes) {
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          return doc.embedFont(L.StandardFonts.Helvetica).then(function (font) {
          var size = Number(v.size) || 9;
          return doc.getPages().reduce(function (chain, p) {
            return chain.then(function () {
              var pw = p.getSize().width, ph = p.getSize().height;
              var steps = Promise.resolve();
              if (v.header) steps = steps.then(function () { return drawAny(L, doc, p, v.header, { size: size, x: 24, y: ph - size - 18, colorHex: '#4d4d4d' }); });
              if (v.footer) steps = steps.then(function () { return drawAny(L, doc, p, v.footer, { size: size, x: 24, y: 18, colorHex: '#4d4d4d' }); });
              return steps;
            });
          }, Promise.resolve()).then(function () {
          return doc.save().then(function (b) { return outBlob(b, 'header-footer.pdf'); });
          });
        });
      });
      });
    },
    tests: [{ kind: 'pdf-browser' }]
  });

  t({
    slug: 'pdf-validate', cat: 'pdf', name: 'فحص سلامة PDF', action: 'افحص',
   desc: 'يتأكد إن ملف PDF سليم ويوريك أي مشكلة في البنية.',
    kw: 'فحص pdf تالف تحقق',
    fields: [PDF('file', 'ملف PDF')],
    run: function (v) {
      var L = lib();
      return bytesOf(v.file).then(function (bytes) {
        var notes = [];
        var head = String.fromCharCode.apply(null, bytes.slice(0, 5));
        if (head !== '%PDF-') notes.push('الملف مش بيبدأ بترويسة PDF قياسية.');
        var tail = '';
        for (var i = Math.max(0, bytes.length - 1024); i < bytes.length; i++) tail += String.fromCharCode(bytes[i]);
        if (tail.indexOf('%%EOF') === -1) notes.push('نهاية الملف (%%EOF) مش موجودة — الملف ممكن يكون ناقص.');
        return L.PDFDocument.load(bytes, { ignoreEncryption: true }).then(function (doc) {
          var pages = doc.getPages().length;
          if (!pages) notes.push('الملف مفيهوش صفحات.');
          var lines = [
            'الحالة: ' + (notes.length ? 'فيه ملاحظات' : 'سليم'),
            'الصفحات: ' + pages,
            'الحجم: ' + (v.file && v.file.size ? (v.file.size / 1024).toFixed(1) + ' ك.ب' : '—'),
            'الترويسة: ' + head
          ].concat(notes.map(function (n) { return 'ملاحظة: ' + n; }));
          return { out: lines.join('\n') };
        }, function (e) {
          return { out: 'الحالة: الملف مش مقروء كـPDF\nالسبب: ' + (e && e.message ? e.message : 'خطأ غير معروف') };
        });
      });
    },
    tests: [{ kind: 'pdf' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/pdf.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
