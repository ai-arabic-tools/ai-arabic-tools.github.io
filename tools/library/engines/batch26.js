/* دفعة ٢٦: ٢٢ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'vowels-counter', cat: 'text', name: 'عدّ حروف العلة', action: 'احسب', desc: 'يعد حروف العلة الإنجليزية (a e i o u) في النص.', kw: 'حروف علة عد vowels',
    fields: [A('text', 'النص', 'hello world', 4)],
    run: function (v) { var s = String(v.text || ''), m = s.match(/[aeiouAEIOU]/g) || []; var cons = (s.match(/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g) || []).length; return { out: 'حروف العلة: ' + m.length + '\nالحروف الساكنة: ' + cons + '\nالنسبة: ' + (m.length + cons ? rd(m.length / (m.length + cons) * 100, 1) : 0) + '%' }; },
    tests: [{ in: { text: 'ae' }, has: 'حروف العلة: 2' }] });
  t({ slug: 'vowels-remover', cat: 'text', name: 'شيل حروف العلة', action: 'شيل', desc: 'يشيل حروف العلة الإنجليزية من النص.', kw: 'حروف علة حذف',
    fields: [A('text', 'النص', 'hello world', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/[aeiouAEIOU]/g, '') }; },
    tests: [{ in: { text: 'hello' }, out: 'hll' }] });
  t({ slug: 'alternate-case', cat: 'text', name: 'تبديل حالة الحروف', action: 'بدّل', desc: 'يبدّل بين كابيتال وسمول حرف ورا حرف.', kw: 'حالة حروف كابيتال سمول تبديل',
    fields: [A('text', 'النص', 'hello world', 4)],
    run: function (v) { var s = String(v.text || ''), out = '', k = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; if (!/[A-Za-z]/.test(c)) { out += c; continue; } out += (k++ % 2 === 0 ? c.toUpperCase() : c.toLowerCase()); } return { out: out }; },
    tests: [{ in: { text: 'abcd' }, out: 'AbCd' }] });
  t({ slug: 'caesar-shift', cat: 'text', name: 'تشفير قيصر', action: 'طبّق', desc: 'يزحزح الحروف الإنجليزية بعدد خطوات (ROT-n) للفك والتشفير.', kw: 'قيصر تشفير rot13 ازاحة',
    fields: [A('text', 'النص', 'Hello', 4), N('shift', 'عدد الخطوات', 13, -25, 25)],
    run: function (v) { var n = Number(v.shift) || 0, out = String(v.text || '').replace(/[a-zA-Z]/g, function (c) { var base = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - base + n + 26) % 26 + 26) % 26 + base); }); return { out: out, msg: 'نفس الأداة تفك لو أدخلت الرقم بالسالب.' }; },
    tests: [{ in: { text: 'Hello', shift: 13 }, out: 'Uryyb' }] });
  t({ slug: 'brackets-stripper', cat: 'text', name: 'شيل الأقواس', action: 'شيل', desc: 'يشيل الأقواس بكل أنواعها ويسيب اللي جواها.', kw: 'اقواس حذف نص',
    fields: [A('text', 'النص', 'كلام (ملاحظة) [كمان]', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/[()\[\]{}<>«»]/g, '') }; },
    tests: [{ in: { text: 'a(b)c' }, out: 'abc' }] });
  t({ slug: 'count-paragraphs', cat: 'text', name: 'عدّ الفقرات', action: 'احسب', desc: 'يعد الفقرات (البلوكات المفصولة بسطر فاضي).', kw: 'فقرات عد نص',
    fields: [A('text', 'النص', 'فقرة أولى\n\nفقرة تانية', 6)],
    run: function (v) { var ps = String(v.text || '').split(/\n\s*\n/).filter(function (x) { return x.trim(); }); var words = String(v.text || '').split(/\s+/).filter(Boolean).length; return { out: 'عدد الفقرات: ' + ps.length + '\nمتوسط الكلمات للفقرة: ' + (ps.length ? Math.round(words / ps.length) : 0) }; },
    tests: [{ in: { text: 'a\n\nb' }, has: 'عدد الفقرات: 2' }] });
  t({ slug: 'insert-char-every-n', cat: 'text', name: 'حط حرف كل عدد', action: 'حط', desc: 'يحط حرف معيّن كل عدد من الحروف (زي الشرطات في الأرقام).', kw: 'حرف فاصل كل عدد ارقام',
    fields: [F('text', 'النص', '01099552221'), N('n', 'كل كام حرف', 4, 1, 50), F('ch', 'الحرف', '-')],
    run: function (v) { var s = String(v.text || '').replace(/\s/g, ''), n = Math.max(1, Math.floor(Number(v.n) || 1)), ch = v.ch || '-', out = []; for (var i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); return { out: out.join(ch) }; },
    tests: [{ in: { text: '12345678', n: 4, ch: '-' }, out: '1234-5678' }] });

  t({ slug: 'csv-drop-column', cat: 'data', name: 'شيل عمود من CSV', action: 'شيل', desc: 'يشيل عمود بالاسم من ملف CSV.', kw: 'csv عمود حذف شيل',
    fields: [A('text', 'CSV', 'a,b,c\n1,2,3', 6), F('col', 'اسم العمود', 'b')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; if (h.length < 2) return { error: 'مش ممكن تشيل العمود الوحيد.' }; return { out: r.map(function (row) { return row.filter(function (_, j) { return j !== i; }).join(','); }).join('\n') }; },
    tests: [{ in: { text: 'a,b\n1,2', col: 'b' }, out: 'a\n1' }] });
  t({ slug: 'csv-head-rows', cat: 'data', name: 'أول صفوف CSV', action: 'طلع', desc: 'يطلع أول عدد صفوف من CSV مع العناوين.', kw: 'csv اول صفوف head',
    fields: [A('text', 'CSV', 'v\n1\n2\n3', 6), N('n', 'عدد الصفوف', 2, 1, 10000)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'محتاج بيانات.' }; var n = Math.max(1, Math.floor(Number(v.n) || 1)); var out = [r[0].join(',')].concat(r.slice(1, n + 1).map(function (x) { return x.join(','); })); return { out: out.join('\n'), msg: (out.length - 1) + ' صف من ' + (r.length - 1) }; },
    tests: [{ in: { text: 'v\n1\n2\n3', n: 1 }, out: 'v\n1' }] });
  t({ slug: 'csv-tail-rows', cat: 'data', name: 'آخر صفوف CSV', action: 'طلع', desc: 'يطلع آخر عدد صفوف من CSV مع العناوين.', kw: 'csv اخر صفوف tail',
    fields: [A('text', 'CSV', 'v\n1\n2\n3', 6), N('n', 'عدد الصفوف', 2, 1, 10000)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'محتاج بيانات.' }; var n = Math.max(1, Math.floor(Number(v.n) || 1)); var out = [r[0].join(',')].concat(r.slice(Math.max(1, r.length - n)).map(function (x) { return x.join(','); })); return { out: out.join('\n'), msg: (out.length - 1) + ' صف من ' + (r.length - 1) }; },
    tests: [{ in: { text: 'v\n1\n2\n3', n: 2 }, out: 'v\n2\n3' }] });
  t({ slug: 'json-merge-arrays', cat: 'data', name: 'دمج مصفوفتين', action: 'ادمج', desc: 'يدمج مصفوفتين JSON في مصفوفة واحدة.', kw: 'json دمج مصفوفات merge',
    fields: [A('a', 'المصفوفة الأولى', '[1,2]', 4), A('b', 'المصفوفة التانية', '[3]', 4), S('mode', 'الطريقة', [['concat', 'ضم'], ['unique', 'ضم مع شيل المكرر']], 'concat')],
    run: function (v) { var p = function (s) { try { var d = JSON.parse(s || '[]'); return Array.isArray(d) ? d : null; } catch (e) { return null; } }; var x = p(v.a), y = p(v.b); if (!x || !y) return { error: 'لازم مصفوفتين JSON صالحتين.' }; var out = x.concat(y); if (v.mode === 'unique') { var seen = {}; out = out.filter(function (o) { var k = JSON.stringify(o); if (seen[k]) return false; seen[k] = 1; return true; }); } return { out: JSON.stringify(out), msg: out.length + ' عنصر' }; },
    tests: [{ in: { a: '[1]', b: '[2]', mode: 'concat' }, out: '[1,2]' }] });
  t({ slug: 'json-stringify-compact', cat: 'data', name: 'JSON في سطر واحد', action: 'اضغط', desc: 'يحوّل JSON منسّق لسطر واحد من غير مسافات.', kw: 'json ضغط سطر واحد minify',
    fields: [A('text', 'JSON', '{\n  "a": 1\n}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || 'null'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var out = JSON.stringify(d); return { out: out, msg: 'الطول: ' + out.length + ' حرف' }; },
    tests: [{ in: { text: '{ "a" : 1 }' }, out: '{"a":1}' }] });
  t({ slug: 'csv-value-frequency', cat: 'data', name: 'تكرار القيم في عمود', action: 'احسب', desc: 'يطلع كل قيمة في عمود وكام مرة اتكررت.', kw: 'csv تكرار قيم عدد frequency',
    fields: [A('text', 'CSV', 'd\nA\nB\nA', 6), F('col', 'العمود', 'd')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var m = {}, order = []; r.slice(1).forEach(function (x) { var k = (x[i] || '').trim(); if (!(k in m)) { m[k] = 0; order.push(k); } m[k]++; }); order.sort(function (a, b) { return m[b] - m[a]; }); return { out: order.map(function (k) { return k + ': ' + m[k]; }).join('\n'), msg: order.length + ' قيمة مختلفة' }; },
    tests: [{ in: { text: 'd\nA\nA\nB', col: 'd' }, has: 'A: 2' }] });

  t({ slug: 'bmi-index', cat: 'utilities', name: 'مؤشر كتلة الجسم', action: 'احسب', desc: 'يحسب BMI من الوزن والطول ويقول التصنيف.', kw: 'bmi كتلة الجسم وزن طول',
    fields: [N('kg', 'الوزن (كجم)', 75, 20, 300), N('cm', 'الطول (سم)', 175, 100, 250)],
    run: function (v) { var m = (Number(v.cm) || 0) / 100; if (!m) return { error: 'الطول غلط.' }; var b = (Number(v.kg) || 0) / (m * m); var cat = b < 18.5 ? 'نقص وزن' : b < 25 ? 'وزن طبيعي' : b < 30 ? 'زيادة وزن' : 'سمنة'; return { out: 'BMI: ' + rd(b, 1) + '\nالتصنيف: ' + cat + '\n\nالوزن الصحي للمدى: ' + rd(18.5 * m * m, 1) + ' – ' + rd(24.9 * m * m, 1) + ' كجم' }; },
    tests: [{ in: { kg: 70, cm: 175 }, has: 'BMI: 22.9' }] });
  t({ slug: 'percent-of-number', cat: 'utilities', name: 'نسبة من رقم', action: 'احسب', desc: 'يحسب نسبة مئوية من رقم.', kw: 'نسبة مئوية من رقم',
    fields: [N('num', 'الرقم', 1200, -1000000000, 1000000000), N('pct', 'النسبة %', 15, -1000, 1000)],
    run: function (v) { var n = Number(v.num) || 0, p = Number(v.pct) || 0; return { out: p + '% من ' + n + ' = ' + rd(n * p / 100) + '\nالرقم بعد الزيادة: ' + rd(n * (1 + p / 100)) + '\nبعد النقص: ' + rd(n * (1 - p / 100)) }; },
    tests: [{ in: { num: 200, pct: 10 }, has: '= 20' }] });
  t({ slug: 'percent-change', cat: 'utilities', name: 'نسبة التغير', action: 'احسب', desc: 'يحسب نسبة الزيادة أو النقص بين رقمين.', kw: 'نسبة تغير زيادة نقص',
    fields: [N('a', 'القيمة القديمة', 200, -1000000000, 1000000000), N('b', 'القيمة الجديدة', 250, -1000000000, 1000000000)],
    run: function (v) { var a = Number(v.a) || 0, b = Number(v.b) || 0; if (!a) return { error: 'القيمة القديمة مش ممكن تكون صفر.' }; var ch = (b - a) / Math.abs(a) * 100; return { out: 'التغير: ' + rd(b - a) + '\nالنسبة: ' + rd(ch) + '%\n' + (ch > 0 ? '📈 زيادة' : ch < 0 ? '📉 نقص' : 'ثابت') }; },
    tests: [{ in: { a: 200, b: 250 }, has: 'النسبة: 25%' }] });
  t({ slug: 'compound-savings', cat: 'utilities', name: 'توفير بفايدة مركبة', action: 'احسب', desc: 'يحسب قيمة مبلغ توفير بعد سنوات بفايدة مركبة وإضافة شهرية.', kw: 'توفير فايدة مركبة استثمار',
    fields: [N('start', 'المبلغ الابتدائي', 20000, 0, 100000000), N('monthly', 'إضافة شهرية', 2000, 0, 10000000), N('rate', 'الفايدة السنوية %', 12, 0, 100), N('years', 'عدد السنين', 5, 0.1, 60)],
    run: function (v) { var s = Number(v.start) || 0, m = Number(v.monthly) || 0, r = (Number(v.rate) || 0) / 100 / 12, n = Math.round((Number(v.years) || 0) * 12); var bal = s; for (var i = 0; i < n; i++) bal = bal * (1 + r) + m; var paid = s + m * n; return { out: 'القيمة بعد المدة: ' + rd(bal) + '\nاللي دفعته: ' + rd(paid) + '\nمكسب الفايدة: ' + rd(bal - paid) }; },
    tests: [{ in: { start: 1000, monthly: 0, rate: 0, years: 1 }, has: 'القيمة بعد المدة: 1000' }] });
  t({ slug: 'days-until-date', cat: 'utilities', name: 'فاضل كام يوم', action: 'احسب', desc: 'يحسب كام يوم فاضل على تاريخ معيّن.', kw: 'ايام فاضلة تاريخ موعد',
    fields: [F('date', 'التاريخ (YYYY-MM-DD)', '2027-01-01'), F('today', 'من تاريخ (اختياري)', '')],
    run: function (v) { var m = String(v.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return { error: 'اكتب التاريخ بصيغة YYYY-MM-DD.' }; var target = Date.UTC(+m[1], +m[2] - 1, +m[3]); var now = new Date(); var base = v.today && /^\d{4}-\d{2}-\d{2}$/.test(v.today) ? (function () { var t = v.today.split('-'); return Date.UTC(+t[0], +t[1] - 1, +t[2]); })() : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()); var d = Math.round((target - base) / 86400000); return { out: (d >= 0 ? 'فاضل ' + d + ' يوم' : 'فات ' + Math.abs(d) + ' يوم') + '\nالأسابيع: ' + rd(d / 7, 1) }; },
    tests: [{ in: { date: '2027-01-01', today: '2026-12-01' }, has: 'فاضل 31 يوم' }] });

  t({ slug: 'html-select-options', cat: 'developer', name: 'قائمة اختيار HTML', action: 'ولّد', desc: 'يولّد select من قايمة سطور، مع تحديد الاختيار الافتراضي.', kw: 'html select قائمة اختيار options',
    fields: [A('text', 'الخيارات (سطر لكل خيار)', 'القاهرة\nالجيزة', 5), F('name', 'اسم الحقل', 'city'), F('selected', 'المختار افتراضيًا', '')],
    run: function (v) { var ls = L(v.text).filter(function (x) { return x.trim(); }); if (!ls.length) return { error: 'اكتب خيار واحد على الأقل.' }; var sel = String(v.selected || '').trim(); var out = ['<select name="' + (v.name || 'field') + '" id="' + (v.name || 'field') + '">']; ls.forEach(function (l) { var x = l.trim(); out.push('  <option value="' + x + '"' + (x === sel ? ' selected' : '') + '>' + x + '</option>'); }); out.push('</select>'); return { out: out.join('\n'), lang: 'html' }; },
    tests: [{ in: { text: 'a\nb', name: 'f', selected: 'b' }, has: '<option value="b" selected>b</option>' }] });
  t({ slug: 'css-button-style', cat: 'developer', name: 'تنسيق زرار', action: 'ولّد', desc: 'يولّد كود CSS لزرار بحالة hover واضحة.', kw: 'css زرار button تنسيق',
    fields: [F('bg', 'اللون', '#c6f24e'), F('fg', 'لون النص', '#0b0f0a'), N('radius', 'الاستدارة (px)', 10, 0, 50)],
    run: function (v) { return { out: '.btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 10px 18px;\n  border: 0;\n  border-radius: ' + v.radius + 'px;\n  background: ' + v.bg + ';\n  color: ' + v.fg + ';\n  font: inherit;\n  font-weight: 700;\n  cursor: pointer;\n  transition: filter .15s, transform .15s;\n}\n\n.btn:hover { filter: brightness(1.08); }\n\n.btn:active { transform: translateY(1px); }\n\n.btn:focus-visible { outline: 2px solid ' + v.fg + '; outline-offset: 2px; }\n\n.btn:disabled { opacity: .5; cursor: not-allowed; }', lang: 'css' }; },
    tests: [{ in: { bg: '#fff', fg: '#000', radius: 8 }, has: '.btn:focus-visible' }] });
  t({ slug: 'sql-update-statement', cat: 'developer', name: 'بناء أمر UPDATE', action: 'ولّد', desc: 'يبني أمر UPDATE آمن مع شرط WHERE إجباري.', kw: 'sql update تعديل بناء',
    fields: [F('table', 'الجدول', 'users'), F('set', 'التعديل (col = value)', "status = 'active'"), F('where', 'الشرط', 'id = 1')],
    run: function (v) { if (!String(v.where || '').trim()) return { error: 'الشرط WHERE مطلوب — من غيره هتعدّل كل الصفوف.' }; return { out: 'UPDATE ' + v.table + '\nSET ' + v.set + '\nWHERE ' + v.where + ';', lang: 'sql', msg: 'شغّل SELECT بنفس الشرط الأول للتأكد.' }; },
    tests: [{ in: { table: 't', set: 'a = 1', where: 'id = 1' }, has: 'WHERE id = 1;' }] });
  t({ slug: 'regex-arabic-text', cat: 'developer', name: 'نمط للحروف العربية', action: 'ولّد', desc: 'يولّد نمط Regex للتحقق من نص عربي أو أرقام.', kw: 'regex عربي نمط تحقق حروف',
    fields: [S('kind', 'النوع', [['letters', 'حروف عربية فقط'], ['withSpace', 'حروف ومسافات'], ['mixed', 'حروف عربية وأرقام']], 'letters')],
    run: function (v) { var map = { letters: ['^[\\u0600-\\u06FF]+$', 'حروف عربية فقط'], withSpace: ['^[\\u0600-\\u06FF\\s]+$', 'حروف عربية ومسافات'], mixed: ['^[\\u0600-\\u06FF0-9\\s]+$', 'حروف عربية وأرقام ومسافات'] }; var p = map[v.kind] || map.letters; return { out: p[0] + '\n\n// ' + p[1] + '\n// مثال JS: new RegExp(String.raw`' + p[0] + '`).test(input)', lang: 'js' }; },
    tests: [{ in: { kind: 'letters' }, has: '\\u0600-\\u06FF' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch26.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
