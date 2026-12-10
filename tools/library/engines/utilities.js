/* أدوات الحسابات والوحدات — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var N = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  function r(x, d) { d = d === undefined ? 4 : d; var f = Math.pow(10, d); return Math.round(x * f) / f; }
  function tr(k, vars, fb) { try { var f = window.I18N && window.I18N.t; if (f) { var s2 = f(k, vars); if (s2) return s2; } } catch (e) {} return fb; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
  function fmt(x) { if (!isFinite(x)) return '—'; return Math.abs(x) >= 1e15 ? x.toExponential(4) : String(r(x, 6)); }
  function d2(n) { return n < 10 ? '0' + n : String(n); }
  function isoDate(d) { return d.getFullYear() + '-' + d2(d.getMonth() + 1) + '-' + d2(d.getDate()); }

  t({
    slug: 'number-base-converter', cat: 'utilities', name: 'محوّل أنظمة الأرقام', action: 'حوّل',
    desc: 'يحوّل بين ثنائي وثماني وعشري وهيكس وأي أساس من ٢ لـ٣٦.',
    kw: 'اساس ثنائي هيكس تحويل ارقام',
    fields: [{ k: 'value', type: 'text', label: 'الرقم', value: '255', dir: 'ltr' }, N('from', 'الأساس الحالي', 10, 2, 36)],
    run: function (v) {
      var base = Math.min(36, Math.max(2, Math.floor(num(v.from) || 10)));
      var s = String(v.value).trim().toLowerCase();
      var n = parseInt(s, base);
      if (!isFinite(n) || isNaN(n)) return { error: 'الرقم مش صالح في الأساس ' + base + '.' };
      return { out: ['ثنائي (2): ' + n.toString(2), 'ثماني (8): ' + n.toString(8), 'عشري (10): ' + n.toString(10), 'هيكس (16): ' + n.toString(16).toUpperCase(), 'أساس 36: ' + n.toString(36).toUpperCase()].join('\n') };
    },
    tests: [{ in: { value: 'ff', from: 16 }, has: 'عشري (10): 255' }]
  });

  t({
    slug: 'unit-converter', cat: 'utilities', name: 'محوّل وحدات', action: 'حوّل',
    desc: 'طول ووزن وحرارة وبيانات ومساحة وسرعة وحجم في أداة واحدة.',
    kw: 'وحدات تحويل طول وزن حرارة',
    fields: [N('value', 'القيمة', 1),
      { k: 'kind', type: 'select', label: 'النوع', options: [{ value: 'len', label: 'طول' }, { value: 'mass', label: 'وزن' }, { value: 'temp', label: 'حرارة' }, { value: 'data', label: 'بيانات' }, { value: 'area', label: 'مساحة' }, { value: 'speed', label: 'سرعة' }, { value: 'vol', label: 'حجم' }], value: 'len' },
      { k: 'from', type: 'text', label: 'من وحدة', value: 'm', dir: 'ltr' }, { k: 'to', type: 'text', label: 'إلى وحدة', value: 'cm', dir: 'ltr' }],
    run: function (v) {
      var tables = {
        len: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, nmi: 1852 },
        mass: { kg: 1, g: 0.001, mg: 0.000001, t: 1000, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318 },
        data: { b: 1, kb: 1024, mb: 1048576, gb: 1073741824, tb: 1099511627776, bit: 0.125 },
        area: { m2: 1, km2: 1e6, cm2: 1e-4, ha: 10000, acre: 4046.8564224, ft2: 0.09290304, mi2: 2589988.110336 },
        speed: { mps: 1, kph: 0.277777778, mph: 0.44704, knot: 0.514444444, fps: 0.3048 },
        vol: { l: 1, ml: 0.001, m3: 1000, gal: 3.785411784, qt: 0.946352946, cup: 0.2365882365, floz: 0.0295735296 }
      };
      var x = num(v.value);
      if (!isFinite(x)) return { error: 'القيمة مش رقم.' };
      if (v.kind === 'temp') {
        var f = String(v.from).toLowerCase(), to = String(v.to).toLowerCase();
        var c = f === 'c' ? x : f === 'f' ? (x - 32) * 5 / 9 : f === 'k' ? x - 273.15 : NaN;
        if (!isFinite(c)) return { error: 'وحدات الحرارة: c أو f أو k.' };
        var out = to === 'c' ? c : to === 'f' ? c * 9 / 5 + 32 : to === 'k' ? c + 273.15 : NaN;
        if (!isFinite(out)) return { error: 'وحدات الحرارة: c أو f أو k.' };
        return { out: fmt(out) + ' ' + to };
      }
      var tab = tables[v.kind];
      if (!tab) return { error: 'نوع غير معروف.' };
      var from = tab[String(v.from).toLowerCase()], to = tab[String(v.to).toLowerCase()];
      if (!from || !to) return { error: 'وحدة مش معروفة. المتاح: ' + Object.keys(tab).join(', ') };
      return { out: fmt(x * from / to) + ' ' + v.to };
    },
    tests: [{ in: { value: 100, kind: 'len', from: 'cm', to: 'm' }, out: '1 m' }, { in: { value: 0, kind: 'temp', from: 'c', to: 'f' }, out: '32 f' }]
  });

  t({
    slug: 'aspect-ratio', cat: 'utilities',name: 'حاسبة نسبة العرض للارتفاع', action: 'احسب',
    desc: 'تحسب الأبعاد المكافئة لأي نسبة عرض لارتفاع.',
    kw: 'aspect ratio نسبة ابعاد صورة',
    fields: [N('w', 'العرض', 1920), N('h', 'الارتفاع', 1080), N('newW', 'العرض الجديد', 1280)],
    run: function (v) {
      var w = num(v.w), h = num(v.h), nw = num(v.newW);
      if (!w || !h) return { error: 'العرض والارتفاع لازم يكونوا أكبر من صفر.' };
      var g2 = (function gcd(a, b) { a = Math.round(a); b = Math.round(b); while (b) { var t2 = b; b = a % b; a = t2; } return a; })(w, h);
      var nh = nw ? Math.round(nw * h / w) : NaN;
      return { out: ['النسبة: ' + (w / h).toFixed(4), 'مبسطة: ' + (w / g2) + ':' + (h / g2), 'لو العرض ' + nw + ' فالارتفاع ' + nh, 'لو الارتفاع ' + nw + ' فالعرض ' + Math.round(nw * w / h)].join('\n') };
    },
    tests: [{ in: { w: 1920, h: 1080, newW: 1280 }, has: 'مبسطة: 16:9' }]
  });

  t({
    slug: 'percentage-calculator', cat: 'utilities', name: 'حاسبة النسبة المئوية', action: 'احسب',
    desc: 'نسبة من رقم، الرقم ده كام في المية من رقم، والفرق بين رقمين.',
    kw: 'نسبة مئوية percent حساب',
    fields: [N('a', 'الرقم الأول', 200), N('b', 'الرقم التاني', 50)],
    run: function (v) {
      var a = num(v.a), b = num(v.b);
      if (!isFinite(a) || !isFinite(b)) return { error: 'اكتب رقمين صالحين.' };
      return { out: [b + '% من ' + a + ' = ' + r(a * b / 100), a + ' هو ' + (a ? r(b / a * 100) : '—') + '% من ' + b, 'الفرق: ' + r(a - b) + ' (' + (b ? r((a - b) / b * 100) : '—') + '%)'].join('\n') };
    },
    tests: [{ in: { a: 200, b: 50 }, has: '50% من 200 = 100' }]
  });

  t({
    slug: 'percentage-change', cat: 'utilities',name: 'نسبة التغيّر المئوية', action: 'احسب',
    desc: 'الزيادة أو النقصان بين قيمتين بنسبة مئوية.',
    kw: 'تغير نسبة زيادة نقصان',
    fields: [N('from', 'القيمة القديمة', 100), N('to', 'القيمة الجديدة', 125)],
    run: function (v) {
      var a = num(v.from), b = num(v.to);
      if (!a) return { error: 'القيمة القديمة لازم تكون أكبر من صفر.' };
      var ch = (b - a) / a * 100;
      return { out: 'التغيّر: ' + r(ch) + '%\n' + (ch > 0 ? 'زيادة' : ch < 0 ? 'نقصان' : 'مفيش تغيير') + ' بقيمة ' + r(b - a) };
    },
    tests: [{ in: { from: 100, to: 125 }, has: 'التغيّر: 25%' }]
  });

  t({
    slug: 'ratio-calculator', cat: 'utilities',name: 'تبسيط وحل النسب', action: 'احسب',
    desc: 'تبسّط النسب وتحل a : b = c : x.',
    kw: 'نسبة تبسيط ratio',
    fields: [N('a', 'a', 4), N('b', 'b', 6), N('c', 'c', 10)],
    run: function (v) {
      var a = num(v.a), b = num(v.b), c = num(v.c);
      if (!a || !b) return { error: 'a وb لازم يكونوا أكبر من صفر.' };
      var g2 = (function gcd(x, y) { x = Math.abs(Math.round(x)); y = Math.abs(Math.round(y)); while (y) { var t2 = y; y = x % y; x = t2; } return x || 1; })(a, b);
      var x = c * b / a;
      return { out: ['النسبة مبسطة: ' + (a / g2) + ' : ' + (b / g2), 'لو a = ' + c + ' فـx = ' + fmt(x)].join('\n') };
    },
    tests: [{ in: { a: 4, b: 6, c: 10 }, has: '2 : 3' }]
  });

  t({
    slug: 'cagr-calculator', cat: 'utilities', name: 'معدل النمو السنوي', action: 'احسب',
    desc: 'معدل النمو السنوي المركّب بين قيمة أولى وأخيرة.',
    kw: 'cagr نمو سنوي استثمار',
    fields: [N('start', 'القيمة الأولية', 1000), N('end', 'القيمة النهائية', 2000), N('years', 'عدد السنين', 5)],
    run: function (v) {
      var s = num(v.start), e = num(v.end), y = num(v.years);
      if (!(s > 0) || !(e > 0) || !(y > 0)) return { error: 'كل القيم لازم تكون أكبر من صفر.' };
      var cagr = (Math.pow(e / s, 1 / y) - 1) * 100;
      return { out: 'CAGR: ' + r(cagr) + '% في السنة\nالنمو الكلي: ' + r((e / s - 1) * 100) + '%' };
    },
    tests: [{ in: { start: 1000, end: 2000, years: 5 }, has: 'CAGR: 14.8698%' }]
  });

  t({
    slug: 'loan-calculator', cat: 'utilities',name: 'حاسبة القرض والأقساط', action: 'احسب',
    desc: 'القسط الشهري وإجمالي الفوايد وجدول السداد.',
    kw: 'قرض قسط فايدة loan',
    fields: [N('amount', 'مبلغ القرض', 100000), N('rate', 'الفايدة السنوية %', 12), N('years', 'المدة بالسنين', 5)],
    run: function (v) {
      var p = num(v.amount), annual = num(v.rate) / 100, y = num(v.years);
      if (!(p > 0) || !(y > 0)) return { error: 'المبلغ والمدة لازم يكونوا أكبر من صفر.' };
      var n = Math.round(y * 12), i = annual / 12;
      var pay = i > 0 ? p * i / (1 - Math.pow(1 + i, -n)) : p / n;
      var total = pay * n;
      return { out: ['القسط الشهري: ' + fmt(pay), 'عدد الأقساط: ' + n, 'إجمالي السداد: ' + fmt(total), 'إجمالي الفوايد: ' + fmt(total - p)].join('\n') };
    },
    tests: [{ in: { amount: 100000, rate: 12, years: 5 }, has: 'عدد الأقساط: 60' }]
  });

  t({
    slug: 'discount-calculator', cat: 'utilities',name: 'حاسبة الخصم والتوفير', action: 'احسب',
    desc: 'السعر بعد الخصم، وقيمة التوفير، وخصمين متتاليين.',
    kw: 'خصم تخفيض discount سعر',
    fields: [N('price', 'السعر', 500), N('disc', 'الخصم %', 20), N('disc2', 'خصم إضافي % (اختياري)', 0)],
    run: function (v) {
      var p = num(v.price), d1 = num(v.disc) || 0, d2 = num(v.disc2) || 0;
      if (!(p >= 0)) return { error: 'السعر لازم يكون صفر أو أكبر.' };
      var after = p * (1 - d1 / 100) * (1 - d2 / 100);
      return { out: ['السعر بعد الخصم: ' + fmt(after), 'وفّرت: ' + fmt(p - after), 'نسبة التوفير الكلية: ' + r((1 - after / p) * 100) + '%'].join('\n') };
    },
    tests: [{ in: { price: 500, disc: 20, disc2: 0 }, has: 'السعر بعد الخصم: 400' }]
  });

  t({
    slug: 'tip-calculator', cat: 'utilities', name: 'حاسبة البقشيش', action: 'احسب',
    desc: 'قيمة البقشيش والإجمالي ونصيب كل واحد في الحساب.',
    kw: 'بقشيش تيب تقسيم فاتورة',
    fields: [N('bill', 'الحساب', 300), N('tip', 'البقشيش %', 10), N('people', 'عدد الأشخاص', 3)],
    run: function (v) {
      var b = num(v.bill), tp = num(v.tip) || 0, p = Math.max(1, Math.floor(num(v.people) || 1));
      if (!(b >= 0)) return { error: 'الحساب لازم يكون صفر أو أكبر.' };
      var tip = b * tp / 100, total = b + tip;
      return { out: ['البقشيش: ' + fmt(tip), 'الإجمالي: ' + fmt(total), 'نصيب كل واحد: ' + fmt(total / p)].join('\n') };
    },
    tests: [{ in: { bill: 300, tip: 10, people: 3 }, has: 'الإجمالي: 330' }]
  });

  t({
    slug: 'time-calculator', cat: 'utilities', name: 'حاسبة الوقت', action: 'احسب',
    desc: 'جمع وطرح مدد زمنية بالساعات والدقايق والثواني.',
    kw: 'وقت ساعات دقايق جمع طرح',
    fields: [{ k: 'a', type: 'text', label: 'المدة الأولى (hh:mm:ss)', value: '01:30:00', dir: 'ltr' }, { k: 'b', type: 'text', label: 'المدة التانية', value: '00:45:30', dir: 'ltr' },
      { k: 'op', type: 'select', label: 'العملية', options: [{ value: 'add', label: 'جمع' }, { value: 'sub', label: 'طرح' }], value: 'add' }],
    run: function (v) {
      function sec(s) {
        var p = String(s).trim().split(':').map(Number);
        if (p.some(function (n) { return !isFinite(n); })) return NaN;
        if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
        if (p.length === 2) return p[0] * 60 + p[1];
        if (p.length === 1) return p[0] * 60;
        return NaN;
      }
      var a = sec(v.a), b = sec(v.b);
      if (isNaN(a) || isNaN(b)) return { error: 'اكتب المدة بصيغة hh:mm:ss.' };
      var total = v.op === 'add' ? a + b : a - b;
      var neg = total < 0; total = Math.abs(total);
      var h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s2 = Math.round(total % 60);
      return { out: (neg ? '-' : '') + d2(h) + ':' + d2(m) + ':' + d2(s2) + '\nالمجموع بالدقايق: ' + fmt((v.op === 'add' ? a + b : a - b) / 60) };
    },
    tests: [{ in: { a: '01:30:00', b: '00:45:30', op: 'add' }, has: '02:15:30' }]
  });

  t({
    slug: 'date-difference', cat: 'utilities', name: 'فرق التواريخ', action: 'احسب',
    desc: 'الأيام والأسابيع وأيام العمل بين تاريخين.',
    kw: 'فرق تواريخ أيام عمل',
    fields: [{ k: 'from', type: 'date', label: 'من تاريخ', value: '2026-01-01' }, { k: 'to', type: 'date', label: 'إلى تاريخ', value: '2026-12-31' }],
    run: function (v) {
      var a = new Date(v.from + 'T00:00:00'), b = new Date(v.to + 'T00:00:00');
      if (isNaN(a) || isNaN(b)) return { error: 'اختار تاريخين صالحين.' };
      var days = Math.round((b - a) / 86400000);
      var work = 0, cur = new Date(a);
      var dir = days >= 0 ? 1 : -1;
      for (var i = 0; i < Math.abs(days); i++) {
        cur.setDate(cur.getDate() + dir);
        var d = cur.getDay();
        if (d !== 0 && d !== 5) work++;
      }
      return { out: ['الأيام: ' + Math.abs(days), 'الأسابيع: ' + r(Math.abs(days) / 7, 2), 'أيام العمل (من غير الجمعة والسبت): ' + work, 'الاتجاه: ' + (days >= 0 ? 'لقدام' : 'لورا')].join('\n') };
    },
    tests: [{ in: { from: '2026-01-01', to: '2026-01-08' }, has: 'الأيام: 7' }]
  });

  t({
    slug: 'average-calculator', cat: 'utilities', name: 'حاسبة المتوسط', action: 'احسب',
    desc: 'المتوسط والمجموع والعدد لأي قائمة أرقام.',
    kw: 'متوسط معدل average مجموع',
    fields: [{ k: 'input', type: 'textarea', label: 'الأرقام', value: '10 20 30', mono: true, rows: 5 }],
    run: function (v) {
      var arr = String(v.input).split(/[\s,;]+/).filter(Boolean).map(Number).filter(function (n) { return isFinite(n); });
      if (!arr.length) return { error: 'مفيش أرقام صالحة.' };
      var sum = arr.reduce(function (a, b) { return a + b; }, 0);
      return { out: ['العدد: ' + arr.length, 'المجموع: ' + fmt(sum), 'المتوسط: ' + fmt(sum / arr.length)].join('\n') };
    },
    tests: [{ in: { input: '10 20 30' }, has: 'المتوسط: 20' }]
  });

  t({
    slug: 'prime-checker', cat: 'utilities', name: 'فحص الأعداد الأولية', action: 'افحص',
    desc: 'هل الرقم أولي؟ مع التحليل لعوامله والعدد الأولي اللي بعده.',
    kw: 'عدد أولي prime تحليل عوامل',
    fields: [N('n', 'الرقم', 97, 2, 1e12)],
    run: function (v) {
      var n = Math.floor(num(v.n));
      if (!(n >= 2)) return { error: 'الرقم لازم يكون ٢ أو أكبر.' };
      var isPrime = n < 4 ? true : (function () { for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; })();
      var factors = [], m = n;
      for (var p = 2; p * p <= m; p++) { while (m % p === 0) { factors.push(p); m /= p; } }
      if (m > 1) factors.push(m);
      var next = n + 1;
      while (true) { var ok = next < 4 ? true : (function () { for (var i = 2; i * i <= next; i++) if (next % i === 0) return false; return true; })(); if (ok) break; next++; }
      return { out: [isPrime ? 'أولي ✓' : 'مش أولي ✗', 'التحليل: ' + factors.join(' × '), 'أول عدد أولي بعده: ' + next].join('\n') };
    },
    tests: [{ in: { n: 97 }, has: 'أولي ✓' }]
  });

  t({
    slug: 'gcd-lcm', cat: 'utilities', name: 'القاسم والمضاعف المشترك', action: 'احسب',
    desc: 'القاسم المشترك الأكبر والمضاعف المشترك الأصغر لأي أرقام.',
    kw: 'قاسم مشترك مضاعف gcd lcm',
    fields: [{ k: 'input', type: 'text', label: 'الأرقام (بفاصلة)', value: '12, 18, 24', dir: 'ltr' }],
    run: function (v) {
      var arr = String(v.input).split(/[\s,;]+/).filter(Boolean).map(Number).filter(function (n) { return isFinite(n) && n > 0; });
      if (!arr.length) return { error: 'محتاج أرقام صحيحة موجبة.' };
      function gcd(a, b) { while (b) { var t2 = b; b = a % b; a = t2; } return a; }
      var g1 = arr.reduce(function (a, b) { return gcd(a, b); });
      var l = arr.reduce(function (a, b) { return a / gcd(a, b) * b; });
      return { out: ['القاسم المشترك الأكبر: ' + g1, 'المضاعف المشترك الأصغر: ' + l].join('\n') };
    },
    tests: [{ in: { input: '12, 18' }, has: 'القاسم المشترك الأكبر: 6' }]
  });

  t({
    slug: 'factorial-calculator', cat: 'utilities', name: 'حاسبة المضروب', action: 'احسب',
    desc: 'مضروب أي رقم بدقة كاملة لحد ١٧٠.',
    kw: 'مضروب factorial n',
    fields: [N('n', 'الرقم', 10, 0, 170)],
    run: function (v) {
      var n = Math.floor(num(v.n));
      if (!(n >= 0)) return { error: 'الرقم لازم يكون صفر أو أكبر.' };
      var res = 1n;
      for (var i = 2n; i <= BigInt(n); i++) res *= i;
      return { out: String(res) };
    },
    tests: [{ in: { n: 5 }, out: '120' }]
  });

  t({
    slug: 'quadratic-solver', cat: 'utilities', name: 'حل المعادلة التربيعية', action: 'حل',
    desc: 'جذور ax² + bx + c الحقيقية والمركّبة.',
    kw: 'معادلة تربيعية جذور quadratic',
    fields: [N('a', 'a', 1), N('b', 'b', -3), N('c', 'c', 2)],
    run: function (v) {
      var a = num(v.a), b = num(v.b), c = num(v.c);
      if (!a) return { error: 'a لازم يكون مش صفر (وإلا المعادلة خطية: x = ' + fmt(-c / b) + ').' };
      var disc = b * b - 4 * a * c;
      if (disc > 0) return { out: ['مميز: ' + fmt(disc), 'جذرين حقيقيين:', 'x₁ = ' + fmt((-b + Math.sqrt(disc)) / (2 * a)), 'x₂ = ' + fmt((-b - Math.sqrt(disc)) / (2 * a))].join('\n') };
      if (disc === 0) return { out: 'مميز: 0\nجذر مكرر: x = ' + fmt(-b / (2 * a)) };
      var re = -b / (2 * a), im = Math.sqrt(-disc) / (2 * a);
      return { out: ['مميز: ' + fmt(disc) + ' (سالب)', 'جذرين مركّبين:', 'x₁ = ' + fmt(re) + ' + ' + fmt(im) + 'i', 'x₂ = ' + fmt(re) + ' - ' + fmt(im) + 'i'].join('\n') };
    },
    tests: [{ in: { a: 1, b: -3, c: 2 }, has: 'x₁ = 2' }]
  });

  t({
    slug: 'fraction-calculator', cat: 'utilities', name: 'حاسبة الكسور', action: 'احسب',
    desc: 'جمع وطرح وضرب وقسمة الكسور، والنتيجة مبسطة.',
    kw: 'كسر كسور جمع طرح',
    fields: [{ k: 'a', type: 'text', label: 'الكسر الأول (a/b)', value: '1/2', dir: 'ltr' }, { k: 'b', type: 'text', label: 'الكسر التاني (c/d)', value: '1/3', dir: 'ltr' },
      { k: 'op', type: 'select', label: 'العملية', options: [{ value: '+', label: 'جمع +' }, { value: '-', label: 'طرح −' }, { value: '*', label: 'ضرب ×' }, { value: '/', label: 'قسمة ÷' }], value: '+' }],
    run: function (v) {
      function fr(s) { var p = String(s).split('/').map(Number); if (p.length !== 2 || !p[0] || !p[1]) return null; return { n: p[0], d: p[1] }; }
      var x = fr(v.a), y = fr(v.b);
      if (!x || !y) return { error: 'اكتب الكسور بصيغة a/b.' };
      var n, d;
      if (v.op === '+') { n = x.n * y.d + y.n * x.d; d = x.d * y.d; }
      else if (v.op === '-') { n = x.n * y.d - y.n * x.d; d = x.d * y.d; }
      else if (v.op === '*') { n = x.n * y.n; d = x.d * y.d; }
      else { n = x.n * y.d; d = x.d * y.n; }
      function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t2 = b; b = a % b; a = t2; } return a || 1; }
      var g2 = gcd(n, d); n /= g2; d /= g2;
      if (d < 0) { n = -n; d = -d; }
      return { out: n + '/' + d + '\nكعدد عشري: ' + fmt(n / d) };
    },
    tests: [{ in: { a: '1/2', b: '1/3', op: '+' }, has: '5/6' }]
  });

  t({
    slug: 'roman-numerals', cat: 'utilities', name: 'الأرقام الرومانية', action: 'حوّل',
    desc: 'تحويل الأرقام للرومانية والعكس (١–٣٩٩٩).',
    kw: 'رومانية roman تحويل',
    fields: [{ k: 'input', type: 'text', label: 'رقم أو رقم روماني', value: '2026', dir: 'ltr' }],
    run: function (v) {
      var s = String(v.input).trim().toUpperCase();
      var map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      if (/^\d+$/.test(s)) {
        var n = Number(s);
        if (n < 1 || n > 3999) return { error: 'المدى من ١ لـ٣٩٩٩.' };
        var out = '';
        map.forEach(function (p) { while (n >= p[0]) { out += p[1]; n -= p[0]; } });
        return { out: out };
      }
      if (!/^[IVXLCDM]+$/.test(s)) return { error: 'مش رقم روماني صالح.' };
      var vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, total = 0;
      for (var i = 0; i < s.length; i++) {
        var cur = vals[s[i]], nxt = vals[s[i + 1]] || 0;
        total += cur < nxt ? -cur : cur;
      }
      return { out: String(total) };
    },
    tests: [{ in: { input: '2026' }, out: 'MMXXVI' }, { in: { input: 'MMXXVI' }, out: '2026' }]
  });

  t({
    slug: 'age-calculator', cat: 'utilities', name: 'حاسبة العمر', action: 'احسب',
    desc: 'العمر بالسنين والشهور والأيام، والعدّاد لعيد الميلاد الجاي.',
    kw: 'عمر سنين ميلاد age',
    fields: [{ k: 'birth', type: 'date', label: 'تاريخ الميلاد', value: '2003-12-17' }, { k: 'on', type: 'date', label: 'احسب عند تاريخ', value: '' }],
    run: function (v) {
      var b = new Date(v.birth + 'T00:00:00');
      if (isNaN(b)) return { error: 'اختار تاريخ ميلاد صالح.' };
      var now = v.on ? new Date(v.on + 'T00:00:00') : new Date();
      if (isNaN(now)) return { error: 'تاريخ الحساب غير صالح.' };
      if (now < b) return { error: 'تاريخ الحساب قبل الميلاد.' };
      var y = now.getFullYear() - b.getFullYear();
      var m = now.getMonth() - b.getMonth();
      var d = now.getDate() - b.getDate();
      if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
      if (m < 0) { y--; m += 12; }
      var next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
      if (next < now) next = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate());
      var toNext = Math.ceil((next - now) / 86400000);
      return { out: [
        tr('ui.age_result', { y: y, m: m, d: d }, 'العمر: ' + y + ' سنة و' + m + ' شهر و' + d + ' يوم'),
        tr('ui.age_total_days', { n: Math.floor((now - b) / 86400000) }, 'إجمالي الأيام: ' + Math.floor((now - b) / 86400000)),
        tr('ui.age_next_birthday', { n: toNext, d: isoDate(next) }, 'عيد الميلاد الجاي بعد ' + toNext + ' يوم (' + isoDate(next) + ')')
      ].join('\n') };
    },
    tests: [{ in: { birth: '2000-01-01', on: '2020-01-01' }, has: 'العمر: 20 سنة' }]
  });

  t({
    slug: 'add-days', cat: 'utilities', name: 'إضافة أيام لتاريخ', action: 'احسب',
    desc: 'التاريخ اللي قبل أو بعد تاريخ معيّن بعدد أيام.',
    kw: 'اضافة ايام تاريخ حساب',
    fields: [{ k: 'date', type: 'date', label: 'التاريخ', value: '2026-12-08' }, N('days', 'عدد الأيام (سالب للخلف)', 30)],
    run: function (v) {
      var d = new Date(v.date + 'T00:00:00');
      if (isNaN(d)) return { error: 'اختار تاريخ صالح.' };
      var n = Math.floor(num(v.days) || 0);
      var out = new Date(d.getTime() + n * 86400000);
      var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      return { out: isoDate(out) + ' (' + days[out.getDay()] + ')' };
    },
    tests: [{ in: { date: '2026-01-01', days: 1 }, has: '2026-01-02' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/utilities.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
