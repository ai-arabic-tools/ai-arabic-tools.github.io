/* دفعة أدوات: نصوص + بيانات + حسابات */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  /* ---------- نصوص ---------- */
  t({
    slug: 'text-reverse', cat: 'text', name: 'عكس النص', action: 'اعكس',
    desc: 'يقلب ترتيب حروف النص من الآخر للأول.',
    kw: 'عكس نص حروف reverse',
    fields: [TXT('text', 'النص', 'مرحبا بالعالم', 4)],
    run: function (v) { return { out: Array.from(String(v.text || '')).reverse().join('') }; },
    tests: [{ in: { text: 'abc' }, out: 'cba' }, { in: { text: 'مرحبا' }, out: 'ابحرم' }]
  });

  t({
    slug: 'word-frequency', cat: 'text', name: 'تكرار الكلمات', action: 'احسب',
    desc: 'يعدّ كل كلمة في النص ويرتبها من الأكثر تكرارًا.',
    kw: 'تكرار كلمات احصاء',
    fields: [TXT('text', 'النص', 'أنا أحب القهوة وأحب الشاي وأحب العمل', 6), NUM('min', 'أقل تكرار يظهر', 1, 1, 100)],
    run: function (v) {
      var words = String(v.text || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
      var m = {};
      words.forEach(function (w) { m[w] = (m[w] || 0) + 1; });
      var out = Object.keys(m).map(function (w) { return [w, m[w]]; })
        .filter(function (x) { return x[1] >= (Number(v.min) || 1); })
        .sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0], 'ar'); })
        .map(function (x) { return x[0] + ': ' + x[1]; });
      return { out: out.join('\n') || 'مفيش كلمات.', msg: words.length + ' كلمة' };
    },
    tests: [{ in: { text: 'a b a', min: 1 }, has: 'a: 2' }]
  });

  t({
    slug: 'char-frequency', cat: 'text', name: 'تكرار الحروف', action: 'احسب',
    desc: 'يعدّ كل حرف في النص ويرتبه من الأكثر تكرارًا.',
    kw: 'تكرار حروف احصاء',
    fields: [TXT('text', 'النص', 'القهوة العربية', 4), { k: 'spaces', type: 'checkbox', label: 'احسب المسافات كمان', value: false }],
    run: function (v) {
      var chars = Array.from(String(v.text || '')), m = {};
      chars.forEach(function (c) {
        if (!v.spaces && /\s/.test(c)) return;
        m[c] = (m[c] || 0) + 1;
      });
      var out = Object.keys(m).map(function (c) { return [c, m[c]]; })
        .sort(function (a, b) { return b[1] - a[1]; })
        .map(function (x) { return (x[0] === ' ' ? '␠' : x[0]) + ': ' + x[1]; });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'aab', spaces: false }, has: 'a: 2' }]
  });

  t({
    slug: 'text-wrap', cat: 'text', name: 'تقسيم النص لعرض ثابت', action: 'قسّم',
    desc: 'يكسر النص لأسطر بعرض حروف محدد من غير ما يقطع الكلمة.',
    kw: 'تقسيم نص عرض اسطر wrap',
    fields: [TXT('text', 'النص', 'هذا نص طويل عشان نشوف كيف يتقسم على أسطر بعرض محدد', 4), NUM('width', 'عرض السطر (حرف)', 40, 5, 200)],
    run: function (v) {
      var w = Math.max(5, Number(v.width) || 40);
      var words = String(v.text || '').split(/\s+/).filter(Boolean), out = [], cur = '';
      words.forEach(function (word) {
        if (!cur.length) { cur = word; return; }
        if ((cur + ' ' + word).length <= w) cur += ' ' + word;
        else { out.push(cur); cur = word; }
      });
      if (cur) out.push(cur);
      return { out: out.join('\n'), msg: out.length + ' سطر' };
    },
    tests: [{ in: { text: 'one two three four', width: 7 }, out: 'one two\nthree\nfour' }]
  });

  t({
    slug: 'remove-diacritics', cat: 'text', name: 'شيل التشكيل', action: 'شيل',
    desc: 'يشيل التشكيل (الحركات) من النص العربي.',
    kw: 'تشكيل حركات عربي ازالة',
    fields: [TXT('text', 'النص', 'مُحَمَّدٌ رَسُولُ اللَّهِ', 4)],
    run: function (v) {
      return { out: String(v.text || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') };
    },
    tests: [{ in: { text: 'مُحَمَّد' }, out: 'محمد' }]
  });

  t({
    slug: 'text-to-html-list', cat: 'text', name: 'سطور ← قائمة HTML', action: 'حوّل',
    desc: 'يحوّل كل سطر لعنصر <li> جوه قائمة مرتبة أو غير مرتبة.',
    kw: 'html قائمة li سطور',
    fields: [TXT('text', 'السطور', 'بند أول\nبند تاني\nبند تالت', 6), SEL('type', 'النوع', [['ul', 'غير مرتبة ul'], ['ol', 'مرتبة ol']], 'ul')],
    run: function (v) {
      var tag = v.type === 'ol' ? 'ol' : 'ul';
      var items = lines(v.text).filter(function (l) { return l.trim(); })
        .map(function (l) { return '  <li>' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</li>'; });
      return { out: '<' + tag + '>\n' + items.join('\n') + '\n</' + tag + '>', lang: 'html' };
    },
    tests: [{ in: { text: 'a\nb', type: 'ul' }, out: '<ul>\n  <li>a</li>\n  <li>b</li>\n</ul>' }]
  });

  t({
    slug: 'csv-to-markdown-table', cat: 'data', name: 'CSV ← جدول Markdown', action: 'حوّل',
    desc: 'يحوّل CSV لجدول Markdown جاهز للصق في README.',
    kw: 'markdown جدول csv تحويل',
    fields: [TXT('text', 'CSV', 'الاسم,المدينة\nأسامة,القاهرة\nسارة,دبي', 6)],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var head = rows[0], body = rows.slice(1);
      var out = ['| ' + head.join(' | ') + ' |', '| ' + head.map(function () { return '---'; }).join(' | ') + ' |']
        .concat(body.map(function (r) { return '| ' + r.join(' | ') + ' |'; }));
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a,b\n1,2' }, has: '| a | b |' }]
  });

  t({
    slug: 'censor-words', cat: 'text', name: 'حجب كلمات', action: 'احجب',
    desc: 'يستبدل كلمات معيّنة في النص بنجوم.',
    kw: 'حجب كلمات نجمة حساسة',
    fields: [TXT('text', 'النص', 'الكلام ده فيه كلمة سرية وكلمة تانية', 4), TXT('words', 'الكلمات (افصل بفاصلة)', 'سرية,تانية'), TXT('mask', 'البديل', '***')],
    run: function (v) {
      var out = String(v.text || '');
      String(v.words || '').split(/[,،\n]/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (w) {
        out = out.split(w).join(v.mask || '***');
      });
      return { out: out };
    },
    tests: [{ in: { text: 'a secret b', words: 'secret', mask: '###' }, out: 'a ### b' }]
  });

  t({
    slug: 'text-chunks', cat: 'text', name: 'تقسيم النص لأجزاء', action: 'قسّم',
    desc: 'يقسّم النص لأجزاء بعدد حروف محدد لكل جزء.',
    kw: 'تقسيم اجزاء chunks',
    fields: [TXT('text', 'النص', 'ABCDEFGHIJ', 4), NUM('size', 'حجم الجزء (حرف)', 3, 1, 5000), { k: 'num', type: 'checkbox', label: 'رقّم الأجزاء', value: true }],
    run: function (v) {
      var s = String(v.text || ''), n = Math.max(1, Number(v.size) || 3), out = [];
      for (var i = 0; i < s.length; i += n) out.push((v.num ? (out.length + 1) + '. ' : '') + s.slice(i, i + n));
      return { out: out.join('\n'), msg: out.length + ' جزء' };
    },
    tests: [{ in: { text: 'ABCDEFG', size: 3, num: false }, out: 'ABC\nDEF\nG' }]
  });

  t({
    slug: 'longest-line', cat: 'text', name: 'أطول سطر', action: 'اعرض',
    desc: 'يطلع أطول سطر في النص ورقمه وطوله.',
    kw: 'اطول سطر طول',
    fields: [TXT('text', 'النص', 'سطر قصير\nسطر أطول شوية\nسطر قصير تاني', 6)],
    run: function (v) {
      var ls = lines(v.text), best = '', idx = 0;
      ls.forEach(function (l, i) { if (l.length > best.length) { best = l; idx = i; } });
      return { out: 'السطر رقم: ' + (idx + 1) + '\nالطول: ' + best.length + ' حرف\n\n' + best };
    },
    tests: [{ in: { text: 'a\nbbb\ncc' }, has: 'الطول: 3' }]
  });

  t({
    slug: 'remove-punctuation', cat: 'text', name: 'شيل علامات الترقيم', action: 'شيل',
    desc: 'يشيل النقط والفواصل وعلامات الترقيم من النص.',
    kw: 'ترقيم علامات ازالة',
    fields: [TXT('text', 'النص', 'مرحبا، كيف حالك؟ أنا بخير!', 4)],
    run: function (v) {
      return { out: String(v.text || '').replace(/[.,!?;:،؛؟«»"'()\[\]{}<>\/\\|@#$%^&*_+=~`-]/g, '') };
    },
    tests: [{ in: { text: 'a, b! c?' }, out: 'a b c' }]
  });

  t({
    slug: 'arabic-numerals', cat: 'text',name: 'تحويل الأرقام الهندية واللاتينية', action: 'حوّل',
    desc: 'يحوّل بين الأرقام الهندية (١٢٣) والأرقام اللاتينية (123).',
    kw: 'ارقام عربية هندية تحويل',
    fields: [TXT('text', 'النص', 'السنة ٢٠٢٦ والعدد ١٥', 4), SEL('dir', 'الاتجاه', [['to-latin', 'عربية ← لاتينية'], ['to-arabic', 'لاتينية ← عربية']], 'to-latin')],
    run: function (v) {
      var s = String(v.text || '');
      var out = Array.from(s).map(function (c) {
        var ai = AR_DIGITS.indexOf(c);
        if (v.dir === 'to-arabic') {
          if (/[0-9]/.test(c)) return AR_DIGITS[Number(c)];
          return c;
        }
        return ai >= 0 ? String(ai) : c;
      }).join('');
      return { out: out };
    },
    tests: [{ in: { text: '٢٠٢٦', dir: 'to-latin' }, out: '2026' }, { in: { text: '2026', dir: 'to-arabic' }, out: '٢٠٢٦' }]
  });

  t({
    slug: 'text-repeat', cat: 'text', name: 'تكرار النص', action: 'كرّر',
    desc: 'يكرّر النص عدد مرات تختاره، بفاصل أو من غير.',
    kw: 'تكرار نص repeat',
    fields: [TXT('text', 'النص', 'مرحبا'), NUM('times', 'عدد المرات', 3, 1, 1000), TXT('sep', 'الفاصل', ' ')],
    run: function (v) {
      var n = Math.max(1, Math.min(1000, Number(v.times) || 1)), arr = [];
      for (var i = 0; i < n; i++) arr.push(String(v.text || ''));
      return { out: arr.join(v.sep == null ? ' ' : v.sep) };
    },
    tests: [{ in: { text: 'ab', times: 2, sep: '-' }, out: 'ab-ab' }]
  });

  t({
    slug: 'justify-text', cat: 'text', name: 'تنسيق النص بعرض ثابت', action: 'نسّق',
   desc: 'يضبط عرض النص بمسافات أو يوزع المسافات في سطور ثابتة العرض.',
    kw: 'تنسيق عرض ثابت pad justify',
    fields: [TXT('text', 'النص', 'الاسم: أسامة\nالمدينة: القاهرة\nالعمل: مطوّر', 6), NUM('width', 'العرض', 30, 5, 200), SEL('align', 'المحاذاة', [['left', 'شمال'], ['right', 'يمين'], ['center', 'نص']], 'left')],
    run: function (v) {
      var w = Math.max(5, Number(v.width) || 30);
      var out = lines(v.text).map(function (l) {
        var pad = Math.max(0, w - l.length);
        if (v.align === 'right') return ' '.repeat(pad) + l;
        if (v.align === 'center') return ' '.repeat(Math.floor(pad / 2)) + l;
        return l + ' '.repeat(pad);
      });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'ab', width: 5, align: 'left' }, out: 'ab   ' }]
  });

  t({
    slug: 'sentence-splitter', cat: 'text', name: 'تقسيم الجمل', action: 'قسّم',
    desc: 'يفصل النص لجمل، كل جملة في سطر.',
    kw: 'جمل تقسيم فصل',
    fields: [TXT('text', 'النص', 'أول جملة. تاني جملة! تالت جملة؟', 6)],
    run: function (v) {
      var parts = String(v.text || '').split(/(?<=[.!?؟])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
      return { out: parts.join('\n'), msg: parts.length + ' جملة' };
    },
    tests: [{ in: { text: 'One. Two! Three?' }, out: 'One.\nTwo!\nThree?' }]
  });

  t({
    slug: 'lines-to-json', cat: 'data',name: 'تحويل سطور لـJSON', action: 'حوّل',
    desc: 'يحوّل كل سطر لعنصر نصي في مصفوفة JSON، مع خيار تجاهل السطور الفاضية وشيل الفراغات.',
    kw: 'json مصفوفة سطور تحويل',
    fields: [TXT('text', 'السطور', 'تفاح\nموز\nعنب', 6), { k: 'trim', type: 'checkbox', label: 'شيل الفراغات', value: true }, { k: 'dropEmpty', type: 'checkbox', label: 'استبعد السطور الفاضية', value: true }],
    run: function (v) {
      var arr = lines(v.text).map(function (l) { return v.trim ? l.trim() : l; }).filter(function (l) { return !v.dropEmpty || l.length; });
      return { out: JSON.stringify(arr, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: 'a\nb', trim: true, dropEmpty: true }, out: '[\n  "a",\n  "b"\n]' }]
  });

  t({
    slug: 'text-truncate', cat: 'text', name: 'قص النص', action: 'اقصص',
    desc: 'يقص النص لعدد حروف محدد ويضيف علامة في الآخر.',
    kw: 'قص نص اختصار truncate',
    fields: [TXT('text', 'النص', 'هذا نص طويل عايزين نقصه عند حد معين', 4), NUM('max', 'أقصى عدد حروف', 20, 1, 10000), TXT('ellipsis', 'علامة الآخر', '…')],
    run: function (v) {
      var s = Array.from(String(v.text || '')), max = Math.max(1, Number(v.max) || 20);
      return { out: s.length <= max ? s.join('') : s.slice(0, max).join('') + (v.ellipsis == null ? '…' : v.ellipsis) };
    },
    tests: [{ in: { text: 'abcdefghij', max: 4, ellipsis: '...' }, out: 'abcd...' }]
  });

  /* ---------- بيانات ---------- */
  function deepMerge(a, b) {
    if (Array.isArray(a) || Array.isArray(b)) return b === undefined ? a : b;
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      var out = {};
      Object.keys(a).forEach(function (k) { out[k] = a[k]; });
      Object.keys(b).forEach(function (k) { out[k] = k in out ? deepMerge(out[k], b[k]) : b[k]; });
      return out;
    }
    return b === undefined ? a : b;
  }
  t({
    slug: 'json-merge', cat: 'data', name: 'دمج JSON', action: 'ادمج',
    desc: 'يدمج كائنين JSON في واحد، والمفاتيح المتكررة بتتجمع.',
    kw: 'دمج json merge',
    fields: [TXT('a', 'الأول', '{"name":"أسامة","city":"القاهرة"}', 5), TXT('b', 'التاني', '{"city":"دبي","age":22}', 5)],
    run: function (v) {
      var a, b;
      try { a = JSON.parse(v.a || '{}'); b = JSON.parse(v.b || '{}'); }
      catch (e) { return { error: 'في JSON مش صالح: ' + e.message }; }
      return { out: JSON.stringify(deepMerge(a, b), null, 2), lang: 'json' };
    },
    tests: [{ in: { a: '{"x":1,"y":2}', b: '{"y":3}' }, has: '"y": 3' }]
  });

  t({
    slug: 'json-keys', cat: 'data', name: 'مفاتيح JSON', action: 'استخرج',
    desc: 'يسرد كل المفاتيح في الـJSON بمساراتها.',
    kw: 'json مفاتيح keys مسارات',
    fields: [TXT('text', 'JSON', '{"a":1,"b":{"c":2,"d":[{"e":3}]}}', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || 'null'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var out = [];
      (function walk(node, path) {
        if (Array.isArray(node)) { node.forEach(function (x, i) { walk(x, path + '[' + i + ']'); }); return; }
        if (node && typeof node === 'object') {
          Object.keys(node).forEach(function (k) {
            var p = path ? path + '.' + k : k;
            out.push(p);
            walk(node[k], p);
          });
        }
      })(data, '');
      return { out: out.join('\n') || 'مفيش مفاتيح.', msg: out.length + ' مفتاح' };
    },
    tests: [{ in: { text: '{"a":1,"b":{"c":2}}' }, has: 'b.c' }]
  });

  t({
    slug: 'json-to-env', cat: 'data', name: 'JSON ← متغيّرات بيئة', action: 'حوّل',
    desc: 'يحوّل JSON مسطّح لأسطر KEY=value.',
    kw: 'env متغيرات بيئة json',
    fields: [TXT('text', 'JSON', '{"API_URL":"https://example.com","PORT":8080}', 5), TXT('prefix', 'بادئة (اختياري)', ''), { k: 'upper', type: 'checkbox', label: 'المفاتيح بحروف كبيرة', value: true }],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var out = [];
      (function flat(node, path) {
        Object.keys(node).forEach(function (k) {
          var p = path ? path + '_' + k : k;
          var val = node[k];
          if (val && typeof val === 'object') { flat(val, p); return; }
          var key = (v.prefix || '') + p;
          if (v.upper) key = key.toUpperCase();
          out.push(key + '=' + String(val));
        });
      })(data, '');
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '{"a":"1","b":2}', prefix: '', upper: true }, out: 'A=1\nB=2' }]
  });

  t({
    slug: 'env-to-json', cat: 'data', name: 'متغيّرات بيئة ← JSON', action: 'حوّل',
    desc: 'يحوّل أسطر KEY=value لكائن JSON.',
    kw: 'env json تحويل',
    fields: [TXT('text', 'الأسطر', 'API_URL=https://example.com\nPORT=8080', 6)],
    run: function (v) {
      var obj = {};
      lines(v.text).forEach(function (l) {
        var s = l.trim();
        if (!s || s[0] === '#') return;
        var i = s.indexOf('=');
        if (i < 0) return;
        var k = s.slice(0, i).trim(), val = s.slice(i + 1).trim().replace(/^["']|["']$/g, '');
        obj[k] = val;
      });
      return { out: JSON.stringify(obj, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: 'A=1\nB=2' }, has: '"A": "1"' }]
  });

  t({
    slug: 'csv-transpose', cat: 'data', name: 'قلب جدول CSV', action: 'اقلب',
    desc: 'يقلب الصفوف أعمدة والأعمدة صفوف.',
    kw: 'csv قلب تبديل transpose',
    fields: [TXT('text', 'CSV', 'a,b,c\n1,2,3', 6)],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var cols = Math.max.apply(null, rows.map(function (r) { return r.length; })), out = [];
      for (var c = 0; c < cols; c++) out.push(rows.map(function (r) { return r[c] == null ? '' : r[c]; }).join(','));
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a,b\n1,2' }, out: 'a,1\nb,2' }]
  });

  t({
    slug: 'csv-sort', cat: 'data', name: 'ترتيب CSV', action: 'رتّب',
    desc: 'يرتب صفوف CSV حسب عمود تحدده، تصاعدي أو تنازلي.',
    kw: 'csv ترتيب sort عمود',
    fields: [TXT('text', 'CSV', 'الاسم,العمر\nسارة,30\nأسامة,22\nمنى,27', 6), NUM('col', 'رقم العمود (يبدأ من 1)', 2, 1, 50), SEL('dir', 'الاتجاه', [['asc', 'تصاعدي'], ['desc', 'تنازلي']], 'asc'), { k: 'header', type: 'checkbox', label: 'فيه صف عناوين', value: true }],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var head = v.header ? rows.shift() : null, ci = Math.max(0, (Number(v.col) || 1) - 1);
      rows.sort(function (a, b) {
        var x = a[ci] == null ? '' : a[ci], y = b[ci] == null ? '' : b[ci];
        var nx = parseFloat(x), ny = parseFloat(y);
        var cmp = (!isNaN(nx) && !isNaN(ny)) ? nx - ny : String(x).localeCompare(String(y), 'ar');
        return v.dir === 'desc' ? -cmp : cmp;
      });
      var out = (head ? [head.join(',')] : []).concat(rows.map(function (r) { return r.join(','); }));
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'n\n3\n1\n2', col: 1, dir: 'asc', header: true }, out: 'n\n1\n2\n3' }]
  });

  t({
    slug: 'csv-column', cat: 'data', name: 'استخراج عمود من CSV', action: 'استخرج',
    desc: 'يطلع عمود واحد من الجدول كقايمة.',
    kw: 'csv عمود استخراج column',
    fields: [TXT('text', 'CSV', 'الاسم,المدينة\nأسامة,القاهرة\nسارة,دبي', 6), NUM('col', 'رقم العمود (يبدأ من 1)', 1, 1, 50), { k: 'header', type: 'checkbox', label: 'فيه صف عناوين', value: true }],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (v.header) rows.shift();
      var ci = Math.max(0, (Number(v.col) || 1) - 1);
      return { out: rows.map(function (r) { return r[ci] == null ? '' : r[ci]; }).join('\n') };
    },
    tests: [{ in: { text: 'a,b\n1,2\n3,4', col: 2, header: true }, out: '2\n4' }]
  });

  function toYaml(obj, indent) {
    indent = indent || 0;
    var pad = '  '.repeat(indent), out = [];
    if (Array.isArray(obj)) {
      obj.forEach(function (v) {
        if (v && typeof v === 'object') out.push(pad + '- ' + toYaml(v, indent + 1).replace(/^\s+/, ''));
        else out.push(pad + '- ' + String(v));
      });
    } else if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(function (k) {
        var v = obj[k];
        if (v && typeof v === 'object') out.push(pad + k + ':\n' + toYaml(v, indent + 1));
        else out.push(pad + k + ': ' + String(v));
      });
    } else out.push(pad + String(obj));
    return out.join('\n');
  }
  t({
    slug: 'json-to-yaml', cat: 'data', name: 'JSON ← YAML', action: 'حوّل',
    desc: 'يحوّل JSON لـYAML بسيط بدون مكتبات.',
    kw: 'json yaml تحويل',
    fields: [TXT('text', 'JSON', '{"name":"أسامة","skills":["js","css"],"meta":{"age":22}}', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      return { out: toYaml(data, 0) };
    },
    tests: [{ in: { text: '{"a":1}' }, out: 'a: 1' }]
  });

  t({
    slug: 'markdown-table-to-csv', cat: 'data', name: 'جدول Markdown ← CSV', action: 'حوّل',
    desc: 'يحوّل جدول Markdown لـCSV.',
    kw: 'markdown جدول csv تحويل',
    fields: [TXT('text', 'الجدول', '| الاسم | المدينة |\n| --- | --- |\n| أسامة | القاهرة |', 6)],
    run: function (v) {
      var rows = lines(v.text).map(function (l) { return l.trim(); })
        .filter(function (l) { return l.indexOf('|') === 0 && !/^\|[\s:|-]+\|$/.test(l); })
        .map(function (l) { return l.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); });
      if (!rows.length) return { error: 'مفيش جدول مفهوم.' };
      return { out: rows.map(function (r) { return r.join(','); }).join('\n') };
    },
    tests: [{ in: { text: '| a | b |\n| --- | --- |\n| 1 | 2 |' }, out: 'a,b\n1,2' }]
  });

  /* ---------- حسابات وأدوات ---------- */
  t({
    slug: 'password-strength', cat: 'utilities', name: 'قوة كلمة السر', action: 'احسب',
    desc: 'يقدّر قوة كلمة السر ووقت كسرها التقريبي.',
    kw: 'قوة كلمة سر باسورد امان',
    fields: [{ k: 'pw', type: 'text', label: 'كلمة السر', value: 'Tr0ub4dor&3' }],
    run: function (v) {
      var pw = String(v.pw || '');
      if (!pw) return { error: 'اكتب كلمة السر.' };
      var pool = 0;
      if (/[a-z]/.test(pw)) pool += 26;
      if (/[A-Z]/.test(pw)) pool += 26;
      if (/[0-9]/.test(pw)) pool += 10;
      if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
      var bits = Math.round(pw.length * Math.log2(pool || 1));
      var level = bits < 40 ? 'ضعيفة' : bits < 60 ? 'متوسطة' : bits < 80 ? 'قوية' : 'قوية جدًا';
      var guesses = Math.pow(2, bits - 1);
      var perSec = 1e10;
      var secs = guesses / perSec;
      var time = secs < 60 ? Math.round(secs) + ' ثانية'
        : secs < 3600 ? Math.round(secs / 60) + ' دقيقة'
        : secs < 86400 ? Math.round(secs / 3600) + ' ساعة'
        : secs < 31536000 ? Math.round(secs / 86400) + ' يوم'
        : secs < 3.15e9 ? Math.round(secs / 31536000) + ' سنة'
        : 'ملايين السنين';
      return { out: 'الطول: ' + pw.length + '\nحجم الأبجدية: ' + pool + ' حرف\nالعشوائية: ' + bits + ' بِت\nالتقييم: ' + level + '\nوقت الكسر التقريبي (١٠ مليار محاولة/ث): ' + time };
    },
    tests: [{ in: { pw: 'abc123' }, has: 'التقييم' }]
  });

  t({
    slug: 'color-contrast', cat: 'utilities', name: 'تباين الألوان WCAG', action: 'احسب',
    desc: 'يحسب نسبة التباين بين لونين ويقول تعدّي معايير WCAG ولا لأ.',
    kw: 'تباين الوان wcag وصول',
    fields: [TXT('fg', 'لون النص', '#ffffff'), TXT('bg', 'لون الخلفية', '#1f5fd6')],
    run: function (v) {
      function lum(hex) {
        var h = String(hex).replace('#', '');
        if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
        var rgb = [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; })
          .map(function (c) { return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
        return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      }
      var l1 = lum(v.fg), l2 = lum(v.bg);
      var ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      var r = Math.round(ratio * 100) / 100;
      return {
        out: 'نسبة التباين: ' + r + ':1\n\n' +
          'نص عادي AA (4.5): ' + (r >= 4.5 ? '✅ يعدّي' : '❌ مبيعدّيش') + '\n' +
          'نص كبير AA (3): ' + (r >= 3 ? '✅ يعدّي' : '❌ مبيعدّيش') + '\n' +
          'نص عادي AAA (7): ' + (r >= 7 ? '✅ يعدّي' : '❌ مبيعدّيش')
      };
    },
    tests: [{ in: { fg: '#000000', bg: '#ffffff' }, has: '21:1' }]
  });

  t({
    slug: 'color-convert', cat: 'utilities', name: 'تحويل صيغة لون', action: 'حوّل',
    desc: 'يحوّل بين HEX وRGB وHSL.',
    kw: 'لون hex rgb hsl تحويل',
    fields: [TXT('color', 'اللون (hex أو rgb)', '#1f5fd6')],
    run: function (v) {
      var s = String(v.color || '').trim(), r, gg, b;
      var m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (m) {
        var h = m[1];
        if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
        r = parseInt(h.slice(0, 2), 16); gg = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
      } else {
        var m2 = s.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
        if (!m2) return { error: 'الصيغة مش مفهومة. جرّب #1f5fd6 أو 31,95,214' };
        r = +m2[1]; gg = +m2[2]; b = +m2[3];
      }
      var rf = r / 255, gf = gg / 255, bf = b / 255;
      var max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf), l = (max + min) / 2, hh = 0, sat = 0;
      if (max !== min) {
        var d = max - min;
        sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === rf) hh = ((gf - bf) / d + (gf < bf ? 6 : 0));
        else if (max === gf) hh = (bf - rf) / d + 2;
        else hh = (rf - gf) / d + 4;
        hh /= 6;
      }
      var hex = '#' + [r, gg, b].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      return { out: 'HEX: ' + hex + '\nRGB: rgb(' + r + ', ' + gg + ', ' + b + ')\nHSL: hsl(' + Math.round(hh * 360) + ', ' + Math.round(sat * 100) + '%, ' + Math.round(l * 100) + '%)' };
    },
    tests: [{ in: { color: '#ff0000' }, has: 'rgb(255, 0, 0)' }]
  });

  t({
    slug: 'px-rem', cat: 'utilities', name: 'تحويل px وrem', action: 'حوّل',
    desc: 'يحوّل بين البكسل والـrem حسب حجم خط الجذر.',
    kw: 'px rem تحويل css',
    fields: [NUM('value', 'القيمة', 16, 0, 100000), SEL('dir', 'الاتجاه', [['px2rem', 'px ← rem'], ['rem2px', 'rem ← px']], 'px2rem'), NUM('base', 'حجم الجذر (px)', 16, 1, 100)],
    run: function (v) {
      var base = Number(v.base) || 16, val = Number(v.value) || 0;
      var res = v.dir === 'px2rem' ? val / base : val * base;
      return { out: v.dir === 'px2rem' ? (Math.round(res * 1000) / 1000) + 'rem' : (Math.round(res * 1000) / 1000) + 'px' };
    },
    tests: [{ in: { value: 32, dir: 'px2rem', base: 16 }, out: '2rem' }]
  });

  t({
    slug: 'bytes-format', cat: 'utilities', name: 'تحويل وحدات البيانات', action: 'حوّل',
    desc: 'يحوّل البايت لوحدة مقروءة أو العكس.',
    kw: 'بايت كيلو ميجا تحويل bytes',
    fields: [NUM('value', 'القيمة', 1500000, 0, 1e15), SEL('unit', 'الوحدة', [['B', 'بايت'], ['KB', 'كيلوبايت'], ['MB', 'ميجابايت'], ['GB', 'جيجابايت']], 'B')],
    run: function (v) {
      var mult = { B: 1, KB: 1024, MB: 1024 * 1024, GB: 1024 * 1024 * 1024 }[v.unit] || 1;
      var bytes = (Number(v.value) || 0) * mult;
      var units = ['بايت', 'ك.ب', 'م.ب', 'ج.ب', 'ت.ب'], i = 0, n = bytes;
      while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
      return { out: Math.round(n * 100) / 100 + ' ' + units[i] + '\n(' + Math.round(bytes) + ' بايت)' };
    },
    tests: [{ in: { value: 1, unit: 'MB' }, has: '1048576' }]
  });

  t({
    slug: 'basic-auth', cat: 'developer', name: 'هيدر Basic Auth', action: 'ولّد',
    desc: 'يولّد هيدر Authorization: Basic من اسم مستخدم وكلمة سر.',
    kw: 'basic auth هيدر authorization',
    fields: [TXT('user', 'اسم المستخدم', 'admin'), TXT('pass', 'كلمة السر', 'secret')],
    run: function (v) {
      var raw = String(v.user || '') + ':' + String(v.pass || '');
      var b64 = g.btoa ? g.btoa(unescape(encodeURIComponent(raw))) : Buffer.from(raw, 'utf8').toString('base64');
      return { out: 'Authorization: Basic ' + b64 };
    },
    tests: [{ in: { user: 'a', pass: 'b' }, out: 'Authorization: Basic YTpi' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch3.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
