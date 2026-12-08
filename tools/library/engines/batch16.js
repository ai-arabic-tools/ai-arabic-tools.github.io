/* دفعة ١٦: ٢١ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'strip-urls', cat: 'text', name: 'شيل اللينكات', action: 'شيل', desc: 'يشيل كل روابط الويب من النص.', kw: 'لينكات روابط حذف تنظيف',
    fields: [A('text', 'النص', 'شوف https://example.com/page و t.me/x', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/\s{2,}/g, ' ').trim() }; },
    tests: [{ in: { text: 'a https://x.com b' }, out: 'a b' }] });
  t({ slug: 'keep-arabic-only', cat: 'text', name: 'عربي بس', action: 'نضّف', desc: 'يسيب الحروف العربية بس ويشيل الباقي.', kw: 'عربي حروف تنظيف فلترة',
    fields: [A('text', 'النص', 'كلام عربي 123 and english', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/[^\u0621-\u064A\s]/g, '').replace(/\s{2,}/g, ' ').trim() }; },
    tests: [{ in: { text: 'أهلا hello' }, has: 'أهلا' }] });
  t({ slug: 'repeat-lines', cat: 'text', name: 'تكرار السطور', action: 'كرّر', desc: 'يكرر كل سطر عدد مرات تحدده.', kw: 'تكرار سطور نسخ',
    fields: [A('text', 'السطور', 'a\nb', 5), N('n', 'عدد المرات', 2, 1, 50)],
    run: function (v) { var n = Number(v.n) || 1, out = []; L(v.text).forEach(function (l) { for (var i = 0; i < n; i++) out.push(l); }); return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { text: 'a', n: 2 }, out: 'a\na' }] });
  t({ slug: 'interleave-lines', cat: 'text', name: 'تداخل نصين', action: 'ادمج', desc: 'يخلط سطور نصين سطر من هنا وسطر من هنا.', kw: 'دمج نصين سطور تداخل',
    fields: [A('a', 'النص الأول', '1\n3', 5), A('b', 'النص التاني', '2\n4', 5)],
    run: function (v) { var a = L(v.a), b = L(v.b), out = [], n = Math.max(a.length, b.length); for (var i = 0; i < n; i++) { if (i < a.length) out.push(a[i]); if (i < b.length) out.push(b[i]); } return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { a: '1\n3', b: '2\n4' }, out: '1\n2\n3\n4' }] });
  t({ slug: 'add-bullets', cat: 'text', name: 'إضافة نقط', action: 'ضيف', desc: 'يحط نقطة أو رمز قبل كل سطر.', kw: 'نقط قائمة اضافة سطور',
    fields: [A('text', 'السطور', 'أول\nتاني', 5), F('bullet', 'الرمز', '- ')],
    run: function (v) { var b = v.bullet == null ? '- ' : v.bullet; return { out: L(v.text).map(function (l) { return l.trim() ? b + l : l; }).join('\n') }; },
    tests: [{ in: { text: 'a', bullet: '* ' }, out: '* a' }] });
  t({ slug: 'wrap-html-comment', cat: 'text', name: 'تعليق HTML', action: 'غلّف', desc: 'يحوّل النص لتعليق HTML.', kw: 'html تعليق comment',
    fields: [A('text', 'النص', 'ملاحظة', 4)],
    run: function (v) { return { out: '<!--\n' + String(v.text || '') + '\n-->', lang: 'html' }; },
    tests: [{ in: { text: 'x' }, out: '<!--\nx\n-->' }] });

  t({ slug: 'csv-first-rows', cat: 'data',name: 'أول N صف من CSV', action: 'اقتطع', desc: 'يطلع أول عدد من الصفوف مع العناوين.', kw: 'csv اول صفوف اقتطاع',
    fields: [A('text', 'CSV', 'a\n1\n2\n3', 6), N('n', 'عدد الصفوف', 2, 1, 1000)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var n = Number(v.n) || 1; return { out: [r[0].join(',')].concat(r.slice(1, n + 1).map(function (x) { return x.join(','); })).join('\n'), msg: Math.min(n, r.length - 1) + ' صف' }; },
    tests: [{ in: { text: 'a\n1\n2\n3', n: 2 }, out: 'a\n1\n2' }] });
  t({ slug: 'csv-last-rows', cat: 'data',name: 'آخر N صف من CSV', action: 'اقتطع', desc: 'يطلع آخر عدد من الصفوف مع العناوين.', kw: 'csv اخر صفوف اقتطاع',
    fields: [A('text', 'CSV', 'a\n1\n2\n3', 6), N('n', 'عدد الصفوف', 2, 1, 1000)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var n = Number(v.n) || 1; return { out: [r[0].join(',')].concat(r.slice(Math.max(1, r.length - n)).map(function (x) { return x.join(','); })).join('\n') }; },
    tests: [{ in: { text: 'a\n1\n2\n3', n: 2 }, out: 'a\n2\n3' }] });
  t({ slug: 'json-first-n', cat: 'data', name: 'أول عناصر مصفوفة', action: 'اقتطع', desc: 'يطلع أول عدد من عناصر مصفوفة JSON.', kw: 'json اول عناصر اقتطاع',
    fields: [A('text', 'JSON', '[1,2,3]', 6), N('n', 'العدد', 2, 1, 10000)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var out = d.slice(0, Number(v.n) || 1); return { out: JSON.stringify(out), msg: out.length + ' عنصر' }; },
    tests: [{ in: { text: '[1,2,3]', n: 2 }, out: '[1,2]' }] });
  t({ slug: 'json-last-n', cat: 'data', name: 'آخر عناصر مصفوفة', action: 'اقتطع', desc: 'يطلع آخر عدد من عناصر مصفوفة JSON.', kw: 'json اخر عناصر اقتطاع',
    fields: [A('text', 'JSON', '[1,2,3]', 6), N('n', 'العدد', 2, 1, 10000)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var n = Number(v.n) || 1, out = d.slice(Math.max(0, d.length - n)); return { out: JSON.stringify(out), msg: out.length + ' عنصر' }; },
    tests: [{ in: { text: '[1,2,3]', n: 2 }, out: '[2,3]' }] });
  t({ slug: 'json-reverse-array', cat: 'data', name: 'عكس مصفوفة', action: 'اعكس', desc: 'يعكس ترتيب عناصر مصفوفة JSON.', kw: 'json عكس مصفوفة ترتيب',
    fields: [A('text', 'JSON', '[1,2,3]', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; return { out: JSON.stringify(d.slice().reverse()), msg: d.length + ' عنصر' }; },
    tests: [{ in: { text: '[1,2,3]' }, out: '[3,2,1]' }] });

  t({ slug: 'annual-to-hourly', cat: 'utilities', name: 'سنوي ← ساعة', action: 'احسب', desc: 'يحوّل الراتب السنوي لأجر الساعة واليوم.', kw: 'راتب سنوي ساعة تحويل',
    fields: [N('annual', 'الراتب السنوي', 240000, 0, 100000000), N('hours', 'ساعات الأسبوع', 40, 1, 100), N('weeks', 'أسابيع السنة', 48, 1, 52)],
    run: function (v) { var total = (Number(v.annual) || 0) / ((Number(v.hours) || 40) * (Number(v.weeks) || 48)); return { out: 'أجر الساعة: ' + rd(total) + '\nاليومي (٨ ساعات): ' + rd(total * 8) + '\nالشهري: ' + rd((Number(v.annual) || 0) / 12) }; },
    tests: [{ in: { annual: 240000, hours: 40, weeks: 48 }, has: 'أجر الساعة: 125' }] });
  t({ slug: 'pizza-slices', cat: 'utilities', name: 'عدد البيتزا', action: 'احسب', desc: 'يحسب عدد البيتزا المطلوبة لعدد الناس.', kw: 'بيتزا عدد اشخاص حفلة',
    fields: [N('people', 'عدد الناس', 8, 1, 500), N('slices', 'شرايح للفرد', 3, 1, 12), N('per', 'شرايح في البيتزا', 8, 1, 24)],
    run: function (v) { var need = (Number(v.people) || 0) * (Number(v.slices) || 1); var pies = need / (Number(v.per) || 8); return { out: 'الشرايح المطلوبة: ' + need + '\nعدد البيتزا: ' + Math.ceil(pies) + '\n\n(بزيادة ' + (Math.ceil(pies) * (Number(v.per) || 8) - need) + ' شريحة احتياطي)' }; },
    tests: [{ in: { people: 8, slices: 3, per: 8 }, has: 'عدد البيتزا: 3' }] });
  t({ slug: 'caffeine-intake', cat: 'utilities', name: 'الكافيين اليومي', action: 'احسب', desc: 'يقدّر الكافيين اليومي من المشروبات ويقارنه بالحد الآمن.', kw: 'كافيين قهوة شاي صحة',
    fields: [N('coffee', 'أكواب قهوة', 2, 0, 20), N('tea', 'أكواب شاي', 1, 0, 20), N('soda', 'مشروبات غازية', 0, 0, 20), N('limit', 'الحد الآمن (مجم)', 400, 100, 600)],
    run: function (v) { var mg = (Number(v.coffee) || 0) * 95 + (Number(v.tea) || 0) * 40 + (Number(v.soda) || 0) * 35; var pct = mg / (Number(v.limit) || 400) * 100; return { out: 'الكافيين: ' + Math.round(mg) + ' مجم\nمن الحد الآمن: ' + Math.round(pct) + '%\n\n' + (pct > 100 ? '⚠️ فوق الحد — قلّل.' : pct > 70 ? 'قريب من الحد.' : '✅ في المدى المريح.') }; },
    tests: [{ in: { coffee: 2, tea: 1, soda: 0, limit: 400 }, has: '230' }] });
  t({ slug: 'box-volume-liters', cat: 'utilities', name: 'حجم صندوق باللتر', action: 'احسب', desc: 'يحسب حجم صندوق بالسنتيمتر ويحوّله للتر.', kw: 'حجم صندوق لتر ابعاد',
    fields: [N('w', 'العرض (سم)', 30, 0.1, 1000), N('h', 'الارتفاع (سم)', 20, 0.1, 1000), N('d', 'العمق (سم)', 40, 0.1, 1000)],
    run: function (v) { var cm3 = (Number(v.w) || 0) * (Number(v.h) || 0) * (Number(v.d) || 0); return { out: 'الحجم: ' + rd(cm3 / 1000, 2) + ' لتر\n= ' + Math.round(cm3) + ' سم³\n= ' + rd(cm3 / 1000000, 4) + ' م³' }; },
    tests: [{ in: { w: 30, h: 20, d: 40 }, has: '24 لتر' }] });
  t({ slug: 'aspect-resize', cat: 'utilities',name: 'تحجيم أبعاد بنسبة ثابتة', action: 'احسب', desc: 'يحسب الأبعاد الجديدة مع الحفاظ على نسبة الأبعاد.', kw: 'ابعاد نسبة تحجيم صورة',
    fields: [N('w', 'العرض الأصلي', 1920, 1, 20000), N('h', 'الارتفاع الأصلي', 1080, 1, 20000), N('new', 'المقاس الجديد (عرض أو ارتفاع)', 800, 1, 20000), S('by', 'المقاس ده', [['w', 'عرض'], ['h', 'ارتفاع']], 'w')],
    run: function (v) { var w = Number(v.w) || 1, h = Number(v.h) || 1, nw = v.by === 'h' ? (Number(v.new) || 1) * w / h : (Number(v.new) || 1), nh = v.by === 'h' ? (Number(v.new) || 1) : (Number(v.new) || 1) * h / w; return { out: 'الأبعاد الجديدة: ' + Math.round(nw) + '×' + Math.round(nh) + '\nالنسبة: ' + rd(w / h, 3) + ':1' }; },
    tests: [{ in: { w: 1920, h: 1080, new: 800, by: 'w' }, has: '800×450' }] });

  t({ slug: 'password-entropy', cat: 'security', name: 'قوة كلمة السر بالبت', action: 'احسب', desc: 'يحسب إنتروبي كلمة السر ويقدّر وقت الكسر.', kw: 'كلمة سر انتروبي قوة بت',
    fields: [F('pass', 'كلمة السر', '')],
    run: function (v) { var s = String(v.pass || ''); if (!s) return { error: 'اكتب كلمة السر.' }; var pool = 0; if (/[a-z]/.test(s)) pool += 26; if (/[A-Z]/.test(s)) pool += 26; if (/\d/.test(s)) pool += 10; if (/[^A-Za-z0-9]/.test(s)) pool += 33; if (/[\u0600-\u06FF]/.test(s)) pool += 40; var bits = Math.round(s.length * Math.log2(pool || 1)); var guesses = Math.pow(2, bits) / 2; var perSec = 1e10, secs = guesses / perSec; var human = secs < 60 ? Math.round(secs) + ' ثانية' : secs < 3600 ? Math.round(secs / 60) + ' دقيقة' : secs < 86400 ? Math.round(secs / 3600) + ' ساعة' : secs < 31536000 ? Math.round(secs / 86400) + ' يوم' : Math.round(secs / 31536000) + ' سنة'; return { out: 'الإنتروبي: ' + bits + ' بت\nحجم الأبجدية: ' + pool + ' حرف\nالطول: ' + s.length + '\n\nوقت الكسر التقديري: ' + human + '\n(بمليار محاولة في الثانية)' }; },
    tests: [{ in: { pass: 'aaaaaaaa' }, has: 'الإنتروبي:' }] });
  t({ slug: 'mask-email', cat: 'security', name: 'إخفاء إيميل', action: 'اخفي', desc: 'يخفي جزء من الإيميل للعرض العام.', kw: 'ايميل اخفاء خصوصية',
    fields: [A('text', 'الإيميلات (سطر لكل واحد)', 'osama@example.com', 4)],
    run: function (v) { var out = L(v.text).filter(function (x) { return x.trim(); }).map(function (x) { var p = x.trim().split('@'); if (p.length !== 2) return x; return p[0].slice(0, 2) + '***@' + p[1]; }); if (!out.length) return { error: 'مفيش إيميلات.' }; return { out: out.join('\n'), msg: out.length + ' إيميل' }; },
    tests: [{ in: { text: 'osama@example.com' }, out: 'os***@example.com' }] });
  t({ slug: 'mask-phone', cat: 'security', name: 'إخفاء رقم موبايل', action: 'اخفي', desc: 'يخفي وسط رقم الموبايل ويسيب أوله وآخره.', kw: 'موبايل رقم اخفاء خصوصية',
    fields: [A('text', 'الأرقام (سطر لكل رقم)', '01012345678', 4), N('keep', 'عدد الأرقام الظاهرة', 3, 1, 6)],
    run: function (v) { var k = Number(v.keep) || 3, out = L(v.text).filter(function (x) { return x.trim(); }).map(function (x) { var s = x.trim(); if (s.length <= k + 2) return s; return s.slice(0, k) + '*'.repeat(s.length - k - 2) + s.slice(-2); }); if (!out.length) return { error: 'مفيش أرقام.' }; return { out: out.join('\n'), msg: out.length + ' رقم' }; },
    tests: [{ in: { text: '01012345678', keep: 3 }, out: '010******78' }] });

  t({ slug: 'css-underline-anim', cat: 'developer', name: 'خط متحرك تحت اللينك', action: 'ولّد', desc: 'يولّد تأثير خط بيتحرك تحت اللينك.', kw: 'css لينك خط حركة hover',
    fields: [F('color', 'اللون', '#c6f24e'), F('thick', 'السُمك', '2px'), F('speed', 'السرعة', '0.3s')],
    run: function (v) { return { out: ['a.anim {', '  position: relative;', '  text-decoration: none;', '}', 'a.anim::after {', '  content: "";', '  position: absolute;', '  inset-inline-start: 0;', '  bottom: -2px;', '  width: 0;', '  height: ' + (v.thick || '2px') + ';', '  background: ' + (v.color || '#c6f24e') + ';', '  transition: width ' + (v.speed || '0.3s') + ' ease;', '}', 'a.anim:hover::after, a.anim:focus-visible::after {', '  width: 100%;', '}'].join('\n'), lang: 'css' }; },
    tests: [{ in: { color: '#fff', thick: '2px', speed: '0.3s' }, has: 'a.anim::after' }] });
  t({ slug: 'js-shuffle-snippet', cat: 'developer', name: 'كود خلط مصفوفة', action: 'ولّد', desc: 'يولّد دالة خلط عشوائي (Fisher-Yates) في JS.', kw: 'js خلط عشوائي مصفوفة كود',
    fields: [],
    run: function () { return { out: ['// Fisher-Yates shuffle', 'function shuffle(arr) {', '  const a = arr.slice();', '  for (let i = a.length - 1; i > 0; i--) {', '    const j = Math.floor(Math.random() * (i + 1));', '    [a[i], a[j]] = [a[j], a[i]];', '  }', '  return a;', '}', '', 'console.log(shuffle([1, 2, 3, 4, 5]));'].join('\n'), lang: 'javascript' }; },
    tests: [{ in: {}, has: 'Fisher' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch16.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
