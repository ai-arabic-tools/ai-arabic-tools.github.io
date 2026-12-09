/* الدفعة التانية — حسابات وأدوات مساعدة — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var N = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  function r(x, d) { d = d === undefined ? 4 : d; var f = Math.pow(10, d); return Math.round(x * f) / f; }
  function fmt(x) { if (!isFinite(x)) return '—'; return Math.abs(x) >= 1e15 ? x.toExponential(4) : String(r(x, 6)); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
  function d2(n) { return n < 10 ? '0' + n : String(n); }

  t({
    slug: 'simple-interest', cat: 'utilities', name: 'الفايدة البسيطة', action: 'احسب',
    desc: 'الفايدة والمبلغ النهائي على مبلغ من غير تراكم.',
    kw: 'فايدة بسيطة interest قرض',
    fields: [N('p', 'المبلغ', 10000), N('rate', 'الفايدة السنوية %', 10), N('years', 'المدة بالسنين', 3)],
    run: function (v) {
      var p = num(v.p), rt = num(v.rate), y = num(v.years);
      if (!(p > 0) || !(y >= 0)) return { error: 'المبلغ لازم أكبر من صفر والمدة صفر أو أكتر.' };
      var i = p * rt / 100 * y;
      return { out: ['الفايدة: ' + fmt(i), 'المبلغ النهائي: ' + fmt(p + i), 'الفايدة السنوية: ' + fmt(p * rt / 100)].join('\n') };
    },
    tests: [{ in: { p: 1000, rate: 10, years: 2 }, has: 'الفايدة: 200' }]
  });

  t({
    slug: 'rule-of-72', cat: 'utilities', name: 'قاعدة ٧٢', action: 'احسب',
    desc: 'كام سنة عشان الاستثمار يتضاعف بمعدل نمو معيّن.',
    kw: 'قاعدة 72 تضاعف استثمار',
    fields: [N('rate', 'معدل النمو السنوي %', 8)],
    run: function (v) {
      var rt = num(v.rate);
      if (!(rt > 0)) return { error: 'المعدل لازم يكون أكبر من صفر.' };
      return { out: ['ب قاعدة ٧٢: ' + r(72 / rt, 2) + ' سنة', 'الحساب الدقيق: ' + r(Math.log(2) / Math.log(1 + rt / 100), 2) + ' سنة'].join('\n') };
    },
    tests: [{ in: { rate: 8 }, has: '9 سنة' }]
  });

  t({
    slug: 'vat-calculator', cat: 'utilities', name: 'حاسبة الضريبة', action: 'احسب',
    desc: 'تضيف أو تشيل ضريبة القيمة المضافة من مبلغ.',
    kw: 'ضريبة vat قيمة مضافة',
    fields: [N('amount', 'المبلغ', 1000), N('rate', 'النسبة %', 14), { k: 'mode', type: 'select', label: 'المبلغ ده', options: [{ value: 'ex', label: 'قبل الضريبة' }, { value: 'inc', label: 'شامل الضريبة' }], value: 'ex' }],
    run: function (v) {
      var a = num(v.amount), rt = num(v.rate);
      if (!(a >= 0)) return { error: 'المبلغ لازم صفر أو أكبر.' };
      var net, tax, gross;
      if (v.mode === 'ex') { net = a; tax = a * rt / 100; gross = a + tax; }
      else { gross = a; net = a / (1 + rt / 100); tax = gross - net; }
      return { out: ['قبل الضريبة: ' + fmt(net), 'الضريبة (' + rt + '%): ' + fmt(tax), 'الإجمالي: ' + fmt(gross)].join('\n') };
    },
    tests: [{ in: { amount: 1000, rate: 14, mode: 'ex' }, has: 'الإجمالي: 1140' }]
  });

  t({
    slug: 'unit-price', cat: 'utilities', name: 'مقارنة سعر الوحدة', action: 'قارن',
    desc: 'أنهي عرض أوفر: سعر الجرام أو المليلتر أو القطعة.',
    kw: 'سعر وحدة مقارنة اوفر',
    fields: [N('p1', 'سعر الأول', 30), N('q1', 'كمية الأول', 500), N('p2', 'سعر التاني', 45), N('q2', 'كمية التانية', 900)],
    run: function (v) {
      var p1 = num(v.p1), q1 = num(v.q1), p2 = num(v.p2), q2 = num(v.q2);
      if (!(q1 > 0) || !(q2 > 0)) return { error: 'الكميات لازم تكون أكبر من صفر.' };
      var u1 = p1 / q1, u2 = p2 / q2;
      var winner = u1 === u2 ? 'الاتنين زي بعض' : (u1 < u2 ? 'الأول أوفر' : 'التاني أوفر');
      var diff = Math.abs(u1 - u2) / Math.max(u1, u2) * 100;
      return { out: ['سعر الوحدة للأول: ' + r(u1, 6), 'سعر الوحدة للتاني: ' + r(u2, 6), winner + ' بفرق ' + r(diff, 1) + '%'].join('\n') };
    },
    tests: [{ in: { p1: 30, q1: 500, p2: 45, q2: 900 }, has: 'التاني أوفر' }]
  });

  t({
    slug: 'weighted-average', cat: 'utilities', name: 'المتوسط المرجّح', action: 'احسب',
    desc: 'متوسط فيه لكل قيمة وزنها.',
    kw: 'متوسط مرجح اوزان',
    fields: [{ k: 'values', type: 'text', label: 'القيم (بفاصلة)', value: '90, 80, 70', dir: 'ltr' }, { k: 'weights', type: 'text', label: 'الأوزان (بفاصلة)', value: '0.5, 0.3, 0.2', dir: 'ltr' }],
    run: function (v) {
      var vals = String(v.values).split(/[\s,;]+/).filter(Boolean).map(Number);
      var ws = String(v.weights).split(/[\s,;]+/).filter(Boolean).map(Number);
      if (vals.length !== ws.length) return { error: 'عدد القيم لازم يساوي عدد الأوزان.' };
      if (!vals.length) return { error: 'مفيش قيم.' };
      var sumW = ws.reduce(function (a, b) { return a + b; }, 0);
      if (!sumW) return { error: 'مجموع الأوزان صفر.' };
      var sum = vals.reduce(function (a, b, i) { return a + b * ws[i]; }, 0);
      return { out: 'المتوسط المرجّح: ' + r(sum / sumW, 4) };
    },
    tests: [{ in: { values: '90, 80', weights: '0.5, 0.5' }, out: 'المتوسط المرجّح: 85' }]
  });

  t({
    slug: 'exponent-calculator', cat: 'utilities', name: 'الأسس والجذور', action: 'احسب',
    desc: 'الأس والقيمة المطلقة والجذر النوني لأي رقم.',
    kw: 'اس جذر قوة exponent',
    fields: [N('base', 'الأساس', 2), N('exp', 'الأس', 10)],
    run: function (v) {
      var b = num(v.base), e = num(v.exp);
      if (!isFinite(b) || !isFinite(e)) return { error: 'اكتب رقمين صالحين.' };
      var out = ['القوة: ' + fmt(Math.pow(b, e))];
      if (b >= 0) out.push('الجذر التربيعي: ' + fmt(Math.sqrt(b)), 'الجذر النوني (1/الأس): ' + fmt(Math.pow(b, 1 / e)));
      out.push('القيمة المطلقة: ' + fmt(Math.abs(b)));
      return { out: out.join('\n') };
    },
    tests: [{ in: { base: 2, exp: 10 }, has: 'القوة: 1024' }]
  });

  t({
    slug: 'logarithm-calculator', cat: 'utilities', name: 'اللوغاريتمات', action: 'احسب',
    desc: 'لوغاريتم بأي أساس وln وlog₂.',
    kw: 'لوغاريتم log ln',
    fields: [N('x', 'الرقم', 100), N('base', 'الأساس', 10)],
    run: function (v) {
      var x = num(v.x), b = num(v.base);
      if (!(x > 0)) return { error: 'الرقم لازم أكبر من صفر.' };
      if (!(b > 0) || b === 1) return { error: 'الأساس لازم أكبر من صفر ومش ١.' };
      return { out: ['log' + b + '(' + x + ') = ' + fmt(Math.log(x) / Math.log(b)), 'ln = ' + fmt(Math.log(x)), 'log2 = ' + fmt(Math.log2(x)), 'log10 = ' + fmt(Math.log10(x))].join('\n') };
    },
    tests: [{ in: { x: 100, base: 10 }, has: 'log10(100) = 2' }]
  });

  t({
    slug: 'modulo-calculator', cat: 'utilities', name: 'حاسبة باقي القسمة', action: 'احسب',
    desc: 'باقي القسمة (mod) مقابل الباقي الحسابي وخارج القسمة.',
    kw: 'باقي قسمة modulo mod',
    fields: [N('a', 'المقسوم', 17), N('b', 'المقسوم عليه', 5)],
    run: function (v) {
      var a = num(v.a), b = num(v.b);
      if (!b) return { error: 'المقسوم عليه مش صفر.' };
      return { out: ['mod: ' + (a % b), 'الباقي الحسابي: ' + (a - Math.trunc(a / b) * b), 'خارج القسمة: ' + Math.trunc(a / b)].join('\n') };
    },
    tests: [{ in: { a: 17, b: 5 }, has: 'mod: 2' }]
  });

  t({
    slug: 'split-bill', cat: 'utilities',name: 'تقسيم الفاتورة على الأشخاص', action: 'احسب',
    desc: 'يقسّم الفاتورة على عدد الأشخاص مع البقشيش.',
    kw: 'تقسيم فاتورة حساب',
    fields: [N('total', 'الإجمالي', 450), N('people', 'عدد الأشخاص', 4), N('tip', 'بقشيش %', 10)],
    run: function (v) {
      var total = num(v.total), p = Math.max(1, Math.floor(num(v.people) || 1)), tip = num(v.tip) || 0;
      var grand = total * (1 + tip / 100);
      return { out: ['الإجمالي بعد البقشيش: ' + fmt(grand), 'نصيب كل واحد: ' + fmt(grand / p)].join('\n') };
    },
    tests: [{ in: { total: 400, people: 4, tip: 10 }, has: 'نصيب كل واحد: 110' }]
  });

  t({
    slug: 'proportion-calculator', cat: 'utilities',name: 'حل التناسب والنسب', action: 'احسب',
    desc: 'يحل a : b = c : x ويبسّط النسبة.',
    kw: 'تناسب نسبة حل',
    fields: [N('a', 'a', 3), N('b', 'b', 4), N('c', 'c', 15)],
    run: function (v) {
      var a = num(v.a), b = num(v.b), c = num(v.c);
      if (!a) return { error: 'a لازم يكون مش صفر.' };
      return { out: 'x = ' + fmt(c * b / a) + '\nالنسبة: ' + a + ' : ' + b };
    },
    tests: [{ in: { a: 3, b: 4, c: 15 }, has: 'x = 20' }]
  });

  t({
    slug: 'week-number', cat: 'utilities', name: 'رقم الأسبوع', action: 'احسب',
    desc: 'رقم الأسبوع ISO ويوم السنة ونطاق أيام الأسبوع.',
    kw: 'اسبوع iso رقم يوم السنة',
    fields: [{ k: 'date', type: 'date', label: 'التاريخ', value: '2026-12-08' }],
    run: function (v) {
      var d = new Date(v.date + 'T00:00:00');
      if (isNaN(d)) return { error: 'اختار تاريخ صالح.' };
      var tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      var day = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
      var yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      var week = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
      var startOfYear = new Date(d.getFullYear(), 0, 1);
      var doy = Math.floor((d - startOfYear) / 86400000) + 1;
      var monday = new Date(d); monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      var sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
      function iso(x) { return x.getFullYear() + '-' + d2(x.getMonth() + 1) + '-' + d2(x.getDate()); }
      return { out: ['رقم الأسبوع: ' + week + ' (سنة ' + tmp.getUTCFullYear() + ')', 'يوم السنة: ' + doy, 'الأسبوع من ' + iso(monday) + ' لـ' + iso(sunday)].join('\n') };
    },
    tests: [{ in: { date: '2026-01-01' }, has: 'رقم الأسبوع: 1' }]
  });

  t({
    slug: 'iso-8601-formatter', cat: 'utilities', name: 'تنسيق ISO 8601', action: 'حوّل',
    desc: 'يحوّل تاريخ لأشهر الصيغ: ISO وRFC وUnix والمحلي.',
    kw: 'iso 8601 تاريخ صيغة rfc',
    fields: [{ k: 'date', type: 'text', label: 'التاريخ (YYYY-MM-DD أو كامل)', value: '2026-12-08', dir: 'ltr' }],
    run: function (v) {
      var d = new Date(String(v.date).length <= 10 ? v.date + 'T00:00:00' : v.date);
      if (isNaN(d)) return { error: 'مش قادر أقرا التاريخ.' };
      return { out: ['ISO 8601: ' + d.toISOString(), 'RFC 2822: ' + d.toUTCString(), 'Unix (ثواني): ' + Math.floor(d.getTime() / 1000), 'محلي: ' + d.toLocaleString('ar-EG'), 'التاريخ فقط: ' + d.getFullYear() + '-' + d2(d.getMonth() + 1) + '-' + d2(d.getDate())].join('\n') };
    },
    tests: [{ in: { date: '2026-12-08' }, has: 'التاريخ فقط: 2026-12-08' }]
  });

  t({
    slug: 'relative-time', cat: 'utilities', name: 'الوقت النسبي', action: 'احسب',
    desc: 'يقول «من ٣ أيام» أو «بعد ساعتين» لأي تاريخ.',
    kw: 'منذ وقت نسبي ago',
    fields: [{ k: 'date', type: 'text', label: 'التاريخ', value: '2026-12-01', dir: 'ltr' }],
    run: function (v) {
      var d = new Date(String(v.date).length <= 10 ? v.date + 'T00:00:00' : v.date);
      if (isNaN(d)) return { error: 'مش قادر أقرا التاريخ.' };
      var en = document.documentElement.lang === 'en';
      var diff = (d - new Date()) / 1000, future = diff > 0, a = Math.abs(diff);
      var units = [[60, 'ثانية', 'second'], [60, 'دقيقة', 'minute'], [24, 'ساعة', 'hour'], [7, 'يوم', 'day'], [4.345, 'أسبوع', 'week'], [12, 'شهر', 'month'], [Infinity, 'سنة', 'year']];
      var val = a, label = 'ثانية', unit = 'second';
      for (var i = 0; i < units.length; i++) {
        if (val < units[i][0]) { label = units[i][1]; unit = units[i][2]; break; }
        val = val / units[i][0];
        label = units[i + 1] ? units[i + 1][1] : 'سنة';
        unit = units[i + 1] ? units[i + 1][2] : 'year';
      }
      var n = Math.round(val);
      if (en) return { out: (future ? 'in ' : '') + n + ' ' + unit + (n === 1 ? '' : 's') + (future ? '' : ' ago'), msg: d.toLocaleString('en-US') };
      return { out: (future ? 'بعد ' : 'من ') + n + ' ' + label, msg: d.toLocaleString('ar-EG') };
    },
    tests: [{ in: { date: '2026-12-01' }, has: 'من' }]
  });

  t({
    slug: 'duration-calculator', cat: 'utilities', name: 'جمع المدد', action: 'احسب',
    desc: 'يجمع مدد زي 1h 30m + 2:20:00 ويحوّلها لثواني وISO 8601.',
    kw: 'مدة جمع ساعات',
    fields: [{ k: 'input', type: 'textarea', label: 'المدد (سطر لكل مدة)', value: '1h 30m\n2:20:00\n45m', mono: true, rows: 5 }],
    run: function (v) {
      function sec(line) {
        line = String(line).trim();
        var h = 0, m = 0, s = 0, m1;
        if ((m1 = line.match(/(\d+)\s*h/i))) h = Number(m1[1]);
        if ((m1 = line.match(/(\d+)\s*m(?!s)/i))) m = Number(m1[1]);
        if ((m1 = line.match(/(\d+)\s*s/i))) s = Number(m1[1]);
        if (h || m || s) return h * 3600 + m * 60 + s;
        var p = line.split(':').map(Number);
        if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
        if (p.length === 2) return p[0] * 60 + p[1];
        return Number(line) || 0;
      }
      var total = String(v.input).split('\n').filter(function (l) { return l.trim(); }).reduce(function (a, l) { return a + sec(l); }, 0);
      var h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = Math.round(total % 60);
      return { out: [d2(h) + ':' + d2(m) + ':' + d2(s), 'إجمالي الثواني: ' + total, 'ISO 8601: PT' + h + 'H' + m + 'M' + s + 'S'].join('\n') };
    },
    tests: [{ in: { input: '1h 30m\n2:20:00' }, has: '03:50:00' }]
  });

  t({
    slug: 'working-days', cat: 'utilities', name: 'أيام العمل', action: 'احسب',
    desc: 'عدد أيام العمل بين تاريخين من غير الجمعة والسبت.',
    kw: 'ايام عمل business days',
    fields: [{ k: 'from', type: 'date', label: 'من', value: '2026-12-01' }, { k: 'to', type: 'date', label: 'إلى', value: '2026-12-31' }],
    run: function (v) {
      var a = new Date(v.from + 'T00:00:00'), b = new Date(v.to + 'T00:00:00');
      if (isNaN(a) || isNaN(b)) return { error: 'اختار تاريخين صالحين.' };
      var dir = b >= a ? 1 : -1, count = 0, cur = new Date(a);
      while ((dir > 0 && cur < b) || (dir < 0 && cur > b)) {
        cur.setDate(cur.getDate() + dir);
        var d = cur.getDay();
        if (d !== 5 && d !== 6) count++;
      }
      return { out: 'أيام العمل: ' + count + '\nإجمالي الأيام: ' + Math.abs(Math.round((b - a) / 86400000)) };
    },
    tests: [{ in: { from: '2026-12-01', to: '2026-12-08' }, has: 'أيام العمل: 5' }]
  });

  t({
    slug: 'random-number', cat: 'utilities', name: 'أرقام عشوائية', action: 'ولّد',
    desc: 'أرقام عشوائية آمنة في مدى تختاره، مع خيار عدم التكرار.',
    kw: 'عشوائي ارقام random',
    fields: [N('min', 'أصغر رقم', 1), N('max', 'أكبر رقم', 100), N('count', 'العدد', 5, 1, 1000), { k: 'unique', type: 'checkbox', label: 'من غير تكرار', value: true }, { k: 'sort', type: 'checkbox', label: 'رتّبهم', value: false }],
    run: function (v) {
      var min = Math.floor(num(v.min)), max = Math.floor(num(v.max)), n = Math.max(1, Math.min(1000, Math.floor(num(v.count) || 1)));
      if (max < min) return { error: 'أكبر رقم لازم يكون أكبر من أصغر رقم.' };
      var span = max - min + 1;
      if (v.unique && n > span) return { error: 'المدى أصغر من عدد الأرقام المطلوبة.' };
      function rnd() {
        var out = new Uint32Array(1);
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(out); else out[0] = Math.floor(Math.random() * 4294967296);
        return out[0] / 4294967296;
      }
      var res = [], seen = {};
      while (res.length < n) {
        var x = min + Math.floor(rnd() * span);
        if (v.unique) { if (seen[x]) continue; seen[x] = 1; }
        res.push(x);
      }
      if (v.sort) res.sort(function (a, b) { return a - b; });
      return { out: res.join('\n'), msg: n + ' رقم.' };
    },
    tests: [{ in: { min: 1, max: 2, count: 2, unique: true, sort: false }, has: '1' }]
  });

  t({
    slug: 'random-color', cat: 'utilities', name: 'ألوان عشوائية', action: 'ولّد',
    desc: 'ألوان عشوائية بصيغ HEX وRGB وHSL.',
    kw: 'لون عشوائي hex rgb',
    fields: [N('count', 'عدد الألوان', 5, 1, 50)],
    run: function (v) {
      var n = Math.max(1, Math.min(50, Math.floor(num(v.count) || 1))), out = [];
      for (var i = 0; i < n; i++) {
        var R = Math.floor(Math.random() * 256), G = Math.floor(Math.random() * 256), B = Math.floor(Math.random() * 256);
        var hex = '#' + [R, G, B].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
        var rn = R / 255, gn = G / 255, bn = B / 255;
        var mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn), l = (mx + mn) / 2, h = 0, s = 0;
        if (mx !== mn) { var dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn); h = mx === rn ? ((gn - bn) / dd + (gn < bn ? 6 : 0)) : mx === gn ? ((bn - rn) / dd + 2) : ((rn - gn) / dd + 4); h *= 60; }
        out.push(hex + '  rgb(' + R + ', ' + G + ', ' + B + ')  hsl(' + Math.round(h) + ', ' + Math.round(s * 100) + '%, ' + Math.round(l * 100) + '%)');
      }
      return { out: out.join('\n'), msg: n + ' لون.' };
    },
    tests: [{ in: { count: 2 }, has: 'rgb(' }]
  });

  t({
    slug: 'random-picker', cat: 'utilities', name: 'اختيار عشوائي', action: 'اختار',
    desc: 'يسحب اسم أو أكتر من قائمة، مع خيار الترتيب العشوائي الكامل.',
    kw: 'سحب اختيار عشوائي قرعة',
    fields: [{ k: 'input', type: 'textarea', label: 'العناصر (سطر لكل واحد)', value: 'أحمد\nمنى\nسارة\nعمر', mono: true, rows: 6 }, N('count', 'كام واحد تسحب', 1, 1, 100), { k: 'shuffle', type: 'checkbox', label: 'رتّب القايمة كلها عشوائي', value: false }],
    run: function (v) {
      var arr = String(v.input).split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!arr.length) return { error: 'اكتب عناصر الأول.' };
      for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; }
      if (v.shuffle) return { out: arr.join('\n'), msg: arr.length + ' عنصر.' };
      var n = Math.max(1, Math.min(arr.length, Math.floor(num(v.count) || 1)));
      return { out: arr.slice(0, n).join('\n'), msg: 'اتسحب ' + n + ' من ' + arr.length + '.' };
    },
    tests: [{ in: { input: 'a\nb', count: 2, shuffle: false }, has: 'a' }]
  });

  t({
    slug: 'dice-roller', cat: 'utilities', name: 'رمي النرد والعملة', action: 'ارمِ',
    desc: 'ارمِ أي نرد من d4 لـd100 أو اقلب عملة.',
    kw: 'نرد زهر عملة عشوائي',
    fields: [{ k: 'kind', type: 'select', label: 'النوع', options: [{ value: 'd4', label: 'd4' }, { value: 'd6', label: 'd6' }, { value: 'd8', label: 'd8' }, { value: 'd10', label: 'd10' }, { value: 'd12', label: 'd12' }, { value: 'd20', label: 'd20' }, { value: 'd100', label: 'd100' }, { value: 'coin', label: 'عملة' }], value: 'd6' },
      N('count', 'عدد الرميات', 3, 1, 100)],
    run: function (v) {
      var n = Math.max(1, Math.min(100, Math.floor(num(v.count) || 1))), out = [];
      if (v.kind === 'coin') { for (var i = 0; i < n; i++) out.push(Math.random() < 0.5 ? 'صورة' : 'كتابة'); return { out: out.join(', '), msg: n + ' قلبة.' }; }
      var sides = Number(String(v.kind).replace('d', ''));
      var total = 0;
      for (var j = 0; j < n; j++) { var x = 1 + Math.floor(Math.random() * sides); total += x; out.push(x); }
      return { out: out.join(', ') + '\nالمجموع: ' + total, msg: n + ' رمية على d' + sides + '.' };
    },
    tests: [{ in: { kind: 'd6', count: 3 }, has: 'المجموع:' }]
  });

  t({
    slug: 'number-to-words', cat: 'utilities', name: 'الأرقام بالحروف', action: 'اكتب',
    desc: 'يكتب أي رقم بالعربي حروف (وحتى الملايين).',
    kw: 'ارقام حروف تفقيط كتابة',
    fields: [N('n', 'الرقم', 1234, 0, 999999999)],
    run: function (v) {
      var n = Math.floor(num(v.n));
      if (!(n >= 0)) return { error: 'الرقم لازم صفر أو أكبر.' };
      var ones = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة', 'حداشر', 'اتناشر', 'تلاتاشر', 'أربعتاشر', 'خمستاشر', 'ستاشر', 'سبعتاشر', 'تمنتاشر', 'تسعتاشر'];
      var tens = ['', '', 'عشرين', 'تلاتين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
      var hunds = ['', 'مية', 'ميتين', 'تلتمية', 'أربعمية', 'خمسمية', 'ستمية', 'سبعمية', 'تمنممية', 'تسعمية'];
      function under1000(x) {
        var parts = [];
        var h = Math.floor(x / 100), rest = x % 100;
        if (h) parts.push(hunds[h]);
        if (rest < 20) { if (rest) parts.push(ones[rest]); }
        else { var t2 = Math.floor(rest / 10), o = rest % 10; parts.push(o ? ones[o] + ' و' + tens[t2] : tens[t2]); }
        return parts.join(' و');
      }
      function chunk(x) { return x < 1000 ? under1000(x) : ''; }
      var out = [];
      var millions = Math.floor(n / 1000000), thousands = Math.floor((n % 1000000) / 1000), rest = n % 1000;
      if (millions) out.push(chunk(millions) + (millions === 1 ? ' مليون' : millions === 2 ? ' مليونين' : ' مليون'));
      if (thousands) out.push(chunk(thousands) + (thousands === 1 ? ' ألف' : thousands === 2 ? ' ألفين' : ' ألف'));
      if (rest) out.push(chunk(rest));
      return { out: out.join(' و') || 'صفر' };
    },
    tests: [{ in: { n: 1234 }, has: 'ألف' }]
  });

  t({
    slug: 'bmi-calculator', cat: 'utilities',name: 'حاسبة كتلة الجسم BMI', action: 'احسب',
    desc: 'مؤشر كتلة الجسم والمدى الصحي لوزنك.',
    kw: 'bmi وزن طول كتلة',
    fields: [N('kg', 'الوزن (كجم)', 70), N('cm', 'الطول (سم)', 175)],
    run: function (v) {
      var kg = num(v.kg), cm = num(v.cm);
      if (!(kg > 0) || !(cm > 0)) return { error: 'الوزن والطول لازم يكونوا أكبر من صفر.' };
      var m = cm / 100, bmi = kg / (m * m);
      var label = bmi < 18.5 ? 'نقص في الوزن' : bmi < 25 ? 'وزن صحي' : bmi < 30 ? 'زيادة في الوزن' : 'سمنة';
      var low = 18.5 * m * m, high = 24.9 * m * m;
      return { out: ['BMI: ' + r(bmi, 1), 'التصنيف: ' + label, 'المدى الصحي: ' + r(low, 1) + ' – ' + r(high, 1) + ' كجم'].join('\n') };
    },
    tests: [{ in: { kg: 70, cm: 175 }, has: 'BMI: 22.9' }]
  });

  t({
    slug: 'dpi-calculator', cat: 'utilities', name: 'DPI ومقاس الطباعة', action: 'احسب',
    desc: 'يحوّل البكسل لبوصات وسنتيمترات حسب الـDPI.',
    kw: 'dpi طباعة بكسل بوصة',
    fields: [N('w', 'العرض (بكسل)', 3000), N('h', 'الارتفاع (بكسل)', 2000), N('dpi', 'الدقة (DPI)', 300, 1)],
    run: function (v) {
      var w = num(v.w), h = num(v.h), dpi = num(v.dpi);
      if (!(dpi > 0)) return { error: 'الدقة لازم أكبر من صفر.' };
      return { out: ['بالبوصة: ' + r(w / dpi, 2) + ' × ' + r(h / dpi, 2) + ' in', 'بالسنتيمتر: ' + r(w / dpi * 2.54, 1) + ' × ' + r(h / dpi * 2.54, 1) + ' cm', 'ميغابكسل: ' + r(w * h / 1e6, 1)].join('\n') };
    },
    tests: [{ in: { w: 3000, h: 2000, dpi: 300 }, has: '10 × 6.67 in' }]
  });

  t({
    slug: 'resolution-calculator', cat: 'utilities', name: 'حاسبة الدقة', action: 'احسب',
    desc: 'ميغابكسل ونسبة الأبعاد وكثافة البكسل.',
    kw: 'دقة ميغابكسل نسبة ابعاد',
    fields: [N('w', 'العرض', 1920), N('h', 'الارتفاع', 1080), N('inches', 'المقاس (بوصة، اختياري)', 24, 0)],
    run: function (v) {
      var w = num(v.w), h = num(v.h), inch = num(v.inches);
      if (!(w > 0) || !(h > 0)) return { error: 'العرض والارتفاع لازم يكونوا أكبر من صفر.' };
      var gcd = (function f(a, b) { return b ? f(b, a % b) : a; })(Math.round(w), Math.round(h));
      var out = ['ميغابكسل: ' + r(w * h / 1e6, 2), 'النسبة: ' + (w / gcd) + ':' + (h / gcd)];
      if (inch > 0) { var diag = Math.sqrt(w * w + h * h) / inch; out.push('كثافة البكسل: ' + r(diag, 0) + ' PPI'); }
      return { out: out.join('\n') };
    },
    tests: [{ in: { w: 1920, h: 1080, inches: 24 }, has: 'النسبة: 16:9' }]
  });

  t({
    slug: 'fuel-cost-calculator', cat: 'utilities',name: 'تكلفة بنزين الرحلة', action: 'احسب',
    desc: 'تكلفة وقود الرحلة من المسافة والاستهلاك والسعر.',
    kw: 'بنزين وقود رحلة تكلفة',
    fields: [N('km', 'المسافة (كم)', 300), N('per100', 'الاستهلاك (لتر/١٠٠كم)', 8), N('price', 'سعر اللتر', 13)],
    run: function (v) {
      var km = num(v.km), cons = num(v.per100), price = num(v.price);
      if (!(km >= 0) || !(cons >= 0)) return { error: 'المسافة والاستهلاك لازم يكونوا صفر أو أكبر.' };
      var liters = km * cons / 100;
      return { out: ['الوقود المطلوب: ' + r(liters, 2) + ' لتر', 'التكلفة: ' + r(liters * price, 2), 'التكلفة لكل كيلومتر: ' + r(liters * price / (km || 1), 2)].join('\n') };
    },
    tests: [{ in: { km: 100, per100: 8, price: 10 }, has: 'التكلفة: 80' }]
  });

  t({
    slug: 'pace-calculator', cat: 'utilities', name: 'سرعة الجري', action: 'احسب',
    desc: 'السرعة والإيقاع المتوقع لمسافة ووقت.',
    kw: 'جري سرعة ايقاع ماراثون',
    fields: [N('km', 'المسافة (كم)', 5), N('minutes', 'الوقت (دقايق)', 30)],
    run: function (v) {
      var km = num(v.km), mins = num(v.minutes);
      if (!(km > 0) || !(mins > 0)) return { error: 'المسافة والوقت لازم يكونوا أكبر من صفر.' };
      var pace = mins / km, speed = km / (mins / 60);
      function fmtPace(p) { var m = Math.floor(p), s = Math.round((p - m) * 60); return m + ':' + d2(s); }
      return { out: ['السرعة: ' + r(speed, 2) + ' كم/س', 'الإيقاع: ' + fmtPace(pace) + ' دقيقة/كم', 'توقع ١٠كم: ' + fmtPace(pace * 10), 'توقع نصف ماراثون: ' + fmtPace(pace * 21.0975), 'توقع ماراثون: ' + fmtPace(pace * 42.195)].join('\n') };
    },
    tests: [{ in: { km: 5, minutes: 30 }, has: 'الإيقاع: 6:00' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/util2.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
