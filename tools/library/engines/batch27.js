/* دفعة ٢٧: ٢٢ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'count-digits', cat: 'text', name: 'عدّ الأرقام', action: 'احسب', desc: 'يعد الأرقام (العربية واللاتينية) في النص.', kw: 'ارقام عد نص',
    fields: [A('text', 'النص', 'فاتورة ١٢٣ بـ 456 جنيه', 4)],
    run: function (v) { var s = String(v.text || ''); var d = s.match(/[0-9٠-٩]/g) || []; return { out: 'عدد الأرقام: ' + d.length + '\nحروف: ' + (s.match(/[\p{L}]/gu) || []).length + '\nطول النص: ' + s.length }; },
    tests: [{ in: { text: 'a12' }, has: 'عدد الأرقام: 2' }] });
  t({ slug: 'truncate-middle', cat: 'text',name: 'قص النص من الوسط', action: 'اقص', desc: 'يقص النص من النص ويسيب الأول والآخر (زي عناوين الملفات).', kw: 'قص نص من النص ellipsis عنوان',
    fields: [F('text', 'النص', 'تقرير-المبيعات-الشهري-ديسمبر-2026.pdf'), N('keep', 'عدد الحروف في كل طرف', 8, 1, 200)],
    run: function (v) { var s = String(v.text || ''), k = Math.max(1, Math.floor(Number(v.keep) || 8)); if (s.length <= k * 2 + 1) return { out: s, msg: 'النص قصير مش محتاج قص.' }; return { out: s.slice(0, k) + '…' + s.slice(-k), msg: 'اتقص ' + (s.length - k * 2) + ' حرف' }; },
    tests: [{ in: { text: 'abcdefghijkl', keep: 3 }, out: 'abc…jkl' }] });
  t({ slug: 'line-length-stats', cat: 'text', name: 'إحصائيات طول السطور', action: 'احسب', desc: 'يطلع أطول وأقصر سطر ومتوسط الطول.', kw: 'سطور طول احصائيات',
    fields: [A('text', 'السطور', 'a\nbbbb\ncc', 5)],
    run: function (v) { var ls = L(v.text); if (!ls.length) return { error: 'مفيش نص.' }; var lens = ls.map(function (x) { return x.length; }); var sum = lens.reduce(function (a, b) { return a + b; }, 0); var max = Math.max.apply(null, lens); return { out: 'عدد السطور: ' + ls.length + '\nأطول سطر: ' + max + ' حرف (سطر ' + (lens.indexOf(max) + 1) + ')\nأقصر سطر: ' + Math.min.apply(null, lens) + '\nالمتوسط: ' + rd(sum / ls.length, 1) }; },
    tests: [{ in: { text: 'a\nbbbb' }, has: 'أطول سطر: 4' }] });
  t({ slug: 'json-count-null', cat: 'data', name: 'عدّ القيم الفاضية', action: 'احسب', desc: 'يعد القيم null والفاضية في كائنات مصفوفة JSON.', kw: 'json null فاضي عد',
    fields: [A('text', 'JSON', '[{"a":1,"b":null},{"a":2}]', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var keys = {}, total = 0; d.forEach(function (o) { if (!o || typeof o !== 'object') return; Object.keys(o).forEach(function (k) { keys[k] = keys[k] || { n: 0, empty: 0 }; keys[k].n++; total++; var x = o[k]; if (x === null || x === undefined || x === '') keys[k].empty++; }); }); var out = Object.keys(keys).map(function (k) { return k + ': ' + keys[k].empty + ' فاضي من ' + keys[k].n; }); if (!out.length) return { error: 'مفيش كائنات.' }; return { out: out.join('\n'), msg: total + ' قيمة إجمالًا' }; },
    tests: [{ in: { text: '[{"a":null}]' }, has: 'a: 1 فاضي من 1' }] });
  t({ slug: 'json-sum-key', cat: 'data',name: 'جمع حقل رقمي في مصفوفة', action: 'اجمع', desc: 'يجمع قيم حقل رقمي في مصفوفة كائنات JSON.', kw: 'json جمع حقل مجموع',
    fields: [A('text', 'JSON', '[{"v":10},{"v":20}]', 6), F('key', 'المفتاح', 'v')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var nums = d.map(function (o) { return Number(o && o[v.key]); }).filter(function (n) { return !isNaN(n); }); if (!nums.length) return { error: 'مفيش أرقام في المفتاح ده.' }; var s = nums.reduce(function (a, b) { return a + b; }, 0); return { out: 'المجموع: ' + rd(s) + '\nالمتوسط: ' + rd(s / nums.length) + '\nالعدد: ' + nums.length + ' من ' + d.length }; },
    tests: [{ in: { text: '[{"v":10},{"v":20}]', key: 'v' }, has: 'المجموع: 30' }] });
  t({ slug: 'monthly-to-hourly', cat: 'utilities',name: 'تحويل المرتب إلى أجر ساعة', action: 'احسب', desc: 'يحوّل مرتب شهري لأجر بالساعة والعكس.', kw: 'مرتب شهري ساعة اجر تحويل',
    fields: [N('monthly', 'المرتب الشهري', 15000, 0, 100000000), N('hours', 'ساعات العمل شهريًا', 176, 1, 400)],
    run: function (v) { var m = Number(v.monthly) || 0, h = Number(v.hours) || 1; return { out: 'أجر الساعة: ' + rd(m / h) + '\nأجر اليوم (٨ ساعات): ' + rd(m / h * 8) + '\nسنويًا: ' + rd(m * 12) }; },
    tests: [{ in: { monthly: 17600, hours: 176 }, has: 'أجر الساعة: 100' }] });
  t({ slug: 'vat-add', cat: 'utilities', name: 'إضافة ضريبة القيمة المضافة', action: 'احسب', desc: 'يضيف ضريبة القيمة المضافة لسعر ويطلع الصافي كمان.', kw: 'ضريبة قيمة مضافة vat سعر',
    fields: [N('amount', 'المبلغ', 1000, 0, 100000000), N('rate', 'نسبة الضريبة %', 14, 0, 100), F('mode', 'المبلغ شامل الضريبة؟ (yes/no)', 'no')],
    run: function (v) { var a = Number(v.amount) || 0, r = (Number(v.rate) || 0) / 100; var incl = String(v.mode || '').trim().toLowerCase() === 'yes'; if (incl) { var net = a / (1 + r); return { out: 'قبل الضريبة: ' + rd(net) + '\nالضريبة: ' + rd(a - net) + '\nالإجمالي: ' + rd(a) }; } return { out: 'قبل الضريبة: ' + rd(a) + '\nالضريبة: ' + rd(a * r) + '\nالإجمالي: ' + rd(a * (1 + r)) }; },
    tests: [{ in: { amount: 1000, rate: 14, mode: 'no' }, has: 'الإجمالي: 1140' }] });
  t({ slug: 'travel-time', cat: 'utilities', name: 'وقت المشوار', action: 'احسب', desc: 'يحسب وقت الوصول من المسافة والسرعة.', kw: 'وقت مشوار مسافة سرعة وصول',
    fields: [N('km', 'المسافة (كم)', 120, 0, 100000), N('kmh', 'السرعة (كم/س)', 80, 1, 400), N('stop', 'وقت الراحة (دقيقة)', 15, 0, 1440)],
    run: function (v) { var h = (Number(v.km) || 0) / (Number(v.kmh) || 1); var mins = h * 60 + (Number(v.stop) || 0); return { out: 'وقت السواقة: ' + Math.floor(h) + ' س ' + Math.round((h - Math.floor(h)) * 60) + ' د\nمع الراحة: ' + Math.floor(mins / 60) + ' س ' + Math.round(mins % 60) + ' د\nمتوسط السرعة الفعلي: ' + rd((Number(v.km) || 0) / (mins / 60 || 1), 1) + ' كم/س' }; },
    tests: [{ in: { km: 160, kmh: 80, stop: 0 }, has: 'وقت السواقة: 2 س 0 د' }] });
  t({ slug: 'js-localstorage-helper', cat: 'developer', name: 'كود تخزين محلي', action: 'ولّد', desc: 'يولّد دوال JS لقراءة وكتابة قيمة في localStorage بأمان.', kw: 'js localstorage تخزين كود',
    fields: [F('key', 'اسم المفتاح', 'theme')],
    run: function (v) { var k = v.key || 'key'; return { out: "const KEY = '" + k + "';\n\nexport function read() {\n  try {\n    return JSON.parse(localStorage.getItem(KEY));\n  } catch {\n    return null;\n  }\n}\n\nexport function write(value) {\n  try {\n    localStorage.setItem(KEY, JSON.stringify(value));\n    return true;\n  } catch {\n    return false;\n  }\n}\n\nexport function remove() {\n  localStorage.removeItem(KEY);\n}", lang: 'js' }; },
    tests: [{ in: { key: 'theme' }, has: "const KEY = 'theme';" }] });
  t({ slug: 'css-hover-lift', cat: 'developer', name: 'رفع الكارت عند الهوفر', action: 'ولّد', desc: 'يولّد CSS لتأثير رفع وظل عند مرور الماوس.', kw: 'css hover رفع ظل كارت تأثير',
    fields: [N('px', 'مقدار الرفع (px)', 4, 0, 40), F('shadow', 'لون الظل', 'rgba(0,0,0,.35)')],
    run: function (v) { var p = Math.max(0, Number(v.px) || 4); return { out: '.lift {\n  transition: transform .18s ease, box-shadow .18s ease;\n}\n\n.lift:hover {\n  transform: translateY(-' + p + 'px);\n  box-shadow: 0 ' + (p + 6) + 'px ' + (p + 12) + 'px ' + (v.shadow || 'rgba(0,0,0,.35)') + ';\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .lift { transition: none; }\n  .lift:hover { transform: none; }\n}', lang: 'css' }; },
    tests: [{ in: { px: 6, shadow: '#000' }, has: 'translateY(-6px)' }] });
  t({ slug: 'sql-truncate-table', cat: 'developer', name: 'تفريغ جدول SQL', action: 'ولّد', desc: 'يولّد أمر تفريغ جدول مع تحذير واضح.', kw: 'sql truncate تفريغ جدول',
    fields: [F('table', 'الجدول', 'logs')],
    run: function (v) { return { out: '-- ⚠️ ده بيمسح كل صفوف الجدول. اعمل نسخة احتياطية الأول.\nTRUNCATE TABLE ' + v.table + ';', lang: 'sql', msg: 'مش ممكن الرجوع بعد التنفيذ من غير باك أب.' }; },
    tests: [{ in: { table: 'logs' }, has: 'TRUNCATE TABLE logs;' }] });
  t({ slug: 'html-figure-caption', cat: 'developer',name: 'صورة مع تعليق ونص بديل', action: 'ولّد', desc: 'يولّد كود figure مع صورة وتعليق ونص بديل.', kw: 'html figure صورة تعليق caption',
    fields: [F('src', 'رابط الصورة', 'https://example.com/a.jpg'), F('alt', 'النص البديل', 'صورة توضيحية'), F('cap', 'التعليق', 'شكل ١')],
    run: function (v) { return { out: '<figure>\n  <img src="' + v.src + '" alt="' + (v.alt || '') + '" loading="lazy" decoding="async">\n  <figcaption>' + (v.cap || '') + '</figcaption>\n</figure>\n\n<style>\nfigure{margin:0}\nfigure img{max-width:100%;height:auto;border-radius:12px;display:block}\nfigcaption{margin-top:8px;font-size:13px;opacity:.75}\n</style>', lang: 'html' }; },
    tests: [{ in: { src: 'https://x.com/a.jpg', alt: 'a', cap: 'c' }, has: '<figcaption>c</figcaption>' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch27.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
