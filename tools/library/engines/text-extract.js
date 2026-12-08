/* أدوات الاستخراج والعدّ — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };
  function uniq(arr) { var s = {}; return arr.filter(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function list(arr, label) { return { out: uniq(arr).join('\n'), msg: uniq(arr).length + ' ' + label }; }

  t({
    slug: 'extract-urls', cat: 'text', name: 'استخراج الروابط', action: 'استخرج',
    desc: 'يسحب كل اللينكات من النص، مع خيار إزالة التكرار.',
    kw: 'استخراج روابط url links',
    fields: [TA('input', 'النص', 'شوف https://example.com و http://test.org/a?b=1')],
    run: function (v) { return list(String(v.input).match(/https?:\/\/[^\s<>"'()\]]+/g) || [], 'لينك'); },
    tests: [{ in: { input: 'x https://a.com y' }, out: 'https://a.com' }]
  });

  t({
    slug: 'extract-emails', cat: 'text', name: 'استخراج الإيميلات', action: 'استخرج',
    desc: 'يلاقي كل عناوين الإيميل في النص.',
    kw: 'استخراج ايميل email',
    fields: [TA('input', 'النص', 'راسلني على a.b@example.com')],
    run: function (v) { return list(String(v.input).match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [], 'إيميل'); },
    tests: [{ in: { input: 'a.b@example.com و c@d.io' }, out: 'a.b@example.com\nc@d.io' }]
  });

  t({
    slug: 'extract-hashtags', cat: 'text', name: 'استخراج الهاشتاجات', action: 'استخرج',
    desc: 'يجمع كل #هاشتاج من البوست.',
    kw: 'هاشتاج hashtag استخراج',
    fields: [TA('input', 'النص', 'بوست عن #تسويق و #ذكاء_اصطناعي')],
    run: function (v) { return list(String(v.input).match(/#[\p{L}\p{N}_]+/gu) || [], 'هاشتاج'); },
    tests: [{ in: { input: '#a #b #a' }, out: '#a\n#b' }]
  });

  t({
    slug: 'extract-mentions', cat: 'text', name: 'استخراج المنشن', action: 'استخرج',
    desc: 'يجمع كل @منشن من النص.',
    kw: 'منشن mention استخراج',
    fields: [TA('input', 'النص', 'شكرًا @ahmed و @mona')],
    run: function (v) { return list(String(v.input).match(/@[A-Za-z0-9_.\p{L}]+/gu) || [], 'منشن'); },
    tests: [{ in: { input: '@a و @b' }, out: '@a\n@b' }]
  });

  t({
    slug: 'extract-numbers', cat: 'text', name: 'استخراج الأرقام', action: 'استخرج',
    desc: 'يسحب كل الأرقام من النص، مع جمع الإجمالي.',
    kw: 'استخراج أرقام numbers مجموع',
    fields: [TA('input', 'النص', 'الفاتورة ١٢٠ جنيه و ٣٥ دولار')],
    run: function (v) {
      var s = String(v.input).replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); });
      var nums = s.match(/-?\d+(?:[.,]\d+)?/g) || [];
      var clean = nums.map(function (n) { return Number(n.replace(',', '.')); }).filter(function (n) { return isFinite(n); });
      var sum = clean.reduce(function (a, b) { return a + b; }, 0);
      return { out: nums.join('\n'), msg: nums.length + ' رقم، المجموع ' + (Math.round(sum * 100) / 100) + '.' };
    },
    tests: [{ in: { input: '١٢ و 35' }, has: '35' }]
  });

  t({
    slug: 'word-counter', cat: 'text', name: 'عداد الكلمات', action: 'عدّ',
    desc: 'يعدّ الكلمات والحروف والأسطر وزمن القراءة التقريبي.',
    kw: 'عدد كلمات حروف count',
    fields: [TA('input', 'النص', 'اكتب أو الصق النص هنا…')],
    run: function (v) {
      var s = String(v.input);
      var words = s.trim() ? s.trim().split(/\s+/).filter(Boolean) : [];
      var chars = s.length, charsNoSpace = s.replace(/\s/g, '').length;
      var lines = s ? s.split('\n').length : 0;
      var read = Math.max(1, Math.round(words.length / 200));
      return { out: ['الكلمات: ' + words.length, 'الحروف: ' + chars, 'من غير مسافات: ' + charsNoSpace, 'الأسطر: ' + lines, 'زمن القراءة: ' + read + ' دقيقة تقريبًا'].join('\n') };
    },
    tests: [{ in: { input: 'one two three' }, has: 'الكلمات: 3' }]
  });

  t({
    slug: 'character-counter', cat: 'text', name: 'عداد الحروف', action: 'عدّ',
   desc: 'يعد الحروف مع وبدون مسافات، وحجم النص بالبايت، وعدد الرموز.',
    kw: 'حروف حروف بدون مسافات bytes',
    fields: [TA('input', 'النص', 'نص تجريبي')],
    run: function (v) {
      var s = String(v.input);
      var bytes = new TextEncoder().encode(s).length;
      return { out: ['الحروف: ' + s.length, 'من غير مسافات: ' + s.replace(/\s/g, '').length, 'الكلمات: ' + (s.trim() ? s.trim().split(/\s+/).length : 0), 'البايتات (UTF-8): ' + bytes].join('\n') };
    },
    tests: [{ in: { input: 'ab' }, has: 'الحروف: 2' }]
  });

  t({
    slug: 'line-counter', cat: 'text', name: 'عداد الأسطر', action: 'عدّ',
   desc: 'يعد الأسطر والأسطر الفاضية ويطلع أطول سطر.',
    kw: 'أسطر عدد أطول سطر',
    fields: [TA('input', 'النص', 'a\n\nbbb')],
    run: function (v) {
      var arr = String(v.input).split('\n');
      var empty = arr.filter(function (l) { return l.trim() === ''; }).length;
      var longest = arr.reduce(function (m, l) { return Math.max(m, l.length); }, 0);
      return { out: ['الأسطر: ' + arr.length, 'الفاضية: ' + empty, 'أطول سطر: ' + longest + ' حرف', 'الكلمات: ' + (String(v.input).trim() ? String(v.input).trim().split(/\s+/).length : 0)].join('\n') };
    },
    tests: [{ in: { input: 'a\n\nbbb' }, has: 'الأسطر: 3' }]
  });

  t({
    slug: 'reading-time', cat: 'text', name: 'زمن القراءة', action: 'احسب',
    desc: 'يقدّر زمن القراءة الصامتة والقراءة بصوت عالي.',
    kw: 'زمن قراءة دقايق',
    fields: [TA('input', 'النص', 'الصق المقال هنا…'), { k: 'wpm', type: 'number', label: 'سرعة القراءة (كلمة/دقيقة)', value: 200, min: 60, max: 600 }],
    run: function (v) {
      var words = String(v.input).trim() ? String(v.input).trim().split(/\s+/).length : 0;
      var wpm = Math.max(60, Number(v.wpm) || 200);
      var speak = 130;
      function fmt(mins) { var m = Math.floor(mins); var s = Math.round((mins - m) * 60); return m + ' د ' + s + ' ث'; }
      return { out: ['الكلمات: ' + words, 'قراءة صامتة: ' + fmt(words / wpm), 'قراءة بصوت عالي: ' + fmt(words / speak)].join('\n') };
    },
    tests: [{ in: { input: 'a b c', wpm: 200 }, has: 'الكلمات: 3' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/text-extract.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
