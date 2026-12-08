/* دفعة ١٤: ٥٠ أداة — نصوص/بيانات/حسابات/أمان/مولّدات */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  function F(k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; }
  function A(k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; }
  function N(k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; }
  function S(k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; }
  function C(k, l, v) { return { k: k, type: 'checkbox', label: l, value: !!v }; }
  function L(s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); }
  function R(s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); }
  function rd(x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; }
  function H(txt, col) {
    var r = R(txt); if (r.length < 2) return { err: 'محتاج عناوين وصف بيانات.' };
    var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(col || '').trim());
    if (i < 0) return { err: 'العمود "' + col + '" مش موجود.' };
    return { r: r, i: i, h: h };
  }

  /* ===== نصوص (١٥) ===== */
  t({ slug: 'remove-accents', cat: 'text', name: 'شيل علامات اللاتيني', action: 'شيل', desc: 'يشيل علامات التشكيل اللاتينية (é → e) من النص.', kw: 'اكسنت تشكيل لاتيني normalize',
    fields: [A('text', 'النص', 'café naïve résumé', 4)],
    run: function (v) { return { out: String(v.text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '') }; },
    tests: [{ in: { text: 'café' }, out: 'cafe' }] });
  t({ slug: 'remove-brackets', cat: 'text', name: 'شيل الأقواس', action: 'شيل', desc: 'يشيل الأقواس وكل اللي جواها أو الأقواس بس.', kw: 'اقواس حذف نص',
    fields: [A('text', 'النص', 'كلام (ملاحظة) وتاني [تاني]', 4), C('content', 'شيل اللي جوه الأقواس كمان', true)],
    run: function (v) { var s = String(v.text || ''); return { out: v.content ? s.replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}/g, '').replace(/\s{2,}/g, ' ').trim() : s.replace(/[()\[\]{}]/g, '') }; },
    tests: [{ in: { text: 'a (b) c', content: true }, out: 'a c' }] });
  t({ slug: 'keep-letters-only', cat: 'text', name: 'حروف بس', action: 'نضّف', desc: 'يسيب الحروف العربية والإنجليزية بس ويشيل أي حاجة تانية.', kw: 'حروف تنظيف نص فلترة',
    fields: [A('text', 'النص', 'a1b2 #عربي!', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/[^\p{L}\s]/gu, '') }; },
    tests: [{ in: { text: 'a1b2' }, out: 'ab' }] });
  t({ slug: 'tabs-to-spaces', cat: 'text', name: 'تاب ← مسافات', action: 'حوّل', desc: 'يحوّل التابات لعدد مسافات تختاره.', kw: 'تاب مسافات تحويل',
    fields: [A('text', 'النص', '\ta\n\t\tb', 4), N('n', 'عدد المسافات للتاب', 4, 1, 16)],
    run: function (v) { return { out: L(v.text).map(function (l) { return l.replace(/\t/g, ' '.repeat(Number(v.n) || 4)); }).join('\n') }; },
    tests: [{ in: { text: '\ta', n: 2 }, out: '  a' }] });
  t({ slug: 'spaces-to-tabs', cat: 'text', name: 'مسافات ← تاب', action: 'حوّل', desc: 'يحوّل مجموعات المسافات لتابات.', kw: 'مسافات تاب تحويل مسافة بادئة',
    fields: [A('text', 'النص', '    a\n        b', 4), N('n', 'عدد المسافات لكل تاب', 4, 2, 16)],
    run: function (v) { var n = Number(v.n) || 4; return { out: L(v.text).map(function (l) { return l.replace(new RegExp(' {' + n + '}', 'g'), '\t'); }).join('\n') }; },
    tests: [{ in: { text: '    a', n: 4 }, out: '\ta' }] });
  t({ slug: 'dedupe-lines-ci', cat: 'text', name: 'شيل المكرر (بدون حساسية)', action: 'شيل', desc: 'يشيل السطور المكررة مع تجاهل حالة الحروف.', kw: 'مكرر سطور ازالة unique',
    fields: [A('text', 'السطور', 'Apple\napple\nBanana', 6)],
    run: function (v) { var seen = {}, out = []; L(v.text).forEach(function (l) { var k = l.trim().toLowerCase(); if (!l.trim()) return; if (seen[k]) return; seen[k] = 1; out.push(l); }); return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { text: 'Apple\napple\nBanana' }, out: 'Apple\nBanana' }] });
  t({ slug: 'pad-lines', cat: 'text', name: 'تسوية عرض السطور', action: 'سوّ', desc: 'يضيف مسافات لآخر كل سطر لعرض ثابت.', kw: 'تسوية سطور عرض padding',
    fields: [A('text', 'السطور', 'a\nabc', 6), N('w', 'العرض', 6, 1, 200), F('fill', 'الحرف', ' ')],
    run: function (v) { var w = Number(v.w) || 6, f = v.fill == null || v.fill === '' ? ' ' : v.fill[0]; return { out: L(v.text).map(function (l) { return l.length >= w ? l : l + f.repeat(w - l.length); }).join('\n') }; },
    tests: [{ in: { text: 'a', w: 3, fill: '.' }, out: 'a..' }] });
  t({ slug: 'drop-first-line', cat: 'text', name: 'شيل أول سطر', action: 'شيل', desc: 'يشيل أول عدد من السطور.', kw: 'حذف اول سطر',
    fields: [A('text', 'النص', 'عنوان\nسطر\nسطر', 5), N('n', 'عدد السطور', 1, 1, 100)],
    run: function (v) { return { out: L(v.text).slice(Number(v.n) || 1).join('\n') }; },
    tests: [{ in: { text: 'a\nb', n: 1 }, out: 'b' }] });
  t({ slug: 'drop-last-line', cat: 'text', name: 'شيل آخر سطر', action: 'شيل', desc: 'يشيل آخر عدد من السطور.', kw: 'حذف اخر سطر',
    fields: [A('text', 'النص', 'a\nb\nc', 5), N('n', 'عدد السطور', 1, 1, 100)],
    run: function (v) { var ls = L(v.text), n = Number(v.n) || 1; return { out: ls.slice(0, Math.max(0, ls.length - n)).join('\n') }; },
    tests: [{ in: { text: 'a\nb', n: 1 }, out: 'a' }] });
  t({ slug: 'trim-blank-edges', cat: 'text', name: 'شيل السطور الفاضية', action: 'نضّف', desc: 'يشيل السطور الفاضية من أول وآخر النص.', kw: 'سطور فاضية تنظيف',
    fields: [A('text', 'النص', '\n\na\n\n', 5)],
    run: function (v) { var ls = L(v.text); while (ls.length && !ls[0].trim()) ls.shift(); while (ls.length && !ls[ls.length - 1].trim()) ls.pop(); return { out: ls.join('\n') }; },
    tests: [{ in: { text: '\n\na\n\n' }, out: 'a' }] });
  t({ slug: 'count-per-line', cat: 'text', name: 'عدّ الكلمات لكل سطر', action: 'احسب', desc: 'يطلع عدد الكلمات والحروف في كل سطر.', kw: 'عد كلمات سطر احصاء',
    fields: [A('text', 'النص', 'a b\nccc', 5)],
    run: function (v) { return { out: L(v.text).map(function (l, i) { return (i + 1) + ': ' + (l.trim() ? l.trim().split(/\s+/).length : 0) + ' كلمة، ' + l.length + ' حرف'; }).join('\n') }; },
    tests: [{ in: { text: 'a b\nccc' }, has: '1: 2 كلمة' }] });
  t({ slug: 'longest-word', cat: 'text', name: 'أطول كلمة', action: 'استخرج', desc: 'يطلع أطول كلمة في النص وطولها.', kw: 'اطول كلمة نص',
    fields: [A('text', 'النص', 'أنا بحب القهوة الصباحية', 4)],
    run: function (v) { var w = String(v.text || '').split(/\s+/).filter(Boolean).sort(function (a, b) { return b.length - a.length; }); if (!w.length) return { error: 'مفيش كلمات.' }; return { out: 'أطول كلمة: ' + w[0] + ' (' + w[0].length + ' حرف)\nثاني أطول: ' + (w[1] || '—') }; },
    tests: [{ in: { text: 'aa bbbb' }, has: 'bbbb (4' }] });
  t({ slug: 'split-half', cat: 'text', name: 'تقسيم نص نصفين', action: 'قسّم', desc: 'يقسّم النص لنصين متساويين تقريبًا على حدود الكلمات.', kw: 'تقسيم نص نصف',
    fields: [A('text', 'النص', 'one two three four', 4)],
    run: function (v) { var s = String(v.text || '').trim(), mid = Math.floor(s.length / 2), cut = s.indexOf(' ', mid); if (cut < 0) cut = mid; return { out: s.slice(0, cut).trim() + '\n---\n' + s.slice(cut).trim() }; },
    tests: [{ in: { text: 'one two three four' }, has: '---' }] });
  t({ slug: 'normalize-newlines', cat: 'text', name: 'توحيد نهايات السطور', action: 'وحّد', desc: 'يوحّد نهايات السطور CRLF/LF ويشيل المسافات في آخر السطر.', kw: 'crlf newlines توحيد سطور',
    fields: [A('text', 'النص', 'a  \r\nb', 5)],
    run: function (v) { return { out: String(v.text || '').replace(/\r\n?/g, '\n').split('\n').map(function (l) { return l.replace(/[ \t]+$/, ''); }).join('\n'), msg: 'CRLF اتوحّد مع LF' }; },
    tests: [{ in: { text: 'a  \r\nb' }, out: 'a\nb' }] });
  t({ slug: 'tab-to-csv', cat: 'text', name: 'تاب ← CSV', action: 'حوّل', desc: 'يحوّل النص المقسوم بتابات لـCSV بفواصل.', kw: 'tsv csv تحويل تاب',
    fields: [A('text', 'النص', 'a\tb\n1\t2', 5), F('sep', 'الفاصل', ',')],
    run: function (v) { var sep = v.sep || ','; return { out: L(v.text).map(function (l) { return l.split('\t').map(function (c) { return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(sep); }).join('\n') }; },
    tests: [{ in: { text: 'a\tb', sep: ',' }, out: 'a,b' }] });
  t({ slug: 'lines-to-csv-row', cat: 'text', name: 'سطور ← صف CSV', action: 'حوّل', desc: 'يحوّل كل سطر لخلية في صف CSV مع علامات التنصيص.', kw: 'csv صف تحويل سطور',
    fields: [A('text', 'السطور', 'أحمد\nسارة', 5)],
    run: function (v) { var ls = L(v.text).filter(function (l) { return l.trim(); }); return { out: ls.map(function (l) { return '"' + l.trim().replace(/"/g, '""') + '"'; }).join(','), msg: ls.length + ' خلية' }; },
    tests: [{ in: { text: 'a\nb' }, out: '"a","b"' }] });

  /* ===== بيانات (١٢) ===== */
  t({ slug: 'csv-keep-columns', cat: 'data', name: 'اختيار أعمدة', action: 'اختار', desc: 'يسيب أعمدة محددة بس ويرتّبها زي ما تكتبها.', kw: 'csv اختيار اعمدة فلترة',
    fields: [A('text', 'CSV', 'a,b,c\n1,2,3', 6), F('cols', 'الأعمدة (فاصلة)', 'c,a')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }); var want = String(v.cols || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); var idx = want.map(function (c) { return h.indexOf(c); }); if (idx.some(function (i) { return i < 0; })) return { error: 'فيه عمود مش موجود.' }; return { out: r.map(function (x) { return idx.map(function (i) { return x[i]; }).join(','); }).join('\n'), msg: want.length + ' عمود' }; },
    tests: [{ in: { text: 'a,b,c\n1,2,3', cols: 'c,a' }, out: 'c,a\n3,1' }] });
  t({ slug: 'csv-sort-numeric', cat: 'data', name: 'ترتيب CSV رقميًا', action: 'رتّب', desc: 'يرتّب صفوف CSV حسب عمود رقمي.', kw: 'csv ترتيب رقمي عمود',
    fields: [A('text', 'CSV', 'v\n10\n2\n1', 6), F('col', 'العمود', 'v'), S('dir', 'الاتجاه', [['asc', 'تصاعدي'], ['desc', 'تنازلي']], 'asc')],
    run: function (v) { var p = H(v.text, v.col); if (p.err) return { error: p.err }; var body = p.r.slice(1); body.sort(function (a, b) { return ((parseFloat(a[p.i]) || 0) - (parseFloat(b[p.i]) || 0)) * (v.dir === 'desc' ? -1 : 1); }); return { out: [p.r[0].join(',')].concat(body.map(function (x) { return x.join(','); })).join('\n') }; },
    tests: [{ in: { text: 'v\n10\n2', col: 'v', dir: 'asc' }, out: 'v\n2\n10' }] });
  t({ slug: 'csv-map-values', cat: 'data', name: 'استبدال قيم عمود', action: 'استبدل', desc: 'يستبدل قيم في عمود بخريطة قديم=جديد.', kw: 'csv استبدال قيم عمود',
    fields: [A('text', 'CSV', 's\nA\nB', 6), F('col', 'العمود', 's'), F('map', 'الخريطة', 'A=نشط,B=متوقف')],
    run: function (v) { var p = H(v.text, v.col); if (p.err) return { error: p.err }; var m = {}; String(v.map || '').split(',').forEach(function (x) { var i = x.indexOf('='); if (i > 0) m[x.slice(0, i).trim()] = x.slice(i + 1).trim(); }); return { out: p.r.map(function (x, ri) { if (!ri) return x.join(','); var c = x.slice(); c[p.i] = m[c[p.i]] != null ? m[c[p.i]] : c[p.i]; return c.join(','); }).join('\n') }; },
    tests: [{ in: { text: 's\nA', col: 's', map: 'A=x' }, out: 's\nx' }] });
  t({ slug: 'csv-column-join', cat: 'data', name: 'دمج عمودين', action: 'ادمج', desc: 'يدمج عمودين في عمود واحد بفاصل.', kw: 'csv دمج اعمدة',
    fields: [A('text', 'CSV', 'a,b\nأسامة,العوني', 6), F('one', 'الأول', 'a'), F('two', 'التاني', 'b'), F('sep', 'الفاصل', ' '), F('name', 'اسم العمود الجديد', 'full')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(v.one), j = h.indexOf(v.two); if (i < 0 || j < 0) return { error: 'لازم العمودين موجودين.' }; var out = [[v.name || 'merged'].concat(h.filter(function (_, k) { return k !== i && k !== j; })).join(',')]; r.slice(1).forEach(function (x) { var merged = (x[i] || '') + (v.sep || '') + (x[j] || ''); out.push([merged].concat(x.filter(function (_, k) { return k !== i && k !== j; })).join(',')); }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'a,b\nx,y', one: 'a', two: 'b', sep: ' ', name: 'f' }, out: 'f\nx y' }] });
  t({ slug: 'csv-chunk-rows', cat: 'data', name: 'تقسيم CSV لدفعات', action: 'قسّم', desc: 'يقسّم صفوف CSV لمجموعات بحجم ثابت مع العناوين.', kw: 'csv تقسيم دفعات صفوف',
    fields: [A('text', 'CSV', 'a\n1\n2\n3', 6), N('size', 'عدد الصفوف', 2, 1, 1000)],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج صف بيانات واحد على الأقل.' }; var size = Number(v.size) || 2, head = r[0].join(','), body = r.slice(1), out = []; var batch = 0;
    for (var i = 0; i < body.length; i += size) { batch++; out.push('# دفعة ' + batch); out.push(head); body.slice(i, i + size).forEach(function (x) { out.push(x.join(',')); }); out.push(''); } return { out: out.join('\n').trim(), msg: Math.ceil(body.length / size) + ' دفعة' }; },
    tests: [{ in: { text: 'a\n1\n2\n3', size: 2 }, has: '# دفعة 2' }] });
  t({ slug: 'json-array-sum-key', cat: 'data', name: 'مجموع حقل في مصفوفة', action: 'احسب', desc: 'يجمع قيم حقل رقمي في مصفوفة كائنات.', kw: 'json مجموع حقل مصفوفة',
    fields: [A('text', 'JSON', '[{"v":2},{"v":3}]', 6), F('key', 'المفتاح', 'v')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var k = v.key, nums = d.map(function (o) { return o ? parseFloat(o[k]) : NaN; }).filter(function (x) { return !isNaN(x); }); if (!nums.length) return { error: 'مفيش أرقام في الحقل.' }; var s = nums.reduce(function (a, b) { return a + b; }, 0); return { out: 'المجموع: ' + rd(s) + '\nالمتوسط: ' + rd(s / nums.length) + '\nالعدد: ' + nums.length }; },
    tests: [{ in: { text: '[{"v":2},{"v":3}]', key: 'v' }, has: 'المجموع: 5' }] });
  t({ slug: 'json-array-unique-key', cat: 'data', name: 'شيل التكرار بمفتاح', action: 'شيل', desc: 'يشيل الكائنات المكررة حسب قيمة مفتاح.', kw: 'json تكرار ازالة مفتاح unique',
    fields: [A('text', 'JSON', '[{"id":1,"n":"a"},{"id":1,"n":"b"}]', 6), F('key', 'المفتاح', 'id')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var seen = {}, out = []; d.forEach(function (o) { var k = o && o[v.key]; if (seen[k]) return; seen[k] = 1; out.push(o); }); return { out: JSON.stringify(out, null, 2), msg: out.length + ' من ' + d.length }; },
    tests: [{ in: { text: '[{"id":1},{"id":1},{"id":2}]', key: 'id' }, has: '"id": 2' }] });
  t({ slug: 'json-array-add-index', cat: 'data', name: 'إضافة رقم صف', action: 'ضيف', desc: 'يضيف حقل رقم لكل عنصر في المصفوفة.', kw: 'json ترقيم صفوف حقل',
    fields: [A('text', 'JSON', '[{"a":1},{"a":2}]', 6), F('name', 'اسم الحقل', 'row'), N('start', 'يبدأ من', 1, 0, 100000)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var n = Number(v.start) || 1; var out = d.map(function (o, i) { var c = Object.assign({}, o); c[v.name || 'row'] = n + i; return c; }); return { out: JSON.stringify(out, null, 2), msg: out.length + ' عنصر' }; },
    tests: [{ in: { text: '[{"a":1}]', name: 'row', start: 1 }, has: '"row": 1' }] });
  t({ slug: 'json-swap-keys-values', cat: 'data',name: 'عكس مفاتيح وقيم JSON', action: 'اعكس', desc: 'يخلي القيم مفاتيح والمفاتيح قيم.', kw: 'json عكس مفاتيح قيم',
    fields: [A('text', 'JSON', '{"a":"1","b":"2"}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن JSON.' }; var out = {}; Object.keys(d).forEach(function (k) { out[String(d[k])] = k; }); return { out: JSON.stringify(out, null, 2), msg: Object.keys(out).length + ' مفتاح' }; },
    tests: [{ in: { text: '{"a":"1"}' }, has: '"1": "a"' }] });
  t({ slug: 'json-to-pairs-csv', cat: 'data', name: 'كائن ← CSV مفتاح/قيمة', action: 'حوّل', desc: 'يحوّل كائن JSON لجدول CSV بعمودين.', kw: 'json csv مفتاح قيمة تحويل',
    fields: [A('text', 'JSON', '{"a":1,"b":2}', 6), F('k1', 'اسم عمود المفتاح', 'key'), F('k2', 'اسم عمود القيمة', 'value')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن JSON.' }; var out = [(v.k1 || 'key') + ',' + (v.k2 || 'value')]; Object.keys(d).forEach(function (k) { out.push(k + ',' + (typeof d[k] === 'object' ? JSON.stringify(d[k]) : d[k])); }); return { out: out.join('\n') }; },
    tests: [{ in: { text: '{"a":1}', k1: 'k', k2: 'v' }, out: 'k,v\na,1' }] });
  t({ slug: 'json-to-html-list', cat: 'data',name: 'مصفوفة JSON ← قائمة HTML', action: 'حوّل', desc: 'يحوّل مصفوفة JSON لقائمة HTML.', kw: 'json html قائمة ul تحويل',
    fields: [A('text', 'JSON', '["أول","تاني"]', 6), F('key', 'مفتاح العنصر (اختياري)', ''), S('tag', 'النوع', [['ul', 'ul'], ['ol', 'ol']], 'ul')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }; var tag = v.tag === 'ol' ? 'ol' : 'ul'; var items = d.map(function (o) { return v.key && o && typeof o === 'object' ? o[v.key] : o; }); return { out: '<' + tag + '>\n' + items.map(function (x) { return '  <li>' + esc(x) + '</li>'; }).join('\n') + '\n</' + tag + '>', lang: 'html', msg: items.length + ' عنصر' }; },
    tests: [{ in: { text: '["a"]', key: '', tag: 'ul' }, out: '<ul>\n  <li>a</li>\n</ul>' }] });
  t({ slug: 'csv-column-ratio', cat: 'data', name: 'نسبة عمودين', action: 'احسب', desc: 'يضيف عمود بنسبة عمودين (أ ÷ ب).', kw: 'csv نسبة قسمة عمودين',
    fields: [A('text', 'CSV', 'a,b\n10,2', 6), F('x', 'البسط', 'a'), F('y', 'المقام', 'b'), F('name', 'اسم العمود', 'ratio')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (s) { return s.trim(); }), i = h.indexOf(v.x), j = h.indexOf(v.y); if (i < 0 || j < 0) return { error: 'لازم العمودين موجودين.' }; var out = [h.join(',') + ',' + (v.name || 'ratio')]; r.slice(1).forEach(function (x) { var a = parseFloat(x[i]), b = parseFloat(x[j]); out.push(x.join(',') + ',' + (!b || isNaN(a) || isNaN(b) ? '' : rd(a / b, 3))); }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'a,b\n10,2', x: 'a', y: 'b', name: 'r' }, out: 'a,b,r\n10,2,5' }] });

  /* ===== حسابات (١٣) ===== */
  t({ slug: 'compound-interest', cat: 'utilities',name: 'حاسبة الفائدة المركبة', action: 'احسب', desc: 'يحسب نمو مبلغ بفايدة مركبة سنويًا أو شهريًا.', kw: 'فايدة مركبة استثمار نمو',
    fields: [N('p', 'المبلغ', 10000, 0, 100000000), N('rate', 'الفايدة السنوية %', 12, 0, 100), N('years', 'عدد السنوات', 5, 0, 60), S('per', 'التكرار', [['1', 'سنوي'], ['12', 'شهري'], ['4', 'ربع سنوي']], '12')],
    run: function (v) { var n = Number(v.per) || 1, r = (Number(v.rate) || 0) / 100 / n, t = (Number(v.years) || 0) * n; var amount = (Number(v.p) || 0) * Math.pow(1 + r, t); return { out: 'المبلغ النهائي: ' + rd(amount) + '\nالأرباح: ' + rd(amount - (Number(v.p) || 0)) + '\nمعامل النمو: ×' + rd(amount / (Number(v.p) || 1), 3) }; },
    tests: [{ in: { p: 1000, rate: 10, years: 1, per: '1' }, has: '1100' }] });
  t({ slug: 'roi-calculator', cat: 'utilities', name: 'العائد على الاستثمار', action: 'احسب',desc: 'يحسب نسبة العائد (ROI) والعائد السنوي.', kw: 'roi عائد استثمار ربح',
    fields: [N('cost', 'التكلفة', 10000, 0, 100000000), N('value', 'القيمة النهائية', 13500, 0, 100000000), N('months', 'المدة (شهر)', 18, 1, 600)],
    run: function (v) { var cost = Number(v.cost) || 0, val = Number(v.value) || 0; if (!cost) return { error: 'التكلفة لازم أكبر من صفر.' }; var roi = (val - cost) / cost * 100, months = Number(v.months) || 1; return { out: 'الربح: ' + rd(val - cost) + '\nROI: ' + rd(roi) + '%\nسنويًا: ' + rd(roi * 12 / months) + '%' }; },
    tests: [{ in: { cost: 100, value: 150, months: 12 }, has: 'ROI: 50%' }] });
  t({ slug: 'break-even', cat: 'utilities', name: 'نقطة التعادل', action: 'احسب', desc: 'يحسب عدد الوحدات اللي تغطي التكاليف.', kw: 'تعادل تكاليف مبيعات نقطة',
    fields: [N('fixed', 'التكاليف الثابتة', 50000, 0, 100000000), N('price', 'سعر الوحدة', 250, 0, 1000000), N('var', 'التكلفة المتغيرة للوحدة', 100, 0, 1000000)],
    run: function (v) { var margin = (Number(v.price) || 0) - (Number(v.var) || 0); if (margin <= 0) return { error: 'سعر البيع لازم يكون أكبر من التكلفة المتغيرة.' }; var units = (Number(v.fixed) || 0) / margin; return { out: 'نقطة التعادل: ' + Math.ceil(units) + ' وحدة\nبالإيراد: ' + rd(Math.ceil(units) * (Number(v.price) || 0)) + '\nهامش الوحدة: ' + rd(margin) }; },
    tests: [{ in: { fixed: 5000, price: 250, var: 100 }, has: '34 وحدة' }] });
  t({ slug: 'markup-margin', cat: 'utilities',name: 'حاسبة الهامش والربح', action: 'احسب', desc: 'يحوّل بين سعر التكلفة وسعر البيع والهامش.', kw: 'هامش ربح ماركب تسعير',
    fields: [N('cost', 'التكلفة', 100, 0, 100000000), N('price', 'سعر البيع', 150, 0, 100000000)],
    run: function (v) { var c = Number(v.cost) || 0, p = Number(v.price) || 0; if (!p) return { error: 'سعر البيع لازم أكبر من صفر.' }; return { out: 'الربح: ' + rd(p - c) + '\nالهامش (Margin): ' + rd((p - c) / p * 100) + '%\nالزيادة (Markup): ' + rd((p - c) / (c || 1) * 100) + '%' }; },
    tests: [{ in: { cost: 100, price: 150 }, has: 'Margin): 33.33%' }] });
  t({ slug: 'currency-convert-rate', cat: 'utilities',name: 'تحويل عملة بسعر مخصص', action: 'حوّل', desc: 'يحوّل مبلغ بسعر صرف تكتبه إنت.', kw: 'عملة تحويل سعر صرف دولار',
    fields: [N('amount', 'المبلغ', 100, 0, 100000000), N('rate', 'سعر الصرف', 48.5, 0.000001, 1000000), F('from', 'من عملة', 'USD'), F('to', 'لعملة', 'EGP')],
    run: function (v) { var out = (Number(v.amount) || 0) * (Number(v.rate) || 0); return { out: rd(out, 2) + ' ' + (v.to || ''), msg: v.amount + ' ' + (v.from || '') + ' × ' + v.rate }; },
    tests: [{ in: { amount: 100, rate: 50, from: 'USD', to: 'EGP' }, has: '5000 EGP' }] });
  t({ slug: 'business-days-add', cat: 'utilities', name: 'إضافة أيام عمل', action: 'احسب', desc: 'يضيف عدد أيام عمل لتاريخ ويتخطى الجمعة والسبت.', kw: 'ايام عمل تاريخ اضافة',
    fields: [F('date', 'التاريخ (YYYY-MM-DD)', '2026-12-08'), N('days', 'عدد أيام العمل', 5, 1, 500)],
    run: function (v) { var m = String(v.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return { error: 'اكتب التاريخ بصيغة YYYY-MM-DD.' }; var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); var left = Number(v.days) || 1; while (left > 0) { d.setUTCDate(d.getUTCDate() + 1); var wd = d.getUTCDay(); if (wd !== 5 && wd !== 6) left--; } return { out: d.toISOString().slice(0, 10), msg: 'بيتخطى الجمعة والسبت (ويك إند مصر)' }; },
    tests: [{ in: { date: '2026-12-08', days: 5 }, has: '2026-12-15' }] });
  t({ slug: 'calorie-deficit', cat: 'utilities', name: 'عجز السعرات', action: 'احسب', desc: 'يحسب العجز اليومي المطلوب لخسارة وزن في مدة.', kw: 'دايت خسارة وزن سعرات عجز',
    fields: [N('kg', 'الوزن المطلوب خسارته (كجم)', 5, 0.5, 60), N('weeks', 'المدة (أسبوع)', 10, 1, 104)],
    run: function (v) { var total = (Number(v.kg) || 0) * 7700, days = (Number(v.weeks) || 1) * 7; var daily = total / days; return { out: 'العجز اليومي: ' + Math.round(daily) + ' سعرة\nإجمالي السعرات المطلوب خسارتها: ' + Math.round(total) + '\n\n(كجم دهون ≈ ٧٧٠٠ سعرة)' }; },
    tests: [{ in: { kg: 5, weeks: 10 }, has: '550' }] });
  t({ slug: 'protein-needs', cat: 'utilities', name: 'احتياج البروتين', action: 'احسب', desc: 'يحسب جرامات البروتين اليومية حسب الوزن والنشاط.', kw: 'بروتين احتياج جيم تغذية',
    fields: [N('kg', 'الوزن (كجم)', 75, 20, 300), S('act', 'النشاط', [['1.2', 'قليل الحركة'], ['1.6', 'رياضة متوسطة'], ['2.0', 'رفع أثقال'], ['2.2', 'تنشيف']], '1.6')],
    run: function (v) { var g = (Number(v.kg) || 0) * (Number(v.act) || 1.6); return { out: 'البروتين اليومي: ' + Math.round(g) + ' جرام\nيعني ' + Math.round(g / 3) + ' جرام لكل وجبة (٣ وجبات)\nالسعرات من البروتين: ' + Math.round(g * 4) }; },
    tests: [{ in: { kg: 75, act: '1.6' }, has: '120 جرام' }] });
  t({ slug: 'screen-ppi', cat: 'utilities', name: 'كثافة الشاشة PPI', action: 'احسب', desc: 'يحسب كثافة البكسل من الأبعاد ومقاس الشاشة.', kw: 'ppi شاشة بكسل كثافة',
    fields: [N('w', 'عرض البكسل', 1920, 100, 20000), N('h', 'ارتفاع البكسل', 1080, 100, 20000), N('diag', 'المقاس بالبوصة', 24, 1, 200)],
    run: function (v) { var ppi = Math.sqrt(Math.pow(Number(v.w) || 0, 2) + Math.pow(Number(v.h) || 0, 2)) / (Number(v.diag) || 1); return { out: 'الكثافة: ' + rd(ppi, 1) + ' PPI\nدقة العرض: ' + v.w + '×' + v.h + '\n\n(فوق ١١٠ PPI = حاد)' }; },
    tests: [{ in: { w: 1920, h: 1080, diag: 24 }, has: '91.8' }] });
  t({ slug: 'download-time', cat: 'utilities', name: 'زمن التنزيل', action: 'احسب', desc: 'يحسب وقت تنزيل ملف من حجمه وسرعة النت.', kw: 'تنزيل وقت تحميل سرعة حجم',
    fields: [N('size', 'حجم الملف', 2, 0.001, 1000000), S('unit', 'الوحدة', [['MB', 'ميجابايت'], ['GB', 'جيجابايت']], 'GB'), N('speed', 'السرعة (ميجابت/ث)', 50, 0.1, 100000)],
    run: function (v) { var mb = (Number(v.size) || 0) * (v.unit === 'GB' ? 1024 : 1); var secs = mb * 8 / (Number(v.speed) || 1); var mm = Math.floor(secs / 60), ss = Math.round(secs % 60); return { out: 'الوقت: ' + (mm ? mm + ' دقيقة و' : '') + ss + ' ثانية\n\n(الحجم ' + v.size + ' ' + v.unit + ' بسرعة ' + v.speed + ' ميجابت/ث)' }; },
    tests: [{ in: { size: 100, unit: 'MB', speed: 100 }, has: '8 ثانية' }] });
  t({ slug: 'bandwidth-convert', cat: 'utilities', name: 'تحويل سرعة النت', action: 'حوّل', desc: 'يحوّل بين ميجابت/ث وميجابايت/ث وميجابايت/دقيقة.', kw: 'سرعة نت ميجابت ميجابايت تحويل',
    fields: [N('val', 'القيمة', 100, 0, 100000), S('unit', 'الوحدة', [['mbps', 'ميجابت/ث'], ['MBps', 'ميجابايت/ث'], ['kbps', 'كيلوبت/ث']], 'mbps')],
    run: function (v) { var mbps = v.unit === 'mbps' ? Number(v.val) || 0 : v.unit === 'MBps' ? (Number(v.val) || 0) * 8 : (Number(v.val) || 0) / 1000; return { out: 'ميجابت/ث: ' + rd(mbps, 2) + '\nميجابايت/ث: ' + rd(mbps / 8, 2) + '\nجيجابايت/ساعة: ' + rd(mbps * 3600 / 8 / 1024, 2) }; },
    tests: [{ in: { val: 80, unit: 'mbps' }, has: 'ميجابايت/ث: 10' }] });
  t({ slug: 'battery-life', cat: 'utilities', name: 'عمر البطارية', action: 'احسب', desc: 'يحسب مدة تشغيل جهاز من سعة البطارية والسحب.', kw: 'بطارية عمر سعة سحب امبير',
    fields: [N('mah', 'سعة البطارية (mAh)', 10000, 1, 500000), N('draw', 'السحب (mA)', 500, 1, 100000), N('eff', 'الكفاءة %', 85, 50, 100)],
    run: function (v) { var hours = (Number(v.mah) || 0) / (Number(v.draw) || 1) * (Number(v.eff) || 85) / 100; return { out: 'المدة: ' + rd(hours, 1) + ' ساعة\nيعني ' + Math.floor(hours) + ' س و' + Math.round((hours % 1) * 60) + ' د' }; },
    tests: [{ in: { mah: 10000, draw: 500, eff: 100 }, has: '20 ساعة' }] });
  t({ slug: 'bread-hydration', cat: 'utilities', name: 'نسبة ماء العجين', action: 'احسب', desc: 'يحسب الماء والملح والخميرة من وزن الدقيق.', kw: 'عجين خبز ماء نسبة هيدريشن',
    fields: [N('flour', 'وزن الدقيق (جرام)', 500, 10, 10000), N('hydro', 'نسبة الماء %', 70, 40, 100), N('salt', 'نسبة الملح %', 2, 0, 5), N('yeast', 'نسبة الخميرة %', 1, 0, 5)],
    run: function (v) { var f = Number(v.flour) || 0; var water = f * (Number(v.hydro) || 70) / 100; return { out: 'الماء: ' + rd(water, 1) + ' جم\nالملح: ' + rd(f * (Number(v.salt) || 2) / 100, 1) + ' جم\nالخميرة: ' + rd(f * (Number(v.yeast) || 1) / 100, 1) + ' جم\n\nوزن العجين الكلي: ' + rd(f + water + f * ((Number(v.salt) || 2) + (Number(v.yeast) || 1)) / 100, 1) + ' جم' }; },
    tests: [{ in: { flour: 500, hydro: 70, salt: 2, yeast: 1 }, has: 'الماء: 350' }] });

  /* ===== أمان (٤) ===== */
  t({ slug: 'caesar-brute', cat: 'security', name: 'فك شفرة قيصر', action: 'جرّب', desc: 'يعرض النص بكل الـ٢٦ إزاحة لفك شفرة قيصر.', kw: 'قيصر caesar فك شفرة ازاحة',
    fields: [A('text', 'النص المشفّر', 'khoor', 4)],
    run: function (v) { var s = String(v.text || ''), out = []; for (var k = 1; k <= 26; k++) { out.push(k + ': ' + s.replace(/[a-z]/gi, function (ch) { var base = ch >= 'a' && ch <= 'z' ? 97 : 65; return String.fromCharCode((ch.charCodeAt(0) - base - k + 26) % 26 + base); })); } return { out: out.join('\n'), msg: 'دور على السطر اللي بيطلع كلام مفهوم' }; },
    tests: [{ in: { text: 'khoor' }, has: '3: hello' }] });
  t({ slug: 'xor-cipher', cat: 'security', name: 'تشفير XOR', action: 'شفّر', desc: 'تشفير وفك تشفير XOR بمفتاح نصي (نفس العملية).', kw: 'xor تشفير مفتاح',
    fields: [A('text', 'النص', 'hello', 4), F('key', 'المفتاح', 'k3y')],
    run: function (v) { var s = String(v.text || ''), k = String(v.key || 'k'); if (!k) return { error: 'اكتب مفتاح.' }; var out = s.split('').map(function (ch, i) { return ('0' + (ch.charCodeAt(0) ^ k.charCodeAt(i % k.length)).toString(16)).slice(-2); }).join(''); return { out: out, msg: 'نفس المفتاح بيرجّع النص الأصلي (hex)' }; },
    tests: [{ in: { text: 'a', key: 'k' }, out: '0a' }] });
  t({ slug: 'otp-secret', cat: 'security', name: 'مفتاح TOTP', action: 'ولّد', desc: 'يولّد مفتاح base32 عشوائي لتطبيقات المصادقة.', kw: 'totp 2fa مفتاح base32 مصادقة',
    fields: [N('bytes', 'عدد البايتات', 20, 10, 64), N('count', 'عدد المفاتيح', 1, 1, 5)],
    run: function (v) { var alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', n = Math.max(10, Math.min(64, Number(v.bytes) || 20)), c = Math.max(1, Math.min(5, Number(v.count) || 1)), out = []; for (var k = 0; k < c; k++) { var buf = new Uint8Array(n); if (g.crypto && g.crypto.getRandomValues) g.crypto.getRandomValues(buf); else for (var i = 0; i < n; i++) buf[i] = Math.floor(Math.random() * 256); var bits = 0, val = 0, s = ''; for (var j = 0; j < n; j++) { val = (val << 8) | buf[j]; bits += 8; while (bits >= 5) { s += alpha[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits > 0) s += alpha[(val << (5 - bits)) & 31]; out.push(s); } return { out: out.join('\n'), msg: c + ' مفتاح (base32)' }; },
    tests: [{ in: { bytes: 20, count: 2 }, check: 'regex', re: '^[A-Z2-7]{32}\\n[A-Z2-7]{32}$' }] });
  t({ slug: 'hash-compare', cat: 'security', name: 'مقارنة هاشين', action: 'قارن', desc: 'يقارن هاشين ويتأكد إنهم متطابقين (مع تجاهل حالة الحروف).', kw: 'هاش مقارنة تحقق hash',
    fields: [F('a', 'الهاش الأول', ''), F('b', 'الهاش التاني', '')],
    run: function (v) { var a = String(v.a || '').trim().toLowerCase(), b = String(v.b || '').trim().toLowerCase(); if (!a || !b) return { error: 'حط الهاشين الاتنين.' }; return { out: a === b ? '✅ متطابقين (' + a.length + ' حرف)' : '❌ مش متطابقين\n\nالأول: ' + a.slice(0, 16) + '…\nالتاني: ' + b.slice(0, 16) + '…' }; },
    tests: [{ in: { a: 'ABC', b: 'abc' }, has: '✅' }, { in: { a: 'a', b: 'b' }, has: '❌' }] });

  /* ===== مولّدات (٦) ===== */
  t({ slug: 'css-print-styles', cat: 'developer', name: 'تنسيق الطباعة', action: 'ولّد', desc: 'يولّد كود CSS لطباعة الصفحة بشكل نضيف.', kw: 'css print طباعة تنسيق',
    fields: [F('hide', 'عناصر تتشال (فاصلة)', 'nav, footer, .ads'), F('size', 'مقاس الورق', 'A4'), F('margin', 'الهوامش', '15mm')],
    run: function (v) { var out = ['@media print {', '  @page { size: ' + (v.size || 'A4') + '; margin: ' + (v.margin || '15mm') + '; }']; if (String(v.hide || '').trim()) out.push('  ' + String(v.hide).split(',').map(function (s) { return s.trim(); }).join(',\n  ') + ' { display: none !important; }'); out.push('  body { background: #fff !important; color: #000 !important; }', '  a[href]::after { content: " (" attr(href) ")"; font-size: 90%; }', '  img { max-width: 100% !important; page-break-inside: avoid; }', '  h1, h2, h3 { page-break-after: avoid; }', '}'); return { out: out.join('\n'), lang: 'css' }; },
    tests: [{ in: { hide: 'nav', size: 'A4', margin: '15mm' }, has: '@page { size: A4' }] });
  t({ slug: 'css-reset-minimal', cat: 'developer', name: 'إعادة ضبط CSS', action: 'ولّد', desc: 'يولّد كود إعادة ضبط بسيط للـCSS.', kw: 'css reset ضبط تصفير',
    fields: [C('box', 'box-sizing شامل', true), C('media', 'صور وفيديو متجاوبة', true), C('font', 'خطوط موحدة', true)],
    run: function (v) { var out = []; if (v.box) out.push('*, *::before, *::after { box-sizing: border-box; }'); out.push('body, h1, h2, h3, h4, p, figure, blockquote, dl, dd { margin: 0; }'); out.push('ul[role="list"], ol[role="list"] { list-style: none; padding: 0; }'); out.push('body { min-height: 100vh; text-rendering: optimizeSpeed; line-height: 1.5; }'); if (v.font) out.push('body, input, button, textarea, select { font: inherit; }'); if (v.media) out.push('img, picture, video, canvas, svg { display: block; max-width: 100%; }'); return { out: out.join('\n'), lang: 'css' }; },
    tests: [{ in: { box: true, media: true, font: true }, has: 'box-sizing: border-box' }] });
  t({ slug: 'js-throttle-snippet', cat: 'developer', name: 'كود throttle', action: 'ولّد', desc: 'يولّد دالة throttle تحدّ من تكرار التنفيذ.', kw: 'js throttle كود دالة',
    fields: [N('ms', 'المدة (ملي ثانية)', 200, 0, 5000)],
    run: function (v) { return { out: ['function throttle(fn, limit) {', '  let last = 0;', '  return function (...args) {', '    const now = Date.now();', '    if (now - last >= limit) {', '      last = now;', '      fn.apply(this, args);', '    }', '  };', '}', '', '// الاستخدام', 'window.addEventListener("scroll", throttle(() => {', '  console.log(window.scrollY);', '}, ' + v.ms + '));'].join('\n'), lang: 'javascript' }; },
    tests: [{ in: { ms: 200 }, has: 'function throttle' }] });
  t({ slug: 'js-clipboard-snippet', cat: 'developer', name: 'كود نسخ للحافظة', action: 'ولّد', desc: 'يولّد كود JS لنسخ نص للحافظة مع بديل قديم.', kw: 'js clipboard نسخ حافظة كود',
    fields: [F('id', 'id العنصر', 'copy-btn'), F('text', 'النص اللي يتنسخ', 'مرحبا')],
    run: function (v) { return { out: ['async function copyText(text) {', '  try {', '    await navigator.clipboard.writeText(text);', '  } catch {', '    const ta = document.createElement("textarea");', '    ta.value = text;', '    ta.style.position = "fixed";', '    ta.style.opacity = "0";', '    document.body.appendChild(ta);', '    ta.select();', '    document.execCommand("copy");', '    ta.remove();', '  }', '}', '', 'document.getElementById("' + v.id + '").addEventListener("click", () => {', '  copyText("' + v.text + '");', '});'].join('\n'), lang: 'javascript' }; },
    tests: [{ in: { id: 'b', text: 'x' }, has: 'navigator.clipboard.writeText' }] });
  t({ slug: 'sql-where-builder', cat: 'developer', name: 'بناء شرط WHERE', action: 'ولّد', desc: 'يبني شرط WHERE من عدة شروط بأي رابط.', kw: 'sql where شرط بناء شروط',
    fields: [A('conds', 'الشروط (سطر لكل شرط)', 'age > 18\ncity = \'Cairo\'', 5), S('op', 'الرابط', [['AND', 'AND'], ['OR', 'OR']], 'AND'), C('wrap', 'حط كل شرط بين أقواس', false)],
    run: function (v) { var c = L(v.conds).map(function (l) { return l.trim(); }).filter(Boolean); if (!c.length) return { error: 'اكتب شرط واحد على الأقل.' }; var body = c.map(function (x) { return v.wrap ? '(' + x + ')' : x; }).join(' ' + v.op + ' '); return { out: 'WHERE ' + body, lang: 'sql', msg: c.length + ' شرط' }; },
    tests: [{ in: { conds: 'a=1\nb=2', op: 'AND', wrap: false }, out: 'WHERE a=1 AND b=2' }] });
  t({ slug: 'js-sleep-snippet', cat: 'developer', name: 'كود انتظار JS', action: 'ولّد', desc: 'يولّد دالة انتظار promise مع مثال استخدام.', kw: 'js sleep انتظار تأخير كود',
    fields: [N('ms', 'المدة (ملي ثانية)', 1000, 0, 60000)],
    run: function (v) { return { out: ['const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));', '', '(async () => {', '  console.log("قبل");', '  await sleep(' + v.ms + ');', '  console.log("بعد ' + v.ms + 'ms");', '})();'].join('\n'), lang: 'javascript' }; },
    tests: [{ in: { ms: 500 }, has: 'await sleep(500)' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch14.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
