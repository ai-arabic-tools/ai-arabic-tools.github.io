/* أدوات حالة الأحرف والسلاج — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 6 }; };

  function words(s) {
    return String(s)
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .replace(/[_\-./\\]+/g, ' ')
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }
  function upperFirst(w) { return w ? w[0].toUpperCase() + w.slice(1) : w; }
  var SMALL = ['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'the', 'to', 'up', 'via', 'with'];

  t({
    slug: 'camel-case', cat: 'text', name: 'camelCase', action: 'حوّل',
    desc: 'يحوّل النص لصيغة camelCase مناسبة للأسماء البرمجية.',
    kw: 'camelcase حالة الجمل متغير',
    fields: [TA('input', 'النص', 'user first name')],
    run: function (v) {
      var w = words(v.input);
      return { out: w.map(function (x, i) { return i === 0 ? x.toLowerCase() : upperFirst(x.toLowerCase()); }).join('') };
    },
    tests: [{ in: { input: 'user first name' }, out: 'userFirstName' }]
  });

  t({
    slug: 'pascal-case', cat: 'text', name: 'PascalCase', action: 'حوّل',
    desc: 'يحوّل النص لصيغة PascalCase لأسماء الكلاسات والمكوّنات.',
    kw: 'pascalcase حالة باسكال',
    fields: [TA('input', 'النص', 'user first name')],
    run: function (v) { return { out: words(v.input).map(function (x) { return upperFirst(x.toLowerCase()); }).join('') }; },
    tests: [{ in: { input: 'user first name' }, out: 'UserFirstName' }]
  });

  t({
    slug: 'snake-case', cat: 'text', name: 'snake_case', action: 'حوّل',
    desc: 'يحوّل النص لحروف صغيرة بشرطة سفلية بين الكلمات.',
    kw: 'snake case شرطة سفلية',
    fields: [TA('input', 'النص', 'User First Name')],
    run: function (v) { return { out: words(v.input).map(function (x) { return x.toLowerCase(); }).join('_') }; },
    tests: [{ in: { input: 'User First Name' }, out: 'user_first_name' }]
  });

  t({
    slug: 'kebab-case', cat: 'text', name: 'kebab-case', action: 'حوّل',
    desc: 'يحوّل النص لكلمات صغيرة مفصولة بشرطة، زي روابط المواقع.',
    kw: 'kebab case شرطة سلاج',
    fields: [TA('input', 'النص', 'User First Name')],
    run: function (v) { return { out: words(v.input).map(function (x) { return x.toLowerCase(); }).join('-') }; },
    tests: [{ in: { input: 'User First Name' }, out: 'user-first-name' }]
  });

  t({
    slug: 'constant-case', cat: 'text', name: 'CONSTANT_CASE', action: 'حوّل',
    desc: 'يحوّل النص لثوابت بأحرف كبيرة وشرطة سفلية.',
    kw: 'constant case ثوابت',
    fields: [TA('input', 'النص', 'max retry count')],
    run: function (v) { return { out: words(v.input).map(function (x) { return x.toUpperCase(); }).join('_') }; },
    tests: [{ in: { input: 'max retry count' }, out: 'MAX_RETRY_COUNT' }]
  });

  t({
    slug: 'dot-case', cat: 'text', name: 'dot.case', action: 'حوّل',
    desc: 'يحوّل النص لكلمات صغيرة مفصولة بنقطة.',
    kw: 'dot case نقطة',
    fields: [TA('input', 'النص', 'user first name')],
    run: function (v) { return { out: words(v.input).map(function (x) { return x.toLowerCase(); }).join('.') }; },
    tests: [{ in: { input: 'user first name' }, out: 'user.first.name' }]
  });

  t({
    slug: 'path-case', cat: 'text', name: 'path/case', action: 'حوّل',
    desc: 'يحوّل النص لمسار ملفات بحروف صغيرة وخط مائل.',
    kw: 'path case مسار ملفات',
    fields: [TA('input', 'النص', 'src components button')],
    run: function (v) { return { out: words(v.input).map(function (x) { return x.toLowerCase(); }).join('/') }; },
    tests: [{ in: { input: 'src components button' }, out: 'src/components/button' }]
  });

  t({
    slug: 'lowercase', cat: 'text', name: 'حروف صغيرة', action: 'حوّل',
    desc: 'يحوّل كل النص لحروف صغيرة.',
    kw: 'lowercase صغيرة',
    fields: [TA('input', 'النص', 'Hello World')],
    run: function (v) { return { out: String(v.input).toLowerCase() }; },
    tests: [{ in: { input: 'AbC' }, out: 'abc' }]
  });

  t({
    slug: 'uppercase', cat: 'text', name: 'حروف كبيرة', action: 'حوّل',
    desc: 'يحوّل كل النص لحروف كبيرة.',
    kw: 'uppercase كبيرة',
    fields: [TA('input', 'النص', 'Hello World')],
    run: function (v) { return { out: String(v.input).toUpperCase() }; },
    tests: [{ in: { input: 'AbC' }, out: 'ABC' }]
  });

  t({
    slug: 'title-case', cat: 'text', name: 'Title Case', action: 'حوّل',
    desc: 'يكبّر أول كل كلمة، ويسيب أدوات الربط الصغيرة صغيرة.',
    kw: 'title case عنوان',
    fields: [TA('input', 'النص', 'the quick brown fox and the dog')],
    run: function (v) {
      var w = String(v.input).toLowerCase().split(/(\s+)/);
      var idx = 0, total = w.filter(function (x) { return x.trim(); }).length;
      return {
        out: w.map(function (x) {
          if (!x.trim()) return x;
          var first = idx === 0, last = idx === total - 1; idx++;
          if (!first && !last && SMALL.indexOf(x) > -1) return x;
          return upperFirst(x);
        }).join('')
      };
    },
    tests: [{ in: { input: 'the quick and the dog' }, out: 'The Quick and the Dog' }]
  });

  t({
    slug: 'sentence-case', cat: 'text', name: 'Sentence case', action: 'حوّل',
    desc: 'يكبّر أول حرف من الجملة ويسيب الباقي زي ما هو.',
    kw: 'sentence case جملة',
    fields: [TA('input', 'النص', 'hello world. HOW ARE YOU?')],
    run: function (v) {
      var s = String(v.input).toLowerCase();
      return { out: s.replace(/(^\s*\p{L})|([.!?]\s+\p{L})/gu, function (m) { return m.toUpperCase(); }) };
    },
    tests: [{ in: { input: 'hello world. how are you?' }, out: 'Hello world. How are you?' }]
  });

  t({
    slug: 'slug-generator', cat: 'text', name: 'مولّد Slug', action: 'ولّد',
    desc: 'يحوّل العنوان لسلاج نضيف للروابط، ويدعم العربي.',
    kw: 'slug رابط عنوان seo',
    fields: [TA('input', 'العنوان', 'أفضل ١٠ أدوات عربية'), { k: 'keepAr', type: 'checkbox', label: 'سيب الحروف العربية زي ما هي', value: true }],
    run: function (v) {
      var s = String(v.input).trim().toLowerCase()
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/[^\p{L}\p{N}]+/gu, '-');
      if (!v.keepAr) s = s.replace(/[^\x00-\x7F]+/g, '');
      s = s.replace(/-+/g, '-').replace(/^-|-$/g, '');
      return { out: s };
    },
    tests: [{ in: { input: 'Hello World! 2026', keepAr: true }, out: 'hello-world-2026' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/text-case.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
