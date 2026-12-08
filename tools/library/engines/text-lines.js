/* أدوات الأسطر والتنظيف — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };
  function lines(s) { return String(s).replace(/\r\n?/g, '\n').split('\n'); }

  t({
    slug: 'remove-duplicate-lines', cat: 'text', name: 'شيل الأسطر المكررة', action: 'نظّف',
    desc: 'يسيب أول ظهور لكل سطر ويشيل التكرار.',
    kw: 'تكرار أسطر unique فريد',
    fields: [TA('input', 'الأسطر', 'a\nb\na'), { k: 'ci', type: 'checkbox', label: 'اتعامل مع الحروف الكبيرة والصغيرة كأنها زي بعض', value: false }],
    run: function (v) {
      var seen = {}, out = [], removed = 0;
      lines(v.input).forEach(function (l) {
        var k = v.ci ? l.toLowerCase() : l;
        if (seen[k]) { removed++; return; }
        seen[k] = 1; out.push(l);
      });
      return { out: out.join('\n'), msg: 'اتشال ' + removed + ' سطر مكرر.' };
    },
    tests: [{ in: { input: 'a\nb\na', ci: false }, out: 'a\nb' }]
  });

  t({
    slug: 'sort-lines', cat: 'text', name: 'ترتيب الأسطر', action: 'رتّب',
    desc: 'يرتّب الأسطر أبجديًا أو طبيعيًا أو بطول السطر.',
    kw: 'ترتيب أسطر sort',
    fields: [TA('input', 'الأسطر', 'banana\nApple\ncherry 2\ncherry 10'),
      { k: 'mode', type: 'select', label: 'طريقة الترتيب', options: [{ value: 'az', label: 'أبجدي' }, { value: 'za', label: 'أبجدي معكوس' }, { value: 'natural', label: 'طبيعي (الأرقام بتُقارن كأرقام)' }, { value: 'len', label: 'بطول السطر' }], value: 'az' },
      { k: 'ci', type: 'checkbox', label: 'تجاهل حالة الحروف', value: true }],
    run: function (v) {
      var arr = lines(v.input);
      var norm = function (s) { return v.ci ? s.toLowerCase() : s; };
      if (v.mode === 'az') arr.sort(function (a, b) { return norm(a) < norm(b) ? -1 : norm(a) > norm(b) ? 1 : 0; });
      else if (v.mode === 'za') arr.sort(function (a, b) { return norm(a) > norm(b) ? -1 : norm(a) < norm(b) ? 1 : 0; });
      else if (v.mode === 'len') arr.sort(function (a, b) { return a.length - b.length; });
      else arr.sort(function (a, b) { return norm(a).localeCompare(norm(b), 'ar', { numeric: true }); });
      return { out: arr.join('\n') };
    },
    tests: [{ in: { input: 'b\na', mode: 'az', ci: true }, out: 'a\nb' }]
  });

  t({
    slug: 'reverse-lines', cat: 'text', name: 'عكس ترتيب الأسطر', action: 'اعكس',
    desc: 'يقلب ترتيب الأسطر من الآخر للأول.',
    kw: 'عكس أسطر reverse',
    fields: [TA('input', 'الأسطر', 'a\nb\nc')],
    run: function (v) { return { out: lines(v.input).reverse().join('\n') }; },
    tests: [{ in: { input: 'a\nb\nc' }, out: 'c\nb\na' }]
  });

  t({
    slug: 'remove-empty-lines', cat: 'text', name: 'شيل الأسطر الفاضية', action: 'نظّف',
    desc: 'يشيل الأسطر الفاضية واللي فيها مسافات بس.',
    kw: 'أسطر فاضية فراغات',
    fields: [TA('input', 'الأسطر', 'a\n\n  \nb')],
    run: function (v) {
      var arr = lines(v.input), out = arr.filter(function (l) { return l.trim() !== ''; });
      return { out: out.join('\n'), msg: 'اتشال ' + (arr.length - out.length) + ' سطر فاضي.' };
    },
    tests: [{ in: { input: 'a\n\nb' }, out: 'a\nb' }]
  });

  t({
    slug: 'trim-whitespace', cat: 'text', name: 'قص المسافات من الأطراف', action: 'نظّف',
    desc: 'يشيل المسافات من أول وآخر كل سطر.',
    kw: 'مسافات trim قص',
    fields: [TA('input', 'الأسطر', '  a  \n\tb\t')],
    run: function (v) { return { out: lines(v.input).map(function (l) { return l.trim(); }).join('\n') }; },
    tests: [{ in: { input: '  a  ' }, out: 'a' }]
  });

  t({
    slug: 'remove-extra-spaces', cat: 'text', name: 'قص المسافات من الأطراف', action: 'نظّف',
    desc: 'يجمع أي مسافات متكررة في مسافة واحدة.',
    kw: 'مسافات زيادة collapse',
    fields: [TA('input', 'النص', 'a    b\t\tc')],
    run: function (v) { return { out: String(v.input).replace(/[ \t\u00a0]+/g, ' ') }; },
    tests: [{ in: { input: 'a    b' }, out: 'a b' }]
  });

  t({
    slug: 'line-numbers', cat: 'text', name: 'ترقيم الأسطر', action: 'رقّم',
    desc: 'يضيف أرقام للأسطر أو يشيلها.',
    kw: 'ترقيم أسطر numbers',
    fields: [TA('input', 'الأسطر', 'a\nb'), { k: 'mode', type: 'select', label: 'العملية', options: [{ value: 'add', label: 'أضف أرقام' }, { value: 'remove', label: 'شيل الأرقام' }], value: 'add' },
      { k: 'sep', type: 'text', label: 'الفاصل بعد الرقم', value: '. ', dir: 'ltr' }],
    run: function (v) {
      var arr = lines(v.input);
      if (v.mode === 'remove') return { out: arr.map(function (l) { return l.replace(/^\s*\d+[.):\-\s]\s?/, ''); }).join('\n') };
      var w = String(arr.length).length;
      return { out: arr.map(function (l, i) { var n = String(i + 1); while (n.length < w) n = ' ' + n; return n + v.sep + l; }).join('\n') };
    },
    tests: [{ in: { input: 'a\nb', mode: 'add', sep: '. ' }, out: '1. a\n2. b' }, { in: { input: '1. a', mode: 'remove', sep: '. ' }, out: 'a' }]
  });

  t({
    slug: 'find-replace', cat: 'text', name: 'بحث واستبدال', action: 'استبدل',
    desc: 'يبحث عن نص ويستبدله، عادي أو بتعبير نمطي.',
    kw: 'بحث استبدال replace regex',
    fields: [TA('input', 'النص', 'a b a'), { k: 'find', type: 'text', label: 'اللي بتدوّر عليه', value: 'a', dir: 'ltr' }, { k: 'rep', type: 'text', label: 'البديل', value: 'X', dir: 'ltr' },
      { k: 'regex', type: 'checkbox', label: 'تعبير نمطي (Regex)', value: false }, { k: 'ci', type: 'checkbox', label: 'تجاهل حالة الحروف', value: false }],
    run: function (v) {
      if (!v.find) return { error: 'اكتب النص اللي بتدوّر عليه.' };
      var count = 0, out;
      if (v.regex) {
        var re;
        try { re = new RegExp(v.find, 'g' + (v.ci ? 'i' : '')); } catch (e) { return { error: 'تعبير نمطي غير صالح: ' + e.message }; }
        out = String(v.input).replace(re, function () { count++; return v.rep; });
      } else {
        var flags = 'g' + (v.ci ? 'i' : '');
        var esc = v.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = String(v.input).replace(new RegExp(esc, flags), function () { count++; return v.rep; });
      }
      return { out: out, msg: 'اتبدّل ' + count + ' مرة.' };
    },
    tests: [{ in: { input: 'a b a', find: 'a', rep: 'X', regex: false, ci: false }, out: 'X b X' }]
  });

  t({
    slug: 'text-cleaner', cat: 'text', name: 'تنظيف نص عربي', action: 'نظّف',
    desc: 'يشيل التشكيل والتطويل والمسافات الزيادة ويظبط علامات الترقيم.',
    kw: 'تنظيف نص عربي تشكيل تطويل',
    fields: [TA('input', 'النص', '  مَرْحَبًا ــــ  بِك   '), { k: 'tashkeel', type: 'checkbox', label: 'شيل التشكيل', value: true }, { k: 'tatweel', type: 'checkbox', label: 'شيل التطويل', value: true },
      { k: 'digits', type: 'checkbox', label: 'حوّل الأرقام المشرقية للاتينية', value: true }, { k: 'punct', type: 'checkbox', label: 'ظبط المسافة قبل علامات الترقيم', value: true }],
    run: function (v) {
      var s = String(v.input);
      if (v.tashkeel) s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
      if (v.tatweel) s = s.replace(/\u0640+/g, '');
      if (v.digits) s = s.replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); }).replace(/[\u06F0-\u06F9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48); });
      s = s.replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n');
      if (v.punct) s = s.replace(/\s+([،؛؟!.,:])/g, '$1');
      return { out: s.trim() };
    },
    tests: [{ in: { input: '  مَرْحَبًا ــ  بِك  ', tashkeel: true, tatweel: true, digits: true, punct: true }, out: 'مرحبا بك' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/text-lines.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
