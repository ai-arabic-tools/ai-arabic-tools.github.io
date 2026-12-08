/* دفعة ١٧: ٢٥ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var C = function (k, l, v) { return { k: k, type: 'checkbox', label: l, value: !!v }; };
  var S = function (k, l, o, v) { return { k: k, type: 'select', label: l, options: o.map(function (x) { return { value: x[0], label: x[1] }; }), value: v }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'truncate-words', cat: 'text', name: 'اقتطاع بعدد كلمات', action: 'اقتطع', desc: 'يقتطع النص عند عدد كلمات محدد ويضيف نقط.', kw: 'اقتطاع كلمات نص قص',
    fields: [A('text', 'النص', 'كلام طويل جدًا عايزين نقتطعه عند عدد كلمات', 4), N('n', 'عدد الكلمات', 5, 1, 500), F('end', 'النهاية', '…')],
    run: function (v) { var w = String(v.text || '').trim().split(/\s+/).filter(Boolean), n = Number(v.n) || 5; return { out: w.slice(0, n).join(' ') + (w.length > n ? (v.end == null ? '…' : v.end) : ''), msg: w.length + ' كلمة أصلًا' }; },
    tests: [{ in: { text: 'a b c d', n: 2, end: '…' }, out: 'a b…' }] });
  t({ slug: 'split-every-chars', cat: 'text', name: 'تقسيم كل N حرف', action: 'قسّم', desc: 'يقسّم النص لقطع بطول ثابت من الحروف.', kw: 'تقسيم حروف قطع طول',
    fields: [A('text', 'النص', 'abcdefg', 3), N('n', 'كل كام حرف', 3, 1, 100), F('sep', 'الفاصل', ' ')],
    run: function (v) { var s = String(v.text || ''), n = Number(v.n) || 1, out = []; for (var i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); return { out: out.join(v.sep == null ? ' ' : v.sep), msg: out.length + ' قطعة' }; },
    tests: [{ in: { text: 'abcdefg', n: 3, sep: '-' }, out: 'abc-def-g' }] });
  t({ slug: 'sum-numbers-in-text', cat: 'text', name: 'جمع أرقام في نص', action: 'اجمع', desc: 'يستخرج كل الأرقام من النص ويجمعها.', kw: 'جمع ارقام نص حساب',
    fields: [A('text', 'النص', 'فاتورة ١٢٠ وضريبة 30 ومصاريف 5.5', 4)],
    run: function (v) { var m = String(v.text || '').match(/-?\d+(?:\.\d+)?/g) || []; var nums = m.map(Number).filter(function (x) { return !isNaN(x); }); if (!nums.length) return { error: 'مفيش أرقام.' }; var s = nums.reduce(function (a, b) { return a + b; }, 0); return { out: 'المجموع: ' + rd(s) + '\nالعدد: ' + nums.length + '\nالأرقام: ' + nums.join(', ') }; },
    tests: [{ in: { text: '1 2 3' }, has: 'المجموع: 6' }] });
  t({ slug: 'extract-dates', cat: 'text', name: 'استخراج التواريخ', action: 'استخرج', desc: 'يطلع كل التواريخ في النص بأشكالها الشائعة.', kw: 'تواريخ استخراج نص',
    fields: [A('text', 'النص', 'الاجتماع 2026-12-08 وبعدها 8/12/2026', 4)],
    run: function (v) { var s = String(v.text || ''), out = s.match(/\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g) || []; if (!out.length) return { error: 'مفيش تواريخ.' }; return { out: out.join('\n'), msg: out.length + ' تاريخ' }; },
    tests: [{ in: { text: 'في 2026-12-08' }, out: '2026-12-08' }] });
  t({ slug: 'extract-times', cat: 'text', name: 'استخراج الأوقات', action: 'استخرج', desc: 'يطلع أوقات اليوم من النص.', kw: 'اوقات استخراج ساعة نص',
    fields: [A('text', 'النص', 'الميعاد 14:30 وبعدها 09:15 صباحًا', 4)],
    run: function (v) { var out = String(v.text || '').match(/\b([01]?\d|2[0-3]):[0-5]\d\b/g) || []; if (!out.length) return { error: 'مفيش أوقات.' }; return { out: out.join('\n'), msg: out.length + ' وقت' }; },
    tests: [{ in: { text: 'عند 14:30' }, out: '14:30' }] });
  t({ slug: 'regex-replace-text', cat: 'text', name: 'استبدال بتعبير نمطي', action: 'استبدل', desc: 'يستبدل النص بتعبير نمطي مع رايات.', kw: 'regex استبدال تعبير نمطي',
    fields: [A('text', 'النص', 'a1 b2 c3', 5), F('pat', 'النمط', '\\d'), F('rep', 'البديل', '#'), F('flags', 'الرايات', 'g')],
    run: function (v) { var re; try { re = new RegExp(v.pat || '', (v.flags || 'g').replace(/[^gimsuy]/g, '')); } catch (e) { return { error: 'التعبير غلط: ' + e.message }; } return { out: String(v.text || '').replace(re, v.rep == null ? '' : v.rep) }; },
    tests: [{ in: { text: 'a1b2', pat: '\\d', rep: '#', flags: 'g' }, out: 'a#b#' }] });
  t({ slug: 'remove-lines-matching', cat: 'text', name: 'شيل سطور مطابقة', action: 'شيل', desc: 'يشيل السطور اللي فيها كلمة أو نمط معيّن.', kw: 'حذف سطور فلترة نمط',
    fields: [A('text', 'السطور', 'keep 1\nskip me\nkeep 2', 6), F('pat', 'النمط', 'skip'), S('mode', 'المطابقة', [['text', 'نص عادي'], ['regex', 'تعبير نمطي']], 'text')],
    run: function (v) { var re; try { re = v.mode === 'regex' ? new RegExp(v.pat || '', 'i') : null; } catch (e) { return { error: 'التعبير غلط: ' + e.message }; } var out = L(v.text).filter(function (l) { return v.mode === 'regex' ? !re.test(l) : l.toLowerCase().indexOf(String(v.pat || '').toLowerCase()) < 0; }); return { out: out.join('\n'), msg: out.length + ' سطر باقي' }; },
    tests: [{ in: { text: 'keep\nskip me', pat: 'skip', mode: 'text' }, out: 'keep' }] });
  t({ slug: 'keep-lines-matching', cat: 'text', name: 'سيب سطور مطابقة', action: 'اختار', desc: 'يسيب السطور اللي فيها كلمة أو نمط معيّن بس.', kw: 'فلترة سطور اختيار نمط',
    fields: [A('text', 'السطور', 'apple\nbanana\napricot', 6), F('pat', 'النمط', '^ap'), S('mode', 'المطابقة', [['text', 'نص عادي'], ['regex', 'تعبير نمطي']], 'regex')],
    run: function (v) { var re; try { re = v.mode === 'regex' ? new RegExp(v.pat || '', 'i') : null; } catch (e) { return { error: 'التعبير غلط: ' + e.message }; } var out = L(v.text).filter(function (l) { return v.mode === 'regex' ? re.test(l) : l.toLowerCase().indexOf(String(v.pat || '').toLowerCase()) >= 0; }); if (!out.length) return { error: 'مفيش سطور مطابقة.' }; return { out: out.join('\n'), msg: out.length + ' سطر' }; },
    tests: [{ in: { text: 'apple\nbanana', pat: '^ap', mode: 'regex' }, out: 'apple' }] });

  t({ slug: 'csv-find-replace', cat: 'data', name: 'بحث واستبدال في CSV', action: 'استبدل', desc: 'يبحث ويستبدل في كل خلايا CSV.', kw: 'csv استبدال بحث خلايا',
    fields: [A('text', 'CSV', 'a,b\nx,y', 6), F('find', 'ابحث عن', 'x'), F('rep', 'استبدل بـ', 'z')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var f = v.find || '', rep = v.rep == null ? '' : v.rep, n = 0; var out = r.map(function (x) { return x.map(function (c) { if (c.indexOf(f) >= 0) n++; return c.split(f).join(rep); }).join(','); }); return { out: out.join('\n'), msg: n + ' خلية اتغيّرت' }; },
    tests: [{ in: { text: 'a\nx', find: 'x', rep: 'z' }, out: 'a\nz' }] });
  t({ slug: 'csv-column-prefix', cat: 'data', name: 'إضافة بادئة لقيم عمود', action: 'ضيف', desc: 'يضيف بادئة أو لاحقة لكل قيم عمود.', kw: 'csv بادئة عمود اضافة',
    fields: [A('text', 'CSV', 'id\n1\n2', 6), F('col', 'العمود', 'id'), F('pre', 'في الأول', 'EMP-'), F('post', 'في الآخر', '')],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; var h = r[0].map(function (s) { return s.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; return { out: r.map(function (x, ri) { if (!ri) return x.join(','); var c = x.slice(); c[i] = (v.pre || '') + c[i] + (v.post || ''); return c.join(','); }).join('\n') }; },
    tests: [{ in: { text: 'id\n1', col: 'id', pre: 'A-', post: '' }, out: 'id\nA-1' }] });
  t({ slug: 'json-add-field', cat: 'data', name: 'إضافة حقل ثابت', action: 'ضيف', desc: 'يضيف حقل بقيمة ثابتة لكل كائنات مصفوفة.', kw: 'json اضافة حقل ثابت',
    fields: [A('text', 'JSON', '[{"a":1}]', 6), F('key', 'اسم الحقل', 'source'), F('value', 'القيمة', 'manual')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var out = d.map(function (o) { var c = Object.assign({}, o); c[v.key || 'field'] = v.value == null ? '' : v.value; return c; }); return { out: JSON.stringify(out, null, 2), msg: out.length + ' عنصر' }; },
    tests: [{ in: { text: '[{"a":1}]', key: 's', value: 'x' }, has: '"s": "x"' }] });
  t({ slug: 'json-remove-null', cat: 'data', name: 'شيل الحقول الفاضية', action: 'شيل', desc: 'يشيل الحقول اللي قيمتها null أو نص فاضي.', kw: 'json null فاضي حذف حقول',
    fields: [A('text', 'JSON', '{"a":1,"b":null,"c":""}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var clean = function (o) { if (Array.isArray(o)) return o.map(clean); if (!o || typeof o !== 'object') return o; var out = {}; Object.keys(o).forEach(function (k) { var val = o[k]; if (val === null || val === '') return; out[k] = clean(val); }); return out; }; return { out: JSON.stringify(clean(d), null, 2) }; },
    tests: [{ in: { text: '{"a":1,"b":null}' }, out: '{\n  "a": 1\n}' }] });
  t({ slug: 'csv-dedupe-by-column', cat: 'data', name: 'شيل تكرار عمود', action: 'شيل', desc: 'يشيل الصفوف المكررة حسب عمود واحد ويسيب أول صف.', kw: 'csv تكرار عمود ازالة',
    fields: [A('text', 'CSV', 'id,name\n1,a\n1,b\n2,c', 6), F('col', 'العمود', 'id')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (s) { return s.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var seen = {}, out = [r[0].join(',')]; r.slice(1).forEach(function (x) { var k = (x[i] || '').trim(); if (seen[k]) return; seen[k] = 1; out.push(x.join(',')); }); return { out: out.join('\n'), msg: (out.length - 1) + ' صف بعد التنظيف' }; },
    tests: [{ in: { text: 'id,n\n1,a\n1,b', col: 'id' }, out: 'id,n\n1,a' }] });
  t({ slug: 'json-array-map-key', cat: 'data', name: 'تسطيح حقل مصفوفة', action: 'سطّح', desc: 'يحوّل حقل فيه مصفوفة لعدة حقول مفصولة بفاصلة.', kw: 'json مصفوفة حقل دمج',
    fields: [A('text', 'JSON', '[{"tags":["a","b"]}]', 6), F('key', 'المفتاح', 'tags'), F('sep', 'الفاصل', ',')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' }; var out = d.map(function (o) { var c = Object.assign({}, o); if (Array.isArray(c[v.key])) c[v.key] = c[v.key].join(v.sep == null ? ',' : v.sep); return c; }); return { out: JSON.stringify(out, null, 2), msg: out.length + ' عنصر' }; },
    tests: [{ in: { text: '[{"tags":["a","b"]}]', key: 'tags', sep: '|' }, has: '"a|b"' }] });

  t({ slug: 'sleep-debt', cat: 'utilities', name: 'دين النوم', action: 'احسب', desc: 'يحسب فرق النوم بين اللي محتاجه واللي بتاخده.', kw: 'نوم ساعات دين تعب',
    fields: [N('need', 'ساعات النوم المطلوبة', 8, 4, 12), N('actual', 'اللي بتاخده فعلًا', 6, 0, 14), N('days', 'عدد الأيام', 7, 1, 60)],
    run: function (v) { var diff = ((Number(v.need) || 0) - (Number(v.actual) || 0)) * (Number(v.days) || 1); return { out: (diff > 0 ? 'ناقصك: ' + rd(diff, 1) + ' ساعة' : 'زيادة: ' + rd(-diff, 1) + ' ساعة') + '\n\nيعني ' + rd(Math.abs(diff) / (Number(v.days) || 1), 1) + ' ساعة في اليوم\n\n' + (diff > 6 ? '⚠️ الدين كبير — نام بدري شوية.' : 'مقبول.') }; },
    tests: [{ in: { need: 8, actual: 6, days: 7 }, has: 'ناقصك: 14' }] });
  t({ slug: 'nap-plan', cat: 'utilities', name: 'خطة القيلولة', action: 'احسب', desc: 'يحسب أفضل مدة قيلولة وميعاد الاستيقاظ.', kw: 'قيلولة نوم مدة راحة',
    fields: [F('start', 'وقت بداية القيلولة (HH:MM)', '14:00'), S('type', 'النوع', [['20', 'قيلولة سريعة (٢٠ دقيقة)'], ['90', 'دورة كاملة (٩٠ دقيقة)']], '20')],
    run: function (v) { var m = String(v.start || '').match(/^(\d{1,2}):(\d{2})$/); if (!m) return { error: 'اكتب الوقت بصيغة HH:MM.' }; var total = Number(m[1]) * 60 + Number(m[2]) + (Number(v.type) || 20) + 10; var h = Math.floor(total / 60) % 24, mm = total % 60; return { out: 'تصحى الساعة: ' + ('0' + h).slice(-2) + ':' + ('0' + mm).slice(-2) + '\n\n(المدة + ١٠ دقايق للدخول في النوم)' }; },
    tests: [{ in: { start: '14:00', type: '20' }, has: '14:30' }] });
  t({ slug: 'pregnancy-week', cat: 'utilities', name: 'أسبوع الحمل', action: 'احسب', desc: 'يحسب أسبوع الحمل الحالي من أول يوم آخر دورة.', kw: 'حمل اسابيع ثلاث trimester',
    fields: [F('lmp', 'أول يوم آخر دورة (YYYY-MM-DD)', '2026-06-01'), F('today', 'تاريخ اليوم (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) { var a = String(v.lmp || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), b = String(v.today || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!a || !b) return { error: 'اكتب التاريخين بصيغة YYYY-MM-DD.' }; var d1 = Date.UTC(+a[1], +a[2] - 1, +a[3]), d2 = Date.UTC(+b[1], +b[2] - 1, +b[3]); var days = Math.floor((d2 - d1) / 86400000); if (days < 0) return { error: 'تاريخ البداية بعد النهاردة.' }; var w = Math.floor(days / 7), rem = days % 7; var tri = w < 13 ? 'الأول' : w < 27 ? 'التاني' : 'التالت'; return { out: 'الأسبوع: ' + w + ' (+' + rem + ' يوم)\nالشهر: ' + Math.floor(w / 4.345) + '\nالثلث: ' + tri + '\n\nفاضل للولادة: ' + Math.max(0, 280 - days) + ' يوم' }; },
    tests: [{ in: { lmp: '2026-06-01', today: '2026-12-08' }, has: 'الثلث: التالت' }] });
  t({ slug: 'hours-to-days', cat: 'utilities', name: 'ساعات ← أيام', action: 'حوّل', desc: 'يحوّل عدد ساعات لأيام وساعات ودقايق.', kw: 'ساعات ايام تحويل وقت',
    fields: [N('hours', 'عدد الساعات', 100, 0, 100000)],
    run: function (v) { var h = Number(v.hours) || 0; return { out: 'أيام: ' + rd(h / 24, 2) + '\nبصيغة: ' + Math.floor(h / 24) + ' يوم و' + Math.floor(h % 24) + ' ساعة و' + Math.round((h % 1) * 60) + ' دقيقة' }; },
    tests: [{ in: { hours: 50 }, has: '2 يوم و2 ساعة' }] });
  t({ slug: 'age-in-months', cat: 'utilities', name: 'العمر بالأشهر', action: 'احسب', desc: 'يحوّل تاريخ الميلاد لعمر بالأشهر والأسابيع.', kw: 'عمر اشهر اسابيع ميلاد',
    fields: [F('birth', 'تاريخ الميلاد (YYYY-MM-DD)', '2003-12-17'), F('today', 'تاريخ اليوم (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) { var a = String(v.birth || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), b = String(v.today || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!a || !b) return { error: 'اكتب التاريخين بصيغة YYYY-MM-DD.' }; var d1 = new Date(Date.UTC(+a[1], +a[2] - 1, +a[3])), d2 = new Date(Date.UTC(+b[1], +b[2] - 1, +b[3])); var months = (d2.getUTCFullYear() - d1.getUTCFullYear()) * 12 + (d2.getUTCMonth() - d1.getUTCMonth()); var days = Math.floor((d2 - d1) / 86400000); return { out: 'العمر: ' + months + ' شهر\n= ' + Math.floor(days / 7) + ' أسبوع\n= ' + days + ' يوم' }; },
    tests: [{ in: { birth: '2003-12-17', today: '2026-12-08' }, has: '276 شهر' }] });
  t({ slug: 'salary-raise', cat: 'utilities', name: 'زيادة الراتب', action: 'احسب', desc: 'يحسب الراتب الجديد بعد نسبة زيادة أو مبلغ.', kw: 'زيادة راتب نسبة تفاوض',
    fields: [N('now', 'الراتب الحالي', 15000, 0, 100000000), N('pct', 'نسبة الزيادة %', 15, 0, 200), N('flat', 'أو مبلغ ثابت', 0, 0, 100000000)],
    run: function (v) { var now = Number(v.now) || 0, added = (Number(v.flat) || 0) > 0 ? Number(v.flat) : now * (Number(v.pct) || 0) / 100; return { out: 'الراتب الجديد: ' + rd(now + added) + '\nالزيادة: ' + rd(added) + '\nسنويًا: +' + rd(added * 12) }; },
    tests: [{ in: { now: 10000, pct: 10, flat: 0 }, has: 'الراتب الجديد: 11000' }] });

  t({ slug: 'html-meta-viewport', cat: 'developer', name: 'وسم viewport', action: 'ولّد', desc: 'يولّد وسم viewport مع خيارات الجوال.', kw: 'html viewport موبايل متجاوب',
    fields: [N('max', 'أقصى تكبير', 5, 1, 10), N('min', 'أقل تكبير', 1, 0.1, 5), F('color', 'لون شريط المتصفح', '#0f0f14')],
    run: function (v) { return { out: '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=' + v.max + ', minimum-scale=' + v.min + ', viewport-fit=cover">\n<meta name="theme-color" content="' + (v.color || '#0f0f14') + '">', lang: 'html' }; },
    tests: [{ in: { max: 5, min: 1, color: '#000' }, has: 'width=device-width' }] });
  t({ slug: 'css-text-shadow', cat: 'developer', name: 'ظل النص', action: 'ولّد', desc: 'يولّد كود text-shadow مع معاينة القيم.', kw: 'css ظل نص shadow',
    fields: [N('x', 'إزاحة X', 0, -50, 50), N('y', 'إزاحة Y', 2, -50, 50), N('blur', 'التمويه', 8, 0, 100), F('color', 'اللون', 'rgba(0,0,0,.45)')],
    run: function (v) { return { out: 'text-shadow: ' + v.x + 'px ' + v.y + 'px ' + v.blur + 'px ' + (v.color || 'rgba(0,0,0,.45)') + ';', lang: 'css' }; },
    tests: [{ in: { x: 0, y: 2, blur: 8, color: '#000' }, out: 'text-shadow: 0px 2px 8px #000;' }] });
  t({ slug: 'css-border-radius', cat: 'developer', name: 'استدارة الحواف', action: 'ولّد', desc: 'يولّد border-radius لكل الزوايا أو زوايا مختلفة.', kw: 'css استدارة حواف radius',
    fields: [N('all', 'كل الزوايا', 12, 0, 500), C('custom', 'زوايا مختلفة', false), N('tl', 'أعلى يسار', 24, 0, 500), N('br', 'أسفل يمين', 0, 0, 500)],
    run: function (v) { var val = v.custom ? v.tl + 'px ' + v.all + 'px ' + v.br + 'px ' + v.all + 'px' : v.all + 'px'; return { out: '.box {\n  border-radius: ' + val + ';\n}', lang: 'css' }; },
    tests: [{ in: { all: 8, custom: false, tl: 0, br: 0 }, has: 'border-radius: 8px' }] });
  t({ slug: 'js-date-format-snippet', cat: 'developer', name: 'كود تنسيق التاريخ', action: 'ولّد', desc: 'يولّد كود JS لتنسيق التاريخ بالعربي.', kw: 'js تاريخ تنسيق كود عربي',
    fields: [S('style', 'الصيغة', [['full', 'كامل'], ['short', 'قصير'], ['numeric', 'رقمي']], 'full')],
    run: function (v) { var opt = v.style === 'short' ? '{ day: "numeric", month: "long" }' : v.style === 'numeric' ? '{ year: "numeric", month: "2-digit", day: "2-digit" }' : '{ weekday: "long", year: "numeric", month: "long", day: "numeric" }'; return { out: ['const fmt = new Intl.DateTimeFormat("ar-EG", ' + opt + ');', 'console.log(fmt.format(new Date()));'].join('\n'), lang: 'javascript' }; },
    tests: [{ in: { style: 'full' }, has: 'Intl.DateTimeFormat("ar-EG"' }] });
  t({ slug: 'sql-index-builder', cat: 'developer', name: 'بناء CREATE INDEX', action: 'ولّد', desc: 'يبني فهرس SQL بأعمدة متعددة وخيارات.', kw: 'sql index فهرس اداء',
    fields: [F('table', 'الجدول', 'orders'), F('cols', 'الأعمدة (فاصلة)', 'user_id, created_at'), C('unique', 'فهرس فريد', false), F('name', 'اسم الفهرس (اختياري)', '')],
    run: function (v) { var cols = String(v.cols || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean); if (!cols.length) return { error: 'اكتب عمود واحد على الأقل.' }; var name = String(v.name || '').trim() || ('idx_' + v.table + '_' + cols.join('_').replace(/[^\w]/g, '')); return { out: 'CREATE ' + (v.unique ? 'UNIQUE ' : '') + 'INDEX ' + name + '\n  ON ' + v.table + ' (' + cols.join(', ') + ');', lang: 'sql' }; },
    tests: [{ in: { table: 't', cols: 'a', unique: false, name: '' }, has: 'CREATE INDEX idx_t_a' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch17.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
