/* دفعة ٢٨: ٢٠ أداة — الوصول لـ٨٠٠ */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'text-split-by-length', cat: 'text', name: 'تقسيم النص بطول', action: 'اقسم', desc: 'يقسم نص طويل لأجزاء بطول حروف معيّن.', kw: 'تقسيم نص طول حروف اجزاء',
    fields: [A('text', 'النص', 'نص طويل بيتقسم', 5), N('n', 'طول الجزء', 10, 1, 5000)],
    run: function (v) { var s = String(v.text || ''), n = Math.max(1, Math.floor(Number(v.n) || 1)), out = []; for (var i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); return { out: out.join('\n'), msg: out.length + ' جزء' }; },
    tests: [{ in: { text: 'abcdef', n: 2 }, out: 'ab\ncd\nef' }] });
  t({ slug: 'text-number-list', cat: 'text', name: 'توليد قايمة أرقام', action: 'ولّد', desc: 'يولّد قايمة أرقام من رقم لرقم بخطوة.', kw: 'ارقام قايمة توليد تسلسل',
    fields: [N('from', 'من', 1, -1000000, 1000000), N('to', 'لـ', 10, -1000000, 1000000), N('step', 'الخطوة', 1, 0.01, 100000)],
    run: function (v) { var a = Number(v.from) || 0, b = Number(v.to) || 0, st = Number(v.step) || 1; if (st <= 0) return { error: 'الخطوة لازم أكبر من صفر.' }; var out = []; for (var x = a; st > 0 ? x <= b : x >= b; x += st) { out.push(rd(x, 6)); if (out.length > 10000) break; } if (!out.length) return { error: 'المدى فاضي، راجع الأرقام.' }; return { out: out.join('\n'), msg: out.length + ' رقم' }; },
    tests: [{ in: { from: 1, to: 3, step: 1 }, out: '1\n2\n3' }] });
  t({ slug: 'roman-to-number', cat: 'text', name: 'أرقام رومانية ← عادية', action: 'حوّل', desc: 'يحوّل الأرقام الرومانية لأرقام عادية.', kw: 'روماني ارقام تحويل roman',
    fields: [F('text', 'الرقم الروماني', 'MCMXCIV')],
    run: function (v) { var s = String(v.text || '').toUpperCase().replace(/[^IVXLCDM]/g, ''); if (!s) return { error: 'اكتب رقم روماني صحيح.' }; var m = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, n = 0; for (var i = 0; i < s.length; i++) { var c = m[s[i]], nx = m[s[i + 1]] || 0; n += c < nx ? -c : c; } return { out: 'الرقم: ' + n }; },
    tests: [{ in: { text: 'XIV' }, out: 'الرقم: 14' }] });
  t({ slug: 'number-to-roman', cat: 'text', name: 'عادي ← روماني', action: 'حوّل', desc: 'يحوّل رقم عادي لرقم روماني (١ إلى ٣٩٩٩).', kw: 'روماني تحويل رقم roman',
    fields: [N('n', 'الرقم', 2026, 1, 3999)],
    run: function (v) { var n = Math.floor(Number(v.n) || 0); if (n < 1 || n > 3999) return { error: 'المدى من ١ لـ٣٩٩٩.' }; var map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], out = ''; map.forEach(function (p) { while (n >= p[0]) { out += p[1]; n -= p[0]; } }); return { out: out }; },
    tests: [{ in: { n: 2026 }, out: 'MMXXVI' }] });
  t({ slug: 'is-palindrome', cat: 'text', name: 'هل النص متناظر؟', action: 'افحص', desc: 'يتأكد إذا كان النص يتقرأ زي ما هو من الاتجاهين.', kw: 'متناظر palindrome نص فحص',
    fields: [A('text', 'النص', 'A man, a plan, a canal: Panama', 4)],
    run: function (v) { var s = String(v.text || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); if (!s) return { error: 'اكتب نص فيه حروف.' }; var r = s.split('').reverse().join(''); return { out: (s === r ? '✅ آه، متناظر' : '❌ لأ، مش متناظر') + '\n\nبعد التنظيف: ' + s + (s === r ? '' : '\nمعكوس: ' + r) }; },
    tests: [{ in: { text: 'Abc cba' }, has: '✅' }] });
  t({ slug: 'word-frequency', cat: 'text', name: 'تكرار الكلمات', action: 'احسب', desc: 'يطلع أكتر الكلمات تكرارًا في النص مرتبة.', kw: 'تكرار كلمات عد frequency نص',
    fields: [A('text', 'النص', 'القاهرة حلوة والقاهرة كبيرة', 6), N('top', 'أعلى كام كلمة', 10, 1, 500)],
    run: function (v) { var w = String(v.text || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; if (!w.length) return { error: 'مفيش كلمات.' }; var m = {}; w.forEach(function (k) { m[k] = (m[k] || 0) + 1; }); var ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a] || a.localeCompare(b); }).slice(0, Math.max(1, Number(v.top) || 10)); return { out: ks.map(function (k, i) { return (i + 1) + '. ' + k + ' — ' + m[k]; }).join('\n'), msg: w.length + ' كلمة، ' + Object.keys(m).length + ' مختلفة' }; },
    tests: [{ in: { text: 'a a b', top: 1 }, has: '1. a — 2' }] });
  t({ slug: 'text-starts-ends', cat: 'text', name: 'فحص البداية والنهاية', action: 'افحص', desc: 'يتأكد إذا كان النص يبدأ أو ينتهي بحاجة معيّنة.', kw: 'بداية نهاية نص فحص',
    fields: [A('text', 'النص', 'https://example.com/page', 4), F('start', 'يبدأ بـ', 'https://'), F('end', 'ينتهي بـ', '')],
    run: function (v) { var s = String(v.text || '').trim(), a = String(v.start || ''), b = String(v.end || ''); var okS = !a || s.indexOf(a) === 0, okE = !b || s.slice(-b.length) === b; return { out: (okS && okE ? '✅ مطابق' : '❌ مش مطابق') + '\nالبداية: ' + (a ? (okS ? 'آه' : 'لأ') : 'مش مطلوب') + '\nالنهاية: ' + (b ? (okE ? 'آه' : 'لأ') : 'مش مطلوب') + '\nالطول: ' + s.length }; },
    tests: [{ in: { text: 'https://x.com', start: 'https://', end: '' }, has: '✅' }] });

  t({ slug: 'csv-column-uppercase', cat: 'data', name: 'تكبير حروف عمود', action: 'طبّق', desc: 'يحوّل حروف عمود كامل لكابيتال أو سمول.', kw: 'csv عمود كابيتال سمول حروف',
    fields: [A('text', 'CSV', 'name\nali\nmona', 6), F('col', 'العمود', 'name'), F('mode', 'كابيتال/سمول', 'upper')],
    run: function (v) { var r = R(v.text); if (r.length < 2) return { error: 'محتاج بيانات.' }; var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(v.col || '').trim()); if (i < 0) return { error: 'العمود مش موجود.' }; var up = String(v.mode || 'upper').toLowerCase() !== 'lower'; var out = [r[0].join(',')].concat(r.slice(1).map(function (x) { var c = x.slice(); c[i] = (c[i] || '') .trim(); c[i] = up ? c[i].toUpperCase() : c[i].toLowerCase(); return c.join(','); })); return { out: out.join('\n'), msg: (out.length - 1) + ' صف' }; },
    tests: [{ in: { text: 'n\nab', col: 'n', mode: 'upper' }, out: 'n\nAB' }] });
  t({ slug: 'json-to-typescript', cat: 'data', name: 'JSON ← واجهة TypeScript', action: 'ولّد', desc: 'يولّد واجهة TypeScript من كائن JSON.', kw: 'json typescript واجهة interface تحويل',
    fields: [A('text', 'JSON', '{"id":1,"name":"x","tags":["a"]}', 6), F('name', 'اسم الواجهة', 'Item')],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var typeOf = function (x) { if (x === null) return 'null'; if (Array.isArray(x)) return x.length ? typeOf(x[0]) + '[]' : 'unknown[]'; if (typeof x === 'object') return 'Record<string, unknown>'; return typeof x; }; if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن JSON واحد.' }; var out = ['export interface ' + (v.name || 'Item') + ' {']; Object.keys(d).forEach(function (k) { out.push('  ' + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'") + ': ' + typeOf(d[k]) + ';'); }); out.push('}'); return { out: out.join('\n'), lang: 'ts' }; },
    tests: [{ in: { text: '{"id":1}', name: 'X' }, has: 'id: number;' }] });
  t({ slug: 'json-diff-keys', cat: 'data', name: 'فرق المفاتيح', action: 'قارن', desc: 'يطلع المفاتيح اللي في كائن ومش في التاني.', kw: 'json فرق مفاتيح مقارنة diff',
    fields: [A('a', 'الكائن الأول', '{"a":1,"b":2}', 4), A('b', 'الكائن التاني', '{"b":3}', 4)],
    run: function (v) { var p = function (s) { try { return JSON.parse(s || '{}'); } catch (e) { return null; } }; var x = p(v.a), y = p(v.b); if (!x || !y || typeof x !== 'object' || typeof y !== 'object') return { error: 'محتاج كائنين JSON صالحين.' }; var ka = Object.keys(x), kb = Object.keys(y); var onlyA = ka.filter(function (k) { return kb.indexOf(k) < 0; }), onlyB = kb.filter(function (k) { return ka.indexOf(k) < 0; }), diff = ka.filter(function (k) { return kb.indexOf(k) >= 0 && JSON.stringify(x[k]) !== JSON.stringify(y[k]); }); return { out: 'في الأول بس: ' + (onlyA.join(', ') || '—') + '\nفي التاني بس: ' + (onlyB.join(', ') || '—') + '\nقيم مختلفة: ' + (diff.join(', ') || '—') }; },
    tests: [{ in: { a: '{"a":1}', b: '{"b":1}' }, has: 'في الأول بس: a' }] });

  t({ slug: 'battery-charge-time', cat: 'utilities', name: 'وقت شحن البطارية', action: 'احسب', desc: 'يحسب وقت الشحن من سعة البطارية وقدرة الشاحن.', kw: 'بطارية شحن وقت سعة موبايل',
    fields: [N('mah', 'سعة البطارية (mAh)', 5000, 1, 100000), N('charger', 'قدرة الشاحن (W)', 25, 1, 500), N('volt', 'جهد البطارية (V)', 3.85, 1, 20), N('now', 'نسبة الشحن الحالية %', 20, 0, 100)],
    run: function (v) { var wh = (Number(v.mah) || 0) / 1000 * (Number(v.volt) || 3.85); var need = wh * (1 - (Number(v.now) || 0) / 100); var h = need / ((Number(v.charger) || 1) * 0.85); return { out: 'سعة البطارية: ' + rd(wh, 2) + ' واط/ساعة\nمحتاج تشحن: ' + rd(need, 2) + ' واط/ساعة\nالوقت التقديري: ' + rd(h * 60) + ' دقيقة\n\nعلى ٨٥٪ كفاءة شحن.' }; },
    tests: [{ in: { mah: 5000, charger: 25, volt: 3.85, now: 0 }, has: 'الوقت التقديري' }] });
  t({ slug: 'sleep-cycles', cat: 'utilities', name: 'مواعيد النوم', action: 'احسب', desc: 'يحسب أنسب أوقات النوم أو الصحيان على دورات نوم ٩٠ دقيقة.', kw: 'نوم دورات مواعيد صحيان',
    fields: [F('time', 'وقت الصحيان (HH:MM)', '07:00'), N('fall', 'وقت الغرق في النوم (دقيقة)', 15, 0, 120)],
    run: function (v) { var m = String(v.time || '').match(/^(\d{1,2}):(\d{2})$/); if (!m) return { error: 'اكتب الوقت بصيغة HH:MM.' }; var total = (+m[1]) * 60 + (+m[2]) - (Number(v.fall) || 0); var out = []; for (var c = 6; c >= 4; c--) { var t = total - c * 90; var hh = Math.floor(((t % 1440) + 1440) % 1440 / 60), mm = ((t % 60) + 60) % 60; out.push(c + ' دورات: تنام ' + ('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2)); } return { out: 'لو عايز تصحى ' + v.time + ':\n' + out.join('\n') + '\n\nحاسبين ' + v.fall + ' دقيقة قبل النوم.' }; },
    tests: [{ in: { time: '07:00', fall: 15 }, has: '6 دورات' }] });
  t({ slug: 'age-in-days', cat: 'utilities', name: 'العمر بالأيام والساعات', action: 'احسب', desc: 'يحسب العمر بالأيام والساعات والدقايق من تاريخ الميلاد.', kw: 'عمر ايام ساعات ميلاد',
    fields: [F('birth', 'تاريخ الميلاد (YYYY-MM-DD)', '2000-01-01'), F('today', 'التاريخ الحالي (اختياري)', '')],
    run: function (v) { var m = String(v.birth || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return { error: 'اكتب تاريخ الميلاد بصيغة YYYY-MM-DD.' }; var b = Date.UTC(+m[1], +m[2] - 1, +m[3]); var now = new Date(), t = v.today && /^\d{4}-\d{2}-\d{2}$/.test(v.today) ? (function () { var p = v.today.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); })() : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()); if (t < b) return { error: 'التاريخ قبل الميلاد!' }; var days = Math.round((t - b) / 86400000); return { out: 'الأيام: ' + days + '\nالأسابيع: ' + Math.floor(days / 7) + '\nالشهور التقديرية: ' + Math.floor(days / 30.44) + '\nالساعات: ' + (days * 24) + '\nالدقايق: ' + (days * 1440) }; },
    tests: [{ in: { birth: '2026-01-01', today: '2026-01-11' }, has: 'الأيام: 10' }] });
  t({ slug: 'rent-per-sqm', cat: 'utilities', name: 'سعر المتر في الإيجار', action: 'احسب', desc: 'يحسب سعر المتر وقيمة الإيجار السنوي.', kw: 'ايجار متر سعر شقة',
    fields: [N('rent', 'الإيجار الشهري', 6000, 0, 10000000), N('area', 'المساحة (م²)', 120, 1, 100000)],
    run: function (v) { var r = Number(v.rent) || 0, a = Number(v.area) || 1; return { out: 'سعر المتر شهريًا: ' + rd(r / a) + '\nسنويًا: ' + rd(r * 12) + '\nسعر المتر سنويًا: ' + rd(r * 12 / a) }; },
    tests: [{ in: { rent: 6000, area: 120 }, has: 'سعر المتر شهريًا: 50' }] });
  t({ slug: 'room-area-dims', cat: 'utilities', name: 'مساحة الأوضة', action: 'احسب', desc: 'يحسب مساحة ومحيط أوضة من أبعادها.', kw: 'مساحة اوضة محيط غرفة',
    fields: [N('w', 'العرض (م)', 3.5, 0.1, 1000), N('h', 'الطول (م)', 4, 0.1, 1000), N('height', 'الارتفاع (م)', 2.8, 0.1, 20)],
    run: function (v) { var w = Number(v.w) || 0, h = Number(v.h) || 0, ht = Number(v.height) || 0; return { out: 'المساحة: ' + rd(w * h) + ' م²\nالمحيط: ' + rd(2 * (w + h)) + ' م\nمساحة الحوائط: ' + rd(2 * (w + h) * ht) + ' م²\nالحجم: ' + rd(w * h * ht) + ' م³' }; },
    tests: [{ in: { w: 4, h: 5, height: 3 }, has: 'المساحة: 20' }] });

  t({ slug: 'css-center-flex', cat: 'developer', name: 'توسيط بعنصر Flex', action: 'ولّد', desc: 'يولّد CSS لتوسيط عنصر أفقي ورأسي.', kw: 'css توسيط flex center',
    fields: [F('gap', 'المسافة بين العناصر', '12px')],
    run: function (v) { return { out: '.center {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: ' + (v.gap || '12px') + ';\n  min-height: 100dvh;\n  padding: 24px;\n  box-sizing: border-box;\n}', lang: 'css' }; },
    tests: [{ in: { gap: '8px' }, has: 'justify-content: center' }] });
  t({ slug: 'css-sr-only', cat: 'developer', name: 'نص لقارئ الشاشة', action: 'ولّد', desc: 'يولّد كلاس CSS يخفي النص بصريًا ويقرأه قارئ الشاشة.', kw: 'css screen reader وصول sr-only',
    fields: [F('cls', 'اسم الكلاس', 'sr-only')],
    run: function (v) { var c = v.cls || 'sr-only'; return { out: '.' + c + ' {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n  border: 0;\n}', lang: 'css', msg: 'بيستخدم للوصولية: النص متاح لقارئ الشاشة ومخفي بصريًا.' }; },
    tests: [{ in: { cls: 'x' }, has: '.x {' }] });
  t({ slug: 'sql-create-table', cat: 'developer', name: 'بناء جدول SQL', action: 'ولّد', desc: 'يولّد أمر CREATE TABLE من أسماء أعمدة وأنواعها.', kw: 'sql create table جدول انشاء',
    fields: [F('name', 'اسم الجدول', 'items'), A('cols', 'الأعمدة (اسم:نوع، سطر لكل عمود)', 'id:INTEGER\nname:TEXT', 6)],
    run: function (v) { var ls = L(v.cols).filter(function (x) { return x.trim(); }); if (!ls.length) return { error: 'اكتب عمود واحد على الأقل.' }; var out = ['CREATE TABLE IF NOT EXISTS ' + v.name + ' (']; out.push(ls.map(function (l) { var p = l.split(':'); return '  ' + p[0].trim() + ' ' + (p[1] || 'TEXT').trim(); }).join(',\n')); out.push(');'); return { out: out.join('\n'), lang: 'sql' }; },
    tests: [{ in: { name: 't', cols: 'id:INTEGER' }, has: 'id INTEGER' }] });
  t({ slug: 'html-meta-viewport', cat: 'developer', name: 'وسم العرض للموبايل', action: 'ولّد', desc: 'يولّد وسم viewport مع خيارات العرض للموبايل.', kw: 'html viewport موبايل متجاوب meta',
    fields: [F('max', 'أقصى تكبير (اختياري)', '5')],
    run: function (v) { var max = String(v.max || '').trim(); return { out: '<meta name="viewport" content="width=device-width, initial-scale=1' + (max ? ', maximum-scale=' + max : '') + ', viewport-fit=cover">', lang: 'html', msg: 'سيب maximum-scale فاضي لو عايز المستخدم يكبّر بحرية (أفضل للوصولية).' }; },
    tests: [{ in: { max: '' }, has: 'width=device-width' }] });
  t({ slug: 'css-grid-columns', cat: 'developer', name: 'شبكة أعمدة متجاوبة', action: 'ولّد', desc: 'يولّد CSS لشبكة أعمدة تتظبط لوحدها حسب العرض.', kw: 'css grid شبكة اعمدة متجاوب',
    fields: [N('min', 'أقل عرض للعمود (px)', 240, 40, 2000), F('gap', 'المسافة', '16px')],
    run: function (v) { return { out: '.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(' + (v.min || 240) + 'px, 1fr));\n  gap: ' + (v.gap || '16px') + ';\n  align-items: start;\n}', lang: 'css' }; },
    tests: [{ in: { min: 200, gap: '8px' }, has: 'minmax(200px, 1fr)' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch28.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
