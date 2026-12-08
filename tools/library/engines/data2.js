/* الدفعة التانية — بيانات وجداول — كل الحساب جوه المتصفح */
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
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ''); });
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function jp(s) { try { return { ok: 1, v: JSON.parse(s) }; } catch (e) { return { ok: 0, err: 'JSON غير صالح: ' + e.message }; } }

  t({
    slug: 'json-viewer', cat: 'data', name: 'عارض JSON شجري', action: 'اعرض',
    desc: 'يعرض JSON كشجرة قابلة للفتح والقفل مع الأنواع والأحجام.',
    kw: 'json شجرة عارض viewer',
    fields: [TA('input', 'JSON', '{"a":1,"b":[1,2],"c":{"d":true}}')],
    run: function (v) {
      var p = jp(v.input); if (!p.ok) return { error: p.err };
      function node(val, key, depth) {
        var type = Array.isArray(val) ? 'array(' + val.length + ')' : val === null ? 'null' : typeof val;
        if (val && typeof val === 'object') {
          var kids = Object.keys(val).map(function (k) { return node(val[k], k, depth + 1); }).join('');
          return '<details' + (depth < 2 ? ' open' : '') + '><summary><b>' + esc(key) + '</b> <small>' + type + '</small></summary><div style="padding-inline-start:14px">' + kids + '</div></details>';
        }
        return '<div style="padding:2px 0"><b>' + esc(key) + '</b>: <code>' + esc(String(val)) + '</code> <small>' + type + '</small></div>';
      }
      var html = '<div class="library-json-tree">' + Object.keys(p.v && typeof p.v === 'object' ? p.v : { root: p.v }).map(function (k) { return node(p.v[k], k, 0); }).join('') + '</div>';
      return { html: html, msg: 'دوس على أي فرع تفتحه أو تقفله.' };
    },
    tests: [{ in: { input: '{"a":1}' }, has: '<b>a</b>' }]
  });

  t({
    slug: 'json-schema', cat: 'data', name: 'مولّد JSON Schema', action: 'ولّد',
    desc: 'يستنتج JSON Schema من عيّنة بيانات.',
    kw: 'json schema مولّد تحقق',
    fields: [TA('input', 'JSON', '[{"id":1,"name":"a","tags":["x"]}]')],
    run: function (v) {
      var p = jp(v.input); if (!p.ok) return { error: p.err };
      function typeOf(val) {
        if (val === null) return { type: 'null' };
        if (Array.isArray(val)) return { type: 'array', items: val.length ? typeOf(val[0]) : {} };
        if (typeof val === 'object') {
          var props = {}, required = Object.keys(val);
          Object.keys(val).forEach(function (k) { props[k] = typeOf(val[k]); });
          return { type: 'object', properties: props, required: required, additionalProperties: false };
        }
        if (typeof val === 'number') return Number.isInteger(val) ? { type: 'integer' } : { type: 'number' };
        return { type: typeof val };
      }
      var schema = typeOf(p.v);
      return { out: JSON.stringify(schema, null, 2) };
    },
    tests: [{ in: { input: '{"a":1}' }, has: '"type": "integer"' }]
  });

  t({
    slug: 'json-diff', cat: 'data', name: 'مقارنة JSON', action: 'قارن',
    desc: 'يقارن مستندين JSON ويوضّح المفاتيح اللي اتغيرت أو اتضافت أو اتشالت.',
    kw: 'json مقارنة اختلاف diff',
    fields: [TA('a', 'JSON الأول', '{"a":1,"b":2}'), TA('b', 'JSON التاني', '{"a":1,"b":3,"c":4}')],
    run: function (v) {
      var A = jp(v.a), B = jp(v.b);
      if (!A.ok) return { error: 'الأول: ' + A.err };
      if (!B.ok) return { error: 'التاني: ' + B.err };
      var out = [];
      function walk(x, y, path) {
        var kx = x && typeof x === 'object' ? Object.keys(x) : [], ky = y && typeof y === 'object' ? Object.keys(y) : [];
        kx.forEach(function (k) {
          if (ky.indexOf(k) < 0) { out.push('- ' + path + k + ' = ' + JSON.stringify(x[k])); return; }
          if (x[k] && typeof x[k] === 'object' && y[k] && typeof y[k] === 'object') walk(x[k], y[k], path + k + '.');
          else if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) out.push('~ ' + path + k + ': ' + JSON.stringify(x[k]) + ' ← ' + JSON.stringify(y[k]));
        });
        ky.forEach(function (k) { if (kx.indexOf(k) < 0) out.push('+ ' + path + k + ' = ' + JSON.stringify(y[k])); });
      }
      walk(A.v, B.v, '');
      return { out: out.length ? out.join('\n') : '(المستندين متطابقين)', msg: out.length + ' اختلاف.' };
    },
    tests: [{ in: { a: '{"a":1}', b: '{"a":2}' }, has: '~ a: 1 ← 2' }]
  });

  t({
    slug: 'csv-validator', cat: 'data', name: 'التحقق من CSV', action: 'افحص',
    desc: 'يلاقي الصفوف اللي عدد أعمدتها مختلف والعناوين المكررة والاقتباسات الغلط.',
    kw: 'csv تحقق صفوف اعمدة',
    fields: [TA('input', 'CSV', 'a,b\n1,2\n3\n4,5,6')],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 1) return { error: 'مفيش بيانات.' };
      var head = rows[0], problems = [];
      var dup = head.filter(function (h, i) { return head.indexOf(h) !== i; });
      if (dup.length) problems.push('عناوين مكررة: ' + dup.join(', '));
      var ragged = [];
      rows.slice(1).forEach(function (r, i) { if (r.length !== head.length) ragged.push('سطر ' + (i + 2) + ': ' + r.length + ' عمود بدل ' + head.length); });
      if (ragged.length) problems.push('صفوف بعدد أعمدة مختلف:\n  ' + ragged.slice(0, 20).join('\n  '));
      var quotes = (String(v.input).match(/"/g) || []).length;
      if (quotes % 2) problems.push('علامات تنصيص مفتوحة من غير قفل');
      return { out: problems.length ? problems.join('\n\n') : 'CSV سليم ✓\n' + (rows.length - 1) + ' صف و' + head.length + ' عمود', msg: problems.length ? 'فيه مشاكل.' : 'مفيش مشاكل.' };
    },
    tests: [{ in: { input: 'a,b\n1,2\n3' }, has: 'سطر 3' }]
  });

  t({
    slug: 'csv-analyzer', cat: 'data', name: 'تحليل CSV', action: 'حلّل',
    desc: 'نوع كل عمود وإحصاءاته وأكتر القيم تكرارًا.',
    kw: 'csv تحليل احصاء اعمدة',
    fields: [TA('input', 'CSV', 'name,age\nAli,30\nMona,25\nAli,41')],
    run: function (v) {
      var rows = parseCsv(v.input);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف واحد على الأقل.' };
      var head = rows[0], body = rows.slice(1), out = [];
      head.forEach(function (h, i) {
        var vals = body.map(function (r) { return r[i] === undefined ? '' : r[i].trim(); });
        var nums = vals.filter(function (x) { return /^-?\d+(\.\d+)?$/.test(x); }).map(Number);
        var empty = vals.filter(function (x) { return x === ''; }).length;
        var uniq = vals.filter(function (x, j) { return vals.indexOf(x) === j; });
        var counts = {};
        vals.forEach(function (x) { counts[x] = (counts[x] || 0) + 1; });
        var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0];
        var line = h + ' [' + (nums.length === vals.length - empty && nums.length ? 'رقمي' : 'نصي') + '] — ' + vals.length + ' قيمة، ' + uniq.length + ' مختلفة، ' + empty + ' فاضي';
        if (nums.length === vals.length - empty && nums.length) {
          var sum = nums.reduce(function (a, b) { return a + b; }, 0);
          var sorted = nums.slice().sort(function (a, b) { return a - b; });
          line += '\n  المتوسط: ' + Math.round(sum / nums.length * 100) / 100 + ' | الوسيط: ' + sorted[Math.floor(sorted.length / 2)] + ' | أقل: ' + sorted[0] + ' | أكبر: ' + sorted[sorted.length - 1];
        } else if (top) line += '\n  الأكتر تكرارًا: ' + top + ' (' + counts[top] + ')';
        out.push(line);
      });
      return { out: out.join('\n\n'), msg: head.length + ' عمود، ' + body.length + ' صف.' };
    },
    tests: [{ in: { input: 'name,age\nAli,30\nMona,25' }, has: 'age [رقمي]' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/data2.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
