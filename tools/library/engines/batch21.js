/* دفعة ٢١: ١٤ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'sleep-hours-by-age', cat: 'utilities', name: 'ساعات النوم حسب العمر', action: 'اعرف', desc: 'يطلع ساعات النوم الموصى بها حسب العمر.', kw: 'نوم ساعات عمر توصية',
    fields: [N('age', 'العمر', 25, 0, 100)],
    run: function (v) { var a = Number(v.age) || 0, out; if (a < 1) out = '١٤–١٧ ساعة'; else if (a < 3) out = '١١–١٤ ساعة'; else if (a < 6) out = '١٠–١٣ ساعة'; else if (a < 13) out = '٩–١٢ ساعة'; else if (a < 18) out = '٨–١٠ ساعات'; else if (a < 65) out = '٧–٩ ساعات'; else out = '٧–٨ ساعات'; return { out: 'الموصى به لعمر ' + a + ': ' + out, msg: 'إرشادات عامة مش تشخيص.' }; },
    tests: [{ in: { age: 25 }, has: '٧–٩' }] });
  t({ slug: 'two-stroke-mix', cat: 'utilities', name: 'خلطة زيت الموتور', action: 'احسب', desc: 'يحسب كمية الزيت لخلطة وقود بنسبة معيّنة.', kw: 'زيت موتور خلطة وقود نسبة',
    fields: [N('liters', 'لتر بنزين', 5, 0.1, 200), S('ratio', 'النسبة', [['50', '1:50'], ['40', '1:40'], ['33', '1:33'], ['25', '1:25']], '50')],
    run: function (v) { var oil = (Number(v.liters) || 0) * 1000 / (Number(v.ratio) || 50); return { out: 'الزيت المطلوب: ' + rd(oil, 1) + ' مل\nللخلطة 1:' + v.ratio + '\n\nامزج الزيت في البنزين وارجّع الخليط كويس.' }; },
    tests: [{ in: { liters: 5, ratio: '50' }, has: '100 مل' }] });
  t({ slug: 'discount-stack', cat: 'utilities',name: 'حاسبة خصمين متتاليين', action: 'احسب', desc: 'يحسب السعر النهائي بعد خصمين متتاليين.', kw: 'خصم خصمين تخفيض سعر',
    fields: [N('price', 'السعر', 1000, 0, 100000000), N('d1', 'الخصم الأول %', 20, 0, 100), N('d2', 'الخصم التاني %', 10, 0, 100)],
    run: function (v) { var p = Number(v.price) || 0; var after1 = p * (1 - (Number(v.d1) || 0) / 100); var after2 = after1 * (1 - (Number(v.d2) || 0) / 100); return { out: 'بعد الخصم الأول: ' + rd(after1) + '\nبعد الخصم التاني: ' + rd(after2) + '\n\nإجمالي التوفير: ' + rd(p - after2) + ' (' + rd((p - after2) / (p || 1) * 100) + '%)\n⚠️ الخصمين مش بيجمعوا — ٢٠٪+١٠٪ مش ٣٠٪.' }; },
    tests: [{ in: { price: 1000, d1: 20, d2: 10 }, has: 'بعد الخصم التاني: 720' }] });
  t({ slug: 'tank-fill-time', cat: 'utilities', name: 'زمن تعبئة التانك', action: 'احسب', desc: 'يحسب وقت تعبئة التانك من سعة الطلمبة.', kw: 'تانك تعبئة وقت طلمبة',
    fields: [N('liters', 'سعة التانك (لتر)', 500, 1, 100000), N('flow', 'تدفق الطلمبة (لتر/دقيقة)', 20, 0.1, 10000)],
    run: function (v) { var mins = (Number(v.liters) || 0) / (Number(v.flow) || 1); return { out: 'الوقت: ' + rd(mins, 1) + ' دقيقة\n= ' + Math.floor(mins / 60) + ' ساعة و' + Math.round(mins % 60) + ' دقيقة' }; },
    tests: [{ in: { liters: 500, flow: 20 }, has: '25 دقيقة' }] });
  t({ slug: 'area-convert', cat: 'utilities', name: 'تحويل المساحات', action: 'حوّل', desc: 'يحوّل المساحة بين م² وفدان وقيراط وقدم².', kw: 'مساحة فدان قيراط متر تحويل',
    fields: [N('val', 'القيمة', 1, 0, 1000000), S('unit', 'الوحدة', [['m2', 'متر مربع'], ['feddan', 'فدان'], ['qirat', 'قيراط'], ['ft2', 'قدم مربع']], 'feddan')],
    run: function (v) { var val = Number(v.val) || 0; var m2 = v.unit === 'feddan' ? val * 4200.83 : v.unit === 'qirat' ? val * 175.035 : v.unit === 'ft2' ? val * 0.092903 : val; return { out: 'متر مربع: ' + rd(m2, 2) + '\nفدان: ' + rd(m2 / 4200.83, 4) + '\nقيراط: ' + rd(m2 / 175.035, 2) + '\nقدم مربع: ' + rd(m2 / 0.092903, 2) }; },
    tests: [{ in: { val: 1, unit: 'feddan' }, has: '4200.83' }] });
  t({ slug: 'csv-append-rows', cat: 'data', name: 'إضافة صفوف فاضية', action: 'ضيف', desc: 'يضيف عدد صفوف فاضية في آخر CSV.', kw: 'csv اضافة صفوف فاضية',
    fields: [A('text', 'CSV', 'a,b\n1,2', 6), N('n', 'عدد الصفوف', 1, 1, 1000)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var n = Number(v.n) || 1, out = r.map(function (x) { return x.join(','); }), cols = r[0].length; for (var i = 0; i < n; i++) out.push(Array(cols).fill('').join(',')); return { out: out.join('\n'), msg: n + ' صف اتضاف' }; },
    tests: [{ in: { text: 'a,b\n1,2', n: 1 }, out: 'a,b\n1,2\n,' }] });
  t({ slug: 'csv-column-concat', cat: 'data', name: 'ضم قيم عمود', action: 'اضم', desc: 'يضم كل قيم عمود في نص واحد بفاصل.', kw: 'csv ضم قيم عمود',
    fields: [A('text', 'CSV', 't\nأ\nب', 6), F('col', 'العمود', 't'), F('sep', 'الفاصل', ', ')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var vals = r.slice(1).map(function (x) { return (x[i] || '').trim(); }).filter(Boolean); return { out: vals.join(v.sep == null ? ', ' : v.sep), msg: vals.length + ' قيمة' }; },
    tests: [{ in: { text: 't\nأ\nب', col: 't', sep: ' | ' }, out: 'أ | ب' }] });
  t({ slug: 'json-array-sort-multi', cat: 'data', name: 'ترتيب بمفتاحين', action: 'رتّب', desc: 'يرتّب مصفوفة بمفتاح أول ثم مفتاح تاني عند التعادل.', kw: 'json ترتيب مفتاحين مصفوفة',
    fields: [A('text', 'JSON', '[{"d":"A","n":2},{"d":"A","n":1},{"d":"B","n":5}]', 6), F('k1', 'المفتاح الأول', 'd'), F('k2', 'المفتاح التاني', 'n')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var k1 = v.k1, k2 = v.k2; var cmp = function (a, b, k) { var x = a ? a[k] : '', y = b ? b[k] : ''; if (typeof x === 'number' && typeof y === 'number') return x - y; return String(x).localeCompare(String(y)); }; d.sort(function (a, b) { return cmp(a, b, k1) || cmp(a, b, k2); }); return { out: JSON.stringify(d, null, 2), msg: d.length + ' عنصر' }; },
    tests: [{ in: { text: '[{"d":"B","n":1},{"d":"A","n":2},{"d":"A","n":1}]', k1: 'd', k2: 'n' }, has: '"d": "A"' }] });
  t({ slug: 'csv-column-split-pair', cat: 'data', name: 'تقسيم عمود لقيمتين', action: 'قسّم', desc: 'يقسّم عمود على فاصل لعمودين جديدين.', kw: 'csv تقسيم عمود فاصل',
    fields: [A('text', 'CSV', 'full\nأسامة العوني', 6), F('col', 'العمود', 'full'), F('sep', 'الفاصل', ' '), F('n1', 'اسم العمود الأول', 'first'), F('n2', 'اسم العمود التاني', 'last')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var out = [h.concat([v.n1 || 'a', v.n2 || 'b']).join(',')]; r.slice(1).forEach(function (x) { var parts = String(x[i] || '').split(v.sep == null ? ' ' : v.sep); out.push(x.concat([parts[0] || '', parts.slice(1).join(v.sep == null ? ' ' : v.sep) || '']).join(',')); }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'f\nأ ب', col: 'f', sep: ' ', n1: 'x', n2: 'y' }, out: 'f,x,y\nأ ب,أ,ب' }] });
  t({ slug: 'swap-two-lines', cat: 'text', name: 'تبديل سطرين', action: 'بدّل', desc: 'يبدّل مكان سطرين بالرقم.', kw: 'تبديل سطور ترتيب',
    fields: [A('text', 'السطور', 'a\nb\nc', 6), N('one', 'رقم السطر الأول', 1, 1, 10000), N('two', 'رقم السطر التاني', 3, 1, 10000)],
    run: function (v) { var ls = L(v.text), a = (Number(v.one) || 1) - 1, b = (Number(v.two) || 1) - 1; if (a < 0 || b < 0 || a >= ls.length || b >= ls.length) return { error: 'رقم سطر خارج النطاق.' }; var tmp = ls[a]; ls[a] = ls[b]; ls[b] = tmp; return { out: ls.join('\n') }; },
    tests: [{ in: { text: 'a\nb\nc', one: 1, two: 3 }, out: 'c\nb\na' }] });
  t({ slug: 'count-line-endings', cat: 'text', name: 'عدّ نهايات السطور', action: 'احسب', desc: 'يعد السطور اللي بتنتهي بحرف أو علامة معيّنة.', kw: 'نهايات سطور عد حرف',
    fields: [A('text', 'السطور', 'a;\nb\nc;', 5), F('ch', 'الحرف/العلامة', ';')],
    run: function (v) { var ch = v.ch == null ? '' : v.ch, n = 0, total = 0; L(v.text).forEach(function (l) { if (!l.trim()) return; total++; if (ch && l.trim().slice(-ch.length) === ch) n++; }); return { out: 'سطور بتنتهي بـ"' + ch + '": ' + n + '\nإجمالي السطور: ' + total + '\nالنسبة: ' + (total ? rd(n / total * 100, 1) : 0) + '%' }; },
    tests: [{ in: { text: 'a;\nb', ch: ';' }, has: '1' }] });
  t({ slug: 'word-positions', cat: 'text', name: 'مواضع كلمة', action: 'ابحث', desc: 'يطلع مواضع ظهور كلمة في النص.', kw: 'بحث موضع كلمة نص',
    fields: [A('text', 'النص', 'القهوة حلوة والقهوة سخنة', 4), F('word', 'الكلمة', 'القهوة')],
    run: function (v) { var s = String(v.text || ''), w = String(v.word || ''); if (!w) return { error: 'اكتب الكلمة.' }; var out = [], i = 0; while ((i = s.indexOf(w, i)) >= 0) { out.push(i); i += w.length; } if (!out.length) return { error: 'الكلمة مش موجودة.' }; return { out: 'عدد المرات: ' + out.length + '\nالمواضع: ' + out.join(', ') }; },
    tests: [{ in: { text: 'aXa', word: 'a' }, has: 'عدد المرات: 2' }] });
  t({ slug: 'css-button-reset', cat: 'developer', name: 'تصفير الأزرار', action: 'ولّد', desc: 'يولّد كود CSS لتصفير شكل الزرار الافتراضي.', kw: 'css زرار button reset تصفير',
    fields: [F('cursor', 'شكل المؤشر', 'pointer')],
    run: function (v) { return { out: 'button, [type="button"], [type="submit"] {\n  appearance: none;\n  background: none;\n  border: 0;\n  padding: 0;\n  margin: 0;\n  font: inherit;\n  color: inherit;\n  cursor: ' + (v.cursor || 'pointer') + ';\n}\n\nbutton:disabled { cursor: not-allowed; opacity: .6; }', lang: 'css' }; },
    tests: [{ in: { cursor: 'pointer' }, has: 'appearance: none' }] });
  t({ slug: 'css-container-query', cat: 'developer', name: 'استعلام الحاوية', action: 'ولّد', desc: 'يولّد كود container queries لعنصر متجاوب.', kw: 'css container query حاوية متجاوب',
    fields: [F('name', 'اسم الحاوية', 'card'), F('w', 'نقطة التحول', '400px'), F('selector', 'المحدد', '.card-body')],
    run: function (v) { return { out: '.wrap {\n  container-type: inline-size;\n  container-name: ' + (v.name || 'card') + ';\n}\n\n@container ' + (v.name || 'card') + ' (min-width: ' + (v.w || '400px') + ') {\n  ' + (v.selector || '.card-body') + ' {\n    /* تنسيق لما الحاوية تبقى أوسع */\n  }\n}', lang: 'css' }; },
    tests: [{ in: { name: 'card', w: '400px', selector: '.b' }, has: '@container card' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch21.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
