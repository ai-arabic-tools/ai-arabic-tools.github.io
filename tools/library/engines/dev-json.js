/* أدوات JSON وSQL — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 9 }; };
  var IN = function (k, label, ph, val, type) { return { k: k, type: type || 'text', label: label, placeholder: ph || '', value: val === undefined ? '' : val }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };

  function parseJson(s) {
    try { return { ok: true, v: JSON.parse(s) }; }
    catch (e) { return { ok: false, err: 'JSON غير صالح: ' + e.message }; }
  }
  function sorted(v) {
    if (Array.isArray(v)) return v.map(sorted);
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).sort().forEach(function (k) { o[k] = sorted(v[k]); });
      return o;
    }
    return v;
  }
  function flat(v, prefix, out) {
    out = out || {};
    if (v && typeof v === 'object' && !(v instanceof Date)) {
      var keys = Object.keys(v);
      if (!keys.length) out[prefix || ''] = Array.isArray(v) ? [] : {};
      keys.forEach(function (k) {
        var p = prefix ? (Array.isArray(v) ? prefix + '[' + k + ']' : prefix + '.' + k) : k;
        flat(v[k], p, out);
      });
    } else out[prefix] = v;
    return out;
  }
  function unflat(obj) {
    var root = {};
    Object.keys(obj).forEach(function (path) {
      var parts = path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(function (p) { return p !== ''; });
      var cur = root;
      parts.forEach(function (p, i) {
        var last = i === parts.length - 1;
        var nextIsIndex = /^\d+$/.test(parts[i + 1] || '');
        if (last) cur[p] = obj[path];
        else {
          if (cur[p] === undefined) cur[p] = nextIsIndex ? [] : {};
          cur = cur[p];
        }
      });
    });
    return root;
  }
  function sqlVal(v) {
    if (v === null || v === undefined) return 'NULL';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return "'" + String(v).replace(/'/g, "''") + "'";
  }
  function ident(s) { return '"' + String(s).replace(/"/g, '""') + '"'; }
  function parseCsv(text, delim) {
    delim = delim || ',';
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c === '\r') { }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ''); });
  }
  g.LIB_CSV = { parse: parseCsv, sqlVal: sqlVal, ident: ident };

  t({
    slug: 'json-minifier', cat: 'developer', name: 'تصغير JSON', action: 'صغّر',
    desc: 'يزيل المسافات والأسطر الزائدة من JSON ويعرض الحجم قبل وبعد.',
    kw: 'تصغير json minify ضغط',
    fields: [TA('input', 'JSON', '{"a": 1, "b": [1, 2]}')],
    run: function (v) {
      var p = parseJson(v.input); if (!p.ok) return { error: p.err };
      var out = JSON.stringify(p.v);
      var b = new TextEncoder().encode(v.input).length, a = new TextEncoder().encode(out).length;
      return { out: out, msg: 'الحجم: ' + b + ' بايت ← ' + a + ' بايت (وفّرت ' + Math.max(0, Math.round((1 - a / b) * 100)) + '%).' };
    },
    tests: [{ in: { input: '{ "a": 1 }' }, out: '{"a":1}' }]
  });

  t({
    slug: 'json-sort-keys', cat: 'developer', name: 'ترتيب مفاتيح JSON', action: 'رتّب',
    desc: 'يرتّب مفاتيح JSON أبجديًا في جميع المستويات.',
    kw: 'ترتيب مفاتيح json sort keys',
    fields: [TA('input', 'JSON', '{"b": 1, "a": 2}')],
    run: function (v) {
      var p = parseJson(v.input); if (!p.ok) return { error: p.err };
      return { out: JSON.stringify(sorted(p.v), null, 2) };
    },
    tests: [{ in: { input: '{"b":1,"a":{"d":1,"c":2}}' }, out: '{\n  "a": {\n    "c": 2,\n    "d": 1\n  },\n  "b": 1\n}' }]
  });

  t({
    slug: 'json-flatten', cat: 'developer', name: 'تسطيح JSON', action: 'سطّح',
    desc: 'يحوّل JSON المتداخل لمفاتيح بمسارات نقطية a.b.c.',
    kw: 'تسطيح json flatten dot path',
    fields: [TA('input', 'JSON', '{"a": {"b": 1}}')],
    run: function (v) {
      var p = parseJson(v.input); if (!p.ok) return { error: p.err };
      return { out: JSON.stringify(flat(p.v, '', {}), null, 2) };
    },
    tests: [{ in: { input: '{"a":{"b":1},"c":[10,20]}' }, out: '{\n  "a.b": 1,\n  "c[0]": 10,\n  "c[1]": 20\n}' }]
  });

  t({
    slug: 'json-unflatten', cat: 'developer', name: 'فك تسطيح JSON', action: 'فك',
    desc: 'يرجّع مفاتيح المسارات النقطية لـJSON متداخل تاني.',
    kw: 'فك تسطيح json unflatten nested',
    fields: [TA('input', 'JSON مسطّح', '{"a.b": 1}')],
    run: function (v) {
      var p = parseJson(v.input); if (!p.ok) return { error: p.err };
      return { out: JSON.stringify(unflat(p.v), null, 2) };
    },
    tests: [{ in: { input: '{"a.b":1,"c[0]":2}' }, out: '{\n  "a": {\n    "b": 1\n  },\n  "c": [\n    2\n  ]\n}' }]
  });

  t({
    slug: 'json-escape', cat: 'developer', name: 'تحويل نص لـJSON String', action: 'حوّل',
    desc: 'يحوّل أي نص لسلسلة JSON صالحة بعلامات تنصيص وتهريب الحروف.',
    kw: 'json escape string literal نص',
    fields: [TA('input', 'النص', 'سطر أول\n"مقتبس"')],
    run: function (v) { return { out: JSON.stringify(v.input) }; },
    tests: [{ in: { input: 'a"b' }, out: '"a\\"b"' }]
  });

  t({
    slug: 'json-unescape', cat: 'developer', name: 'فك JSON String', action: 'فك',
    desc: 'يحوّل سلسلة JSON (بين علامات تنصيص) لنص عادي.',
    kw: 'json unescape string فك',
    fields: [TA('input', 'سلسلة JSON', '"a\\nb"')],
    run: function (v) {
      var s = v.input.trim();
      try { var val = JSON.parse(s); if (typeof val !== 'string') return { error: 'المدخل مش سلسلة JSON.' }; return { out: val }; }
      catch (e) {
        try { return { out: JSON.parse('"' + s.replace(/^"|"$/g, '') + '"') }; }
        catch (e2) { return { error: 'مش قادر أفك السلسلة: ' + e.message }; }
      }
    },
    tests: [{ in: { input: '"a\\nb"' }, out: 'a\nb' }]
  });

  t({
    slug: 'json-to-typescript', cat: 'developer', name: 'JSON ← TypeScript', action: 'ولّد',
    desc: 'يولّد واجهات TypeScript من عيّنة JSON.',
    kw: 'typescript interface توليد json',
    fields: [TA('input', 'JSON', '{"id": 1, "name": "x"}'), IN('root', 'اسم الواجهة', 'Root', 'Root')],
    run: function (v) {
      var p = parseJson(v.input); if (!p.ok) return { error: p.err };
      var out = [], seen = {};
      function cap(s) { return String(s || 'Item').replace(/[^A-Za-z0-9_]/g, ' ').split(' ').filter(Boolean).map(function (w) { return w[0].toUpperCase() + w.slice(1); }).join('') || 'Item'; }
      function typeOf(val, name) {
        if (val === null) return 'null';
        if (Array.isArray(val)) return val.length ? typeOf(val[0], name) + '[]' : 'any[]';
        if (typeof val === 'object') { iface(val, name); return name; }
        return typeof val === 'string' ? 'string' : typeof val === 'number' ? 'number' : typeof val === 'boolean' ? 'boolean' : 'any';
      }
      function iface(obj, name) {
        if (seen[name]) return;
        seen[name] = 1;
        var lines = Object.keys(obj).map(function (k) {
          var prop = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
          return '  ' + prop + ': ' + typeOf(obj[k], cap(k)) + ';';
        });
        out.push('export interface ' + name + ' {\n' + lines.join('\n') + '\n}');
      }
      var rootName = cap(v.root || 'Root');
      if (Array.isArray(p.v)) { iface(p.v[0] || {}, rootName); out.unshift('export type ' + rootName + 'List = ' + rootName + '[];'); }
      else iface(p.v, rootName);
      return { out: out.reverse().join('\n\n') };
    },
    tests: [{ in: { input: '{"id":1,"name":"x"}', root: 'User' }, has: 'export interface User' }]
  });

  t({
    slug: 'json-to-sql', cat: 'developer', name: 'JSON ← SQL INSERT', action: 'ولّد',
    desc: 'يحوّل مصفوفة كائنات JSON لبيانات INSERT مع CREATE TABLE.',
    kw: 'sql insert json تحويل قاعدة بيانات',
    fields: [TA('input', 'مصفوفة JSON', '[{"id":1,"name":"a"}]'), IN('table', 'اسم الجدول', 'items', 'items'), SEL('dialect', 'الصيغة', [['pg', 'PostgreSQL'], ['mysql', 'MySQL'], ['sqlite', 'SQLite']], 'pg')],
    run: function (v) {
      var p = parseJson(v.input); if (!p.ok) return { error: p.err };
      var rows = Array.isArray(p.v) ? p.v : [p.v];
      if (!rows.length) return { error: 'مفيش صفوف.' };
      var cols = Object.keys(rows[0]);
      var q = v.dialect === 'mysql' ? '`' : '"';
      function id(s) { return q + String(s).replace(new RegExp(q, 'g'), q + q) + q; }
      var ddl = 'CREATE TABLE ' + id(v.table) + ' (\n' + cols.map(function (c) { return '  ' + id(c) + ' TEXT'; }).join(',\n') + '\n);';
      var ins = rows.map(function (r) {
        return 'INSERT INTO ' + id(v.table) + ' (' + cols.map(id).join(', ') + ') VALUES (' + cols.map(function (c) { return sqlVal(r[c]); }).join(', ') + ');';
      });
      return { out: ddl + '\n\n' + ins.join('\n'), msg: rows.length + ' صف جاهز.' };
    },
    tests: [{ in: { input: '[{"id":1,"name":"a"}]', table: 'items', dialect: 'pg' }, has: "INSERT INTO \"items\"" }]
  });

  t({
    slug: 'csv-to-sql', cat: 'developer', name: 'CSV ← SQL', action: 'ولّد',
    desc: 'يحوّل CSV لبيانات INSERT وCREATE TABLE جاهزة.',
    kw: 'csv sql insert تحويل',
    fields: [TA('input', 'CSV', 'id,name\n1,a'), IN('table', 'اسم الجدول', 'items', 'items')],
    run: function (v) {
      var rows = parseCsv(v.input.trim());
      if (rows.length < 2) return { error: 'CSV لازم يكون فيه سطر عناوين وسطر بيانات على الأقل.' };
      var head = rows[0];
      var ddl = 'CREATE TABLE "' + v.table.replace(/"/g, '""') + '" (\n' + head.map(function (h) { return '  "' + h.trim().replace(/"/g, '""') + '" TEXT'; }).join(',\n') + '\n);';
      var ins = rows.slice(1).map(function (r) {
        return 'INSERT INTO "' + v.table.replace(/"/g, '""') + '" (' + head.map(function (h) { return '"' + h.trim().replace(/"/g, '""') + '"'; }).join(', ') + ') VALUES (' + head.map(function (h, i) {
          var cell = r[i] === undefined ? null : r[i];
          if (typeof cell === 'string' && /^-?\d+(\.\d+)?$/.test(cell.trim())) cell = Number(cell);
          return sqlVal(cell);
        }).join(', ') + ');';
      });
      return { out: ddl + '\n\n' + ins.join('\n'), msg: (rows.length - 1) + ' صف جاهز.' };
    },
    tests: [{ in: { input: 'id,name\n1,a\n2,b', table: 'items' }, has: 'VALUES (1, \'a\')' }]
  });

  t({
    slug: 'sql-in-clause', cat: 'developer', name: 'قايمة SQL IN', action: 'ولّد',
    desc: 'يحوّل قائمة قيم لشرط IN (…) جاهز، بأرقام أو نصوص.',
    kw: 'sql in clause قائمة',
    fields: [TA('input', 'القيم (واحد في كل سطر أو مفصولة بفاصلة)', '1\n2\n3'), SEL('kind', 'النوع', [['auto', 'تلقائي'], ['num', 'أرقام'], ['str', 'نصوص']], 'auto')],
    run: function (v) {
      var items = v.input.split(/[\n,]+/).map(function (s) { return s.trim(); }).filter(function (s) { return s !== ''; });
      if (!items.length) return { error: 'مفيش قيم.' };
      var out = items.map(function (s) {
        var num = /^-?\d+(\.\d+)?$/.test(s);
        if (v.kind === 'num' || (v.kind === 'auto' && num)) return num ? s : sqlVal(s);
        return sqlVal(s);
      });
      return { out: 'IN (' + out.join(', ') + ')', msg: items.length + ' قيمة.' };
    },
    tests: [{ in: { input: '1, 2, x', kind: 'auto' }, out: "IN (1, 2, 'x')" }]
  });

  t({
    slug: 'sql-formatter', cat: 'developer', name: 'تنسيق SQL', action: 'نسّق',
    desc: 'ينسّق استعلام SQL: كلمات كبيرة وأسطر مرتبة.',
    kw: 'sql format تنسيق',
    fields: [TA('input', 'SQL', 'select a,b from t where a=1 and b=2 order by a')],
    run: function (v) {
      var kw = ['select', 'from', 'where', 'and', 'or', 'group by', 'order by', 'having', 'limit', 'offset', 'insert into', 'values', 'update', 'set', 'delete from', 'left join', 'right join', 'inner join', 'join', 'on', 'union all', 'union', 'as', 'case', 'when', 'then', 'else', 'end'];
      var s = ' ' + v.input.replace(/\s+/g, ' ').trim() + ' ';
      kw.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (k) {
        s = s.replace(new RegExp('\\s' + k.replace(/ /g, '\\s+') + '\\s', 'gi'), '\n' + k.toUpperCase() + ' ');
      });
      s = s.replace(/\s*,\s*/g, ',\n  ').replace(/\n{2,}/g, '\n').trim();
      return { out: s };
    },
    tests: [{ in: { input: 'select a from t where a=1' }, has: 'SELECT' }]
  });

  t({
    slug: 'sql-minifier', cat: 'developer', name: 'ضغط SQL', action: 'اضغط',
    desc: 'يحوّل استعلام SQL لسطر واحد من غير مسافات زيادة.',
    kw: 'sql minify ضغط سطر',
    fields: [TA('input', 'SQL', 'SELECT  a\nFROM t\nWHERE a = 1')],
    run: function (v) {
      var s = v.input.replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\s+/g, ' ').trim();
      return { out: s };
    },
    tests: [{ in: { input: 'SELECT  a\nFROM t' }, out: 'SELECT a FROM t' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/dev-json.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
