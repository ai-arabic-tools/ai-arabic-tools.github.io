/* دفعة ٢٠أ: ١٥ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'chunk-words', cat: 'text', name: 'تقسيم بكل N كلمة', action: 'قسّم', desc: 'يقسّم النص لأسطر كل واحد فيه عدد كلمات ثابت.', kw: 'تقسيم كلمات اسطر',
    fields: [A('text', 'النص', 'a b c d e', 4), N('n', 'كل كام كلمة', 2, 1, 100)],
    run: function (v) { var w = String(v.text || '').trim().split(/\s+/).filter(Boolean), n = Number(v.n) || 1, out = []; for (var i = 0; i < w.length; i += n) out.push(w.slice(i, i + n).join(' ')); return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { text: 'a b c', n: 2 }, out: 'a b\nc' }] });
  t({ slug: 'underline-lines', cat: 'text', name: 'تسطير العناوين', action: 'سطر', desc: 'يحط خط تحت كل سطر لتنسيق العناوين في Markdown.', kw: 'markdown عنوان تسطير خط',
    fields: [A('text', 'العناوين', 'عنوان أول', 5), S('ch', 'الرمز', [['=', '='], ['-', '-']], '=')],
    run: function (v) { var out = []; L(v.text).filter(function (x) { return x.trim(); }).forEach(function (l) { out.push(l.trim()); out.push((v.ch || '=').repeat(l.trim().length)); out.push(''); }); return { out: out.join('\n').trim() }; },
    tests: [{ in: { text: 'ab', ch: '=' }, out: 'ab\n==' }] });
  t({ slug: 'strip-markdown', cat: 'text', name: 'شيل تنسيق Markdown', action: 'نضّف', desc: 'يشيل رموز Markdown ويسيب النص العادي.', kw: 'markdown ازالة تنسيق نص',
    fields: [A('text', 'النص', '**عريض** و[لينك](https://x.com)', 5)],
    run: function (v) { return { out: String(v.text || '').replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_~`#]/g, '').replace(/^\s*>\s?/gm, '').replace(/^\s*[-+*]\s+/gm, '') }; },
    tests: [{ in: { text: '**a**' }, out: 'a' }] });
  t({ slug: 'number-prefix-lines', cat: 'text', name: 'ترقيم بأقواس', action: 'رقّم', desc: 'يحط رقم كل سطر بصيغة أقواس أو نقاط.', kw: 'ترقيم سطور اقواس',
    fields: [A('text', 'السطور', 'a\nb', 5), S('fmt', 'الشكل', [['paren', '(1)'], ['bracket', '[1]'], ['dash', '1 -']], 'paren'), N('start', 'يبدأ من', 1, 0, 10000)],
    run: function (v) { var n = Number(v.start) || 1; return { out: L(v.text).map(function (l) { if (!l.trim()) return l; var num = n++; return v.fmt === 'bracket' ? '[' + num + '] ' + l : v.fmt === 'dash' ? num + ' - ' + l : '(' + num + ') ' + l; }).join('\n') }; },
    tests: [{ in: { text: 'a', fmt: 'paren', start: 1 }, out: '(1) a' }] });
  t({ slug: 'extract-parens', cat: 'text', name: 'استخراج ما بين الأقواس', action: 'استخرج', desc: 'يطلع كل اللي بين الأقواس الدائرية.', kw: 'اقواس استخراج محتوى',
    fields: [A('text', 'النص', 'أحمد (مهندس) وسارة (دكتورة)', 4)],
    run: function (v) { var out = [], s = String(v.text || ''), re = /\(([^)]*)\)/g, m; while ((m = re.exec(s))) out.push(m[1]); if (!out.length) return { error: 'مفيش أقواس.' }; return { out: out.join('\n'), msg: out.length + ' نتيجة' }; },
    tests: [{ in: { text: 'a (b)' }, out: 'b' }] });

  t({ slug: 'csv-column-uppercase', cat: 'data', name: 'حالة حروف عمود', action: 'غيّر', desc: 'يغيّر حالة حروف قيم عمود في CSV.', kw: 'csv عمود حالة حروف',
    fields: [A('text', 'CSV', 'n\nahmed', 6), F('col', 'العمود', 'n'), S('mode', 'الحالة', [['upper', 'كابيتال'], ['lower', 'صغير'], ['title', 'أول كل كلمة']], 'upper')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; return { out: r.map(function (x, ri) { if (!ri) return x.join(','); var c = x.slice(); var s = c[i]; c[i] = v.mode === 'lower' ? s.toLowerCase() : v.mode === 'title' ? s.replace(/\w\S*/g, function (w) { return w[0].toUpperCase() + w.slice(1).toLowerCase(); }) : s.toUpperCase(); return c.join(','); }).join('\n') }; },
    tests: [{ in: { text: 'n\nabc', col: 'n', mode: 'upper' }, out: 'n\nABC' }] });
  t({ slug: 'csv-column-substring', cat: 'data', name: 'اقتطاع حروف عمود', action: 'اقتطع', desc: 'يقتطع عدد حروف من كل قيم عمود.', kw: 'csv عمود اقتطاع حروف',
    fields: [A('text', 'CSV', 'code\nEG-1234', 6), F('col', 'العمود', 'code'), N('from', 'من الحرف', 3, 0, 500), N('len', 'عدد الحروف', 4, 1, 500)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var f = Math.max(0, Number(v.from) || 0), n = Number(v.len) || 1; return { out: r.map(function (x, ri) { if (!ri) return x.join(','); var c = x.slice(); c[i] = String(c[i] || '').substr(f, n); return c.join(','); }).join('\n') }; },
    tests: [{ in: { text: 'c\nEG-1234', col: 'c', from: 3, len: 4 }, out: 'c\n1234' }] });
  t({ slug: 'csv-fill-down', cat: 'data', name: 'تعبئة لأسفل', action: 'املأ', desc: 'يملأ الخلايا الفاضية بقيمة الخلية اللي فوقها.', kw: 'csv تعبئة لاسفل خلايا',
    fields: [A('text', 'CSV', 'd,v\nA,1\n,2\nB,3', 6), F('col', 'العمود', 'd')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var last = ''; var out = r.map(function (x, ri) { if (!ri) return x.join(','); var c = x.slice(); var val = (c[i] || '').trim(); if (val) last = val; else c[i] = last; return c.join(','); }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'd,v\nA,1\n,2', col: 'd' }, out: 'd,v\nA,1\nA,2' }] });
  t({ slug: 'json-to-lines-kv', cat: 'data', name: 'JSON ← KEY=VALUE', action: 'حوّل', desc: 'يحوّل JSON مسطّح لسطور KEY=VALUE.', kw: 'json kv متغيرات سطور',
    fields: [A('text', 'JSON', '{"a":1,"b":"x"}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن JSON.' }; var out = Object.keys(d).map(function (k) { return k + '=' + (typeof d[k] === 'object' ? JSON.stringify(d[k]) : d[k]); }); return { out: out.join('\n'), msg: out.length + ' متغيّر' }; },
    tests: [{ in: { text: '{"a":1}' }, out: 'a=1' }] });
  t({ slug: 'json-array-zip', cat: 'data', name: 'دمج مصفوفتين', action: 'ادمج', desc: 'يدمج مصفوفتين عنصر بعنصر في كائنات.', kw: 'json دمج مصفوفتين zip',
    fields: [A('a', 'المصفوفة الأولى', '["a","b"]', 5), A('b', 'المصفوفة التانية', '[1,2]', 5), F('k1', 'اسم حقل الأول', 'name'), F('k2', 'اسم حقل التاني', 'value')],
    run: function (v) { var x, y; try { x = JSON.parse(v.a || '[]'); y = JSON.parse(v.b || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(x) || !Array.isArray(y)) return { error: 'لازم مصفوفتين.' }; var n = Math.min(x.length, y.length), out = []; for (var i = 0; i < n; i++) { var o = {}; o[v.k1 || 'a'] = x[i]; o[v.k2 || 'b'] = y[i]; out.push(o); } return { out: JSON.stringify(out, null, 2), msg: n + ' زوج' }; },
    tests: [{ in: { a: '["x"]', b: '[1]', k1: 'n', k2: 'v' }, has: '"v": 1' }] });
  t({ slug: 'json-array-rotate', cat: 'data', name: 'تدوير مصفوفة', action: 'دوّر', desc: 'يدوّر ترتيب عناصر المصفوفة بعدد خطوات.', kw: 'json تدوير مصفوفة ترتيب',
    fields: [A('text', 'JSON', '[1,2,3,4]', 6), N('n', 'عدد الخطوات', 1, -1000, 1000)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d) || !d.length) return { error: 'لازم مصفوفة فيها عناصر.' }; var n = ((Number(v.n) || 0) % d.length + d.length) % d.length; var out = d.slice(d.length - n).concat(d.slice(0, d.length - n)); return { out: JSON.stringify(out), msg: d.length + ' عنصر' }; },
    tests: [{ in: { text: '[1,2,3]', n: 1 }, out: '[3,1,2]' }] });

  t({ slug: 'km-to-steps', cat: 'utilities', name: 'مسافة ← خطوات', action: 'احسب', desc: 'يحوّل مسافة بالكيلومتر لعدد خطوات تقريبي.', kw: 'خطوات كيلومتر مسافة مشي',
    fields: [N('km', 'المسافة (كم)', 5, 0.1, 500), N('cm', 'طول الخطوة (سم)', 70, 30, 120)],
    run: function (v) { var steps = (Number(v.km) || 0) * 100000 / (Number(v.cm) || 70); return { out: 'عدد الخطوات: ' + Math.round(steps).toLocaleString('en-US') + '\n\nالزمن التقريبي: ' + Math.round((Number(v.km) || 0) / 4.8 * 60) + ' دقيقة' }; },
    tests: [{ in: { km: 1, cm: 50 }, has: '2,000' }] });
  t({ slug: 'tank-volume', cat: 'utilities', name: 'حجم تانك', action: 'احسب', desc: 'يحسب حجم تانك دائري أو مستطيل باللتر.', kw: 'تانك خزان حجم لتر ماء',
    fields: [S('shape', 'الشكل', [['round', 'دائري'], ['rect', 'مستطيل']], 'rect'), N('d', 'القطر أو العرض (سم)', 100, 1, 1000), N('h', 'الارتفاع (سم)', 100, 1, 1000), N('w', 'الطول (سم، للمستطيل)', 100, 1, 1000)],
    run: function (v) { var d = Number(v.d) || 0, h = Number(v.h) || 0, w = Number(v.w) || 0; var cm3 = v.shape === 'rect' ? d * w * h : Math.PI * Math.pow(d / 2, 2) * h; return { out: 'الحجم: ' + rd(cm3 / 1000, 1) + ' لتر\n= ' + rd(cm3 / 1000000, 3) + ' م³' }; },
    tests: [{ in: { shape: 'rect', d: 100, h: 100, w: 100 }, has: '1000 لتر' }] });
  t({ slug: 'weight-stones', cat: 'utilities', name: 'تحويل الوزن', action: 'حوّل', desc: 'يحوّل الوزن بين كجم ورطل وستون.', kw: 'وزن كيلو رطل ستون تحويل',
    fields: [N('kg', 'الوزن (كجم)', 75, 1, 500)],
    run: function (v) { var kg = Number(v.kg) || 0, lb = kg * 2.20462, st = Math.floor(lb / 14), rest = lb - st * 14; return { out: 'كجم: ' + rd(kg, 1) + '\nرطل: ' + rd(lb, 1) + '\nستون: ' + st + ' ستون و' + rd(rest, 1) + ' رطل' }; },
    tests: [{ in: { kg: 70 }, has: 'ستون: 11' }] });
  t({ slug: 'cm-to-feet', cat: 'utilities', name: 'سم ← قدم وبوصة', action: 'حوّل', desc: 'يحوّل الطول من سم لقدم وبوصة.', kw: 'طول قدم بوصة سم تحويل',
    fields: [N('cm', 'الطول (سم)', 175, 1, 1000)],
    run: function (v) { var totalIn = (Number(v.cm) || 0) / 2.54, ft = Math.floor(totalIn / 12), inch = totalIn - ft * 12; return { out: ft + ' قدم و' + rd(inch, 1) + ' بوصة\n= ' + rd(totalIn, 1) + ' بوصة' }; },
    tests: [{ in: { cm: 175 }, has: '5 قدم و8.9 بوصة' }] });
  t({ slug: 'oven-fan-adjust', cat: 'utilities', name: 'حرارة الفرن بالمراوح', action: 'حوّل', desc: 'يعدّل حرارة الوصفة بين فرن عادي وفرن بمراوح.', kw: 'فرن مراوح حرارة وصفة',
    fields: [N('c', 'حرارة الوصفة (مئوية)', 200, 50, 300), S('to', 'التحويل لـ', [['fan', 'فرن بمراوح'], ['normal', 'فرن عادي']], 'fan')],
    run: function (v) { var c = Number(v.c) || 0, out = v.to === 'fan' ? c - 20 : c + 20; return { out: 'الحرارة: ' + out + '°\n\n(فرق ٢٠ درجة بين العادي والمراوح)' }; },
    tests: [{ in: { c: 200, to: 'fan' }, has: 'الحرارة: 180' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch20.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
