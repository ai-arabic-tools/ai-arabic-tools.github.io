/* دفعة ٢٥: ٢٢ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'remove-last-char-line', cat: 'text', name: 'شيل آخر حرف من كل سطر', action: 'شيل', desc: 'يشيل آخر حرف من كل سطر (لو عايز تشيل فاصلة أو علامة).', kw: 'اخر حرف سطر حذف',
    fields: [A('text', 'السطور', 'a,\nb,', 5)],
    run: function (v) { return { out: L(v.text).map(function (l) { return l.slice(0, -1); }).join('\n') }; },
    tests: [{ in: { text: 'ab\ncd' }, out: 'a\nc' }] });
  t({ slug: 'quote-each-line', cat: 'text', name: 'حط كل سطر بين علامات', action: 'غلّف', desc: 'يحط كل سطر بين علامتي تنصيص (مفيد لـSQL أو JS).', kw: 'تنصيص سطور كوت',
    fields: [A('text', 'السطور', 'أحمد\nمنى', 5), S('q', 'العلامة', [["'", "علامة واحدة '"], ['"', 'علامة مزدوجة "']], "'")],
    run: function (v) { var q = v.q === '"' ? '"' : "'"; return { out: L(v.text).filter(function (x) { return x.trim(); }).map(function (x) { return q + x.trim() + q; }).join(',\n') }; },
    tests: [{ in: { text: 'a', q: "'" }, out: "'a'" }] });
  t({ slug: 'merge-wrapped-lines', cat: 'text', name: 'لمّ السطور المقطوعة', action: 'الم', desc: 'يلم السطور اللي مش منتهية بعلامة ترقيم في سطر واحد.', kw: 'لم سطور مقطوعة فقرة',
    fields: [A('text', 'النص', 'ده سطر مقطوع\nوكمل هنا.\nده سطر جديد.', 6)],
    run: function (v) { var ls = L(v.text), out = [], buf = ''; ls.forEach(function (l) { var s = l.trim(); if (!s) { if (buf) { out.push(buf); buf = ''; } return; } buf = buf ? buf + ' ' + s : s; if (/[.!?،؛:؟]$/.test(s)) { out.push(buf); buf = ''; } }); if (buf) out.push(buf); return { out: out.join('\n'), msg: out.length + ' فقرة' }; },
    tests: [{ in: { text: 'a\nb.\nc' }, out: 'a b.\nc' }] });
  t({ slug: 'split-at-char', cat: 'text', name: 'تقسيم عند حرف', action: 'اقسم', desc: 'يقسم النص عند حرف معيّن ويطلع كل جزء في سطر.', kw: 'تقسيم حرف فاصل split',
    fields: [A('text', 'النص', 'a|b|c', 4), F('ch', 'الحرف', '|')],
    run: function (v) { var ch = v.ch || '|'; return { out: String(v.text || '').split(ch).map(function (x) { return x.trim(); }).join('\n') }; },
    tests: [{ in: { text: 'a|b', ch: '|' }, out: 'a\nb' }] });
  t({ slug: 'repeat-text', cat: 'text', name: 'تكرار النص', action: 'كرر', desc: 'يكرر النص عدد مرات، بفاصل أو من غيره.', kw: 'تكرار نص مرات',
    fields: [F('text', 'النص', 'مرحبا'), N('times', 'عدد المرات', 3, 1, 1000), F('sep', 'الفاصل', ' ')],
    run: function (v) { var n = Math.min(Number(v.times) || 1, 1000); var arr = []; for (var i = 0; i < n; i++) arr.push(String(v.text || '')); return { out: arr.join(v.sep == null ? ' ' : v.sep), msg: (v.text || '').length * n + ' حرف' }; },
    tests: [{ in: { text: 'a', times: 3, sep: '-' }, out: 'a-a-a' }] });
  t({ slug: 'count-char-occurrences', cat: 'text', name: 'عدّ تكرار حرف', action: 'احسب', desc: 'يعد كام مرة اتكرر حرف أو كلمة في النص.', kw: 'عد تكرار حرف كلمة',
    fields: [A('text', 'النص', 'القاهرة أكبر مدينة في مصر والقاهرة حلوة', 5), F('needle', 'الحرف/الكلمة', 'القاهرة')],
    run: function (v) { var n = String(v.needle || ''); if (!n) return { error: 'اكتب حاجة تتعده.' }; var s = String(v.text || ''); var c = 0, i = 0; while ((i = s.indexOf(n, i)) !== -1) { c++; i += n.length; } return { out: 'اتكررت: ' + c + ' مرة\nطول النص: ' + s.length + ' حرف' }; },
    tests: [{ in: { text: 'aaa', needle: 'a' }, has: 'اتكررت: 3' }] });

  t({ slug: 'csv-column-to-json', cat: 'data', name: 'عمود CSV ← JSON', action: 'حوّل', desc: 'يطلع عمود واحد كمصفوفة JSON.', kw: 'csv عمود json مصفوفة',
    fields: [A('text', 'CSV', 'n\n1\n2', 6), F('col', 'العمود', 'n')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var out = r.slice(1).map(function (x) { var c = (x[i] || '').trim(); return c !== '' && !isNaN(Number(c)) ? Number(c) : c; }); return { out: JSON.stringify(out), msg: out.length + ' قيمة' }; },
    tests: [{ in: { text: 'n\n1\n2', col: 'n' }, out: '[1,2]' }] });
  t({ slug: 'csv-sum-column', cat: 'data', name: 'جمع عمود CSV', action: 'اجمع', desc: 'يجمع الأرقام في عمود ويطلع المتوسط وأكبر وأصغر قيمة.', kw: 'csv جمع عمود مجموع متوسط',
    fields: [A('text', 'CSV', 'v\n10\n20\n30', 6), F('col', 'العمود', 'v')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var nums = r.slice(1).map(function (x) { return Number(String(x[i] || '').replace(/,/g, '')); }).filter(function (n) { return !isNaN(n); }); if (!nums.length) return { error: 'مفيش أرقام في العمود.' }; var sum = nums.reduce(function (a, b) { return a + b; }, 0); return { out: 'المجموع: ' + rd(sum) + '\nالمتوسط: ' + rd(sum / nums.length) + '\nأكبر: ' + Math.max.apply(null, nums) + '\nأصغر: ' + Math.min.apply(null, nums) + '\nالعدد: ' + nums.length }; },
    tests: [{ in: { text: 'v\n10\n20', col: 'v' }, has: 'المجموع: 30' }] });
  t({ slug: 'csv-max-row', cat: 'data', name: 'الصف الأعلى قيمة', action: 'طلع', desc: 'يطلع الصف اللي فيه أعلى قيمة في عمود.', kw: 'csv اعلى صف قيمة max',
    fields: [A('text', 'CSV', 'd,v\nA,10\nB,40', 6), F('col', 'العمود', 'v')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var best = null, bv = -Infinity; r.slice(1).forEach(function (x) { var n = Number(String(x[i] || '').replace(/,/g, '')); if (!isNaN(n) && n > bv) { bv = n; best = x; } }); if (!best) return { error: 'مفيش أرقام.' }; return { out: h.map(function (k, j) { return k + ': ' + (best[j] || '').trim(); }).join('\n'), msg: 'أعلى قيمة: ' + bv }; },
    tests: [{ in: { text: 'd,v\nA,10\nB,40', col: 'v' }, has: 'd: B' }] });
  t({ slug: 'json-invert-map', cat: 'data', name: 'تبديل المفاتيح والقيم', action: 'بدّل', desc: 'يبدّل مفاتيح كائن JSON مع قيمه.', kw: 'json تبديل مفاتيح قيم',
    fields: [A('text', 'JSON', '{"a":"1","b":"2"}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن.' }; var o = {}; Object.keys(d).forEach(function (k) { var val = d[k]; if (val !== null && typeof val === 'object') return; o[String(val)] = k; }); return { out: JSON.stringify(o, null, 2) }; },
    tests: [{ in: { text: '{"a":"1"}' }, has: '"1": "a"' }] });
  t({ slug: 'json-find-index', cat: 'data', name: 'مكان القيمة في مصفوفة', action: 'دوّر', desc: 'يلاقي ترتيب عنصر في مصفوفة JSON بالبحث في حقل.', kw: 'json مكان عنصر ترتيب index',
    fields: [A('text', 'JSON', '[{"id":1},{"id":2}]', 6), F('key', 'المفتاح', 'id'), F('value', 'القيمة', '2')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var want = v.value, idx = -1; for (var i = 0; i < d.length; i++) { var o = d[i]; var got = o && typeof o === 'object' ? o[v.key] : o; if (String(got) === String(want)) { idx = i; break; } } if (idx < 0) return { error: 'مش موجود.' }; return { out: 'الترتيب (يبدأ من صفر): ' + idx + '\nالترتيب الطبيعي: ' + (idx + 1) }; },
    tests: [{ in: { text: '[{"id":1},{"id":2}]', key: 'id', value: '2' }, has: 'الترتيب (يبدأ من صفر): 1' }] });
  t({ slug: 'csv-rename-column', cat: 'data', name: 'تغيير اسم عمود', action: 'غيّر', desc: 'يغيّر اسم عمود في رأس CSV.', kw: 'csv عمود اسم تغيير',
    fields: [A('text', 'CSV', 'a,b\n1,2', 6), F('old', 'الاسم القديم', 'a'), F('new', 'الاسم الجديد', 'x')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'محتاج بيانات.' }; var o = String(v.old || '').trim(), n = String(v.new || '').trim(); if (!n) return { error: 'اكتب الاسم الجديد.' }; var found = false; r[0] = r[0].map(function (x) { if (x.trim() === o) { found = true; return n; } return x; }); if (!found) return { error: 'العمود مش موجود.' }; return { out: r.map(function (x) { return x.join(','); }).join('\n') }; },
    tests: [{ in: { text: 'a,b\n1,2', old: 'a', new: 'x' }, out: 'x,b\n1,2' }] });

  t({ slug: 'net-to-gross', cat: 'utilities', name: 'من الصافي للإجمالي', action: 'احسب', desc: 'يحسب الإجمالي قبل الخصم من مبلغ صافي ونسبة خصم.', kw: 'صافي اجمالي خصم راتب',
    fields: [N('net', 'المبلغ الصافي', 8000, 0, 100000000), N('pct', 'نسبة الخصم %', 20, 0, 95)],
    run: function (v) { var net = Number(v.net) || 0, p = (Number(v.pct) || 0) / 100; if (p >= 1) return { error: 'النسبة لازم أقل من ١٠٠٪.' }; var gross = net / (1 - p); return { out: 'الإجمالي: ' + rd(gross) + '\nالخصم: ' + rd(gross - net) }; },
    tests: [{ in: { net: 800, pct: 20 }, has: 'الإجمالي: 1000' }] });
  t({ slug: 'fuel-trip-cost', cat: 'utilities', name: 'تكلفة بنزين المشوار', action: 'احسب', desc: 'يحسب بنزين رحلة من المسافة والاستهلاك والسعر.', kw: 'بنزين مشوار رحلة مسافة تكلفة',
    fields: [N('km', 'المسافة (كم)', 300, 0, 100000), N('cons', 'الاستهلاك (لتر/١٠٠كم)', 8, 1, 50), N('price', 'سعر اللتر', 15, 0, 1000)],
    run: function (v) { var l = (Number(v.km) || 0) * (Number(v.cons) || 0) / 100; return { out: 'اللترات: ' + rd(l, 2) + '\nالتكلفة: ' + rd(l * (Number(v.price) || 0)) + '\nللذهاب والعودة: ' + rd(l * (Number(v.price) || 0) * 2) }; },
    tests: [{ in: { km: 100, cons: 10, price: 15 }, has: 'التكلفة: 150' }] });
  t({ slug: 'split-tip', cat: 'utilities', name: 'تقسيم الحساب بالبقشيش', action: 'احسب', desc: 'يقسم الحساب على عدد الأفراد بعد إضافة بقشيش.', kw: 'بقشيش تقسيم حساب افراد',
    fields: [N('total', 'الحساب', 600, 0, 10000000), N('tip', 'البقشيش %', 12, 0, 100), N('people', 'عدد الأفراد', 4, 1, 100)],
    run: function (v) { var tot = Number(v.total) || 0, tip = tot * (Number(v.tip) || 0) / 100, n = Math.max(1, Math.floor(Number(v.people) || 1)); return { out: 'الإجمالي: ' + rd(tot + tip) + '\nالبقشيش: ' + rd(tip) + '\nنصيب الفرد: ' + rd((tot + tip) / n) }; },
    tests: [{ in: { total: 100, tip: 10, people: 2 }, has: 'نصيب الفرد: 55' }] });
  t({ slug: 'paint-liters', cat: 'utilities', name: 'لترات الدهان', action: 'احسب', desc: 'يحسب لترات الدهان المطلوبة لمساحة حوائط بعدد وشين.', kw: 'دهان لترات حوائط مساحة',
    fields: [N('area', 'مساحة الحوائط (م²)', 120, 0, 100000), N('coats', 'عدد الأوشية', 2, 1, 5), N('cover', 'تغطية اللتر (م²)', 10, 1, 30)],
    run: function (v) { var need = (Number(v.area) || 0) * (Number(v.coats) || 1) / (Number(v.cover) || 10); return { out: 'اللترات المطلوبة: ' + rd(need, 1) + '\nبالجردل (١٨ لتر): ' + rd(need / 18, 2) + '\n\nزود ١٠٪ احتياطي: ' + rd(need * 1.1, 1) + ' لتر' }; },
    tests: [{ in: { area: 100, coats: 2, cover: 10 }, has: 'اللترات المطلوبة: 20' }] });
  t({ slug: 'tile-count', cat: 'utilities', name: 'عدد البلاطات', action: 'احسب', desc: 'يحسب عدد البلاطات لمقاس أرضية مع الهالك.', kw: 'بلاط عدد سيراميك ارضية',
    fields: [N('w', 'عرض الأرضية (م)', 4, 0.1, 1000), N('h', 'طول الأرضية (م)', 5, 0.1, 1000), N('tw', 'عرض البلاطة (سم)', 60, 1, 500), N('th', 'طول البلاطة (سم)', 60, 1, 500), N('waste', 'الهالك %', 10, 0, 50)],
    run: function (v) { var area = (Number(v.w) || 0) * (Number(v.h) || 0); var tile = (Number(v.tw) || 0) * (Number(v.th) || 0) / 10000; if (!tile) return { error: 'مقاس البلاطة غلط.' }; var n = area / tile; return { out: 'مساحة الأرضية: ' + rd(area) + ' م²\nعدد البلاطات: ' + Math.ceil(n) + '\nمع الهالك ' + v.waste + '%: ' + Math.ceil(n * (1 + (Number(v.waste) || 0) / 100)) }; },
    tests: [{ in: { w: 4, h: 5, tw: 60, th: 60, waste: 0 }, has: 'عدد البلاطات: 56' }] });
  t({ slug: 'daily-water-liters', cat: 'utilities', name: 'احتياج الماء اليومي', action: 'احسب', desc: 'يقدّر لترات الماء اليومية من الوزن والنشاط.', kw: 'ماء شرب لترات وزن يومي',
    fields: [N('kg', 'الوزن (كجم)', 75, 20, 300), S('act', 'النشاط', [['low', 'قليل'], ['mid', 'متوسط'], ['high', 'عالي']], 'mid')],
    run: function (v) { var base = (Number(v.kg) || 0) * 35; var add = v.act === 'high' ? 800 : (v.act === 'mid' ? 400 : 0); var ml = base + add; return { out: 'الماء اليومي: ' + rd(ml / 1000, 2) + ' لتر\n= ' + Math.round(ml / 250) + ' كوباية (٢٥٠ مل)\n\nده تقدير عام، مش نصيحة طبية.' }; },
    tests: [{ in: { kg: 70, act: 'low' }, has: '2.45 لتر' }] });

  t({ slug: 'html-striped-table', cat: 'developer', name: 'جدول مخطط HTML', action: 'ولّد', desc: 'يولّد جدول HTML بصفوف مخططة من بيانات CSV.', kw: 'html table جدول مخطط',
    fields: [A('text', 'CSV', 'a,b\n1,2', 6)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'محتاج بيانات.' }; var out = ['<table class="striped">', '  <thead>', '    <tr>' + r[0].map(function (h) { return '<th>' + h.trim() + '</th>'; }).join('') + '</tr>', '  </thead>', '  <tbody>']; r.slice(1).forEach(function (row) { out.push('    <tr>' + row.map(function (c) { return '<td>' + c.trim() + '</td>'; }).join('') + '</tr>'); }); out.push('  </tbody>', '</table>', '', '<style>', '.striped{border-collapse:collapse;width:100%}', '.striped th,.striped td{padding:8px 12px;text-align:start;border-bottom:1px solid rgba(255,255,255,.08)}', '.striped tbody tr:nth-child(even){background:rgba(255,255,255,.04)}', '</style>'); return { out: out.join('\n'), lang: 'html' }; },
    tests: [{ in: { text: 'a\n1' }, has: '<th>a</th>' }] });
  t({ slug: 'css-truncate-lines', cat: 'developer', name: 'قص النص بعدد سطور', action: 'ولّد', desc: 'يولّد CSS لقص النص بعدد سطور مع نقط.', kw: 'css قص نص سطور ellipsis',
    fields: [N('lines', 'عدد السطور', 2, 1, 10)],
    run: function (v) { var n = Math.max(1, Math.floor(Number(v.lines) || 2)); return { out: '.clamp {\n  display: -webkit-box;\n  -webkit-line-clamp: ' + n + ';\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}', lang: 'css' }; },
    tests: [{ in: { lines: 3 }, has: '-webkit-line-clamp: 3' }] });
  t({ slug: 'sql-insert-select', cat: 'developer', name: 'نسخ صفوف بين جدولين', action: 'ولّد', desc: 'يبني أمر INSERT INTO ... SELECT لنسخ صفوف.', kw: 'sql insert select نسخ صفوف',
    fields: [F('from', 'من جدول', 'orders_old'), F('to', 'لجدول', 'orders_new'), F('cols', 'الأعمدة', 'id, total'), F('where', 'شرط (اختياري)', 'total > 0')],
    run: function (v) { var w = String(v.where || '').trim(); return { out: 'INSERT INTO ' + v.to + ' (' + v.cols + ')\nSELECT ' + v.cols + '\nFROM ' + v.from + (w ? '\nWHERE ' + w : '') + ';', lang: 'sql', msg: 'راجع الأعمدة قبل التنفيذ، وشغّله في ترانزاكشن.' }; },
    tests: [{ in: { from: 'a', to: 'b', cols: 'id', where: '' }, has: 'FROM a;' }] });
  t({ slug: 'html-video-embed', cat: 'developer', name: 'تضمين فيديو', action: 'ولّد', desc: 'يولّد كود HTML لفيديو متجاوب مع صورة غلاف.', kw: 'html video فيديو تضمين',
    fields: [F('src', 'رابط الفيديو (mp4)', 'https://example.com/v.mp4'), F('poster', 'صورة الغلاف (اختياري)', '')],
    run: function (v) { return { out: '<div class="video">\n  <video controls preload="metadata" playsinline' + (v.poster ? ' poster="' + v.poster + '"' : '') + '>\n    <source src="' + v.src + '" type="video/mp4">\n    متصفحك مش بيدعم الفيديو.\n  </video>\n</div>\n\n<style>\n.video{position:relative;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden}\n.video video{width:100%;height:100%;display:block}\n</style>', lang: 'html' }; },
    tests: [{ in: { src: 'https://x.com/v.mp4', poster: '' }, has: 'type="video/mp4"' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch25.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
