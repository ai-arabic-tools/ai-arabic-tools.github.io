/* دفعة ١٣: بيانات + حسابات (٢٠ أداة) */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  function F(k, label, val) { return { k: k, type: 'text', label: label, value: val || '' }; }
  function A(k, label, val, rows) { return { k: k, type: 'textarea', label: label, value: val || '', rows: rows || 5 }; }
  function N(k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; }
  function S(k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; }
  function lines(s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); }
  function rows(s) { return lines(s).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); }); }
  function round(x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; }
  function head(txt, col) {
    var r = rows(txt); if (r.length < 2) return { err: 'محتاج عناوين وصف بيانات.' };
    var h = r[0].map(function (x) { return x.trim(); }), i = h.indexOf(String(col || '').trim());
    if (i < 0) return { err: 'العمود "' + col + '" مش موجود.' };
    return { r: r, i: i, h: h };
  }

  /* ---------- data ---------- */
  t({
    slug: 'csv-column-sum', cat: 'data',name: 'مجموع ومتوسط عمود CSV', action: 'احسب',
    desc: 'يجمع القيم الرقمية في عمود CSV ويطلع المتوسط.',
    kw: 'csv مجموع عمود جمع متوسط',
    fields: [A('text', 'CSV', 'v\n1\n2\n3', 7), F('col', 'اسم العمود', 'v')],
    run: function (v) {
      var p = head(v.text, v.col); if (p.err) return { error: p.err };
      var nums = p.r.slice(1).map(function (x) { return parseFloat(x[p.i]); }).filter(function (x) { return !isNaN(x); });
      if (!nums.length) return { error: 'مفيش أرقام في العمود.' };
      var sum = nums.reduce(function (a, b) { return a + b; }, 0);
      return { out: 'المجموع: ' + round(sum) + '\nالمتوسط: ' + round(sum / nums.length) + '\nعدد الصفوف الرقمية: ' + nums.length };
    },
    tests: [{ in: { text: 'v\n1\n2', col: 'v' }, has: 'المجموع: 3' }]
  });
  t({
    slug: 'csv-column-min-max', cat: 'data', name: 'أقل وأكبر قيمة', action: 'احسب',
    desc: 'يطلع أقل وأكبر قيمة في عمود رقمي.',
    kw: 'csv اقل اكبر قيمة عمود',
    fields: [A('text', 'CSV', 'v\n4\n1\n9', 7), F('col', 'اسم العمود', 'v')],
    run: function (v) {
      var p = head(v.text, v.col); if (p.err) return { error: p.err };
      var nums = p.r.slice(1).map(function (x) { return parseFloat(x[p.i]); }).filter(function (x) { return !isNaN(x); });
      if (!nums.length) return { error: 'مفيش أرقام.' };
      return { out: 'أقل قيمة: ' + Math.min.apply(null, nums) + '\nأكبر قيمة: ' + Math.max.apply(null, nums) + '\nالمدى: ' + round(Math.max.apply(null, nums) - Math.min.apply(null, nums)) };
    },
    tests: [{ in: { text: 'v\n4\n1\n9', col: 'v' }, has: 'أكبر قيمة: 9' }]
  });
  t({
    slug: 'csv-to-json-map', cat: 'data', name: 'CSV ← كائن مفاتيح', action: 'حوّل',
    desc: 'يحوّل CSV لكائن JSON مفاتيحه من عمود تختاره.',
    kw: 'csv json كائن مفاتيح خريطة',
    fields: [A('text', 'CSV', 'id,name\n1,أسامة\n2,سارة', 7), F('key', 'عمود المفتاح', 'id')],
    run: function (v) {
      var p = head(v.text, v.key); if (p.err) return { error: p.err };
      var out = {};
      p.r.slice(1).forEach(function (x) {
        var o = {};
        p.h.forEach(function (h, i) { if (i !== p.i) o[h] = x[i] == null ? '' : x[i]; });
        out[x[p.i]] = o;
      });
      return { out: JSON.stringify(out, null, 2), msg: Object.keys(out).length + ' مفتاح' };
    },
    tests: [{ in: { text: 'id,name\n1,a', key: 'id' }, has: '"1"' }]
  });
  t({
    slug: 'json-object-to-array', cat: 'data', name: 'كائن ← مصفوفة', action: 'حوّل',
    desc: 'يحوّل كائن JSON لمصفوفة عناصر فيها key وvalue.',
    kw: 'json كائن مصفوفة تحويل key value',
    fields: [A('text', 'JSON', '{"a":1,"b":2}', 6)],
    run: function (v) {
      var d;
      try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن JSON.' };
      var arr = Object.keys(d).map(function (k) { return { key: k, value: d[k] }; });
      return { out: JSON.stringify(arr, null, 2), msg: arr.length + ' عنصر' };
    },
    tests: [{ in: { text: '{"a":1}' }, has: '"key": "a"' }]
  });
  t({
    slug: 'json-array-sort-key', cat: 'data', name: 'ترتيب مصفوفة بمفتاح', action: 'رتّب',
    desc: 'يرتّب مصفوفة كائنات حسب مفتاح معيّن.',
    kw: 'json ترتيب مصفوفة مفتاح sort',
    fields: [A('text', 'JSON', '[{"n":"ب","v":2},{"n":"أ","v":1}]', 6), F('key', 'المفتاح', 'v'), S('dir', 'الاتجاه', [['asc', 'تصاعدي'], ['desc', 'تنازلي']], 'asc')],
    run: function (v) {
      var d;
      try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' };
      var k = String(v.key || '').trim(), dir = v.dir === 'desc' ? -1 : 1;
      d.sort(function (a, b) {
        var x = a ? a[k] : null, y = b ? b[k] : null;
        if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
        return String(x).localeCompare(String(y)) * dir;
      });
      return { out: JSON.stringify(d, null, 2), msg: d.length + ' عنصر' };
    },
    tests: [{ in: { text: '[{"v":2},{"v":1}]', key: 'v', dir: 'asc' }, has: '"v": 1' }]
  });
  t({
    slug: 'json-array-filter-key', cat: 'data', name: 'فلترة مصفوفة بمفتاح', action: 'فلتر',
    desc: 'يفلتر مصفوفة كائنات حسب قيمة مفتاح.',
    kw: 'json فلترة مصفوفة مفتاح filter',
    fields: [A('text', 'JSON', '[{"t":"a","ok":true},{"t":"b","ok":false}]', 6), F('key', 'المفتاح', 'ok'), S('op', 'الشرط', [['eq', 'يساوي'], ['neq', 'مش يساوي'], ['gt', 'أكبر من'], ['contains', 'يحتوي']], 'eq'), F('value', 'القيمة', 'true')],
    run: function (v) {
      var d;
      try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' };
      var k = String(v.key || '').trim(), want = String(v.value == null ? '' : v.value).trim();
      var out = d.filter(function (o) {
        if (!o || !(k in o)) return false;
        var val = o[k];
        if (v.op === 'contains') return String(val).indexOf(want) >= 0;
        if (v.op === 'gt') return parseFloat(val) > parseFloat(want);
        if (v.op === 'neq') return String(val) !== want;
        return String(val) === want;
      });
      if (!out.length) return { error: 'مفيش عناصر مطابقة.' };
      return { out: JSON.stringify(out, null, 2), msg: out.length + ' من ' + d.length };
    },
    tests: [{ in: { text: '[{"ok":true},{"ok":false}]', key: 'ok', op: 'eq', value: 'true' }, has: '"ok": true' }]
  });
  t({
    slug: 'csv-add-column', cat: 'data', name: 'إضافة عمود ثابت', action: 'ضيف',
    desc: 'يضيف عمود بقيمة ثابتة لكل الصفوف.',
    kw: 'csv اضافة عمود قيمة ثابتة',
    fields: [A('text', 'CSV', 'a\n1\n2', 7), F('name', 'اسم العمود', 'source'), F('value', 'القيمة', 'manual')],
    run: function (v) {
      var r = rows(v.text); if (!r.length) return { error: 'مفيش بيانات.' };
      var out = [(v.name || 'col') + ',' + r[0].join(',')];
      r.slice(1).forEach(function (x) { out.push((v.value || '') + ',' + x.join(',')); });
      return { out: out.join('\n'), msg: (r.length - 1) + ' صف' };
    },
    tests: [{ in: { text: 'a\n1', name: 's', value: 'x' }, out: 's,a\nx,1' }]
  });
  t({
    slug: 'json-count-keys', cat: 'data', name: 'عدّ مفاتيح الكائنات', action: 'احسب',
    desc: 'يعد عدد المفاتيح في كل كائن JSON ويطلع أكتر المفاتيح تكرارًا.',
    kw: 'json مفاتيح عد كائن',
    fields: [A('text', 'JSON', '[{"a":1,"b":2},{"a":3}]', 6)],
    run: function (v) {
      var d;
      try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' };
      var m = {}, total = 0;
      d.forEach(function (o) { if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { m[k] = (m[k] || 0) + 1; total++; }); });
      var out = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).map(function (k) { return k + ': ' + m[k]; });
      return { out: 'عدد الكائنات: ' + d.length + '\nإجمالي المفاتيح: ' + total + '\n\n' + out.join('\n') };
    },
    tests: [{ in: { text: '[{"a":1,"b":2},{"a":3}]' }, has: 'a: 2' }]
  });
  t({
    slug: 'json-flatten-array', cat: 'data', name: 'تسطيح مصفوفة', action: 'سطّح',
    desc: 'يسطّح مصفوفة متداخلة لمستوى واحد.',
    kw: 'json تسطيح مصفوفة flatten',
    fields: [A('text', 'JSON', '[[1,[2]],[3]]', 6), N('depth', 'أقصى عمق (0 = كله)', 0, 0, 10)],
    run: function (v) {
      var d;
      try { d = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(d)) return { error: 'لازم مصفوفة.' };
      var depth = Number(v.depth) || Infinity;
      function flat(arr, lvl) {
        return arr.reduce(function (acc, x) { return acc.concat(Array.isArray(x) && lvl < depth ? flat(x, lvl + 1) : [x]); }, []);
      }
      var out = flat(d, 0);
      return { out: JSON.stringify(out), msg: out.length + ' عنصر' };
    },
    tests: [{ in: { text: '[[1,[2]],[3]]', depth: 0 }, out: '[1,2,3]' }]
  });
  t({
    slug: 'csv-column-types', cat: 'data', name: 'أنواع أعمدة CSV', action: 'احسب',
    desc: 'يستنتج نوع كل عمود (رقم صحيح، عشري، تاريخ، نص).',
    kw: 'csv انواع اعمدة استنتاج',
    fields: [A('text', 'CSV', 'a,b,c\n1,2.5,2026-01-02\n2,3.5,x', 7)],
    run: function (v) {
      var r = rows(v.text); if (r.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var out = r[0].map(function (h, i) {
        var vals = r.slice(1).map(function (x) { return (x[i] || '').trim(); }).filter(Boolean);
        var isInt = vals.every(function (x) { return /^-?\d+$/.test(x); });
        var isFloat = vals.every(function (x) { return /^-?\d*\.?\d+$/.test(x); });
        var isDate = vals.every(function (x) { return /^\d{4}-\d{2}-\d{2}/.test(x); });
        var type = isInt ? 'رقم صحيح' : isFloat ? 'رقم عشري' : isDate ? 'تاريخ' : 'نص';
        return h.trim() + ': ' + type + ' (' + vals.length + ' قيمة)';
      });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a,b,c\n1,2.5,2026-01-02\n2,3.5,x' }, has: 'a: رقم صحيح' }]
  });

  /* ---------- utilities ---------- */
  t({
    slug: 'steps-to-distance', cat: 'utilities', name: 'خطوات ← مسافة', action: 'احسب',
    desc: 'يحوّل عدد الخطوات لمسافة وسعرات تقريبية.',
    kw: 'خطوات مسافة كيلومتر مشي',
    fields: [N('steps', 'عدد الخطوات', 10000, 0, 200000), N('cm', 'طول الخطوة (سم)', 70, 30, 120), N('kg', 'الوزن (كجم)', 75, 20, 300)],
    run: function (v) {
      var km = (Number(v.steps) || 0) * (Number(v.cm) || 70) / 100 / 1000;
      var cal = km * (Number(v.kg) || 0) * 0.6;
      return { out: 'المسافة: ' + round(km, 2) + ' كم\nالزمن التقريبي: ' + Math.round(km / 4.8 * 60) + ' دقيقة مشي\nالسعرات: ≈ ' + Math.round(cal) };
    },
    tests: [{ in: { steps: 10000, cm: 70, kg: 75 }, has: '7 كم' }]
  });
  t({
    slug: 'tile-calculator', cat: 'utilities',name: 'حاسبة كمية البلاط', action: 'احسب',
    desc: 'يحسب عدد البلاط المطلوب لمساحة مع نسبة هدر.',
    kw: 'بلاط سيراميك عدد حساب مساحة',
    fields: [N('w', 'عرض المكان (م)', 4, 0.5, 100), N('l', 'طوله (م)', 5, 0.5, 100), N('tw', 'عرض البلاطة (سم)', 60, 5, 200), N('tl', 'طولها (سم)', 60, 5, 200), N('waste', 'نسبة الهدر %', 10, 0, 40)],
    run: function (v) {
      var area = (Number(v.w) || 0) * (Number(v.l) || 0);
      var tile = (Number(v.tw) || 0) / 100 * ((Number(v.tl) || 0) / 100);
      if (!tile) return { error: 'مقاس البلاطة غلط.' };
      var n = Math.ceil(area / tile), withWaste = Math.ceil(n * (1 + (Number(v.waste) || 0) / 100));
      return { out: 'المساحة: ' + round(area, 2) + ' م²\nعدد البلاط من غير هدر: ' + n + '\nبـ' + v.waste + '% هدر: ' + withWaste + '\n\n(البلاطة تغطي ' + round(tile, 3) + ' م²)' };
    },
    tests: [{ in: { w: 4, l: 5, tw: 60, tl: 60, waste: 10 }, has: 'المساحة: 20' }]
  });
  t({
    slug: 'concrete-volume', cat: 'utilities', name: 'حجم الخرسانة', action: 'احسب',
    desc: 'يحسب حجم الخرسانة وعدد شكاير الأسمنت.',
    kw: 'خرسانة اسمنت صبة حجم',
    fields: [N('w', 'العرض (م)', 3, 0.1, 100), N('l', 'الطول (م)', 4, 0.1, 100), N('d', 'السُمك (سم)', 10, 1, 100)],
    run: function (v) {
      var m3 = (Number(v.w) || 0) * (Number(v.l) || 0) * ((Number(v.d) || 0) / 100);
      var bags = m3 / 0.035;
      return { out: 'الحجم: ' + round(m3, 3) + ' م³\nأسمنت ≈ ' + Math.ceil(bags) + ' شيكارة ٥٠ كجم\nرمل ≈ ' + round(m3 * 0.5, 2) + ' م³\nسن ≈ ' + round(m3 * 0.8, 2) + ' م³\n\n(تقدير لخلطة ١:٢:٤ — راجع المقاول)' };
    },
    tests: [{ in: { w: 3, l: 4, d: 10 }, has: '1.2 م³' }]
  });
  t({
    slug: 'fuel-range', cat: 'utilities', name: 'مدى الوقود', action: 'احسب',
    desc: 'يحسب المسافة اللي تقدر تمشيها بالتانك.',
    kw: 'وقود تانك مدى مسافة بنزين',
    fields: [N('tank', 'سعة التانك (لتر)', 50, 1, 500), N('cons', 'الاستهلاك (لتر/١٠٠كم)', 8, 1, 50), N('price', 'سعر اللتر', 15, 0, 1000)],
    run: function (v) {
      var range = (Number(v.tank) || 0) / (Number(v.cons) || 8) * 100;
      var cost = (Number(v.tank) || 0) * (Number(v.price) || 0);
      return { out: 'المدى: ' + Math.round(range) + ' كم\nتكلفة تفويل التانك: ' + round(cost, 2) + '\nتكلفة الكيلومتر: ' + round((Number(v.cons) || 8) / 100 * (Number(v.price) || 0), 3) };
    },
    tests: [{ in: { tank: 50, cons: 10, price: 15 }, has: 'المدى: 500' }]
  });
  t({
    slug: 'dilution-ratio', cat: 'utilities', name: 'نسبة التخفيف', action: 'احسب',
    desc: 'يحسب كمية المركز والماء بأي نسبة تخفيف.',
    kw: 'تخفيف نسبة مركز ماء منظف',
    fields: [N('parts', 'أجزاء المركز', 1, 1, 100), N('water', 'أجزاء الماء', 4, 1, 100), N('total', 'الحجم النهائي (مل)', 1000, 1, 100000)],
    run: function (v) {
      var p = Number(v.parts) || 1, w = Number(v.water) || 1, total = Number(v.total) || 0;
      var concentrate = total * p / (p + w);
      return { out: 'المركز: ' + round(concentrate, 1) + ' مل\nالماء: ' + round(total - concentrate, 1) + ' مل\n\nالنسبة: ١ : ' + round(w / p, 2) };
    },
    tests: [{ in: { parts: 1, water: 4, total: 1000 }, has: 'المركز: 200' }]
  });
  t({
    slug: 'marathon-split', cat: 'utilities', name: 'إيقاع الجري', action: 'احسب',
    desc: 'يحسب الإيقاع لكل كيلومتر من زمن مستهدف ومسافة.',
    kw: 'جري ماراثون ايقاع بيس سرعة',
    fields: [N('km', 'المسافة (كم)', 42.195, 0.1, 500), F('time', 'الزمن المستهدف (س:د:ث)', '4:00:00')],
    run: function (v) {
      var m = String(v.time || '').match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
      if (!m) return { error: 'اكتب الزمن بصيغة س:د:ث (مثال 4:00:00).' };
      var secs = Number(m[1]) * 3600 + Number(m[2]) * 60 + (m[3] ? Number(m[3]) : 0);
      var km = Number(v.km) || 1, per = secs / km;
      var mm = Math.floor(per / 60), ss = Math.round(per % 60);
      return { out: 'الإيقاع: ' + mm + ':' + ('0' + ss).slice(-2) + ' لكل كيلومتر\nالسرعة: ' + round(km / (secs / 3600), 2) + ' كم/س\nالزمن لكل ٥ كم: ' + Math.floor(per * 5 / 60) + ' دقيقة' };
    },
    tests: [{ in: { km: 42.195, time: '4:00:00' }, has: 'لكل كيلومتر' }]
  });
  t({
    slug: 'heart-rate-zones', cat: 'utilities', name: 'مناطق النبض', action: 'احسب',
    desc: 'يحسب أقصى نبض ومناطق التدريب حسب العمر.',
    kw: 'نبض قلب تدريب رياضة مناطق',
    fields: [N('age', 'العمر', 25, 10, 90), N('rest', 'النبض وقت الراحة (اختياري)', 0, 0, 120)],
    run: function (v) {
      var max = 220 - (Number(v.age) || 30);
      var zones = [[50, 60, 'تسخين'], [60, 70, 'حرق دهون'], [70, 80, 'تحمّل'], [80, 90, 'قوة'], [90, 100, 'أقصى جهد']];
      var out = ['أقصى نبض تقديري: ' + max + ' نبضة/دقيقة', ''];
      zones.forEach(function (z) { out.push(z[2] + ' (' + z[0] + '–' + z[1] + '%): ' + Math.round(max * z[0] / 100) + '–' + Math.round(max * z[1] / 100)); });
      if (Number(v.rest) > 0) out.push('', 'احتياطي النبض: ' + (max - v.rest));
      return { out: out.join('\n'), msg: 'تقدير تقريبي (220 - العمر)' };
    },
    tests: [{ in: { age: 25, rest: 0 }, has: 'أقصى نبض تقديري: 195' }]
  });
  t({
    slug: 'one-rep-max', cat: 'utilities', name: 'أقصى وزن تكرار واحد', action: 'احسب',
    desc: 'يقدّر أقصى وزن تقدر ترفعه مرة واحدة (معادلة Epley).',
    kw: 'جيم وزن تكرار 1rm رفع',
    fields: [N('weight', 'الوزن المرفوع (كجم)', 60, 1, 500), N('reps', 'عدد التكرارات', 8, 1, 20)],
    run: function (v) {
      var w = Number(v.weight) || 0, r = Number(v.reps) || 1;
      var orm = w * (1 + r / 30);
      return { out: 'أقصى وزن تقديري: ' + round(orm, 1) + ' كجم\n\n٩٠٪: ' + round(orm * 0.9, 1) + '\n٨٠٪: ' + round(orm * 0.8, 1) + '\n٧٠٪: ' + round(orm * 0.7, 1) };
    },
    tests: [{ in: { weight: 60, reps: 10 }, has: '80 كجم' }]
  });
  t({
    slug: 'pregnancy-due-date', cat: 'utilities', name: 'موعد الولادة', action: 'احسب',
    desc: 'يحسب موعد الولادة المتوقع من أول يوم في آخر دورة.',
    kw: 'حمل ولادة موعد حاسبة',
    fields: [F('lmp', 'أول يوم آخر دورة (YYYY-MM-DD)', '2026-01-01'), N('cycle', 'طول الدورة (يوم)', 28, 20, 40)],
    run: function (v) {
      var m = String(v.lmp || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return { error: 'اكتب التاريخ بصيغة YYYY-MM-DD.' };
      var start = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      var due = start + (280 + ((Number(v.cycle) || 28) - 28)) * 86400000;
      var d = new Date(due);
      var weeks = Math.floor((due - start) / (7 * 86400000));
      return { out: 'موعد الولادة المتوقع: ' + d.toISOString().slice(0, 10) + '\n\nمدة الحمل المحسوبة: ' + weeks + ' أسبوع' };
    },
    tests: [{ in: { lmp: '2026-01-01', cycle: 28 }, has: '2026-10-08' }]
  });
  t({
    slug: 'share-of-total', cat: 'utilities', name: 'نسبة كل جزء', action: 'احسب',
    desc: 'يحسب نسبة كل قيمة من الإجمالي مرتّبة من الأكبر.',
    kw: 'نسبة مئوية اجزاء توزيع',
    fields: [A('text', 'القيم (سطر لكل قيمة)', '50\n30\n20', 6), F('labels', 'الأسماء (اختياري)', '')],
    run: function (v) {
      var vals = lines(v.text).map(function (l) { return parseFloat(l); }).filter(function (x) { return !isNaN(x); });
      if (!vals.length) return { error: 'مفيش أرقام.' };
      var names = lines(v.labels).map(function (l) { return l.trim(); }).filter(Boolean);
      var total = vals.reduce(function (a, b) { return a + b; }, 0);
      if (!total) return { error: 'الإجمالي صفر.' };
      var out = vals.map(function (x, i) { return (names[i] || 'قيمة ' + (i + 1)) + ': ' + round(x / total * 100, 1) + '%'; });
      return { out: 'الإجمالي: ' + round(total) + '\n\n' + out.join('\n') };
    },
    tests: [{ in: { text: '50\n50', labels: '' }, has: '50%' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch13.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
