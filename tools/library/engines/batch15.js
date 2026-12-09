/* دفعة ١٥: ٢٣ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var C = function (k, l, v) { return { k: k, type: 'checkbox', label: l, value: !!v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'lines-to-json-array', cat: 'data',name: 'سطور ← مصفوفة JSON', action: 'حوّل', desc: 'نسخة مختصرة: كل سطر يبقى عنصر في المصفوفة، والتطبيق يقولك عدد العناصر.', kw: 'سطور json مصفوفة تحويل',
    fields: [A('text', 'السطور', 'أول\nتاني', 6), C('trim', 'شيل المسافات', true)],
    run: function (v) { var a = L(v.text).filter(function (x) { return x.trim(); }).map(function (x) { return v.trim ? x.trim() : x; }); return { out: JSON.stringify(a, null, 2), msg: a.length + ' عنصر' }; },
    tests: [{ in: { text: 'a\nb', trim: true }, out: '[\n  "a",\n  "b"\n]' }] });
  t({ slug: 'json-array-to-lines', cat: 'data', name: 'مصفوفة JSON ← سطور', action: 'حوّل', desc: 'يحوّل مصفوفة JSON لسطور نص عادية.', kw: 'json مصفوفة سطور تحويل',
    fields: [A('text', 'JSON', '["a","b"]', 6), F('key', 'مفتاح (اختياري)', '')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var out = d.map(function (o) { return v.key && o && typeof o === 'object' ? String(o[v.key]) : (typeof o === 'object' ? JSON.stringify(o) : String(o)); }); return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { text: '["a","b"]', key: '' }, out: 'a\nb' }] });
  t({ slug: 'csv-header-only', cat: 'data', name: 'عناوين CSV', action: 'استخرج', desc: 'يطلع أسماء أعمدة CSV مرقّمة.', kw: 'csv عناوين اعمدة استخراج',
    fields: [A('text', 'CSV', 'a,b,c\n1,2,3', 6)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; return { out: r[0].map(function (h, i) { return (i + 1) + '. ' + h.trim(); }).join('\n'), msg: r[0].length + ' عمود' }; },
    tests: [{ in: { text: 'a,b' }, out: '1. a\n2. b' }] });
  t({ slug: 'csv-count-rows', cat: 'data', name: 'عدّ صفوف وأعمدة CSV', action: 'احسب', desc: 'يعد صفوف وأعمدة CSV ويكشف الصفوف الناقصة.', kw: 'csv عدد صفوف اعمدة',
    fields: [A('text', 'CSV', 'a,b\n1,2\n3', 6)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var cols = r[0].length; var bad = r.slice(1).map(function (x, i) { return x.length !== cols ? i + 2 : 0; }).filter(Boolean); return { out: 'الصفوف: ' + (r.length - 1) + '\nالأعمدة: ' + cols + '\n\n' + (bad.length ? 'صفوف ناقصة: ' + bad.join(', ') : 'كل الصفوف مظبوطة ✅') }; },
    tests: [{ in: { text: 'a,b\n1,2\n3' }, has: 'الأعمدة: 2' }] });
  t({ slug: 'csv-empty-cells', cat: 'data',name: 'عد الخلايا الفاضية في CSV', action: 'احسب', desc: 'يعد الخلايا الفاضية في كل عمود.', kw: 'csv خلايا فاضية نقص بيانات',
    fields: [A('text', 'CSV', 'a,b\n1,\n,2', 6)],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var out = r[0].map(function (h, i) { var n = r.slice(1).filter(function (x) { return !(x[i] || '').trim(); }).length; return h.trim() + ': ' + n + ' خلية فاضية'; }); return { out: out.join('\n') }; },
    tests: [{ in: { text: 'a,b\n1,\n,2' }, has: 'a: 1 خلية' }] });
  t({ slug: 'csv-to-lines', cat: 'data', name: 'CSV ← سطور نصية', action: 'حوّل', desc: 'يحوّل صفوف CSV لسطور مفصولة بمسافات.', kw: 'csv سطور تحويل نص',
    fields: [A('text', 'CSV', 'a,b\n1,2', 6), F('sep', 'الفاصل', ' ')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; return { out: r.slice(1).map(function (x) { return x.join(v.sep || ' '); }).join('\n'), msg: (r.length - 1) + ' سطر' }; },
    tests: [{ in: { text: 'a,b\n1,2', sep: ' | ' }, out: '1 | 2' }] });
  t({ slug: 'json-paths', cat: 'data', name: 'مسارات المفاتيح', action: 'استخرج', desc: 'يسرد كل مسارات المفاتيح داخل JSON متداخل.', kw: 'json مسارات مفاتيح nested paths',
    fields: [A('text', 'JSON', '{"a":{"b":1},"c":[{"d":2}]}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var out = []; (function walk(node, path) { if (Array.isArray(node)) { node.forEach(function (x, i) { walk(x, path + '[' + i + ']'); }); return; } if (node && typeof node === 'object') { Object.keys(node).forEach(function (k) { walk(node[k], path ? path + '.' + k : k); }); return; } out.push(path + ' = ' + JSON.stringify(node)); })(d, ''); if (!out.length) return { error: 'مفيش مفاتيح.' }; return { out: out.join('\n'), msg: out.length + ' مسار' }; },
    tests: [{ in: { text: '{"a":{"b":1}}' }, out: 'a.b = 1' }] });
  t({ slug: 'json-value-types', cat: 'data', name: 'أنواع القيم في JSON', action: 'احسب', desc: 'يعد أنواع القيم (نص، رقم، منطقي، كائن، مصفوفة).', kw: 'json انواع قيم احصاء',
    fields: [A('text', 'JSON', '{"a":1,"b":"x","c":true,"d":[1]}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var m = { 'نص': 0, 'رقم': 0, 'منطقي': 0, 'كائن': 0, 'مصفوفة': 0, 'فاضي': 0 }; (function walk(n) { if (Array.isArray(n)) { m['مصفوفة']++; n.forEach(walk); return; } if (n && typeof n === 'object') { m['كائن']++; Object.keys(n).forEach(function (k) { walk(n[k]); }); return; } if (n === null) m['فاضي']++; else if (typeof n === 'string') m['نص']++; else if (typeof n === 'number') m['رقم']++; else m['منطقي']++; })(d); return { out: Object.keys(m).map(function (k) { return k + ': ' + m[k]; }).join('\n') }; },
    tests: [{ in: { text: '{"a":1,"b":"x"}' }, has: 'نص: 1' }] });

  t({ slug: 'sort-lines-by-length', cat: 'text', name: 'ترتيب السطور بالطول', action: 'رتّب', desc: 'يرتّب السطور حسب طولها من الأقصر للأطول.', kw: 'ترتيب سطور طول',
    fields: [A('text', 'السطور', 'ccc\na\nbb', 6), S('dir', 'الاتجاه', [['asc', 'الأقصر أولًا'], ['desc', 'الأطول أولًا']], 'asc')],
    run: function (v) { var ls = L(v.text).filter(function (x) { return x.trim(); }); ls.sort(function (a, b) { return (a.length - b.length) * (v.dir === 'desc' ? -1 : 1); }); return { out: ls.join('\n'), msg: ls.length + ' سطر' }; },
    tests: [{ in: { text: 'ccc\na\nbb', dir: 'asc' }, out: 'a\nbb\nccc' }] });
  t({ slug: 'collapse-blank-lines', cat: 'text', name: 'ضغط السطور الفاضية', action: 'اضغط', desc: 'يخلي السطور الفاضية المتتالية سطر واحد.', kw: 'سطور فاضية ضغط مسافات',
    fields: [A('text', 'النص', 'a\n\n\n\nb', 6)],
    run: function (v) { return { out: String(v.text || '').replace(/\n{3,}/g, '\n\n') }; },
    tests: [{ in: { text: 'a\n\n\n\nb' }, out: 'a\n\nb' }] });
  t({ slug: 'lines-to-html-p', cat: 'text', name: 'سطور ← فقرات HTML', action: 'حوّل', desc: 'يحوّل كل سطر لفقرة HTML.', kw: 'html فقرات p تحويل سطور',
    fields: [A('text', 'السطور', 'أول\nتاني', 5)],
    run: function (v) { var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }; return { out: L(v.text).filter(function (x) { return x.trim(); }).map(function (x) { return '<p>' + esc(x.trim()) + '</p>'; }).join('\n'), lang: 'html' }; },
    tests: [{ in: { text: 'a' }, out: '<p>a</p>' }] });
  t({ slug: 'newlines-to-br', cat: 'text', name: 'سطور ← br', action: 'حوّل',desc: 'يحوّل نهايات السطور لوسم <br> في HTML.', kw: 'html br سطور تحويل',
    fields: [A('text', 'النص', 'a\nb', 5)],
    run: function (v) { var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }; return { out: esc(v.text).replace(/\n/g, '<br>\n'), lang: 'html' }; },
    tests: [{ in: { text: 'a\nb' }, out: 'a<br>\nb' }] });
  t({ slug: 'strip-html-attrs', cat: 'text', name: 'شيل خصائص HTML', action: 'نضّف', desc: 'يشيل خصائص الوسوم ويسيب الوسم نفسه.', kw: 'html خصائص ازالة تنظيف',
    fields: [A('text', 'HTML', '<a href="x" class="y">نص</a>', 5)],
    run: function (v) { return { out: String(v.text || '').replace(/<([a-zA-Z][\w-]*)((?:\s+[^<>]*?)?)(\s*\/?)>/g, '<$1$3>'), lang: 'html' }; },
    tests: [{ in: { text: '<a href="x">n</a>' }, out: '<a>n</a>' }] });
  t({ slug: 'count-uppercase', cat: 'text', name: 'عدّ الكابيتال', action: 'احسب', desc: 'يعد الحروف الكبيرة والصغيرة في النص.', kw: 'كابيتال حروف عد',
    fields: [A('text', 'النص', 'Hello World', 4)],
    run: function (v) { var s = String(v.text || ''), up = (s.match(/[A-Z]/g) || []).length, low = (s.match(/[a-z]/g) || []).length; return { out: 'كابيتال: ' + up + '\nصغير: ' + low + '\nالنسبة: ' + (up + low ? rd(up / (up + low) * 100, 1) : 0) + '%' }; },
    tests: [{ in: { text: 'Hello' }, has: 'كابيتال: 1' }] });
  t({ slug: 'space-between-chars', cat: 'text', name: 'مسافة بين الحروف', action: 'فرّق', desc: 'يحط مسافة بين كل حرف وحرف.', kw: 'حروف مسافة تفريق تباعد',
    fields: [A('text', 'النص', 'مرحبا', 3), F('sep', 'الفاصل', ' ')],
    run: function (v) { var s = String(v.text || ''), sep = v.sep == null ? ' ' : v.sep; return { out: s.split('').join(sep) }; },
    tests: [{ in: { text: 'abc', sep: '-' }, out: 'a-b-c' }] });
  t({ slug: 'replace-char', cat: 'text', name: 'استبدال حرف', action: 'استبدل', desc: 'يستبدل حرف معيّن بحرف تاني في كل النص.', kw: 'استبدال حرف تبديل',
    fields: [A('text', 'النص', 'a-b-c', 3), F('from', 'من', '-'), F('to', 'لـ', '_')],
    run: function (v) { var f = v.from; if (!f) return { error: 'اكتب الحرف المطلوب استبداله.' }; return { out: String(v.text || '').split(f).join(v.to == null ? '' : v.to) }; },
    tests: [{ in: { text: 'a-b', from: '-', to: '_' }, out: 'a_b' }] });
  t({ slug: 'unique-chars', cat: 'text', name: 'الحروف الفريدة', action: 'استخرج', desc: 'يسرد الحروف المستخدمة مرة واحدة مع عددها.', kw: 'حروف فريدة عد',
    fields: [A('text', 'النص', 'hello', 4)],
    run: function (v) { var m = {}; String(v.text || '').split('').forEach(function (c) { if (/\s/.test(c)) return; m[c] = (m[c] || 0) + 1; }); var keys = Object.keys(m).sort(); if (!keys.length) return { error: 'مفيش حروف.' }; return { out: keys.map(function (k) { return k + ': ' + m[k]; }).join('\n'), msg: keys.length + ' حرف فريد' }; },
    tests: [{ in: { text: 'aab' }, has: 'a: 2' }] });

  t({ slug: 'css-grid-areas', cat: 'developer', name: 'شبكة بأسماء المناطق', action: 'ولّد', desc: 'يولّد grid-template-areas من مخطط نصي.', kw: 'css grid areas تخطيط',
    fields: [A('map', 'المخطط (سطر لكل صف، اسم أو نقطة)', 'header header\nsidebar main\nfooter footer', 5), F('gap', 'المسافة', '16px')],
    run: function (v) { var ls = L(v.map).map(function (l) { return l.trim(); }).filter(Boolean); if (!ls.length) return { error: 'اكتب مخطط واحد على الأقل.' }; var areas = ls.map(function (l) { return '    "' + l + '"'; }).join('\n'); var names = {}; ls.join(' ').split(/\s+/).forEach(function (n) { if (n !== '.') names[n] = 1; }); var out = ['.layout {', '  display: grid;', '  gap: ' + (v.gap || '16px') + ';', '  grid-template-areas:', areas + ';', '  grid-template-rows: repeat(' + ls.length + ', auto);', '}', '']; Object.keys(names).forEach(function (n) { out.push('.' + n + ' { grid-area: ' + n + '; }'); }); return { out: out.join('\n'), lang: 'css' }; },
    tests: [{ in: { map: 'a a\nb c', gap: '8px' }, has: 'grid-template-areas:' }] });
  t({ slug: 'html-skip-link', cat: 'developer', name: 'لينك تخطي المحتوى', action: 'ولّد', desc: 'يولّد لينك وصول لتخطي النافبار (a11y).', kw: 'a11y وصول تخطي لينك',
    fields: [F('href', 'هدف اللينك', '#main'), F('text', 'النص', 'تخطى للمحتوى')],
    run: function (v) { return { out: '<a class="skip-link" href="' + v.href + '">' + v.text + '</a>\n\n<style>\n.skip-link{position:absolute;inset-inline-start:-9999px;top:8px;z-index:999;background:#111;color:#fff;padding:10px 14px;border-radius:8px;text-decoration:none}\n.skip-link:focus{inset-inline-start:8px}\n</style>', lang: 'html' }; },
    tests: [{ in: { href: '#main', text: 'تخطى' }, has: 'class="skip-link"' }] });
  t({ slug: 'js-fetch-json-snippet', cat: 'developer', name: 'كود fetch مع معالجة أخطاء', action: 'ولّد', desc: 'يولّد كود fetch مع timeout ومعالجة أخطاء.', kw: 'js fetch api كود طلب',
    fields: [F('url', 'الرابط', '/api/items'), S('method', 'الطريقة', [['GET', 'GET'], ['POST', 'POST'], ['PUT', 'PUT'], ['DELETE', 'DELETE']], 'GET'), F('body', 'جسم الطلب (JSON)', ''), N('timeout', 'المهلة (ملي ثانية)', 8000, 100, 60000)],
    run: function (v) { var out = ['async function getData() {', '  const ctrl = new AbortController();', '  const timer = setTimeout(() => ctrl.abort(), ' + v.timeout + ');', '  try {', '    const res = await fetch("' + v.url + '", {', '      method: "' + v.method + '",', '      headers: { "Content-Type": "application/json" },' + (String(v.body || '').trim() ? '\n      body: JSON.stringify(' + v.body + '),' : ''), '      signal: ctrl.signal,', '    });', '    if (!res.ok) throw new Error("HTTP " + res.status);', '    return await res.json();', '  } finally {', '    clearTimeout(timer);', '  }', '}'].join('\n'); return { out: out, lang: 'javascript' }; },
    tests: [{ in: { url: '/api/x', method: 'GET', body: '', timeout: 5000 }, has: 'clearTimeout(timer)' }] });

  t({ slug: 'ideal-weight', cat: 'utilities', name: 'الوزن المثالي', action: 'احسب', desc: 'يحسب الوزن المثالي التقريبي (معادلة ديفاين).', kw: 'وزن مثالي طول صحة',
    fields: [N('cm', 'الطول (سم)', 175, 100, 250), S('sex', 'النوع', [['m', 'راجل'], ['f', 'ست']], 'm')],
    run: function (v) { var inch = (Number(v.cm) || 0) / 2.54, over = Math.max(0, inch - 60); var base = v.sex === 'f' ? 45.5 : 50; var kg = base + 2.3 * over; return { out: 'الوزن المثالي ≈ ' + rd(kg, 1) + ' كجم\nالمدى الصحي: ' + rd(kg * 0.9, 1) + '–' + rd(kg * 1.1, 1) + ' كجم' }; },
    tests: [{ in: { cm: 175, sex: 'm' }, has: '70.5' }] });
  t({ slug: 'bmr-calculator', cat: 'utilities', name: 'السعرات الأساسية BMR', action: 'احسب', desc: 'يحسب سعرات الجسم الأساسية (Mifflin-St Jeor) وTDEE.', kw: 'bmr tdee سعرات جسم',
    fields: [N('kg', 'الوزن (كجم)', 75, 20, 300), N('cm', 'الطول (سم)', 175, 100, 250), N('age', 'العمر', 25, 10, 100), S('sex', 'النوع', [['m', 'راجل'], ['f', 'ست']], 'm'), S('act', 'النشاط', [['1.2', 'قليل'], ['1.375', 'خفيف'], ['1.55', 'متوسط'], ['1.725', 'عالي']], '1.375')],
    run: function (v) { var kg = Number(v.kg) || 0, cm = Number(v.cm) || 0, age = Number(v.age) || 0; var bmr = 10 * kg + 6.25 * cm - 5 * age + (v.sex === 'f' ? -161 : 5); var tdee = bmr * (Number(v.act) || 1.2); return { out: 'BMR: ' + Math.round(bmr) + ' سعرة\nTDEE: ' + Math.round(tdee) + ' سعرة\n\nتنشيف: ' + Math.round(tdee - 500) + '\nتضخيم: ' + Math.round(tdee + 300) }; },
    tests: [{ in: { kg: 75, cm: 175, age: 25, sex: 'm', act: '1.2' }, has: 'BMR: 1724' }] });
  t({ slug: 'swim-distance', cat: 'utilities', name: 'مسافة السباحة', action: 'احسب', desc: 'يحسب المسافة والزمن المتوقع من عدد اللفات.', kw: 'سباحة لفات مسافة حوض',
    fields: [N('laps', 'عدد اللفات', 40, 1, 1000), N('pool', 'طول الحوض (م)', 25, 10, 100), N('pace', 'الإيقاع (دقيقة/١٠٠م)', 2, 0.5, 20)],
    run: function (v) { var km = (Number(v.laps) || 0) * (Number(v.pool) || 25) / 1000; var mins = km * 10 * (Number(v.pace) || 2); return { out: 'المسافة: ' + rd(km, 2) + ' كم\nالزمن المتوقع: ' + Math.floor(mins) + ' دقيقة و' + Math.round((mins % 1) * 60) + ' ثانية\n\nالسعرات ≈ ' + Math.round(km * 60 * 8) }; },
    tests: [{ in: { laps: 40, pool: 25, pace: 2 }, has: '1 كم' }] });
  t({ slug: 'race-time', cat: 'utilities', name: 'زمن السباق', action: 'احسب', desc: 'يحسب زمن السباق من الإيقاع والمسافة.', kw: 'سباق زمن ايقاع جري',
    fields: [N('km', 'المسافة (كم)', 10, 0.1, 500), F('pace', 'الإيقاع (د:ث لكل كم)', '5:30')],
    run: function (v) { var m = String(v.pace || '').match(/^(\d{1,2}):(\d{1,2})$/); if (!m) return { error: 'اكتب الإيقاع بصيغة د:ث (مثال 5:30).' }; var per = Number(m[1]) * 60 + Number(m[2]), total = per * (Number(v.km) || 0); var h = Math.floor(total / 3600), mm = Math.floor((total % 3600) / 60), ss = Math.round(total % 60); return { out: 'الزمن: ' + (h ? h + ':' : '') + ('0' + mm).slice(-2) + ':' + ('0' + ss).slice(-2) + '\nالسرعة: ' + rd((Number(v.km) || 0) / (total / 3600), 2) + ' كم/س' }; },
    tests: [{ in: { km: 10, pace: '5:00' }, has: '50:00' }] });
  t({ slug: 'paint-coverage', cat: 'utilities', name: 'تغطية الدهان', action: 'احسب', desc: 'يحسب عدد العلب المطلوبة من مساحة وتغطية العلبة.', kw: 'دهان علب تغطية مساحة',
    fields: [N('area', 'المساحة (م²)', 60, 1, 5000), N('cover', 'تغطية العلبة (م²)', 30, 1, 200), N('coats', 'عدد الأوجه', 2, 1, 5)],
    run: function (v) { var need = (Number(v.area) || 0) * (Number(v.coats) || 1); var cans = need / (Number(v.cover) || 1); return { out: 'إجمالي المساحة المطلوبة: ' + rd(need, 1) + ' م²\nعدد العلب: ' + Math.ceil(cans) + '\n\n(بزيادة ' + rd(Math.ceil(cans) * (Number(v.cover) || 1) - need, 1) + ' م² احتياطي)' }; },
    tests: [{ in: { area: 60, cover: 30, coats: 2 }, has: 'عدد العلب: 4' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch15.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
