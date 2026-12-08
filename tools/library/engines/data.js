/* أدوات البيانات: JSON وCSV وإحصاء — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 9 }; };

  function parseCsv(text, delim) {
    delim = delim || ',';
    var rows = [], row = [], cur = '', q = false, i;
    text = String(text).replace(/\r\n?/g, '\n');
    for (i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ''); });
  }
  function toCsv(rows, delim) {
    delim = delim || ',';
    return rows.map(function (r) {
      return r.map(function (cell) {
        var s = cell === null || cell === undefined ? '' : String(cell);
        return /["\n\r]|,|;|\t/.test(s) || s !== s.trim() ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(delim);
    }).join('\n');
  }
  function nums(s) {
    return String(s).split(/[\s,;]+/).filter(function (x) { return x !== ''; }).map(Number).filter(function (n) { return isFinite(n); });
  }
  function stats(arr) {
    var n = arr.length, sum = arr.reduce(function (a, b) { return a + b; }, 0), mean = sum / n;
    var sortedArr = arr.slice().sort(function (a, b) { return a - b; });
    var med = n % 2 ? sortedArr[(n - 1) / 2] : (sortedArr[n / 2 - 1] + sortedArr[n / 2]) / 2;
    var varSum = arr.reduce(function (a, b) { return a + Math.pow(b - mean, 2); }, 0);
    return { n: n, sum: sum, mean: mean, median: med, min: sortedArr[0], max: sortedArr[n - 1], sd: Math.sqrt(varSum / n), sdSample: n > 1 ? Math.sqrt(varSum / (n - 1)) : 0, sorted: sortedArr };
  }
  function pct(sortedArr, p) {
    if (!sortedArr.length) return NaN;
    var idx = (sortedArr.length - 1) * p / 100, lo = Math.floor(idx), hi = Math.ceil(idx);
    return lo === hi ? sortedArr[lo] : sortedArr[lo] + (sortedArr[hi] - sortedArr[lo]) * (idx - lo);
  }
  function round(x, d) { d = d === undefined ? 4 : d; var f = Math.pow(10, d); return Math.round(x * f) / f; }

  t({
    slug: 'json-formatter', cat: 'data', name: 'تنسيق JSON', action: 'نسّق',
    desc: 'يرتّب JSON بمسافات بادئة تختارها أو يضغطه في سطر واحد.',
    kw: 'json تنسيق beautify validate',
    fields: [TA('input', 'JSON', '{"a":1,"b":[1,2]}'), { k: 'indent', type: 'select', label: 'المسافة البادئة', options: [{ value: '2', label: 'مسافتين' }, { value: '4', label: '٤ مسافات' }, { value: 'tab', label: 'تاب' }, { value: '0', label: 'سطر واحد (ضغط)' }], value: '2' }],
    run: function (v) {
      var p;
      try { p = JSON.parse(v.input); } catch (e) { return { error: 'JSON غير صالح: ' + e.message }; }
      var ind = v.indent === 'tab' ? '\t' : Number(v.indent);
      return { out: JSON.stringify(p, null, ind), msg: 'JSON صالح.' };
    },
    tests: [{ in: { input: '{"a":1}', indent: '2' }, out: '{\n  "a": 1\n}' }]
  });

  t({
    slug: 'json-validator', cat: 'data', name: 'التحقق من JSON', action: 'افحص',
    desc: 'يقول JSON صالح ولا لأ، ولو فيه غلط يحدد السطر والعمود.',
    kw: 'json validate غلط سطر',
    fields: [TA('input', 'JSON', '{"a":1,}')],
    run: function (v) {
      try {
        var parsed = JSON.parse(v.input);
        var kind = Array.isArray(parsed) ? 'مصفوفة' : typeof parsed === 'object' && parsed ? 'كائن' : typeof parsed;
        return { out: 'JSON صالح ✓\nالنوع: ' + kind, msg: 'مفيش أخطاء.' };
      } catch (e) {
        var pos = /position (\d+)/.exec(e.message);
        var line = 1, col = 1;
        if (pos) {
          var upto = String(v.input).slice(0, Number(pos[1])).split('\n');
          line = upto.length; col = upto[upto.length - 1].length + 1;
        }
        return { out: 'JSON غير صالح ✗\n' + e.message + '\nالسطر: ' + line + ' — العمود: ' + col, msg: 'فيه غلط.' };
      }
    },
    tests: [{ in: { input: '{"a":1}' }, has: 'صالح ✓' }]
  });

  t({
    slug: 'json-to-csv', cat: 'data', name: 'JSON ← CSV', action: 'حوّل',
    desc: 'يحوّل مصفوفة كائنات JSON لجدول CSV بكل المفاتيح.',
    kw: 'json csv تحويل جدول',
    fields: [TA('input', 'مصفوفة JSON', '[{"id":1,"name":"a"}]')],
    run: function (v) {
      var p;
      try { p = JSON.parse(v.input); } catch (e) { return { error: 'JSON غير صالح: ' + e.message }; }
      var rows = Array.isArray(p) ? p : [p];
      if (!rows.length) return { error: 'المصفوفة فاضية.' };
      var cols = [];
      rows.forEach(function (r) { Object.keys(r || {}).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
      var out = [cols].concat(rows.map(function (r) {
        return cols.map(function (c) {
          var val = r[c];
          if (val && typeof val === 'object') val = JSON.stringify(val);
          return val === undefined || val === null ? '' : String(val);
        });
      }));
      return { out: toCsv(out), msg: rows.length + ' صف و' + cols.length + ' عمود.' };
    },
    tests: [{ in: { input: '[{"a":1,"b":"x"}]' }, out: 'a,b\n1,x' }]
  });

  t({
    slug: 'csv-to-json', cat: 'data', name: 'CSV ← JSON', action: 'حوّل',
    desc: 'يحوّل صفوف CSV لمصفوفة كائنات JSON، مع تحويل الأرقام.',
    kw: 'csv json تحويل',
    fields: [TA('input', 'CSV', 'id,name\n1,a\n2,b'), { k: 'numbers', type: 'checkbox', label: 'حوّل الأرقام لأرقام حقيقية', value: true }],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 2) return { error: 'CSV لازم يكون فيه عناوين وصف واحد على الأقل.' };
      var head = rows[0].map(function (h) { return h.trim(); });
      var out = rows.slice(1).map(function (r) {
        var o = {};
        head.forEach(function (h, i) {
          var val = r[i] === undefined ? '' : r[i];
          o[h] = v.numbers && /^-?\d+(\.\d+)?$/.test(val.trim()) ? Number(val) : val;
        });
        return o;
      });
      return { out: JSON.stringify(out, null, 2), msg: out.length + ' صف.' };
    },
    tests: [{ in: { input: 'id,name\n1,a', numbers: true }, has: '"id": 1' }]
  });

  t({
    slug: 'tsv-to-csv', cat: 'data', name: 'TSV ← CSV', action: 'حوّل',
    desc: 'يحوّل الجداول المفصولة بتاب لـCSV بعلامات تنصيص صح.',
    kw: 'tsv csv tab تحويل',
    fields: [TA('input', 'TSV', 'id\tname\n1\ta')],
    run: function (v) {
      var rows = parseCsv(v.input, '\t');
      if (!rows.length) return { error: 'مفيش بيانات.' };
      return { out: toCsv(rows), msg: rows.length + ' صف.' };
    },
    tests: [{ in: { input: 'a\tb\n1\t2' }, out: 'a,b\n1,2' }]
  });

  t({
    slug: 'csv-to-tsv', cat: 'data', name: 'CSV ← TSV', action: 'حوّل',
    desc: 'يحوّل CSV لجدول مفصول بتاب.',
    kw: 'csv tsv tab تحويل',
    fields: [TA('input', 'CSV', 'a,b\n1,2')],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      return { out: rows.map(function (r) { return r.map(function (c) { return String(c).replace(/\t/g, ' '); }).join('\t'); }).join('\n'), msg: rows.length + ' صف.' };
    },
    tests: [{ in: { input: 'a,b\n1,2' }, out: 'a\tb\n1\t2' }]
  });

  t({
    slug: 'csv-delimiter-converter', cat: 'data', name: 'تغيير فاصل CSV', action: 'حوّل',
    desc: 'يبدّل بين الفاصلة والفاصلة المنقوطة والتاب والخط العمودي.',
    kw: 'csv delimiter فاصل تحويل',
    fields: [TA('input', 'CSV', 'a;b\n1;2'),
      { k: 'from', type: 'select', label: 'من', options: [{ value: ',', label: 'فاصلة ,' }, { value: ';', label: 'فاصلة منقوطة ;' }, { value: '\t', label: 'تاب' }, { value: '|', label: 'خط عمودي |' }], value: ';' },
      { k: 'to', type: 'select', label: 'إلى', options: [{ value: ',', label: 'فاصلة ,' }, { value: ';', label: 'فاصلة منقوطة ;' }, { value: '\t', label: 'تاب' }, { value: '|', label: 'خط عمودي |' }], value: ',' }],
    run: function (v) {
      var rows = parseCsv(v.input, v.from);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      return { out: toCsv(rows, v.to), msg: rows.length + ' صف.' };
    },
    tests: [{ in: { input: 'a;b\n1;2', from: ';', to: ',' }, out: 'a,b\n1,2' }]
  });

  t({
    slug: 'csv-duplicates', cat: 'data', name: 'الصفوف المكررة', action: 'افحص',
    desc: 'يعدّ الصفوف المكررة في CSV ويعرضها أو يشيلها.',
    kw: 'تكرار صفوف csv duplicates',
    fields: [TA('input', 'CSV', 'a,b\n1,2\n1,2'), { k: 'mode', type: 'select', label: 'المطلوب', options: [{ value: 'report', label: 'تقرير بالصفوف المكررة' }, { value: 'clean', label: 'CSV من غير المكرر' }], value: 'report' }],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف واحد على الأقل.' };
      var head = rows[0], body = rows.slice(1), seen = {}, dups = [], uniq = [];
      body.forEach(function (r) {
        var key = r.join('\u0001');
        if (seen[key]) dups.push(r); else { seen[key] = 1; uniq.push(r); }
      });
      if (v.mode === 'clean') return { out: toCsv([head].concat(uniq)), msg: 'اتشال ' + dups.length + ' صف مكرر.' };
      return { out: dups.length ? toCsv([head].concat(dups)) : '(مفيش صفوف مكررة)', msg: dups.length + ' صف مكرر من ' + body.length + '.' };
    },
    tests: [{ in: { input: 'a\n1\n1\n2', mode: 'clean' }, out: 'a\n1\n2' }]
  });

  t({
    slug: 'csv-missing', cat: 'data',name: 'نسبة الخلايا الفاضية في CSV', action: 'افحص',
    desc: 'يوضّح كل عمود فيه كام خلية فاضية ونسبتها.',
    kw: 'csv خلايا فاضية missing',
    fields: [TA('input', 'CSV', 'a,b\n1,\n,2\n,')],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف واحد على الأقل.' };
      var head = rows[0], body = rows.slice(1);
      var lines = head.map(function (h, i) {
        var empty = body.filter(function (r) { return r[i] === undefined || String(r[i]).trim() === ''; }).length;
        var pctv = body.length ? Math.round(empty / body.length * 100) : 0;
        return h + ': ' + empty + ' فاضي من ' + body.length + ' (' + pctv + '%)';
      });
      var total = lines.join('\n');
      var ragged = body.filter(function (r) { return r.length !== head.length; }).length;
      return { out: total + (ragged ? '\n\nصفوف بعدد أعمدة مختلف: ' + ragged : ''), msg: body.length + ' صف.' };
    },
    tests: [{ in: { input: 'a,b\n1,\n,2' }, has: 'a: 1 فاضي من 2' }]
  });

  t({
    slug: 'csv-split-column', cat: 'data', name: 'تقسيم عمود', action: 'قسّم',
    desc: 'يقسّم عمود واحد لأكتر من عمود بفاصل تختاره.',
    kw: 'csv تقسيم عمود split',
    fields: [TA('input', 'CSV', 'name,full\n1,Ahmed Ali'),
      { k: 'col', type: 'text', label: 'اسم العمود', value: 'full', dir: 'ltr' },
      { k: 'sep', type: 'text', label: 'الفاصل', value: ' ', dir: 'ltr' }],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف واحد على الأقل.' };
      var head = rows[0], idx = head.indexOf(v.col);
      if (idx < 0) return { error: 'العمود «' + v.col + '» مش موجود. الأعمدة: ' + head.join(', ') };
      var parts = rows.slice(1).map(function (r) { return String(r[idx] || '').split(v.sep); });
      var maxParts = parts.reduce(function (m, p) { return Math.max(m, p.length); }, 1);
      var newHead = head.slice();
      newHead.splice(idx, 1);
      for (var i = 0; i < maxParts; i++) newHead.push(v.col + '_' + (i + 1));
      var out = [newHead];
      rows.slice(1).forEach(function (r, ri) {
        var row = r.slice(); row.splice(idx, 1);
        for (var j = 0; j < maxParts; j++) row.push(parts[ri][j] === undefined ? '' : parts[ri][j]);
        out.push(row);
      });
      return { out: toCsv(out), msg: 'العمود اتقسّم لـ' + maxParts + ' أعمدة.' };
    },
    tests: [{ in: { input: 'n,full\n1,a b', col: 'full', sep: ' ' }, out: 'n,full_1,full_2\n1,a,b' }]
  });

  t({
    slug: 'csv-merge-columns', cat: 'data', name: 'دمج أعمدة', action: 'ادمج',
    desc: 'يجمع أكتر من عمود في عمود واحد بفاصل تختاره.',
    kw: 'csv دمج أعمدة merge',
    fields: [TA('input', 'CSV', 'a,b\n1,2'), { k: 'cols', type: 'text', label: 'الأعمدة (بفاصلة)', value: 'a,b', dir: 'ltr' }, { k: 'sep', type: 'text', label: 'الفاصل', value: ' ', dir: 'ltr' }, { k: 'name', type: 'text', label: 'اسم العمود الجديد', value: 'merged', dir: 'ltr' }],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف واحد على الأقل.' };
      var head = rows[0];
      var idxs = String(v.cols).split(',').map(function (c) { return head.indexOf(c.trim()); });
      if (idxs.some(function (i) { return i < 0; })) return { error: 'في عمود مش موجود. الأعمدة: ' + head.join(', ') };
      var out = [head.concat([v.name])];
      rows.slice(1).forEach(function (r) {
        out.push(r.concat([idxs.map(function (i) { return r[i] === undefined ? '' : r[i]; }).join(v.sep)]));
      });
      return { out: toCsv(out), msg: (rows.length - 1) + ' صف.' };
    },
    tests: [{ in: { input: 'a,b\n1,2', cols: 'a,b', sep: ' ', name: 'merged' }, out: 'a,b,merged\n1,2,1 2' }]
  });

  t({
    slug: 'csv-formatter', cat: 'data', name: 'تنسيق CSV', action: 'نسّق',
    desc: 'يظبط علامات التنصيص والمسافات ونهايات الأسطر.',
    kw: 'csv تنسيق quote',
    fields: [TA('input', 'CSV', 'a , b\n 1 , 2 '), { k: 'quoteAll', type: 'checkbox', label: 'حط كل الخلايا بين علامات تنصيص', value: false }, { k: 'trim', type: 'checkbox', label: 'شيل المسافات الزيادة', value: true }],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      if (v.trim) rows = rows.map(function (r) { return r.map(function (c) { return String(c).trim(); }); });
      var out = v.quoteAll ? rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n') : toCsv(rows);
      return { out: out, msg: rows.length + ' صف.' };
    },
    tests: [{ in: { input: 'a , b\n 1 , 2 ', quoteAll: false, trim: true }, out: 'a,b\n1,2' }]
  });

  t({
    slug: 'statistics-calculator', cat: 'data', name: 'حاسبة الإحصاء', action: 'احسب',
    desc: 'المتوسط والوسيط والمنوال والانحراف المعياري والمدى.',
    kw: 'احصاء متوسط وسيط انحراف معياري',
    fields: [TA('input', 'الأرقام (سطر أو فاصلة)', '4 8 15 16 23 42')],
    run: function (v) {
      var arr = nums(v.input);
      if (!arr.length) return { error: 'مفيش أرقام صالحة.' };
      var s = stats(arr);
      var counts = {}, mode = [], best = 0;
      arr.forEach(function (n) { counts[n] = (counts[n] || 0) + 1; if (counts[n] > best) best = counts[n]; });
      Object.keys(counts).forEach(function (k) { if (counts[k] === best && best > 1) mode.push(k); });
      return {
        out: ['العدد: ' + s.n, 'المجموع: ' + round(s.sum), 'المتوسط: ' + round(s.mean), 'الوسيط: ' + round(s.median),
          'المنوال: ' + (mode.length ? mode.join(', ') : 'مفيش'), 'أصغر قيمة: ' + s.min, 'أكبر قيمة: ' + s.max, 'المدى: ' + round(s.max - s.min),
          'الانحراف المعياري (مجتمع): ' + round(s.sd), 'الانحراف المعياري (عيّنة): ' + round(s.sdSample)].join('\n')
      };
    },
    tests: [{ in: { input: '1 2 3' }, has: 'المتوسط: 2' }]
  });

  t({
    slug: 'percentile-calculator', cat: 'data', name: 'حاسبة المئينات', action: 'احسب',
    desc: 'الربيعات والمدى الربيعي وP10 لحد P99.',
    kw: 'مئين ربيعي iqr percentile',
    fields: [TA('input', 'الأرقام', '1 2 3 4 5 6 7 8 9 10')],
    run: function (v) {
      var arr = nums(v.input);
      if (!arr.length) return { error: 'مفيش أرقام صالحة.' };
      var s = stats(arr), sortedArr = s.sorted;
      var lines = ['العدد: ' + s.n, 'P10: ' + round(pct(sortedArr, 10)), 'P25 (Q1): ' + round(pct(sortedArr, 25)), 'P50 (الوسيط): ' + round(pct(sortedArr, 50)), 'P75 (Q3): ' + round(pct(sortedArr, 75)), 'P90: ' + round(pct(sortedArr, 90)), 'P95: ' + round(pct(sortedArr, 95)), 'P99: ' + round(pct(sortedArr, 99)), 'المدى الربيعي (IQR): ' + round(pct(sortedArr, 75) - pct(sortedArr, 25))];
      return { out: lines.join('\n') };
    },
    tests: [{ in: { input: '1 2 3 4 5' }, has: 'P50 (الوسيط): 3' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/data.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
