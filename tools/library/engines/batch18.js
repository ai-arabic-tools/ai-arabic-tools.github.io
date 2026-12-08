/* دفعة ١٨: ٢٠ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'toc-dots', cat: 'text', name: 'فهرس بنقط', action: 'ولّد', desc: 'يحوّل سطور «عنوان رقم صفحة» لفهرس بنقط متحركة.', kw: 'فهرس نقاط محتويات toc',
    fields: [A('text', 'السطور (عنوان ثم رقم، أو عنوان=رقم)', 'مقدمة=1\nالفصل الأول=12\nالخاتمة=140', 6), N('width', 'عرض السطر', 40, 10, 120)],
    run: function (v) { var w = Number(v.width) || 40, out = []; L(v.text).filter(function (x) { return x.trim(); }).forEach(function (l) { var p = l.split('='); var title = (p[0] || '').trim(), num = (p[1] || '').trim(); var dots = Math.max(2, w - title.length - num.length); out.push(title + ' ' + '.'.repeat(dots) + ' ' + num); }); if (!out.length) return { error: 'اكتب سطر واحد على الأقل.' }; return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { text: 'a=1', width: 10 }, has: 'a ' }] });
  t({ slug: 'capitalize-first-word', cat: 'text', name: 'تكبير أول كلمة', action: 'كبّر', desc: 'يخلّي أول حرف في أول كلمة كابيتال فقط.', kw: 'تكبير اول كلمة حرف',
    fields: [A('text', 'النص', 'hello world', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/^\s*([a-z])/, function (m, c) { return m.replace(c, c.toUpperCase()); }) }; },
    tests: [{ in: { text: 'hello world' }, out: 'Hello world' }] });
  t({ slug: 'remove-first-word', cat: 'text', name: 'شيل أول كلمة', action: 'شيل', desc: 'يشيل أول كلمة من كل سطر.', kw: 'حذف اول كلمة',
    fields: [A('text', 'السطور', '1 أول\n2 تاني', 5)],
    run: function (v) { return { out: L(v.text).map(function (l) { return l.trim().replace(/^\S+\s*/, ''); }).join('\n') }; },
    tests: [{ in: { text: 'a b c' }, out: 'b c' }] });
  t({ slug: 'remove-last-word', cat: 'text', name: 'شيل آخر كلمة', action: 'شيل', desc: 'يشيل آخر كلمة من كل سطر.', kw: 'حذف اخر كلمة',
    fields: [A('text', 'السطور', 'a b c', 5)],
    run: function (v) { return { out: L(v.text).map(function (l) { return l.trim().replace(/\s*\S+$/, ''); }).join('\n') }; },
    tests: [{ in: { text: 'a b c' }, out: 'a b' }] });
  t({ slug: 'avg-word-length', cat: 'text', name: 'متوسط طول الكلمة', action: 'احسب', desc: 'يحسب متوسط طول الكلمات وأطولها.', kw: 'متوسط طول كلمة احصاء',
    fields: [A('text', 'النص', 'أنا بحب القهوة الصباحية', 4)],
    run: function (v) { var w = String(v.text || '').split(/\s+/).filter(Boolean); if (!w.length) return { error: 'مفيش كلمات.' }; var total = w.reduce(function (a, b) { return a + b.length; }, 0); return { out: 'عدد الكلمات: ' + w.length + '\nمتوسط الطول: ' + rd(total / w.length, 2) + '\nأطول كلمة: ' + Math.max.apply(null, w.map(function (x) { return x.length; })) + ' حرف' }; },
    tests: [{ in: { text: 'aa bbbb' }, has: 'متوسط الطول: 3' }] });
  t({ slug: 'unique-words-order', cat: 'text', name: 'كلمات فريدة بترتيب الظهور', action: 'استخرج', desc: 'يسرد الكلمات مرة واحدة بترتيب ظهورها.', kw: 'كلمات فريدة ترتيب ظهور',
    fields: [A('text', 'النص', 'b a b c a', 4)],
    run: function (v) { var w = String(v.text || '').match(/[\w\u0600-\u06FF']+/g) || [], seen = {}, out = []; w.forEach(function (x) { var k = x.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push(x); }); if (!out.length) return { error: 'مفيش كلمات.' }; return { out: out.join('\n'), msg: out.length + ' كلمة فريدة' }; },
    tests: [{ in: { text: 'b a b' }, out: 'b\na' }] });

  t({ slug: 'csv-join-side', cat: 'data', name: 'دمج ملفين جنب بعض', action: 'ادمج', desc: 'يحط أعمدة ملفين CSV جنب بعض صفًا بصف.', kw: 'csv دمج ملفين اعمدة',
    fields: [A('a', 'الملف الأول', 'a,b\n1,2', 5), A('b', 'الملف التاني', 'c\n3', 5)],
    run: function (v) { var x = R(v.a), y = R(v.b); if (!x.length || !y.length) return { error: 'لازم الملفين فيهم بيانات.' }; var n = Math.max(x.length, y.length), out = []; for (var i = 0; i < n; i++) { var l = x[i] || [], r = y[i] || []; out.push(l.concat(r).join(',')); } return { out: out.join('\n'), msg: n + ' صف' }; },
    tests: [{ in: { a: 'a\n1', b: 'b\n2' }, out: 'a,b\n1,2' }] });
  t({ slug: 'csv-header-case', cat: 'data', name: 'حالة حروف العناوين', action: 'غيّر', desc: 'يغيّر حالة حروف عناوين أعمدة CSV.', kw: 'csv عناوين حالة حروف',
    fields: [A('text', 'CSV', 'First Name,Last Name\nx,y', 6), S('mode', 'الحالة', [['upper', 'كابيتال'], ['lower', 'صغير'], ['title', 'أول كل كلمة']], 'lower')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; r[0] = r[0].map(function (h) { var s = h.trim(); if (v.mode === 'upper') return s.toUpperCase(); if (v.mode === 'title') return s.replace(/\w\S*/g, function (w) { return w[0].toUpperCase() + w.slice(1).toLowerCase(); }); return s.toLowerCase(); }); return { out: r.map(function (x) { return x.join(','); }).join('\n') }; },
    tests: [{ in: { text: 'Ab,Cd\n1,2', mode: 'lower' }, out: 'ab,cd\n1,2' }] });
  t({ slug: 'json-key-case', cat: 'data', name: 'حالة حروف المفاتيح', action: 'غيّر', desc: 'يحوّل مفاتيح JSON بين snake وcamel وkebab.', kw: 'json مفاتيح حالة snake camel',
    fields: [A('text', 'JSON', '{"first_name":"x","last_name":"y"}', 6), S('mode', 'الصيغة', [['camel', 'camelCase'], ['snake', 'snake_case'], ['kebab', 'kebab-case']], 'camel')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var conv = function (k) { var parts = String(k).replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[_\-\s]+/).filter(Boolean).map(function (x) { return x.toLowerCase(); }); if (v.mode === 'snake') return parts.join('_'); if (v.mode === 'kebab') return parts.join('-'); return parts.map(function (x, i) { return i ? x[0].toUpperCase() + x.slice(1) : x; }).join(''); }; var walk = function (o) { if (Array.isArray(o)) return o.map(walk); if (!o || typeof o !== 'object') return o; var out = {}; Object.keys(o).forEach(function (k) { out[conv(k)] = walk(o[k]); }); return out; }; return { out: JSON.stringify(walk(d), null, 2) }; },
    tests: [{ in: { text: '{"first_name":"x"}', mode: 'camel' }, has: '"firstName"' }] });
  t({ slug: 'json-to-tsv', cat: 'data', name: 'JSON ← TSV', action: 'حوّل', desc: 'يحوّل مصفوفة كائنات لملف TSV (تابات).', kw: 'json tsv excel تحويل',
    fields: [A('text', 'JSON', '[{"a":1,"b":2}]', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d) || !d.length) return { error: 'لازم مصفوفة فيها عناصر.' }; var cols = []; d.forEach(function (o) { Object.keys(o || {}).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); }); var out = [cols.join('\t')].concat(d.map(function (o) { return cols.map(function (c) { return o[c] == null ? '' : String(o[c]); }).join('\t'); })); return { out: out.join('\n'), msg: d.length + ' صف' }; },
    tests: [{ in: { text: '[{"a":1,"b":2}]' }, out: 'a\tb\n1\t2' }] });
  t({ slug: 'csv-trim-cells', cat: 'data', name: 'تنظيف خلايا CSV', action: 'نضّف', desc: 'يشيل المسافات الزيادة من كل الخلايا.', kw: 'csv مسافات تنظيف خلايا',
    fields: [A('text', 'CSV', 'a , b\n 1 , 2 ', 6)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; return { out: r.map(function (x) { return x.map(function (c) { return c.trim(); }).join(','); }).join('\n'), msg: (r.length - 1) + ' صف' }; },
    tests: [{ in: { text: 'a , b\n 1 , 2 ' }, out: 'a,b\n1,2' }] });
  t({ slug: 'json-array-to-map', cat: 'data',name: 'مصفوفة JSON ← كائن خريطة', action: 'حوّل', desc: 'يحوّل مصفوفة كائنات لكائن مفاتيحه من حقل.', kw: 'json خريطة map مفاتيح',
    fields: [A('text', 'JSON', '[{"id":1,"n":"a"}]', 6), F('key', 'حقل المفتاح', 'id')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var out = {}; d.forEach(function (o) { if (o && o[v.key] != null) out[o[v.key]] = o; }); return { out: JSON.stringify(out, null, 2), msg: Object.keys(out).length + ' مفتاح' }; },
    tests: [{ in: { text: '[{"id":1,"n":"a"}]', key: 'id' }, has: '"1"' }] });

  t({ slug: 'percentage-diff', cat: 'utilities', name: 'الفرق بين قيمتين', action: 'احسب', desc: 'يحسب الفرق المطلق والنسبة بين قيمتين.', kw: 'فرق نسبة قيمتين مقارنة',
    fields: [N('a', 'القيمة الأولى', 100, -100000000, 100000000), N('b', 'القيمة التانية', 120, -100000000, 100000000)],
    run: function (v) { var a = Number(v.a) || 0, b = Number(v.b) || 0; return { out: 'الفرق: ' + rd(b - a) + '\nالنسبة: ' + (a ? rd((b - a) / Math.abs(a) * 100) + '%' : '—') + '\n\nالاتجاه: ' + (b > a ? 'زيادة' : b < a ? 'نقص' : 'زيادة صفرية') }; },
    tests: [{ in: { a: 100, b: 120 }, has: 'النسبة: 20%' }] });
  t({ slug: 'minutes-to-hours', cat: 'utilities', name: 'دقايق ← ساعات', action: 'حوّل', desc: 'يحوّل الدقايق لساعات عشرية وصيغة ساعة:دقيقة.', kw: 'دقايق ساعات تحويل وقت',
    fields: [N('min', 'عدد الدقايق', 135, 0, 100000)],
    run: function (v) { var m = Number(v.min) || 0; return { out: 'ساعات عشرية: ' + rd(m / 60, 2) + '\nبصيغة: ' + Math.floor(m / 60) + ':' + ('0' + Math.round(m % 60)).slice(-2) }; },
    tests: [{ in: { min: 90 }, has: 'ساعات عشرية: 1.5' }] });
  t({ slug: 'weeks-to-months', cat: 'utilities', name: 'أسابيع ← شهور', action: 'حوّل', desc: 'يحوّل عدد الأسابيع لشهور وأيام.', kw: 'اسابيع شهور تحويل',
    fields: [N('weeks', 'عدد الأسابيع', 6, 0, 500)],
    run: function (v) { var w = Number(v.weeks) || 0; return { out: 'أيام: ' + rd(w * 7, 1) + '\nشهور تقريبية: ' + rd(w * 7 / 30.44, 2) + '\n\n(الشهر ≈ ٤.٣٤ أسبوع)' }; },
    tests: [{ in: { weeks: 4 }, has: 'أيام: 28' }] });
  t({ slug: 'day-of-year', cat: 'utilities',name: 'رقم اليوم في السنة', action: 'احسب', desc: 'يطلع رقم اليوم في السنة والفاضل منها.', kw: 'يوم سنة ترتيب',
    fields: [F('date', 'التاريخ (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) { var m = String(v.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return { error: 'اكتب التاريخ بصيغة YYYY-MM-DD.' }; var d = Date.UTC(+m[1], +m[2] - 1, +m[3]), start = Date.UTC(+m[1], 0, 1); var day = Math.floor((d - start) / 86400000) + 1; var total = ((+m[1] % 4 === 0 && +m[1] % 100 !== 0) || +m[1] % 400 === 0) ? 366 : 365; return { out: 'اليوم رقم: ' + day + ' من ' + total + '\nفاضل: ' + (total - day) + ' يوم\nالنسبة: ' + rd(day / total * 100, 1) + '%' }; },
    tests: [{ in: { date: '2026-12-08' }, has: 'اليوم رقم: 342' }] });
  t({ slug: 'date-from-day-of-year', cat: 'utilities',name: 'تاريخ من ترتيب اليوم بالسنة', action: 'احسب', desc: 'يطلع التاريخ من رقم اليوم في السنة.', kw: 'تاريخ يوم سنة تحويل',
    fields: [N('year', 'السنة', 2026, 1900, 2200), N('day', 'رقم اليوم', 342, 1, 366)],
    run: function (v) { var y = Number(v.year) || 2026, d = Math.max(1, Math.min(366, Number(v.day) || 1)); var dt = new Date(Date.UTC(y, 0, d)); if (dt.getUTCFullYear() !== y) return { error: 'السنة دي مش فيها اليوم ده.' }; return { out: dt.toISOString().slice(0, 10) }; },
    tests: [{ in: { year: 2026, day: 1 }, out: '2026-01-01' }] });

  t({ slug: 'css-placeholder-style', cat: 'developer', name: 'تنسيق placeholder', action: 'ولّد', desc: 'يولّد كود CSS لتنسيق نص placeholder في الحقول.', kw: 'css placeholder حقل تنسيق',
    fields: [F('color', 'اللون', 'rgba(255,255,255,.5)'), F('size', 'حجم الخط', '14px')],
    run: function (v) { return { out: 'input::placeholder,\ntextarea::placeholder {\n  color: ' + (v.color || 'rgba(255,255,255,.5)') + ';\n  font-size: ' + (v.size || '14px') + ';\n  opacity: 1;\n}', lang: 'css' }; },
    tests: [{ in: { color: '#999', size: '14px' }, has: '::placeholder' }] });
  t({ slug: 'css-focus-ring', cat: 'developer', name: 'حلقة التركيز', action: 'ولّد', desc: 'يولّد كود حلقة تركيز واضحة للوصول (a11y).', kw: 'a11y focus تركيز وصول css',
    fields: [F('color', 'اللون', '#c6f24e'), F('width', 'العرض', '3px'), F('offset', 'المسافة', '2px')],
    run: function (v) { return { out: ':focus-visible {\n  outline: ' + (v.width || '3px') + ' solid ' + (v.color || '#c6f24e') + ';\n  outline-offset: ' + (v.offset || '2px') + ';\n  border-radius: 4px;\n}\n\n/* شيل الحلقة الافتراضية بس لما :focus-visible يشتغل */\n:focus:not(:focus-visible) {\n  outline: none;\n}', lang: 'css' }; },
    tests: [{ in: { color: '#000', width: '2px', offset: '2px' }, has: ':focus-visible' }] });
  t({ slug: 'html-noscript-fallback', cat: 'developer', name: 'بديل بدون JS', action: 'ولّد', desc: 'يولّد بلوك noscript برسالة واضحة.', kw: 'html noscript جافاسكربت بديل',
    fields: [F('msg', 'الرسالة', 'الموقع ده محتاج جافاسكربت عشان يشتغل.')],
    run: function (v) { return { out: '<noscript>\n  <div class="noscript" role="alert">\n    <p>' + (v.msg || '') + '</p>\n  </div>\n</noscript>\n\n<style>\n.noscript{background:#2a2233;color:#fff;padding:16px;border-radius:12px;text-align:center}\n</style>', lang: 'html' }; },
    tests: [{ in: { msg: 'x' }, has: '<noscript>' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch18.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
