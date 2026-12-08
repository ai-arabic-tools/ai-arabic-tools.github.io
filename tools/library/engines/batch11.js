/* دفعة ١١: أمان + لغات + بيانات + حسابات + نصوص */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var round = function (x, n) { var p = Math.pow(10, n || 2); return Math.round(x * p) / p; };
  var parseCSV = function (s) { return lines(s).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); }); };
  var rnd = function (n) {
    var out = new Uint8Array(n);
    if (g.crypto && g.crypto.getRandomValues) g.crypto.getRandomValues(out);
    else for (var i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 256);
    return out;
  };
  var toB64u = function (bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    var b64 = typeof btoa === 'function' ? btoa(s) : Buffer.from(bytes).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  /* ---------- security ---------- */
  t({
    slug: 'random-token', cat: 'security', name: 'مولّد توكن عشوائي', action: 'ولّد',
    desc: 'يولّد توكنات عشوائية آمنة (hex أو base64url) للمفاتيح والروابط.',
    kw: 'token توكن عشوائي مفتاح api',
    fields: [NUM('bytes', 'عدد البايتات', 16, 4, 64), SEL('enc', 'الترميز', [['hex', 'hex'], ['b64url', 'base64url']], 'hex'), NUM('count', 'عدد التوكنات', 2, 1, 10)],
    run: function (v) {
      var n = Math.max(4, Math.min(64, Number(v.bytes) || 16)), c = Math.max(1, Math.min(10, Number(v.count) || 1)), out = [];
      for (var i = 0; i < c; i++) {
        var b = rnd(n);
        if (v.enc === 'b64url') out.push(toB64u(b));
        else out.push(Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''));
      }
      return { out: out.join('\n'), msg: c + ' توكن × ' + n + ' بايت' };
    },
    tests: [{ in: { bytes: 16, enc: 'hex', count: 2 }, check: 'regex', re: '^[0-9a-f]{32}\\n[0-9a-f]{32}$' }]
  });

  t({
    slug: 'passphrase-generator', cat: 'security', name: 'مولّد عبارة سرية', action: 'ولّد',
    desc: 'يولّد عبارة سرية من كلمات إنجليزية سهلة الحفظ.',
    kw: 'passphrase عبارة سرية كلمات',
    fields: [NUM('words', 'عدد الكلمات', 4, 3, 8), TXT('sep', 'الفاصل', '-'), CHK('cap', 'أول حرف كابيتال', true), NUM('num', 'حط رقم في الآخر', 0, 0, 9999)],
    run: function (v) {
      var list = ('apple anchor arrow autumn badge bamboo basket beacon bottle bridge butter cabin candle canyon carpet castle cedar cherry circle clever cloud cobalt copper cotton cradle crystal danger desert diamond dolphin dragon eagle ember engine falcon feather forest fossil garden gentle ginger glacier granite harbor helmet hollow honey hunter island jacket jungle kettle ladder lantern lemon library lizard magnet marble meadow melon midnight mirror monkey mountain nectar needle nickel oasis olive orange orchid otter paddle palace paper pebble pepper pigeon pillow planet pocket prairie puzzle quiet rabbit racket raven ribbon river rocket rubber saddle salmon sandal satin school shadow shell silver sketch sliver socket spider spring squash stable star stone summit sunset syrup tablet tango temple thunder ticket timber tomato tunnel turtle umbrella valley velvet violet walnut wander water whistle window winter wizard yellow zebra').split(' ');
      var n = Math.max(3, Math.min(8, Number(v.words) || 4)), parts = [];
      for (var i = 0; i < n; i++) {
        var b = rnd(2), idx = ((b[0] << 8) | b[1]) % list.length, w = list[idx];
        if (v.cap) w = w[0].toUpperCase() + w.slice(1);
        parts.push(w);
      }
      var out = parts.join(v.sep == null || v.sep === '' ? '-' : v.sep);
      if (Number(v.num) > 0) out += String(Number(v.num));
      return { out: out, msg: 'قوة تقريبية: ' + (Math.round(n * Math.log2(list.length))) + ' بت' };
    },
    tests: [{ in: { words: 3, sep: '-', cap: false, num: 0 }, check: 'regex', re: '^[a-z]+-[a-z]+-[a-z]+$' }]
  });

  t({
    slug: 'crc32', cat: 'security', name: 'CRC32', action: 'احسب',
    desc: 'يحسب مجموع التحقق CRC32 للنص أو الملفات النصية.',
    kw: 'crc32 checksum تحقق مجموع',
    fields: [TXT('text', 'النص', 'hello', 6), SEL('out', 'المخرج', [['hex', 'hex'], ['dec', 'رقم عشري']], 'hex')],
    run: function (v) {
      var s = String(v.text || ''), tbl = [], c, n, k;
      for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tbl[n] = c >>> 0; }
      var crc = 0xFFFFFFFF;
      for (var i = 0; i < s.length; i++) crc = tbl[(crc ^ s.charCodeAt(i)) & 0xFF] ^ (crc >>> 8);
      crc = (crc ^ 0xFFFFFFFF) >>> 0;
      return { out: v.out === 'dec' ? String(crc) : ('0x' + crc.toString(16).padStart(8, '0')), msg: s.length + ' حرف' };
    },
    tests: [{ in: { text: 'hello', out: 'hex' }, out: '0x3610a686' }]
  });

  t({
    slug: 'atbash-cipher', cat: 'security', name: 'شفرة أتباش', action: 'حوّل',
    desc: 'شفرة تبديل أبجدية (a↔z) للفك والتشفير.',
    kw: 'atbash شفرة تشفير احرف',
    fields: [TXT('text', 'النص', 'abc', 5)],
    run: function (v) {
      return { out: String(v.text || '').replace(/[a-z]/gi, function (ch) {
        var base = ch >= 'a' && ch <= 'z' ? 97 : 65;
        return String.fromCharCode(base + (25 - (ch.charCodeAt(0) - base)));
      }) };
    },
    tests: [{ in: { text: 'abc xyz' }, out: 'zyx cba' }]
  });

  t({
    slug: 'rail-fence-cipher', cat: 'security', name: 'شفرة السكة', action: 'حوّل',
    desc: 'تشفير وفك شفرة السكة الحديدية (Rail Fence) بعدد مسارات.',
    kw: 'rail fence شفرة سكة تشفير',
    fields: [TXT('text', 'النص', 'wearealltogether', 5), NUM('rails', 'عدد المسارات', 3, 2, 10), SEL('dir', 'الاتجاه', [['enc', 'تشفير'], ['dec', 'فك']], 'enc')],
    run: function (v) {
      var s = String(v.text || '').replace(/\s/g, ''), r = Math.max(2, Math.min(10, Number(v.rails) || 3));
      if (s.length <= r) return { out: s };
      var pattern = [], row = 0, dir = 1;
      for (var i = 0; i < s.length; i++) { pattern.push(row); row += dir; if (row === 0 || row === r - 1) dir = -dir; }
      if (v.dir === 'dec') {
        var counts = [], idx = [], out = new Array(s.length);
        for (var q = 0; q < r; q++) counts.push(0);
        pattern.forEach(function (p) { counts[p]++; });
        var pos = 0;
        for (var q2 = 0; q2 < r; q2++) { idx[q2] = pos; pos += counts[q2]; }
        for (var j = 0; j < s.length; j++) { var pr = pattern[j]; out[j] = s[idx[pr]++]; }
        return { out: out.join('') };
      }
      var buckets = [];
      for (var b2 = 0; b2 < r; b2++) buckets.push('');
      for (var k2 = 0; k2 < s.length; k2++) buckets[pattern[k2]] += s[k2];
      return { out: buckets.join('') };
    },
    tests: [{ in: { text: 'wearealltogether', rails: 3 }, check: 'roundtrip' }]
  });

  t({
    slug: 'password-policy-check', cat: 'security', name: 'فحص قوة كلمة السر', action: 'افحص',
    desc: 'يتأكد إن كلمة السر مطابقة لسياسة (طول، حروف، أرقام، رموز).',
    kw: 'كلمة سر سياسة قوة فحص',
    fields: [TXT('pass', 'كلمة السر', 'Abcdef12!@'), NUM('min', 'أقل طول', 10, 4, 64), CHK('upper', 'حرف كابيتال', true), CHK('lower', 'حرف صغير', true), CHK('digit', 'رقم', true), CHK('symbol', 'رمز', true)],
    run: function (v) {
      var p = String(v.pass || ''), checks = [], ok = 0;
      var add = function (cond, label) { checks.push((cond ? '✅ ' : '❌ ') + label); if (cond) ok++; };
      add(p.length >= (Number(v.min) || 8), 'الطول ' + (Number(v.min) || 8) + ' حرف على الأقل (' + p.length + ')');
      if (v.upper) add(/[A-Z]/.test(p), 'فيه حرف كابيتال');
      if (v.lower) add(/[a-z]/.test(p), 'فيه حرف صغير');
      if (v.digit) add(/\d/.test(p), 'فيه رقم');
      if (v.symbol) add(/[^A-Za-z0-9]/.test(p), 'فيه رمز');
      add(!/^(.)\1+$/.test(p) && !/(123|abc|password|qwerty)/i.test(p), 'مش نمط شائع');
      var total = checks.length;
      var head = ok === total ? '✅ كلمة السر مطابقة للسياسة (' + ok + '/' + total + ')' : '⚠️ ناقص ' + (total - ok) + ' من ' + total;
      return { out: head + '\n\n' + checks.join('\n') };
    },
    tests: [{ in: { pass: 'Zx7#mQ2!pL', min: 10, upper: true, lower: true, digit: true, symbol: true }, has: 'مطابقة' }, { in: { pass: 'abc', min: 10, upper: true, lower: true, digit: true, symbol: true }, has: '❌' }]
  });

  /* ---------- developer ---------- */
  t({
    slug: 'sql-create-table', cat: 'developer', name: 'بناء CREATE TABLE', action: 'ولّد',
    desc: 'يبني جدول SQL من قائمة أعمدة وأنواعها.',
    kw: 'sql create table جدول انشاء',
    fields: [TXT('table', 'اسم الجدول', 'users'), TXT('cols', 'الأعمدة (سطر لكل عمود)', 'id INTEGER PRIMARY KEY\nname TEXT NOT NULL\ncreated_at TIMESTAMP DEFAULT now()', 6), CHK('ifnot', 'IF NOT EXISTS', true)],
    run: function (v) {
      var cols = lines(v.cols).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!cols.length) return { error: 'اكتب عمود واحد على الأقل.' };
      var out = ['CREATE TABLE ' + (v.ifnot ? 'IF NOT EXISTS ' : '') + String(v.table || 'table') + ' ('];
      out.push(cols.map(function (c, i) { return '  ' + c + (i < cols.length - 1 ? ',' : ''); }).join('\n'));
      out.push(');');
      return { out: out.join('\n'), lang: 'sql', msg: cols.length + ' عمود' };
    },
    tests: [{ in: { table: 't', cols: 'id INTEGER', ifnot: false }, out: 'CREATE TABLE t (\n  id INTEGER\n);' }]
  });

  t({
    slug: 'json-to-python', cat: 'developer', name: 'JSON ← Python', action: 'ولّد',
    desc: 'يولّد dataclass بايثون من كائن JSON.',
    kw: 'python dataclass json تحويل',
    fields: [TXT('text', 'JSON', '{"name":"x","age":2}', 6), TXT('name', 'اسم الكلاس', 'Item')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      var pyType = function (val) {
        if (val === null) return 'Optional[Any]';
        if (typeof val === 'string') return 'str';
        if (typeof val === 'boolean') return 'bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
        if (Array.isArray(val)) return 'List[' + pyType(val[0]) + ']';
        return 'Dict[str, Any]';
      };
      var out = ['from dataclasses import dataclass', 'from typing import Any, Dict, List, Optional', '', '', '@dataclass', 'class ' + (v.name || 'Item') + ':'];
      Object.keys(data).forEach(function (k) { out.push('    ' + k.replace(/[^\w]/g, '_') + ': ' + pyType(data[k])); });
      return { out: out.join('\n'), lang: 'python' };
    },
    tests: [{ in: { text: '{"name":"x"}', name: 'Item' }, has: 'class Item:' }]
  });

  t({
    slug: 'json-to-dart', cat: 'developer', name: 'JSON ← Dart', action: 'ولّد',
    desc: 'يولّد كلاس Dart من كائن JSON.',
    kw: 'dart flutter class json تحويل',
    fields: [TXT('text', 'JSON', '{"name":"x","age":2}', 6), TXT('name', 'اسم الكلاس', 'Item')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      var dType = function (val) {
        if (typeof val === 'string') return 'String';
        if (typeof val === 'boolean') return 'bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'double';
        if (Array.isArray(val)) return 'List<' + dType(val[0]) + '>';
        return 'dynamic';
      };
      var keys = Object.keys(data), cls = v.name || 'Item';
      var out = ['class ' + cls + ' {'];
      keys.forEach(function (k) { out.push('  final ' + dType(data[k]) + ' ' + k + ';'); });
      out.push('');
      out.push('  ' + cls + '({');
      keys.forEach(function (k) { out.push('    required this.' + k + ','); });
      out.push('  });');
      out.push('}');
      return { out: out.join('\n'), lang: 'dart' };
    },
    tests: [{ in: { text: '{"name":"x"}', name: 'Item' }, has: 'final String name;' }]
  });

  t({
    slug: 'css-aspect-box', cat: 'developer', name: 'صندوق بنسبة أبعاد', action: 'ولّد',
    desc: 'يولّد كود CSS لصندوق بنسبة أبعاد ثابتة.',
    kw: 'css aspect ratio نسبة ابعاد صندوق',
    fields: [TXT('ratio', 'النسبة (مثال 16:9)', '16:9'), SEL('mode', 'الطريقة', [['modern', 'aspect-ratio'], ['padding', 'padding-top (متوافق)']], 'modern'), TXT('selector', 'المحدد', '.media')],
    run: function (v) {
      var m = String(v.ratio || '16:9').split(':').map(function (x) { return parseFloat(x); });
      if (m.length !== 2 || !m[0] || !m[1]) return { error: 'النسبة لازم تكون زي 16:9.' };
      var sel = v.selector || '.media';
      if (v.mode === 'padding') {
        var pct = round(m[1] / m[0] * 100, 4);
        return { out: sel + ' {\n  position: relative;\n  width: 100%;\n  padding-top: ' + pct + '%;\n}\n\n' + sel + ' > * {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n}', lang: 'css' };
      }
      return { out: sel + ' {\n  aspect-ratio: ' + m[0] + ' / ' + m[1] + ';\n  width: 100%;\n}', lang: 'css' };
    },
    tests: [{ in: { ratio: '16:9', mode: 'modern', selector: '.media' }, has: 'aspect-ratio: 16 / 9' }]
  });

  t({
    slug: 'markdown-table-align', cat: 'developer', name: 'تنسيق جدول Markdown', action: 'نسّق',
    desc: 'يظبط مسافات جدول Markdown ويخليه مقروء في الكود.',
    kw: 'markdown جدول تنسيق محاذاة',
    fields: [TXT('text', 'الجدول', '| a | b |\n| --- | --- |\n| 1 | 22 |', 6)],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.indexOf('|') >= 0; }).map(function (l) {
        return l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); });
      });
      if (rows.length < 2) return { error: 'محتاج صف عناوين وصف فاصل على الأقل.' };
      var cols = Math.max.apply(null, rows.map(function (r) { return r.length; })), widths = [];
      for (var i = 0; i < cols; i++) {
        var w = 3;
        rows.forEach(function (r, ri) { if (ri === 1) return; var cell = r[i] || ''; if (cell.length > w) w = cell.length; });
        widths.push(w);
      }
      var pad = function (s, w) { s = s || ''; return s + ' '.repeat(Math.max(0, w - s.length)); };
      var out = rows.map(function (r, ri) {
        var cells = [];
        for (var j = 0; j < cols; j++) cells.push(ri === 1 ? '-'.repeat(widths[j]) : pad(r[j], widths[j]));
        return '| ' + cells.join(' | ') + ' |';
      });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '|a|b|\n|---|---|\n|1|22|' }, out: '| a   | b   |\n| --- | --- |\n| 1   | 22  |' }]
  });

  /* ---------- data ---------- */
  t({
    slug: 'csv-value-count', cat: 'data',name: 'عد تكرار قيم عمود', action: 'احسب',
    desc: 'يعد تكرار كل قيمة في عمود CSV مرتّبة من الأكثر.',
    kw: 'csv تكرار قيم عمود عد',
    fields: [TXT('text', 'CSV', 'd\nA\nB\nA', 7), TXT('col', 'اسم العمود', 'd')],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var head = rows[0].map(function (h) { return h.trim(); }), idx = head.indexOf(String(v.col || '').trim());
      if (idx < 0) return { error: 'العمود "' + v.col + '" مش موجود.' };
      var m = {}, order = [];
      rows.slice(1).forEach(function (r) { var k = (r[idx] || '').trim(); if (!(k in m)) { m[k] = 0; order.push(k); } m[k]++; });
      var out = order.sort(function (a, b) { return m[b] - m[a] || (a < b ? -1 : 1); }).map(function (k) { return k + ': ' + m[k]; });
      return { out: out.join('\n'), msg: order.length + ' قيمة مختلفة' };
    },
    tests: [{ in: { text: 'd\nA\nB\nA', col: 'd' }, out: 'A: 2\nB: 1' }]
  });

  t({
    slug: 'json-array-chunk', cat: 'data', name: 'تقسيم مصفوفة JSON', action: 'قسّم',
    desc: 'يقسّم مصفوفة JSON لمجموعات بحجم ثابت.',
    kw: 'json مصفوفة تقسيم chunk',
    fields: [TXT('text', 'JSON', '[1,2,3,4,5]', 6), NUM('size', 'حجم المجموعة', 2, 1, 100)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      var size = Math.max(1, Number(v.size) || 2), out = [];
      for (var i = 0; i < data.length; i += size) out.push(data.slice(i, i + size));
      return { out: JSON.stringify(out), msg: out.length + ' مجموعة' };
    },
    tests: [{ in: { text: '[1,2,3,4,5]', size: 2 }, out: '[[1,2],[3,4],[5]]' }]
  });

  t({
    slug: 'json-pick-values', cat: 'data', name: 'قيم مفتاح واحد', action: 'استخرج',
    desc: 'يستخرج قيم مفتاح واحد من مصفوفة كائنات JSON.',
    kw: 'json مفتاح قيم استخراج',
    fields: [TXT('text', 'JSON', '[{"a":1},{"a":2}]', 6), TXT('key', 'المفتاح', 'a'), CHK('csv', 'كمخرج CSV', false)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      var key = String(v.key || '').trim(), vals = [];
      data.forEach(function (r) { if (r && typeof r === 'object' && key in r) vals.push(r[key]); });
      if (!vals.length) return { error: 'المفتاح "' + key + '" مش موجود.' };
      var out = vals.map(function (x) { return x && typeof x === 'object' ? JSON.stringify(x) : String(x); });
      return { out: out.join(v.csv ? ',' : '\n'), msg: vals.length + ' قيمة' };
    },
    tests: [{ in: { text: '[{"a":1},{"a":2}]', key: 'a', csv: false }, out: '1\n2' }]
  });

  t({
    slug: 'csv-swap-columns', cat: 'data', name: 'تبديل عمودين', action: 'بدّل',
    desc: 'يبدّل مكان عمودين في CSV.',
    kw: 'csv تبديل اعمدة',
    fields: [TXT('text', 'CSV', 'a,b\n1,2', 6), TXT('one', 'العمود الأول', 'a'), TXT('two', 'العمود التاني', 'b')],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var head = rows[0].map(function (h) { return h.trim(); });
      var i = head.indexOf(String(v.one || '').trim()), j = head.indexOf(String(v.two || '').trim());
      if (i < 0 || j < 0) return { error: 'لازم العمودين يكونوا موجودين.' };
      return { out: rows.map(function (r) { var c = r.slice(); var tmp = c[i]; c[i] = c[j]; c[j] = tmp; return c.join(','); }).join('\n') };
    },
    tests: [{ in: { text: 'a,b\n1,2', one: 'a', two: 'b' }, out: 'b,a\n2,1' }]
  });

  t({
    slug: 'csv-reverse-rows', cat: 'data', name: 'عكس ترتيب الصفوف', action: 'اعكس',
    desc: 'يعكس ترتيب صفوف CSV ويسيب العناوين في مكانها.',
    kw: 'csv عكس صفوف ترتيب',
    fields: [TXT('text', 'CSV', 'a\n1\n2', 6)],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف واحد على الأقل.' };
      var out = [rows[0].join(',')].concat(rows.slice(1).reverse().map(function (r) { return r.join(','); }));
      return { out: out.join('\n'), msg: (rows.length - 1) + ' صف' };
    },
    tests: [{ in: { text: 'a\n1\n2' }, out: 'a\n2\n1' }]
  });

  /* ---------- utilities ---------- */
  t({
    slug: 'baking-pan-convert', cat: 'utilities',name: 'يحوّل مقاس الصينية ويعدّل وقت الخبز حسب المقاس.', action: 'حوّل',
    desc: 'يعدّل وقت الوصفة عند تغيير مقاس الصينية.',
    kw: 'صينية خبز مقاس وصفة وقت',
    fields: [NUM('w1', 'عرض الصينية الأصلية (سم)', 20, 5, 60), NUM('l1', 'طولها (سم)', 20, 5, 60), NUM('w2', 'عرض صينيتك (سم)', 25, 5, 60), NUM('l2', 'طولها (سم)', 25, 5, 60), NUM('time', 'وقت الوصفة (دقيقة)', 30, 1, 300)],
    run: function (v) {
      var a1 = (Number(v.w1) || 0) * (Number(v.l1) || 0), a2 = (Number(v.w2) || 0) * (Number(v.l2) || 0);
      if (!a1) return { error: 'مقاسات الأصلية غلط.' };
      var factor = a2 / a1, time = (Number(v.time) || 0) * Math.pow(factor, 0.6);
      return { out: 'معامل المساحة: ' + round(factor, 2) + '\nالوقت المقترح: ' + Math.round(time) + ' دقيقة\n\nنصيحة: قلّل الحرارة ١٠° لو الصينية أعمق، وابدأ تفحص قبل الميعاد بـ٥ دقايق.' };
    },
    tests: [{ in: { w1: 20, l1: 20, w2: 25, l2: 25, time: 30 }, has: '1.56' }]
  });

  t({
    slug: 'paper-size', cat: 'utilities', name: 'مقاسات الورق', action: 'اعرض',
    desc: 'مقاسات A0–A6 بالمليمتر والبكسل عند أي دقة.',
    kw: 'ورق a4 a3 مقاس طباعة بكسل',
    fields: [SEL('size', 'المقاس', [['A0', 'A0'], ['A1', 'A1'], ['A2', 'A2'], ['A3', 'A3'], ['A4', 'A4'], ['A5', 'A5'], ['A6', 'A6']], 'A4'), NUM('dpi', 'الدقة (DPI)', 96, 72, 1200)],
    run: function (v) {
      var dims = { A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297], A5: [148, 210], A6: [105, 148] };
      var d = dims[v.size] || dims.A4, dpi = Number(v.dpi) || 96;
      var px = function (mm) { return Math.round(mm / 25.4 * dpi); };
      return { out: v.size + ': ' + d[0] + ' × ' + d[1] + ' مم\nبالبوصة: ' + round(d[0] / 25.4, 2) + ' × ' + round(d[1] / 25.4, 2) + ' بوصة\nعند ' + dpi + ' DPI: ' + px(d[0]) + ' × ' + px(d[1]) + ' بكسل' };
    },
    tests: [{ in: { size: 'A4', dpi: 96 }, has: '794 × 1123' }]
  });

  t({
    slug: 'inflation-adjust', cat: 'utilities', name: 'أثر التضخم', action: 'احسب',
    desc: 'يحسب قيمة مبلغ بعد سنوات بمعدل تضخم، وقوته الشرائية.',
    kw: 'تضخم قيمة فلوس مستقبل',
    fields: [NUM('amount', 'المبلغ', 1000, 0, 100000000), NUM('rate', 'التضخم السنوي %', 10, 0, 200), NUM('years', 'عدد السنوات', 2, 0, 60)],
    run: function (v) {
      var f = Math.pow(1 + (Number(v.rate) || 0) / 100, Number(v.years) || 0);
      var future = (Number(v.amount) || 0) * f;
      return { out: 'عشان تشتري نفس الحاجة بعد ' + v.years + ' سنة هتحتاج: ' + Math.round(future) + '\n\nقوة شرائية ' + v.amount + ' بعد ' + v.years + ' سنة = ' + Math.round(v.amount / f) + '\nمعامل التضخم: ×' + round(f, 3) };
    },
    tests: [{ in: { amount: 1000, rate: 10, years: 2 }, has: '1210' }]
  });

  t({
    slug: 'vat-extract', cat: 'utilities', name: 'استخراج الضريبة', action: 'احسب',
    desc: 'يستخرج قيمة الضريبة من سعر شامل ويطلع السعر قبلها.',
    kw: 'ضريبة vat شامل استخراج',
    fields: [NUM('gross', 'السعر شامل الضريبة', 114, 0, 100000000), NUM('rate', 'نسبة الضريبة %', 14, 0, 100)],
    run: function (v) {
      var gross = Number(v.gross) || 0, rate = (Number(v.rate) || 0) / 100;
      var net = gross / (1 + rate);
      return { out: 'قبل الضريبة: ' + round(net, 2) + '\nالضريبة (' + v.rate + '%): ' + round(gross - net, 2) + '\nالإجمالي: ' + round(gross, 2) };
    },
    tests: [{ in: { gross: 114, rate: 14 }, has: 'قبل الضريبة: 100' }]
  });

  /* ---------- text ---------- */
  t({
    slug: 'text-unique-words', cat: 'text', name: 'كلمات فريدة', action: 'استخرج',
    desc: 'يسرد كل كلمة مرة واحدة مع عدد مرات تكرارها.',
    kw: 'كلمات فريدة تكرار مفردات',
    fields: [TXT('text', 'النص', 'a b a c', 5), CHK('sort', 'ترتيب أبجدي', true), CHK('ignore', 'تجاهل حالة الحروف', true)],
    run: function (v) {
      var words = String(v.text || '').match(/[\w\u0600-\u06FF']+/g) || [], m = {}, order = [];
      words.forEach(function (w) {
        var k = v.ignore ? w.toLowerCase() : w;
        if (!(k in m)) { m[k] = 0; order.push(k); }
        m[k]++;
      });
      if (!order.length) return { error: 'مفيش كلمات.' };
      if (v.sort) order.sort();
      return { out: order.map(function (k) { return k + ' (' + m[k] + ')'; }).join('\n'), msg: order.length + ' كلمة فريدة من ' + words.length };
    },
    tests: [{ in: { text: 'a b a c', sort: true, ignore: true }, out: 'a (2)\nb (1)\nc (1)' }]
  });

  t({
    slug: 'text-sentence-length', cat: 'text', name: 'طول الجمل', action: 'احسب',
    desc: 'يحسب متوسط طول الجملة وأطولها وأقصرها.',
    kw: 'جمل طول متوسط احصاء',
    fields: [TXT('text', 'النص', 'a b. c d e.', 5)],
    run: function (v) {
      var sents = String(v.text || '').split(/[.!?؟。]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!sents.length) return { error: 'مفيش جمل.' };
      var counts = sents.map(function (s) { return (s.match(/[\w\u0600-\u06FF]+/g) || []).length; });
      var sum = counts.reduce(function (a, b) { return a + b; }, 0);
      var maxI = counts.indexOf(Math.max.apply(null, counts)), minI = counts.indexOf(Math.min.apply(null, counts));
      return { out: 'عدد الجمل: ' + sents.length + '\nمتوسط الكلمات: ' + round(sum / counts.length, 2) + '\nأطول جملة: ' + counts[maxI] + ' كلمة\nأقصر جملة: ' + counts[minI] + ' كلمة\n\nأطول جملة نصًا:\n' + sents[maxI] };
    },
    tests: [{ in: { text: 'a b. c d e.' }, has: 'متوسط الكلمات: 2.5' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch11.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
