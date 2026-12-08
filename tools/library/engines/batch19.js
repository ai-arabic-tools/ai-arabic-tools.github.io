/* دفعة ١٩: ٢٧ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'swap-first-last-word', cat: 'text', name: 'تبديل أول وآخر كلمة', action: 'بدّل', desc: 'يبدّل مكان أول كلمة وآخر كلمة في كل سطر.', kw: 'تبديل كلمات اول اخر',
    fields: [A('text', 'النص', 'أول نص آخر', 4)],
    run: function (v) { return { out: L(v.text).map(function (l) { var w = l.trim().split(/\s+/); if (w.length < 2) return l; var tmp = w[0]; w[0] = w[w.length - 1]; w[w.length - 1] = tmp; return w.join(' '); }).join('\n') }; },
    tests: [{ in: { text: 'a b c' }, out: 'c b a' }] });
  t({ slug: 'censor-emails', cat: 'text', name: 'حجب الإيميلات', action: 'احجب', desc: 'يستبدل كل إيميل بعلامة حجب.', kw: 'ايميل حجب اخفاء',
    fields: [A('text', 'النص', 'تواصل على osama@example.com', 4), F('rep', 'البديل', '[إيميل]')],
    run: function (v) { var n = 0; var out = String(v.text || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, function () { n++; return v.rep == null ? '[إيميل]' : v.rep; }); return { out: out, msg: n + ' إيميل اتحجب' }; },
    tests: [{ in: { text: 'a@b.com', rep: 'X' }, out: 'X' }] });
  t({ slug: 'censor-urls', cat: 'text', name: 'حجب الروابط', action: 'احجب', desc: 'يستبدل كل رابط بعلامة حجب.', kw: 'روابط حجب اخفاء',
    fields: [A('text', 'النص', 'شوف https://example.com', 4), F('rep', 'البديل', '[رابط]')],
    run: function (v) { var n = 0; var out = String(v.text || '').replace(/https?:\/\/\S+|www\.\S+/gi, function () { n++; return v.rep == null ? '[رابط]' : v.rep; }); return { out: out, msg: n + ' رابط اتحجب' }; },
    tests: [{ in: { text: 'x https://a.com y', rep: 'L' }, out: 'x L y' }] });
  t({ slug: 'normalize-punctuation', cat: 'text', name: 'تنسيق علامات الترقيم', action: 'نسّق', desc: 'يشيل المسافة قبل علامة الترقيم ويضيف بعدها.', kw: 'ترقيم مسافات تنسيق',
    fields: [A('text', 'النص', 'كلام , وتاني . وبعدين !', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/\s+([,.;:!?،؛؟])/g, '$1').replace(/([,.;:!?،؛؟])(?=\S)/g, '$1 ') }; },
    tests: [{ in: { text: 'a ,b' }, out: 'a, b' }] });
  t({ slug: 'quote-each-word', cat: 'text', name: 'تنصيص كل كلمة', action: 'غلّف', desc: 'يحط كل كلمة بين علامات تنصيص.', kw: 'كلمات تنصيص quotes',
    fields: [A('text', 'النص', 'a b', 4)],
    run: function (v) { return { out: String(v.text || '').trim().split(/\s+/).filter(Boolean).map(function (w) { return '"' + w + '"'; }).join(' ') }; },
    tests: [{ in: { text: 'a b' }, out: '"a" "b"' }] });
  t({ slug: 'remove-prefix-lines', cat: 'text', name: 'شيل بادئة السطور', action: 'شيل', desc: 'يشيل بادئة معيّنة من أول كل سطر لو موجودة.', kw: 'بادئة سطور حذف',
    fields: [A('text', 'السطور', '- a\n- b\nc', 5), F('pre', 'البادئة', '- ')],
    run: function (v) { var p = v.pre == null ? '' : v.pre; return { out: L(v.text).map(function (l) { return l.indexOf(p) === 0 ? l.slice(p.length) : l; }).join('\n') }; },
    tests: [{ in: { text: '- a\nb', pre: '- ' }, out: 'a\nb' }] });
  t({ slug: 'remove-suffix-lines', cat: 'text', name: 'شيل لاحقة السطور', action: 'شيل', desc: 'يشيل لاحقة معيّنة من آخر كل سطر لو موجودة.', kw: 'لاحقة سطور حذف',
    fields: [A('text', 'السطور', 'a;\nb;', 5), F('suf', 'اللاحقة', ';')],
    run: function (v) { var s = v.suf == null ? '' : v.suf; return { out: L(v.text).map(function (l) { return s && l.slice(-s.length) === s ? l.slice(0, -s.length) : l; }).join('\n') }; },
    tests: [{ in: { text: 'a;', suf: ';' }, out: 'a' }] });
  t({ slug: 'split-paragraphs', cat: 'text', name: 'تقسيم الفقرات', action: 'قسّم', desc: 'يقسّم النص لفقرات على السطور الفاضية ويعدّها.', kw: 'فقرات تقسيم نص',
    fields: [A('text', 'النص', 'فقرة أولى\n\nفقرة تانية', 6)],
    run: function (v) { var parts = String(v.text || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean); if (!parts.length) return { error: 'مفيش فقرات.' }; return { out: parts.map(function (p, i) { return '[' + (i + 1) + '] ' + p.replace(/\n/g, ' '); }).join('\n\n'), msg: parts.length + ' فقرة' }; },
    tests: [{ in: { text: 'a\n\nb' }, has: '[2] b' }] });

  t({ slug: 'csv-insert-column', cat: 'data', name: 'إدراج عمود فاضي', action: 'ضيف', desc: 'يدرج عمود جديد في موضع معيّن بقيمة افتراضية.', kw: 'csv ادراج عمود جديد',
    fields: [A('text', 'CSV', 'a,c\n1,3', 6), F('name', 'اسم العمود', 'b'), N('at', 'الموضع (يبدأ من ١)', 2, 1, 100), F('value', 'القيمة', '')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var at = Math.max(1, Number(v.at) || 1) - 1; var out = r.map(function (x) { var c = x.slice(); c.splice(at, 0, ''); return c; }); out[0][at] = v.name || 'new'; if (v.value !== '') { for (var i = 1; i < out.length; i++) out[i][at] = v.value; } return { out: out.map(function (x) { return x.join(','); }).join('\n') }; },
    tests: [{ in: { text: 'a,c\n1,3', name: 'b', at: 2, value: '' }, out: 'a,b,c\n1,,3' }] });
  t({ slug: 'csv-remove-empty-rows', cat: 'data', name: 'شيل الصفوف الفاضية', action: 'شيل', desc: 'يشيل الصفوف اللي كل خلاياها فاضية.', kw: 'csv صفوف فاضية حذف',
    fields: [A('text', 'CSV', 'a,b\n1,2\n,\n', 6)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var out = [r[0].join(',')].concat(r.slice(1).filter(function (x) { return x.some(function (c) { return c.trim(); }); }).map(function (x) { return x.join(','); })); return { out: out.join('\n'), msg: (out.length - 1) + ' صف باقي' }; },
    tests: [{ in: { text: 'a,b\n1,2\n,' }, out: 'a,b\n1,2' }] });
  t({ slug: 'csv-count-unique', cat: 'data', name: 'عدد القيم المختلفة', action: 'احسب', desc: 'يعد القيم المختلفة في كل عمود.', kw: 'csv قيم مختلفة عد',
    fields: [A('text', 'CSV', 'a,b\n1,x\n2,x\n1,y', 6)],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var out = r[0].map(function (h, i) { var s = {}; r.slice(1).forEach(function (x) { s[(x[i] || '').trim()] = 1; }); return h.trim() + ': ' + Object.keys(s).length + ' قيمة مختلفة'; }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'a\n1\n1\n2' }, has: 'a: 2 قيمة' }] });
  t({ slug: 'json-to-sql-values', cat: 'data', name: 'JSON ← VALUES', action: 'ولّد', desc: 'يحوّل مصفوفة كائنات لأزواج VALUES جاهزة.', kw: 'sql values json ادراج',
    fields: [A('text', 'JSON', '[{"a":1,"b":"x"}]', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d) || !d.length) return { error: 'لازم مصفوفة فيها عناصر.' }; var cols = Object.keys(d[0]); var rows = d.map(function (o) { return '(' + cols.map(function (c) { var x = o[c]; return typeof x === 'number' ? x : x === null ? 'NULL' : "'" + String(x).replace(/'/g, "''") + "'"; }).join(', ') + ')'; }); return { out: 'INSERT INTO table (' + cols.join(', ') + ') VALUES\n' + rows.join(',\n') + ';', lang: 'sql', msg: d.length + ' صف' }; },
    tests: [{ in: { text: '[{"a":1,"b":"x"}]' }, has: "(1, 'x')" }] });
  t({ slug: 'json-keys-rename-map', cat: 'data',name: 'إعادة تسمية مفاتيح JSON بخريطة', action: 'غيّر', desc: 'يعيد تسمية مفاتيح JSON بخريطة قديم=جديد.', kw: 'json تسمية مفاتيح rename',
    fields: [A('text', 'JSON', '{"a":1,"b":2}', 6), F('map', 'الخريطة', 'a=x,b=y')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var m = {}; String(v.map || '').split(',').forEach(function (p) { var i = p.indexOf('='); if (i > 0) m[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }); var walk = function (o) { if (Array.isArray(o)) return o.map(walk); if (!o || typeof o !== 'object') return o; var out = {}; Object.keys(o).forEach(function (k) { out[m[k] || k] = walk(o[k]); }); return out; }; return { out: JSON.stringify(walk(d), null, 2) }; },
    tests: [{ in: { text: '{"a":1}', map: 'a=x' }, has: '"x": 1' }] });
  t({ slug: 'json-array-slice', cat: 'data', name: 'اقتطاع مصفوفة', action: 'اقتطع', desc: 'يقتطع جزء من مصفوفة JSON بموضع البداية والنهاية.', kw: 'json اقتطاع مصفوفة جزء',
    fields: [A('text', 'JSON', '[1,2,3,4,5]', 6), N('from', 'من (يبدأ من ٠)', 1, 0, 100000), N('to', 'لـ (فاضي = الآخر)', 3, 0, 100000)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var a = Number(v.from) || 0, b = Number(v.to) || 0; var out = d.slice(a, b > 0 ? b : d.length); return { out: JSON.stringify(out), msg: out.length + ' عنصر' }; },
    tests: [{ in: { text: '[1,2,3,4]', from: 1, to: 3 }, out: '[2,3]' }] });
  t({ slug: 'json-array-group-count', cat: 'data', name: 'تجميع وعدّ بمفتاح', action: 'اجمع', desc: 'يجمّع عناصر المصفوفة بعدد كل قيمة لمفتاح.', kw: 'json تجميع عد مفتاح group',
    fields: [A('text', 'JSON', '[{"d":"A"},{"d":"A"},{"d":"B"}]', 6), F('key', 'المفتاح', 'd')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var m = {}; d.forEach(function (o) { var k = o ? String(o[v.key]) : 'undefined'; m[k] = (m[k] || 0) + 1; }); return { out: JSON.stringify(m, null, 2), msg: Object.keys(m).length + ' مجموعة' }; },
    tests: [{ in: { text: '[{"d":"A"},{"d":"A"}]', key: 'd' }, has: '"A": 2' }] });

  t({ slug: 'distance-coords', cat: 'utilities', name: 'المسافة بين نقطتين', action: 'احسب', desc: 'يحسب المسافة بين إحداثيين بالكيلومتر (هافرساين).', kw: 'مسافة احداثيات gps كيلومتر',
    fields: [N('lat1', 'خط عرض ١', 30.0444, -90, 90), N('lon1', 'خط طول ١', 31.2357, -180, 180), N('lat2', 'خط عرض ٢', 31.2001, -90, 90), N('lon2', 'خط طول ٢', 29.9187, -180, 180)],
    run: function (v) { var toRad = function (x) { return x * Math.PI / 180; }; var R0 = 6371; var dLat = toRad(v.lat2 - v.lat1), dLon = toRad(v.lon2 - v.lon1); var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(v.lat1)) * Math.cos(toRad(v.lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2); var km = 2 * R0 * Math.asin(Math.sqrt(a)); return { out: 'المسافة: ' + rd(km, 2) + ' كم\nبالميل: ' + rd(km * 0.621371, 2) + ' ميل\n\nبالسيارة تقريبًا: ' + Math.round(km * 1.25) + ' كم' }; },
    tests: [{ in: { lat1: 30.0444, lon1: 31.2357, lat2: 31.2001, lon2: 29.9187 }, has: 'المسافة: ' }] });
  t({ slug: 'cost-per-use', cat: 'utilities',name: 'تكلفة الاستخدام الواحد', action: 'احسب', desc: 'يحسب تكلفة كل مرة استخدام ومقارنة بعمر المنتج.', kw: 'تكلفة استخدام منتج عمر',
    fields: [N('price', 'السعر', 1200, 0, 100000000), N('uses', 'عدد مرات الاستخدام المتوقعة', 300, 1, 1000000), N('years', 'عدد السنوات (اختياري)', 2, 0, 50)],
    run: function (v) { var cpu = (Number(v.price) || 0) / (Number(v.uses) || 1); return { out: 'تكلفة الاستخدامة: ' + rd(cpu, 2) + '\nفي الشهر: ' + (Number(v.years) > 0 ? rd((Number(v.price) || 0) / (Number(v.years) * 12), 2) : '—') + '\nفي السنة: ' + (Number(v.years) > 0 ? rd((Number(v.price) || 0) / Number(v.years), 2) : '—') }; },
    tests: [{ in: { price: 600, uses: 300, years: 2 }, has: 'تكلفة الاستخدامة: 2' }] });
  t({ slug: 'savings-rate', cat: 'utilities', name: 'نسبة الادخار', action: 'احسب', desc: 'يحسب نسبة الادخار من الدخل والمصاريف.', kw: 'ادخار نسبة دخل مصاريف',
    fields: [N('income', 'الدخل الشهري', 20000, 0, 100000000), N('spend', 'المصاريف الشهرية', 14000, 0, 100000000)],
    run: function (v) { var inc = Number(v.income) || 0, sp = Number(v.spend) || 0; if (!inc) return { error: 'الدخل لازم أكبر من صفر.' }; var save = inc - sp; return { out: 'الادخار الشهري: ' + rd(save) + '\nنسبة الادخار: ' + rd(save / inc * 100) + '%\nسنويًا: ' + rd(save * 12) + '\n\n' + (save / inc >= 0.2 ? '✅ فوق المعدل الصحي (٢٠٪).' : '⚠️ أقل من ٢٠٪.') }; },
    tests: [{ in: { income: 10000, spend: 8000 }, has: 'نسبة الادخار: 20%' }] });
  t({ slug: 'debt-payoff', cat: 'utilities', name: 'سداد الدين', action: 'احسب', desc: 'يحسب مدة سداد دين بقسط شهري وفايدة.', kw: 'دين سداد قسط فايدة',
    fields: [N('amount', 'مبلغ الدين', 50000, 0, 100000000), N('payment', 'القسط الشهري', 3000, 1, 10000000), N('rate', 'الفايدة السنوية %', 18, 0, 100)],
    run: function (v) { var p = Number(v.amount) || 0, pay = Number(v.payment) || 1, r = (Number(v.rate) || 0) / 100 / 12; var months, total; if (r > 0) { months = Math.log(pay / (pay - p * r)) / Math.log(1 + r); total = pay * months; } else { months = p / pay; total = p; } if (!isFinite(months) || months <= 0) return { error: 'القسط مش كافي لتغطية الفايدة.' }; return { out: 'عدد الشهور: ' + Math.ceil(months) + '\nإجمالي المدفوع: ' + rd(total) + '\nالفوايد: ' + rd(total - p) + '\n\nخلصان في: ' + new Date(Date.now() + Math.ceil(months) * 30.44 * 86400000).toISOString().slice(0, 7) }; },
    tests: [{ in: { amount: 12000, payment: 1000, rate: 0 }, has: 'عدد الشهور: 12' }] });
  t({ slug: 'body-fat-navy', cat: 'utilities', name: 'نسبة الدهون (Navy)', action: 'احسب', desc: 'يقدّر نسبة دهون الجسم بمعادلة البحرية الأمريكية.', kw: 'دهون جسم نسبة قياس',
    fields: [N('height', 'الطول (سم)', 175, 100, 250), N('neck', 'الرقبة (سم)', 38, 20, 70), N('waist', 'الوسط (سم)', 85, 40, 200), S('sex', 'النوع', [['m', 'راجل'], ['f', 'ست']], 'm')],
    run: function (v) { var h = Number(v.height) || 0, n = Number(v.neck) || 0, w = Number(v.waist) || 0; if (!h || !n || !w) return { error: 'كمّل كل القياسات.' }; var bf = v.sex === 'f' ? 495 / (1.29579 - 0.35004 * Math.log10(w + 0) + 0.22100 * Math.log10(h) - 0) - 450 : 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450; return { out: 'نسبة الدهون ≈ ' + rd(bf, 1) + '%\n\n' + (v.sex === 'f' ? '(المعادلة دي للرجالة أدق؛ للستات محتاجة قياس الورك)' : '') }; },
    tests: [{ in: { height: 175, neck: 38, waist: 85, sex: 'm' }, has: 'نسبة الدهون' }] });
  t({ slug: 'bp-category', cat: 'utilities', name: 'تصنيف ضغط الدم', action: 'صنّف', desc: 'يصنّف قراءة الضغط حسب الجداول المعتادة.', kw: 'ضغط دم تصنيف صحة',
    fields: [N('sys', 'الضغط الانقباضي', 120, 60, 260), N('dia', 'الضغط الانبساطي', 80, 30, 160)],
    run: function (v) { var s = Number(v.sys) || 0, d = Number(v.dia) || 0, cat; if (s >= 180 || d >= 120) cat = '⚠️ مرتفع جدًا — راجع دكتور فورًا'; else if (s >= 140 || d >= 90) cat = 'مرتفع (المرحلة التانية)'; else if (s >= 130 || d >= 80) cat = 'مرتفع (المرحلة الأولى)'; else if (s >= 120) cat = 'مرتفع شوية'; else if (s < 90 || d < 60) cat = 'منخفض'; else cat = '✅ طبيعي'; return { out: s + '/' + d + ' → ' + cat, msg: 'القياس مش بديل عن رأي دكتور.' }; },
    tests: [{ in: { sys: 118, dia: 76 }, has: 'طبيعي' }] });
  t({ slug: 'recipe-cost', cat: 'utilities', name: 'تكلفة الوصفة', action: 'احسب', desc: 'يجمع تكلفة مكوّنات الوصفة ويطلع تكلفة الحصة.', kw: 'وصفة تكلفة مكونات حصة',
    fields: [A('text', 'المكوّنات (اسم=سعر، سطر لكل واحد)', 'دقيق=10\nسكر=8\nزبدة=25', 6), N('servings', 'عدد الحصص', 8, 1, 200)],
    run: function (v) { var total = 0, n = 0, out = []; L(v.text).filter(function (x) { return x.trim(); }).forEach(function (l) { var p = l.split('='); var price = parseFloat(p[1]); if (isNaN(price)) return; n++; total += price; out.push((p[0] || '').trim() + ': ' + rd(price)); }); if (!n) return { error: 'اكتب مكوّن وسعره بصيغة اسم=سعر.' }; return { out: out.join('\n') + '\n\nالإجمالي: ' + rd(total) + '\nتكلفة الحصة: ' + rd(total / (Number(v.servings) || 1), 2), msg: n + ' مكوّن' }; },
    tests: [{ in: { text: 'a=10\nb=5', servings: 3 }, has: 'تكلفة الحصة: 5' }] });

  t({ slug: 'html-meta-robots', cat: 'developer', name: 'منع الأرشفة', action: 'ولّد', desc: 'يولّد وسوم منع فهرسة الصفحة في محركات البحث.', kw: 'seo robots noindex ارشفة',
    fields: [S('mode', 'الحالة', [['noindex,nofollow', 'منع الفهرسة والتتبع'], ['noindex', 'منع الفهرسة بس'], ['index,nofollow', 'فهرسة بدون تتبع']], 'noindex,nofollow'), F('url', 'الرابط الأساسي (canonical)', '')],
    run: function (v) { var out = ['<meta name="robots" content="' + v.mode + '">']; if (String(v.url || '').trim()) out.push('<link rel="canonical" href="' + v.url + '">'); return { out: out.join('\n'), lang: 'html' }; },
    tests: [{ in: { mode: 'noindex', url: '' }, has: 'name="robots"' }] });
  t({ slug: 'css-list-style', cat: 'developer', name: 'تنسيق القوايم', action: 'ولّد', desc: 'يولّد كود CSS لتنسيق القوايم المخصصة.', kw: 'css قائمة list style تنسيق',
    fields: [S('type', 'الرمز', [['disc', 'نقطة'], ['square', 'مربع'], ['none', 'بدون'], ['decimal', 'أرقام']], 'disc'), F('gap', 'المسافة', '8px'), F('marker', 'لون الرمز', '')],
    run: function (v) { var out = ['ul.custom {', '  list-style: ' + v.type + ';', '  padding-inline-start: 22px;', '}']; out.push('ul.custom li {', '  margin-block: ' + (v.gap || '8px') + ';', '}'); if (String(v.marker || '').trim()) out.push('ul.custom li::marker {\n  color: ' + v.marker + ';\n}'); return { out: out.join('\n'), lang: 'css' }; },
    tests: [{ in: { type: 'square', gap: '8px', marker: '' }, has: 'list-style: square' }] });
  t({ slug: 'sql-alter-table', cat: 'developer', name: 'بناء ALTER TABLE', action: 'ولّد', desc: 'يبني أمر تعديل جدول (إضافة أو حذف عمود).', kw: 'sql alter table عمود تعديل',
    fields: [F('table', 'الجدول', 'users'), S('action', 'العملية', [['add', 'إضافة عمود'], ['drop', 'حذف عمود'], ['rename', 'إعادة تسمية']], 'add'), F('col', 'اسم العمود', 'phone'), F('type', 'النوع (للإضافة)', 'TEXT'), F('new', 'الاسم الجديد (للتسمية)', '')],
    run: function (v) { var t2 = v.table || 'table'; if (v.action === 'add') return { out: 'ALTER TABLE ' + t2 + ' ADD COLUMN ' + v.col + ' ' + (v.type || 'TEXT') + ';', lang: 'sql' }; if (v.action === 'drop') return { out: 'ALTER TABLE ' + t2 + ' DROP COLUMN ' + v.col + ';', lang: 'sql' }; if (!String(v.new || '').trim()) return { error: 'اكتب الاسم الجديد.' }; return { out: 'ALTER TABLE ' + t2 + ' RENAME COLUMN ' + v.col + ' TO ' + v.new + ';', lang: 'sql' }; },
    tests: [{ in: { table: 't', action: 'add', col: 'c', type: 'INT', new: '' }, out: 'ALTER TABLE t ADD COLUMN c INT;' }] });
  t({ slug: 'html-tel-link', cat: 'developer', name: 'لينك اتصال', action: 'ولّد', desc: 'يولّد لينك tel: صحيح لأرقام دولية ومحلية.', kw: 'html tel اتصال رقم لينك',
    fields: [F('phone', 'الرقم', '+20 109 955 2221'), F('text', 'النص الظاهر', 'اتصل بينا')],
    run: function (v) { var raw = String(v.phone || '').replace(/[^\d+]/g, ''); if (!raw) return { error: 'اكتب رقم.' }; var href = raw.indexOf('+') === 0 ? '+' + raw.slice(1).replace(/\D/g, '') : raw.replace(/\D/g, ''); return { out: '<a href="tel:' + href + '">' + (v.text || href) + '</a>', lang: 'html', msg: 'الرقم الدولي: ' + href }; },
    tests: [{ in: { phone: '+20 100 000 0000', text: 'call' }, has: 'href="tel:+201000000000"' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch19.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
