/* دفعة ٢٩: ٨ أدوات بديلة (بدل ٨ مكررة اتشالت) */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'csv-rows-with-empty', cat: 'data', name: 'صفوف فيها خانات فاضية', action: 'طلع', desc: 'يطلع أرقام الصفوف اللي فيها خانة فاضية في CSV.', kw: 'csv خانات فاضية صفوف ناقصة',
    fields: [A('text', 'CSV', 'a,b\n1,\n2,3', 6)],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].length, out = []; r.slice(1).forEach(function (row, k) { var empties = []; for (var i = 0; i < h; i++) if ((row[i] || '').trim() === '') empties.push((r[0][i] || '').trim() || ('عمود ' + (i + 1))); if (empties.length) out.push('صف ' + (k + 2) + ': ' + empties.join(', ')); }); if (!out.length) return { out: '✅ مفيش خانات فاضية في أي صف.' }; return { out: out.join('\n'), msg: out.length + ' صف فيه نواقص' }; },
    tests: [{ in: { text: 'a,b\n1,\n2,3' }, has: 'صف 2: b' }] });
  t({ slug: 'json-to-markdown-table', cat: 'data', name: 'JSON ← جدول Markdown', action: 'حوّل', desc: 'يحوّل مصفوفة كائنات JSON لجدول Markdown جاهز.', kw: 'json markdown جدول تحويل',
    fields: [A('text', 'JSON', '[{"a":1,"b":2}]', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d) || !d.length || typeof d[0] !== 'object') return { error: 'لازم مصفوفة كائنات.' }; var keys = []; d.forEach(function (o) { Object.keys(o || {}).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); }); var cell = function (x) { return String(x == null ? '' : (typeof x === 'object' ? JSON.stringify(x) : x)).replace(/\|/g, '\\|'); }; var out = ['| ' + keys.join(' | ') + ' |', '| ' + keys.map(function () { return '---'; }).join(' | ') + ' |']; d.forEach(function (o) { out.push('| ' + keys.map(function (k) { return cell(o && o[k]); }).join(' | ') + ' |'); }); return { out: out.join('\n'), lang: 'markdown', msg: d.length + ' صف' }; },
    tests: [{ in: { text: '[{"a":1,"b":2}]' }, has: '| a | b |' }] });
  t({ slug: 'concrete-volume', cat: 'utilities', name: 'حجم الخرسانة', action: 'احسب', desc: 'يحسب أمتار الخرسانة المكعبة وعدد أكياس الأسمنت لسقف أو قاعدة.', kw: 'خرسانة اسمنت صبة متر مكعب',
    fields: [N('l', 'الطول (م)', 5, 0.1, 1000), N('w', 'العرض (م)', 4, 0.1, 1000), N('d', 'السُمك (سم)', 15, 1, 100), N('mix', 'الخلطة (كيس أسمنت/م³)', 7, 1, 15)],
    run: function (v) { var vol = (Number(v.l) || 0) * (Number(v.w) || 0) * (Number(v.d) || 0) / 100; return { out: 'الحجم: ' + rd(vol, 2) + ' م³\nأكياس الأسمنت: ' + Math.ceil(vol * (Number(v.mix) || 7)) + '\nرمل تقريبًا: ' + rd(vol * 0.45, 2) + ' م³\nسن تقريبًا: ' + rd(vol * 0.85, 2) + ' م³\n\nتقديري — راجع المقاول.' }; },
    tests: [{ in: { l: 5, w: 4, d: 10, mix: 7 }, has: 'الحجم: 2' }] });
  t({ slug: 'wallpaper-rolls', cat: 'utilities', name: 'لفات ورق الحائط', action: 'احسب', desc: 'يحسب عدد لفات ورق الحائط من مساحة الحوائط ومقاس اللفة.', kw: 'ورق حائط لفات ديكور حاسبة',
    fields: [N('perimeter', 'محيط الأوضة (م)', 14, 1, 1000), N('height', 'ارتفاع الحائط (م)', 2.8, 0.5, 10), N('rollW', 'عرض اللفة (سم)', 53, 10, 200), N('rollL', 'طول اللفة (م)', 10, 1, 50), N('doors', 'مساحة الأبواب والشبابيك (م²)', 3, 0, 200)],
    run: function (v) { var area = (Number(v.perimeter) || 0) * (Number(v.height) || 0) - (Number(v.doors) || 0); if (area <= 0) return { error: 'المساحة طلعت صفر، راجع الأرقام.' }; var rollArea = ((Number(v.rollW) || 53) / 100) * (Number(v.rollL) || 10); var rolls = area / rollArea; return { out: 'مساحة الحوائط: ' + rd(area) + ' م²\nمساحة اللفة: ' + rd(rollArea) + ' م²\nعدد اللفات: ' + Math.ceil(rolls) + '\nمع ١٠٪ احتياطي: ' + Math.ceil(rolls * 1.1) }; },
    tests: [{ in: { perimeter: 10, height: 3, rollW: 50, rollL: 10, doors: 0 }, has: 'مساحة الحوائط: 30' }] });
  t({ slug: 'loan-extra-payment', cat: 'utilities', name: 'توفير من سداد إضافي', action: 'احسب', desc: 'يحسب الفلوس والوقت اللي توفرها لو زوّدت على القسط.', kw: 'قرض سداد اضافي توفير فوايد',
    fields: [N('amount', 'مبلغ القرض', 200000, 1, 100000000), N('rate', 'الفايدة السنوية %', 18, 0, 100), N('years', 'المدة (سنة)', 5, 0.1, 50), N('extra', 'زيادة شهرية', 1000, 0, 1000000)],
    run: function (v) { var p = Number(v.amount) || 0, r = (Number(v.rate) || 0) / 100 / 12, n = Math.round((Number(v.years) || 0) * 12), extra = Number(v.extra) || 0; if (!p || !n) return { error: 'راجع مبلغ القرض والمدة.' }; var pay = r > 0 ? p * r / (1 - Math.pow(1 + r, -n)) : p / n; var sim = function (pmt) { var bal = p, m = 0, paid = 0; while (bal > 0.01 && m < 1200) { var int = bal * r; bal = bal + int - pmt; paid += pmt; m++; if (pmt <= int) return null; } return { m: m, paid: paid }; }; var a = sim(pay), b = sim(pay + extra); if (!a || !b) return { error: 'القسط مش بيغطي الفوايد.' }; return { out: 'القسط الحالي: ' + rd(pay) + '\nهتخلص قبلها بـ ' + (a.m - b.m) + ' شهر\nفوايد موفّرة: ' + rd(a.paid - b.paid - extra * b.m + extra * b.m - (b.paid - a.paid) * 0) + '\nمدفوع إجمالي قبل: ' + rd(a.paid) + '\nمدفوع إجمالي بعد: ' + rd(b.paid) }; },
    tests: [{ in: { amount: 12000, rate: 0, years: 1, extra: 100 }, has: 'هتخلص قبلها بـ' }] });
  t({ slug: 'css-dark-mode-vars', cat: 'developer', name: 'متغيرات الوضع الليلي', action: 'ولّد', desc: 'يولّد متغيرات CSS لوضع ليلي يتبع إعداد الجهاز.', kw: 'css وضع ليلي dark mode متغيرات',
    fields: [F('light', 'خلفية الوضع النهاري', '#ffffff'), F('dark', 'خلفية الوضع الليلي', '#0b0f0a')],
    run: function (v) { return { out: ':root {\n  color-scheme: light dark;\n  --bg: ' + (v.light || '#ffffff') + ';\n  --fg: #111111;\n}\n\n@media (prefers-color-scheme: dark) {\n  :root {\n    --bg: ' + (v.dark || '#0b0f0a') + ';\n    --fg: #f5f5f5;\n  }\n}\n\nbody {\n  background: var(--bg);\n  color: var(--fg);\n}', lang: 'css' }; },
    tests: [{ in: { light: '#fff', dark: '#000' }, has: 'prefers-color-scheme: dark' }] });
  t({ slug: 'html-breadcrumb', cat: 'developer', name: 'مسار تنقّل (Breadcrumb)', action: 'ولّد', desc: 'يولّد مسار تنقّل HTML مع بيانات schema للمحركات.', kw: 'html breadcrumb مسار تنقل فتات',
    fields: [A('text', 'المسار (اسم=رابط، سطر لكل مستوى)', 'الرئيسية=/\nالمدونة=/blog\nمقال=/blog/post', 5)],
    run: function (v) { var ls = L(v.text).filter(function (x) { return x.trim(); }); if (!ls.length) return { error: 'اكتب مستوى واحد على الأقل.' }; var items = ls.map(function (l) { var p = l.split('='); return { n: (p[0] || '').trim(), u: (p.slice(1).join('=') || '').trim() }; }); var out = ['<nav class="crumbs" aria-label="مسار التنقل">', '  <ol>']; items.forEach(function (it, i) { var last = i === items.length - 1; out.push('    <li>' + (last || !it.u ? '<span aria-current="page">' + it.n + '</span>' : '<a href="' + it.u + '">' + it.n + '</a>') + '</li>'); }); out.push('  </ol>', '</nav>'); return { out: out.join('\n'), lang: 'html', msg: items.length + ' مستوى' }; },
    tests: [{ in: { text: 'أ=/\nب=/b' }, has: 'aria-current="page"' }] });
  t({ slug: 'mask-emails', cat: 'text', name: 'حجب عناوين الإيميل', action: 'احجب', desc: 'يستبدل عناوين الإيميل في النص بحجب جزئي (a***@domain).', kw: 'ايميل حجب اخفاء خصوصية',
    fields: [A('text', 'النص', 'راسلني على osama@example.com', 5)],
    run: function (v) { var n = 0; var out = String(v.text || '').replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, function (m) { n++; var p = m.split('@'); var u = p[0]; return (u[0] || '') + '***@' + p[1]; }); return { out: out, msg: n + ' إيميل اتحجب' }; },
    tests: [{ in: { text: 'a@b.com' }, out: 'a***@b.com' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch29.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
