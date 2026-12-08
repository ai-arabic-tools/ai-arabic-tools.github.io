/* دفعة ٢٤: ٢٠ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'remove-symbols', cat: 'text', name: 'شيل الرموز', action: 'شيل', desc: 'يشيل الرموز الخاصة ويسيب الحروف والأرقام والمسافات.', kw: 'رموز حذف تنظيف نص',
    fields: [A('text', 'النص', 'a@b#c!d', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/[^\p{L}\p{N}\s]/gu, '') }; },
    tests: [{ in: { text: 'a@b' }, out: 'ab' }] });
  t({ slug: 'count-capital-words', cat: 'text', name: 'عدّ الكلمات الكابيتال', action: 'احسب', desc: 'يعد الكلمات اللي بتبدأ بحرف كابيتال.', kw: 'كلمات كابيتال عد',
    fields: [A('text', 'النص', 'Hello world From Cairo', 4)],
    run: function (v) { var w = String(v.text || '').split(/\s+/).filter(Boolean); var n = w.filter(function (x) { return /^[A-Z]/.test(x); }).length; return { out: 'كلمات كابيتال: ' + n + ' من ' + w.length + '\nالنسبة: ' + (w.length ? rd(n / w.length * 100, 1) : 0) + '%' }; },
    tests: [{ in: { text: 'Hello world' }, has: 'كلمات كابيتال: 1' }] });
  t({ slug: 'swap-first-last-line', cat: 'text', name: 'تبديل أول وآخر سطر', action: 'بدّل', desc: 'يبدّل مكان أول سطر وآخر سطر.', kw: 'تبديل سطور اول اخر',
    fields: [A('text', 'السطور', 'a\nb\nc', 5)],
    run: function (v) { var ls = L(v.text); if (ls.length < 2) return { out: ls.join('\n') }; var tmp = ls[0]; ls[0] = ls[ls.length - 1]; ls[ls.length - 1] = tmp; return { out: ls.join('\n') }; },
    tests: [{ in: { text: 'a\nb\nc' }, out: 'c\nb\na' }] });
  t({ slug: 'wrap-in-brackets', cat: 'text', name: 'تحط النص بين قوسين', action: 'غلّف', desc: 'يحط النص كله بين قوسين أو علامتين تختارهم.', kw: 'اقواس تغليف نص',
    fields: [A('text', 'النص', 'نص', 3), S('type', 'النوع', [['()', '( )'], ['[]', '[ ]'], ['{}', '{ }'], ['<>', '< >']], '()')],
    run: function (v) { var map = { '()': ['(', ')'], '[]': ['[', ']'], '{}': ['{', '}'], '<>': ['<', '>'] }; var p = map[v.type] || map['()']; return { out: p[0] + String(v.text || '').trim() + p[1] }; },
    tests: [{ in: { text: 'x', type: '[]' }, out: '[x]' }] });
  t({ slug: 'join-with-tabs', cat: 'text', name: 'ضم السطور بتاب', action: 'اضم', desc: 'يضم السطور في سطر واحد بتابات (جاهز لإكسل).', kw: 'تاب ضم سطور اكسل',
    fields: [A('text', 'السطور', 'a\nb', 5)],
    run: function (v) { var ls = L(v.text).filter(function (x) { return x.trim(); }); return { out: ls.map(function (x) { return x.trim(); }).join('\t'), msg: ls.length + ' خلية' }; },
    tests: [{ in: { text: 'a\nb' }, out: 'a\tb' }] });

  t({ slug: 'csv-column-reverse', cat: 'data', name: 'عكس ترتيب عمود', action: 'اعكس', desc: 'يعكس ترتيب القيم في عمود واحد بس.', kw: 'csv عكس عمود ترتيب',
    fields: [A('text', 'CSV', 'v\n1\n2\n3', 6), F('col', 'العمود', 'v')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var vals = r.slice(1).map(function (x) { return x[i]; }).reverse(); var out = [r[0].join(',')]; r.slice(1).forEach(function (x, k) { var c = x.slice(); c[i] = vals[k]; out.push(c.join(',')); }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'v\n1\n2', col: 'v' }, out: 'v\n2\n1' }] });
  t({ slug: 'csv-filter-rows', cat: 'data', name: 'فلترة صفوف بقيمة', action: 'فلتر', desc: 'يسيب الصفوف اللي عمود فيها يساوي قيمة معيّنة.', kw: 'csv فلترة صفوف قيمة',
    fields: [A('text', 'CSV', 'd,n\nA,1\nB,2\nA,3', 6), F('col', 'العمود', 'd'), F('value', 'القيمة', 'A')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var want = String(v.value || '').trim(); var body = r.slice(1).filter(function (x) { return (x[i] || '').trim() === want; }); if (!body.length) return { error: 'مفيش صفوف مطابقة.' }; return { out: [r[0].join(',')].concat(body.map(function (x) { return x.join(','); })).join('\n'), msg: body.length + ' صف' }; },
    tests: [{ in: { text: 'd\nA\nB\nA', col: 'd', value: 'A' }, out: 'd\nA\nA' }] });
  t({ slug: 'json-unique-values', cat: 'data', name: 'قيم فريدة من مصفوفة', action: 'استخرج', desc: 'يطلع القيم الفريدة في حقل عبر مصفوفة كائنات.', kw: 'json قيم فريدة مفتاح',
    fields: [A('text', 'JSON', '[{"d":"A"},{"d":"A"},{"d":"B"}]', 6), F('key', 'المفتاح', 'd')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var seen = {}, out = []; d.forEach(function (o) { var k = o ? o[v.key] : undefined; if (k === undefined || seen[k]) return; seen[k] = 1; out.push(k); }); if (!out.length) return { error: 'مفيش قيم.' }; return { out: out.map(String).join('\n'), msg: out.length + ' قيمة فريدة' }; },
    tests: [{ in: { text: '[{"d":"A"},{"d":"A"},{"d":"B"}]', key: 'd' }, out: 'A\nB' }] });
  t({ slug: 'json-array-pad', cat: 'data', name: 'تكميل مصفوفة', action: 'كمّل', desc: 'يكمّل مصفوفة لطول معيّن بقيمة افتراضية.', kw: 'json تكميل مصفوفة طول',
    fields: [A('text', 'JSON', '[1,2]', 6), N('len', 'الطول المطلوب', 4, 1, 10000), F('fill', 'قيمة التكميل', '0')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var len = Number(v.len) || 0, fill = v.fill === '' ? null : (isNaN(Number(v.fill)) ? v.fill : Number(v.fill)); while (d.length < len) d.push(fill); return { out: JSON.stringify(d), msg: d.length + ' عنصر' }; },
    tests: [{ in: { text: '[1]', len: 3, fill: '0' }, out: '[1,0,0]' }] });
  t({ slug: 'json-to-checklist', cat: 'data', name: 'JSON ← قائمة مهام', action: 'حوّل', desc: 'يحوّل مصفوفة كائنات لقائمة مهام Markdown.', kw: 'json markdown مهام checklist',
    fields: [A('text', 'JSON', '[{"t":"شغل","done":false}]', 6), F('k1', 'حقل النص', 't'), F('k2', 'حقل الحالة', 'done')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var out = d.map(function (o) { var done = v.k2 && o && o[v.k2]; return '- [' + (done ? 'x' : ' ') + '] ' + (o && o[v.k1] != null ? o[v.k1] : ''); }); return { out: out.join('\n'), msg: out.length + ' مهمة' }; },
    tests: [{ in: { text: '[{"t":"a","done":true}]', k1: 't', k2: 'done' }, out: '- [x] a' }] });

  t({ slug: 'age-difference', cat: 'utilities', name: 'الفرق بين تاريخين', action: 'احسب', desc: 'يحسب الفرق بين تاريخين بالسنين والشهور والأيام.', kw: 'فرق تواريخ عمر مدة',
    fields: [F('a', 'التاريخ الأول (YYYY-MM-DD)', '2003-12-17'), F('b', 'التاريخ التاني (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) { var m1 = String(v.a || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), m2 = String(v.b || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m1 || !m2) return { error: 'اكتب التاريخين بصيغة YYYY-MM-DD.' }; var d1 = new Date(Date.UTC(+m1[1], +m1[2] - 1, +m1[3])), d2 = new Date(Date.UTC(+m2[1], +m2[2] - 1, +m2[3])); if (d2 < d1) { var tmp = d1; d1 = d2; d2 = tmp; } var y = d2.getUTCFullYear() - d1.getUTCFullYear(), m = d2.getUTCMonth() - d1.getUTCMonth(), dd = d2.getUTCDate() - d1.getUTCDate(); if (dd < 0) { m--; dd += new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate(); } if (m < 0) { y--; m += 12; } var days = Math.round((d2 - d1) / 86400000); return { out: y + ' سنة و' + m + ' شهر و' + dd + ' يوم\n\nإجمالي الأيام: ' + days + '\nالأسابيع: ' + Math.floor(days / 7) }; },
    tests: [{ in: { a: '2003-12-17', b: '2026-12-08' }, has: '22 سنة' }] });
  t({ slug: 'hourly-earnings', cat: 'utilities', name: 'دخل بالساعة', action: 'احسب', desc: 'يحسب الدخل من أجر الساعة وعدد الساعات.', kw: 'دخل ساعة أجر حساب',
    fields: [N('rate', 'أجر الساعة', 100, 0, 1000000), N('hours', 'عدد الساعات', 160, 0, 1000), N('extra', 'ساعات إضافية (١.٥×)', 0, 0, 500)],
    run: function (v) { var base = (Number(v.rate) || 0) * (Number(v.hours) || 0); var ot = (Number(v.rate) || 0) * 1.5 * (Number(v.extra) || 0); return { out: 'الأساسي: ' + rd(base) + '\nالإضافي: ' + rd(ot) + '\nالإجمالي: ' + rd(base + ot) }; },
    tests: [{ in: { rate: 100, hours: 10, extra: 0 }, has: 'الإجمالي: 1000' }] });
  t({ slug: 'loan-interest-total', cat: 'utilities', name: 'إجمالي فوايد القرض', action: 'احسب', desc: 'يحسب القسط وإجمالي الفوايد على قرض.', kw: 'قرض فوايد قسط اجمالي',
    fields: [N('amount', 'مبلغ القرض', 100000, 0, 100000000), N('rate', 'الفايدة السنوية %', 18, 0, 100), N('years', 'المدة (سنة)', 3, 0.1, 50)],
    run: function (v) { var p = Number(v.amount) || 0, r = (Number(v.rate) || 0) / 100 / 12, n = (Number(v.years) || 0) * 12; var pay = r > 0 ? p * r / (1 - Math.pow(1 + r, -n)) : p / (n || 1); var total = pay * n; return { out: 'القسط الشهري: ' + rd(pay) + '\nإجمالي المدفوع: ' + rd(total) + '\nإجمالي الفوايد: ' + rd(total - p) + '\n\nنسبة الفوايد: ' + rd((total - p) / (p || 1) * 100) + '%' }; },
    tests: [{ in: { amount: 12000, rate: 0, years: 1 }, has: 'القسط الشهري: 1000' }] });
  t({ slug: 'weeks-between', cat: 'utilities', name: 'الأسابيع بين تاريخين', action: 'احسب', desc: 'يحسب عدد الأسابيع الكاملة بين تاريخين.', kw: 'اسابيع بين تواريخ',
    fields: [F('a', 'من (YYYY-MM-DD)', '2026-01-01'), F('b', 'لـ (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) { var m1 = String(v.a || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), m2 = String(v.b || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m1 || !m2) return { error: 'اكتب التاريخين بصيغة YYYY-MM-DD.' }; var days = Math.round((Date.UTC(+m2[1], +m2[2] - 1, +m2[3]) - Date.UTC(+m1[1], +m1[2] - 1, +m1[3])) / 86400000); return { out: 'الأيام: ' + days + '\nالأسابيع الكاملة: ' + Math.floor(days / 7) + '\nالباقي: ' + (days % 7) + ' يوم' }; },
    tests: [{ in: { a: '2026-01-01', b: '2026-01-15' }, has: 'الأسابيع الكاملة: 2' }] });
  t({ slug: 'cost-per-km', cat: 'utilities', name: 'تكلفة الكيلومتر', action: 'احسب', desc: 'يحسب تكلفة تشغيل العربية لكل كيلومتر.', kw: 'عربية بنزين تكلفة كيلومتر',
    fields: [N('price', 'سعر اللتر', 15, 0, 1000), N('cons', 'الاستهلاك (لتر/١٠٠كم)', 8, 1, 50), N('extra', 'مصاريف إضافية لكل ١٠٠كم', 0, 0, 10000)],
    run: function (v) { var fuel = (Number(v.cons) || 0) * (Number(v.price) || 0) / 100; var per = fuel + (Number(v.extra) || 0) / 100; return { out: 'تكلفة الكيلومتر: ' + rd(per, 3) + '\nلكل ١٠٠ كم: ' + rd(per * 100) + '\nلكل ١٠٠٠ كم: ' + rd(per * 1000) }; },
    tests: [{ in: { price: 15, cons: 10, extra: 0 }, has: 'لكل ١٠٠ كم: 150' }] });
  t({ slug: 'budget-left', cat: 'utilities', name: 'الباقي من الميزانية', action: 'احسب', desc: 'يحسب الباقي من ميزانية الشهر بعد المصاريف.', kw: 'ميزانية مصاريف باقي شهر',
    fields: [N('budget', 'الميزانية', 20000, 0, 100000000), N('spent', 'اللي اتصرف', 13500, 0, 100000000), N('days', 'فاضل كام يوم', 12, 0, 31)],
    run: function (v) { var left = (Number(v.budget) || 0) - (Number(v.spent) || 0); var per = Number(v.days) > 0 ? left / Number(v.days) : left; return { out: 'الباقي: ' + rd(left) + '\nنسبة اللي اتصرف: ' + rd((Number(v.spent) || 0) / (Number(v.budget) || 1) * 100) + '%\nمسموح في اليوم: ' + rd(per, 1) }; },
    tests: [{ in: { budget: 20000, spent: 14000, days: 12 }, has: 'مسموح في اليوم: 500' }] });

  t({ slug: 'html-progress-bar', cat: 'developer', name: 'شريط تقدم HTML', action: 'ولّد', desc: 'يولّد شريط تقدم بـHTML وCSS من غير JS.', kw: 'html progress شريط تقدم',
    fields: [N('value', 'القيمة %', 60, 0, 100), F('color', 'اللون', '#c6f24e')],
    run: function (v) { return { out: '<div class="bar" role="progressbar" aria-valuenow="' + v.value + '" aria-valuemin="0" aria-valuemax="100">\n  <span style="width:' + v.value + '%"></span>\n</div>\n\n<style>\n.bar{background:rgba(255,255,255,.1);border-radius:999px;height:10px;overflow:hidden}\n.bar span{display:block;height:100%;background:' + (v.color || '#c6f24e') + ';border-radius:999px}\n</style>', lang: 'html' }; },
    tests: [{ in: { value: 60, color: '#fff' }, has: 'aria-valuenow="60"' }] });
  t({ slug: 'css-badge-style', cat: 'developer', name: 'تنسيق شارة', action: 'ولّد', desc: 'يولّد كود CSS لشارة صغيرة (badge).', kw: 'css شارة badge تنسيق',
    fields: [F('bg', 'الخلفية', 'rgba(198,242,78,.16)'), F('fg', 'لون النص', '#d8f78c'), F('size', 'حجم الخط', '11px')],
    run: function (v) { return { out: '.badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 3px 8px;\n  border-radius: 999px;\n  background: ' + (v.bg || 'rgba(198,242,78,.16)') + ';\n  color: ' + (v.fg || '#d8f78c') + ';\n  font-size: ' + (v.size || '11px') + ';\n  font-weight: 700;\n  line-height: 1.6;\n}', lang: 'css' }; },
    tests: [{ in: { bg: '#111', fg: '#fff', size: '11px' }, has: '.badge {' }] });
  t({ slug: 'sql-grant-builder', cat: 'developer', name: 'بناء صلاحيات SQL', action: 'ولّد', desc: 'يبني أمر GRANT لصلاحيات مستخدم على جدول.', kw: 'sql grant صلاحيات مستخدم',
    fields: [F('user', 'المستخدم', 'app_user'), F('table', 'الجدول', 'orders'), S('priv', 'الصلاحية', [['SELECT', 'قراءة'], ['INSERT', 'إضافة'], ['UPDATE', 'تعديل'], ['DELETE', 'حذف'], ['ALL PRIVILEGES', 'كل الصلاحيات']], 'SELECT')],
    run: function (v) { return { out: 'GRANT ' + v.priv + ' ON ' + v.table + ' TO ' + v.user + ';', lang: 'sql', msg: 'راجع مع مسؤول قاعدة البيانات قبل التنفيذ.' }; },
    tests: [{ in: { user: 'u', table: 't', priv: 'SELECT' }, out: 'GRANT SELECT ON t TO u;' }] });
  t({ slug: 'html-meta-refresh', cat: 'developer', name: 'تحويل تلقائي بصفحة', action: 'ولّد', desc: 'يولّد وسوم تحويل الصفحة لرابط تاني بعد ثواني.', kw: 'html redirect تحويل meta refresh',
    fields: [F('url', 'الرابط', 'https://example.com/'), N('sec', 'بعد كام ثانية', 3, 0, 3600)],
    run: function (v) { return { out: '<meta http-equiv="refresh" content="' + v.sec + ';url=' + v.url + '">\n<link rel="canonical" href="' + v.url + '">', lang: 'html', msg: 'الأفضل تحويل 301 من السيرفر بدل ده.' }; },
    tests: [{ in: { url: 'https://x.com', sec: 3 }, has: 'content="3;url=https://x.com"' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch24.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
