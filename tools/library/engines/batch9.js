/* دفعة ٩: CSS/JS + نصوص + بيانات + حسابات */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var round = function (x, n) { var p = Math.pow(10, n || 2); return Math.round(x * p) / p; };

  /* ---------- CSS / JS ---------- */
  t({
    slug: 'css-clamp', cat: 'developer', name: 'مولّد خط متجاوب clamp', action: 'ولّد',
    desc: 'يولّد كود clamp() لحجم خط بيتغيّر مع عرض الشاشة.',
    kw: 'css clamp خط متجاوب typography',
    fields: [NUM('min', 'أصغر حجم (px)', 16, 8, 100), NUM('max', 'أكبر حجم (px)', 24, 8, 200), NUM('minvw', 'أصغر شاشة (px)', 320, 200, 2000), NUM('maxvw', 'أكبر شاشة (px)', 1280, 400, 4000)],
    run: function (v) {
      var slope = (v.max - v.min) / (v.maxvw - v.minvw);
      var intersect = v.min - slope * v.minvw;
      var preferred = round(intersect, 2) + 'px + ' + round(slope * 100, 4) + 'vw';
      return { out: 'font-size: clamp(' + v.min + 'px, ' + preferred + ', ' + v.max + 'px);' };
    },
    tests: [{ in: { min: 16, max: 24, minvw: 320, maxvw: 1280 }, has: 'clamp(16px' }]
  });

  t({
    slug: 'css-grid-code', cat: 'developer', name: 'مولّد شبكة CSS', action: 'ولّد',
    desc: 'يولّد كود grid-template-columns متجاوب مع مسافات.',
    kw: 'css grid شبكة كود',
    fields: [NUM('cols', 'عدد الأعمدة', 3, 1, 12), NUM('gap', 'المسافة (px)', 16, 0, 100), SEL('mode', 'النمط', [['repeat', 'repeat(تلقائي)'], ['explicit', 'أعمدة صريحة']], 'repeat')],
    run: function (v) {
      var cols = Math.max(1, Number(v.cols) || 3), gap = Number(v.gap) || 0;
      var tpl = v.mode === 'repeat' ? 'repeat(auto-fit, minmax(220px, 1fr))' : Array(cols).fill('1fr').join(' ');
      return { out: '.grid {\n  display: grid;\n  grid-template-columns: ' + tpl + ';\n  gap: ' + gap + 'px;\n}', lang: 'css' };
    },
    tests: [{ in: { cols: 3, gap: 16, mode: 'explicit' }, out: '.grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n  gap: 16px;\n}' }]
  });

  t({
    slug: 'html-tags-used', cat: 'developer', name: 'الوسوم المستخدمة', action: 'استخرج',
    desc: 'يسرد كل وسوم HTML المستخدمة في الكود وعدد كل واحد.',
    kw: 'html وسوم tags استخراج',
    fields: [TXT('text', 'HTML', '<div><p>نص</p><p>تاني</p><a href="#">لينك</a></div>', 6)],
    run: function (v) {
      var m = {}, re = /<([a-zA-Z][\w-]*)/g, x;
      while ((x = re.exec(String(v.text || '')))) {
        var tag = x[1].toLowerCase();
        m[tag] = (m[tag] || 0) + 1;
      }
      var out = Object.keys(m).sort().map(function (k) { return k + ': ' + m[k]; });
      return { out: out.join('\n') || 'مفيش وسوم.', msg: Object.keys(m).length + ' نوع' };
    },
    tests: [{ in: { text: '<div><p>a</p></div>' }, has: 'p: 1' }]
  });

  t({
    slug: 'json-to-go', cat: 'developer', name: 'JSON ← هيكل Go', action: 'ولّد',
    desc: 'يولّد struct في Go من كائن JSON.',
    kw: 'go struct json golang',
    fields: [TXT('text', 'JSON', '{"name":"أسامة","age":22,"tags":["a"]}', 6), TXT('name', 'اسم الـstruct', 'Item')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      var goType = function (val) {
        if (val === null) return 'interface{}';
        if (typeof val === 'string') return 'string';
        if (typeof val === 'boolean') return 'bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float64';
        if (Array.isArray(val)) return '[]' + goType(val[0]);
        return 'struct{}';
      };
      var pascal = function (s) { return String(s).replace(/(^|_|-|\s)(\w)/g, function (m, a, b) { return b.toUpperCase(); }); };
      var out = ['type ' + (v.name || 'Item') + ' struct {'];
      Object.keys(data).forEach(function (k) {
        out.push('  ' + pascal(k) + ' ' + goType(data[k]) + ' `json:"' + k + '"`');
      });
      out.push('}');
      return { out: out.join('\n'), lang: 'go' };
    },
    tests: [{ in: { text: '{"name":"x","age":2}', name: 'Item' }, has: 'Name string' }]
  });

  t({
    slug: 'sql-select-builder', cat: 'developer', name: 'بناء استعلام SELECT', action: 'ولّد',
    desc: 'يبني استعلام SELECT من الأعمدة والجدول والشرط.',
    kw: 'sql select استعلام بناء',
    fields: [TXT('table', 'الجدول', 'users'), TXT('cols', 'الأعمدة (فاضي = *)', 'id, name'), TXT('where', 'الشرط (بدون WHERE)', 'age > 18'), NUM('limit', 'LIMIT (0 = بدون)', 10, 0, 100000), TXT('order', 'ORDER BY', 'id DESC')],
    run: function (v) {
      var cols = String(v.cols || '').trim() || '*';
      var sql = 'SELECT ' + cols + ' FROM ' + String(v.table || 'table');
      if (String(v.where || '').trim()) sql += ' WHERE ' + String(v.where).trim();
      if (String(v.order || '').trim()) sql += ' ORDER BY ' + String(v.order).trim();
      if (Number(v.limit) > 0) sql += ' LIMIT ' + Number(v.limit);
      return { out: sql + ';', lang: 'sql' };
    },
    tests: [{ in: { table: 't', cols: 'a', where: 'b=1', limit: 5, order: '' }, out: 'SELECT a FROM t WHERE b=1 LIMIT 5;' }]
  });

  t({
    slug: 'markdown-badge', cat: 'developer', name: 'شارة Markdown', action: 'ولّد',
    desc: 'يولّد كود شارة shields.io جاهز لـREADME.',
    kw: 'markdown شارة badge readme',
    fields: [TXT('label', 'النص', 'build'), TXT('value', 'القيمة', 'passing'), TXT('color', 'اللون', 'brightgreen'), TXT('link', 'لينك (اختياري)', '')],
    run: function (v) {
      var enc = function (s) { return encodeURIComponent(String(s || '')).replace(/-/g, '--').replace(/_/g, '__'); };
      var img = 'https://img.shields.io/badge/' + enc(v.label) + '-' + enc(v.value) + '-' + (v.color || 'blue');
      var out = v.link ? '[![badge](' + img + ')](' + v.link + ')' : '![badge](' + img + ')';
      return { out: out };
    },
    tests: [{ in: { label: 'build', value: 'passing', color: 'green', link: '' }, has: 'img.shields.io/badge/build-passing-green' }]
  });

  t({
    slug: 'env-sort', cat: 'developer', name: 'ترتيب ملف .env', action: 'رتّب',
    desc: 'يرتّب متغيّرات البيئة أبجديًا ويشيل المكرر.',
    kw: 'env ترتيب متغيرات بيئة',
    fields: [TXT('text', '.env', 'B=2\nA=1\nB=3\n# تعليق', 6)],
    run: function (v) {
      var seen = {}, keys = [], comments = [];
      lines(v.text).forEach(function (l) {
        var s = l.trim();
        if (!s) return;
        if (s[0] === '#') { comments.push(s); return; }
        var i = s.indexOf('=');
        if (i < 0) return;
        var k = s.slice(0, i).trim();
        if (!(k in seen)) keys.push(k);
        seen[k] = s.slice(i + 1).trim();
      });
      var out = keys.sort().map(function (k) { return k + '=' + seen[k]; });
      return { out: comments.concat(out).join('\n'), msg: keys.length + ' متغيّر' };
    },
    tests: [{ in: { text: 'B=2\nA=1\nB=3' }, out: 'A=1\nB=3' }]
  });

  /* ---------- نصوص ---------- */
  t({
    slug: 'reverse-words', cat: 'text', name: 'عكس ترتيب الكلمات', action: 'اعكس',
    desc: 'يقلب ترتيب الكلمات في كل سطر من غير ما يقلب الحروف.',
    kw: 'عكس كلمات ترتيب',
    fields: [TXT('text', 'النص', 'أنا بحب القهوة', 4)],
    run: function (v) { return { out: lines(v.text).map(function (l) { return l.trim().split(/\s+/).reverse().join(' '); }).join('\n') }; },
    tests: [{ in: { text: 'a b c' }, out: 'c b a' }]
  });

  t({
    slug: 'join-lines', cat: 'text', name: 'ضم السطور', action: 'اضم',
    desc: 'يضم كل السطور في سطر واحد بفاصل تختاره.',
    kw: 'ضم سطور فاصل دمج',
    fields: [TXT('text', 'السطور', 'a\nb\nc', 6), TXT('sep', 'الفاصل', ', '), CHK('quote', 'حط كل سطر بين علامات تنصيص', false)],
    run: function (v) {
      var ls = lines(v.text).filter(function (l) { return l.trim(); });
      var out = ls.map(function (l) { return v.quote ? '"' + l.trim() + '"' : l.trim(); }).join(v.sep == null ? ', ' : v.sep);
      return { out: out, msg: ls.length + ' سطر' };
    },
    tests: [{ in: { text: 'a\nb', sep: ', ', quote: false }, out: 'a, b' }]
  });

  t({
    slug: 'quote-lines', cat: 'text',name: 'تغليف السطور بعلامات', action: 'غلّف',
    desc: 'يغلّف كل سطر بعلامات تنصيص أو أقواس.',
    kw: 'علامات تنصيص quotes سطور',
    fields: [TXT('text', 'السطور', 'a\nb', 6), SEL('type', 'النوع', [['double', '" "'], ['single', "' '"], ['backtick', '` `'], ['paren', '( )'], ['bracket', '[ ]']], 'double')],
    run: function (v) {
      var pair = { double: ['"', '"'], single: ["'", "'"], backtick: ['`', '`'], paren: ['(', ')'], bracket: ['[', ']'] }[v.type] || ['"', '"'];
      return { out: lines(v.text).map(function (l) { return l.trim() ? pair[0] + l + pair[1] : l; }).join('\n') };
    },
    tests: [{ in: { text: 'a\nb', type: 'double' }, out: '"a"\n"b"' }]
  });

  t({
    slug: 'add-affix-lines', cat: 'text', name: 'إضافة بادئة ولاحقة', action: 'ضيف',
    desc: 'يضيف نص في أول وآخر كل سطر (زي علامات HTML أو ترقيم).',
    kw: 'بادئة لاحقة سطور اضافة',
    fields: [TXT('text', 'السطور', 'a\nb', 6), TXT('pre', 'في الأول', '<li>'), TXT('post', 'في الآخر', '</li>')],
    run: function (v) {
      return { out: lines(v.text).map(function (l) { return l.trim() ? (v.pre || '') + l + (v.post || '') : l; }).join('\n') };
    },
    tests: [{ in: { text: 'a', pre: '<li>', post: '</li>' }, out: '<li>a</li>' }]
  });

  t({
    slug: 'blockquote-lines', cat: 'text', name: 'اقتباس Markdown', action: 'حوّل',
    desc: 'يحوّل كل سطر لاقتباس Markdown بعلامة >.',
    kw: 'markdown اقتباس quote',
    fields: [TXT('text', 'النص', 'كلام مقتبس\nسطر تاني', 6)],
    run: function (v) { return { out: lines(v.text).map(function (l) { return '> ' + l; }).join('\n') }; },
    tests: [{ in: { text: 'a' }, out: '> a' }]
  });

  t({
    slug: 'lines-to-sql-values', cat: 'data', name: 'سطور ← VALUES', action: 'ولّد',
    desc: 'يحوّل الأسطر لأزواج (…) جاهزة لجوه INSERT VALUES.',
    kw: 'sql values صفوف ادراج',
    fields: [TXT('text', 'الأسطر (افصل الأعمدة بفاصلة)', '1,أسامة\n2,سارة', 6), SEL('quote', 'اقتباس', [['auto', 'تلقائي (رقم = بدون)'], ['all', 'كل حاجة نص']], 'auto')],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) {
        return l.split(',').map(function (c) {
          var val = c.trim();
          if (v.quote === 'auto' && val !== '' && !isNaN(Number(val))) return val;
          return "'" + val.replace(/'/g, "''") + "'";
        }).join(', ');
      });
      if (!rows.length) return { error: 'مفيش سطور.' };
      return { out: '(' + rows.join('),\n(') + ')', msg: rows.length + ' صف' };
    },
    tests: [{ in: { text: '1,a', quote: 'auto' }, out: "(1, 'a')" }]
  });

  t({
    slug: 'text-indent-lines', cat: 'text', name: 'إزاحة السطور', action: 'زح',
    desc: 'يزيح كل سطر بعدد مسافات أو تاب.',
    kw: 'ازاحة مسافات تاب indent',
    fields: [TXT('text', 'النص', 'a\nb', 6), NUM('n', 'عدد المسافات', 4, 0, 40), CHK('tab', 'استخدم تاب بدل مسافات', false)],
    run: function (v) {
      var pad = v.tab ? '\t'.repeat(Math.max(1, Math.round((Number(v.n) || 4) / 4))) : ' '.repeat(Number(v.n) || 0);
      return { out: lines(v.text).map(function (l) { return l.trim() ? pad + l : l; }).join('\n') };
    },
    tests: [{ in: { text: 'a', n: 2, tab: false }, out: '  a' }]
  });

  /* ---------- بيانات ---------- */
  t({
    slug: 'json-to-markdown-table', cat: 'data', name: 'JSON ← جدول Markdown', action: 'حوّل',
    desc: 'يحوّل مصفوفة كائنات JSON لجدول Markdown.',
    kw: 'json markdown جدول تحويل',
    fields: [TXT('text', 'JSON', '[{"name":"أسامة","age":22}]', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data) || !data.length) return { error: 'لازم مصفوفة فيها عناصر.' };
      var cols = [];
      data.forEach(function (r) { Object.keys(r || {}).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
      var out = ['| ' + cols.join(' | ') + ' |', '| ' + cols.map(function () { return '---'; }).join(' | ') + ' |'];
      data.forEach(function (r) { out.push('| ' + cols.map(function (c) { return r[c] == null ? '' : String(r[c]); }).join(' | ') + ' |'); });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '[{"a":1,"b":2}]' }, has: '| a | b |' }]
  });

  t({
    slug: 'json-keys-to-columns', cat: 'data', name: 'JSON ← أعمدة', action: 'حوّل',
    desc: 'يحوّل مصفوفة كائنات لجدول CSV بكل المفاتيح كأعمدة.',
    kw: 'json csv اعمدة جدول',
    fields: [TXT('text', 'JSON', '[{"a":1},{"b":2}]', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      var cols = [];
      data.forEach(function (r) { Object.keys(r || {}).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
      var out = [cols.join(',')].concat(data.map(function (r) { return cols.map(function (c) { return r[c] == null ? '' : String(r[c]); }).join(','); }));
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '[{"a":1},{"b":2}]' }, out: 'a,b\n1,\n,2' }]
  });

  t({
    slug: 'csv-header-normalize', cat: 'data', name: 'تنسيق عناوين CSV', action: 'نسّق',
    desc: 'يحوّل عناوين الأعمدة لصيغة snake_case أو camelCase.',
    kw: 'csv عناوين snake camel تنسيق',
    fields: [TXT('text', 'CSV', 'First Name,Last Name,Age (years)\nأسامة,العوني,22', 6), SEL('style', 'الصيغة', [['snake', 'snake_case'], ['camel', 'camelCase'], ['kebab', 'kebab-case']], 'snake')],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (rows.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var conv = function (h) {
        var parts = String(h).trim().toLowerCase().replace(/[^\w\u0600-\u06FF]+/g, ' ').trim().split(/\s+/);
        if (v.style === 'camel') return parts.map(function (p, i) { return i ? p[0].toUpperCase() + p.slice(1) : p; }).join('');
        return parts.join(v.style === 'kebab' ? '-' : '_');
      };
      rows[0] = rows[0].map(conv);
      return { out: rows.map(function (r) { return r.join(','); }).join('\n') };
    },
    tests: [{ in: { text: 'First Name,Age\nx,1', style: 'snake' }, out: 'first_name,age\nx,1' }]
  });

  t({
    slug: 'csv-fill-empty', cat: 'data', name: 'تعبئة الخلايا الفاضية', action: 'املأ',
    desc: 'يحط قيمة افتراضية في الخلايا الفاضية في CSV.',
    kw: 'csv خلايا فاضية تعبئة',
    fields: [TXT('text', 'CSV', 'a,b\n1,\n,2', 6), TXT('fill', 'القيمة', '0')],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      var out = rows.map(function (r) { return r.map(function (c) { return c.trim() === '' ? (v.fill == null ? '' : v.fill) : c; }).join(','); });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a,b\n1,\n,2', fill: '0' }, out: 'a,b\n1,0\n0,2' }]
  });

  t({
    slug: 'ndjson-merge', cat: 'data', name: 'دمج ملفات NDJSON', action: 'ادمج',
    desc: 'يضم أسطر NDJSON من مصدرين في مخرج واحد.',
    kw: 'ndjson دمج jsonl',
    fields: [TXT('a', 'الأول', '{"a":1}', 5), TXT('b', 'التاني', '{"a":2}', 5)],
    run: function (v) {
      var all = lines(v.a).concat(lines(v.b)).filter(function (l) { return l.trim(); });
      var ok = 0, out = [];
      all.forEach(function (l) { try { JSON.parse(l); out.push(l.trim()); ok++; } catch (e) {} });
      if (!ok) return { error: 'مفيش أسطر JSON صالحة.' };
      return { out: out.join('\n'), msg: ok + ' سطر' };
    },
    tests: [{ in: { a: '{"a":1}', b: '{"b":2}' }, out: '{"a":1}\n{"b":2}' }]
  });

  t({
    slug: 'json-to-query-string', cat: 'data', name: 'JSON ← Query String', action: 'حوّل',
    desc: 'يحوّل كائن JSON لسلسلة استعلام للروابط.',
    kw: 'query string json لينك تحويل',
    fields: [TXT('text', 'JSON', '{"q":"أدوات","page":2,"tags":["a","b"]}', 5)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var parts = [];
      Object.keys(data).forEach(function (k) {
        var val = data[k];
        if (Array.isArray(val)) val.forEach(function (x) { parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(x)); });
        else parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(val == null ? '' : val));
      });
      return { out: '?' + parts.join('&') };
    },
    tests: [{ in: { text: '{"a":1,"b":"x y"}' }, out: '?a=1&b=x%20y' }]
  });

  t({
    slug: 'json-to-xml', cat: 'data', name: 'JSON ← XML', action: 'حوّل',
    desc: 'يحوّل كائن JSON لـXML بعناصر متداخلة.',
    kw: 'json xml تحويل',
    fields: [TXT('text', 'JSON', '{"item":{"name":"a","qty":2}}', 6), TXT('root', 'العنصر الأساسي', 'root')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
      var build = function (node, name, depth) {
        var pad = '  '.repeat(depth);
        if (Array.isArray(node)) return node.map(function (x) { return build(x, name, depth); }).join('\n');
        if (node && typeof node === 'object') {
          var inner = Object.keys(node).map(function (k) { return build(node[k], k, depth + 1); }).join('\n');
          return pad + '<' + name + '>\n' + inner + '\n' + pad + '</' + name + '>';
        }
        return pad + '<' + name + '>' + esc(node == null ? '' : node) + '</' + name + '>';
      };
      var root = String(v.root || 'root').replace(/[^\w-]/g, '');
      return { out: '<?xml version="1.0" encoding="UTF-8"?>\n' + build(data, root, 0), lang: 'xml' };
    },
    tests: [{ in: { text: '{"a":1}', root: 'r' }, has: '<a>1</a>' }]
  });

  /* ---------- حسابات ---------- */
  t({
    slug: 'days-in-month', cat: 'utilities', name: 'أيام الشهر', action: 'اعرف',
    desc: 'يقول عدد أيام أي شهر في أي سنة.',
    kw: 'ايام شهر كام يوم',
    fields: [NUM('month', 'الشهر (1-12)', 2, 1, 12), NUM('year', 'السنة', 2026, 1900, 2200)],
    run: function (v) {
      var days = new Date(Date.UTC(Number(v.year), Number(v.month), 0)).getUTCDate();
      var names = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      return { out: names[Number(v.month) - 1] + ' ' + v.year + ': ' + days + ' يوم' };
    },
    tests: [{ in: { month: 2, year: 2024 }, has: '29 يوم' }]
  });

  t({
    slug: 'leap-year', cat: 'utilities', name: 'فحص السنة الكبيسة', action: 'افحص',
    desc: 'يتأكد إن السنة كبيسة (٣٦٦ يوم) ولا عادية.',
    kw: 'سنة كبيسة 366 فبراير',
    fields: [NUM('year', 'السنة', 2026, 1, 9999)],
    run: function (v) {
      var y = Number(v.year) || 0;
      var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      return { out: (leap ? '✅ ' + y + ' سنة كبيسة (٣٦٦ يوم)' : '❌ ' + y + ' سنة عادية (٣٦٥ يوم)') + '\nفبراير: ' + (leap ? 29 : 28) + ' يوم' };
    },
    tests: [{ in: { year: 2000 }, has: 'كبيسة' }, { in: { year: 1900 }, has: 'عادية' }]
  });

  t({
    slug: 'coffee-ratio', cat: 'utilities', name: 'نسبة القهوة', action: 'احسب',
    desc: 'يحسب كمية القهوة والماء حسب النسبة اللي تحبها.',
    kw: 'قهوة نسبة ماء جرام',
    fields: [NUM('cups', 'عدد الأكواب', 2, 1, 20), NUM('ml', 'حجم الكوب (مل)', 250, 30, 1000), NUM('ratio', 'النسبة (١ جرام لكل كام مل)', 16, 8, 20)],
    run: function (v) {
      var water = (Number(v.cups) || 1) * (Number(v.ml) || 250);
      var coffee = water / (Number(v.ratio) || 16);
      return { out: 'الماء: ' + Math.round(water) + ' مل\nالقهوة: ' + (Math.round(coffee * 10) / 10) + ' جرام\n\nلكل كوب: ' + Math.round(water / (Number(v.cups) || 1)) + ' مل ماء و' + (Math.round(coffee / (Number(v.cups) || 1) * 10) / 10) + ' جرام' };
    },
    tests: [{ in: { cups: 2, ml: 250, ratio: 16 }, has: '31.3' }]
  });

  t({
    slug: 'paint-calculator', cat: 'utilities',name: 'حاسبة كمية الدهان', action: 'احسب',
    desc: 'يحسب كمية الدهان المطلوبة لمساحة الحوائط وعدد الأوجه.',
    kw: 'دهان حاسبة حوائط لتر',
    fields: [NUM('w', 'طول الغرفة (م)', 5, 1, 100), NUM('l', 'عرض الغرفة (م)', 4, 1, 100), NUM('h', 'ارتفاع الحوائط (م)', 3, 1, 20), NUM('coats', 'عدد الأوجه', 2, 1, 5), NUM('cover', 'تغطية اللتر (م²)', 10, 3, 20)],
    run: function (v) {
      var area = 2 * (v.w + v.l) * v.h;
      var liters = area * v.coats / (v.cover || 10);
      return { out: 'مساحة الحوائط: ' + (Math.round(area * 10) / 10) + ' م²\nالدهان المطلوب: ' + (Math.round(liters * 10) / 10) + ' لتر (' + v.coats + ' وجه)\n\nاشترى حوالي ' + Math.ceil(liters) + ' لتر عشان الزيادة.' };
    },
    tests: [{ in: { w: 5, l: 4, h: 3, coats: 2, cover: 10 }, has: '10.8' }]
  });

  t({
    slug: 'electricity-cost', cat: 'utilities', name: 'تكلفة الكهرباء', action: 'احسب',
    desc: 'يحسب استهلاك جهاز بالكيلووات/ساعة وتكلفته الشهرية.',
    kw: 'كهرباء وات كيلوواط تكلفة فاتورة',
    fields: [NUM('watt', 'قدرة الجهاز (وات)', 1500, 1, 20000), NUM('hours', 'ساعات التشغيل يوميًا', 2, 0, 24), NUM('price', 'سعر الكيلووات/ساعة', 1.7, 0, 100), NUM('days', 'عدد الأيام', 30, 1, 365)],
    run: function (v) {
      var kwh = (Number(v.watt) || 0) / 1000 * (Number(v.hours) || 0) * (Number(v.days) || 30);
      var cost = kwh * (Number(v.price) || 0);
      return { out: 'الاستهلاك: ' + (Math.round(kwh * 100) / 100) + ' ك.و.س\nالتكلفة: ' + (Math.round(cost * 100) / 100) + '\n\nفي السنة: ' + (Math.round(kwh * 12 * 100) / 100) + ' ك.و.س = ' + (Math.round(cost * 12 * 100) / 100) };
    },
    tests: [{ in: { watt: 1000, hours: 1, price: 2, days: 30 }, has: '60' }]
  });

  t({
    slug: 'fuel-efficiency', cat: 'utilities', name: 'استهلاك الوقود', action: 'حوّل',
    desc: 'يحوّل بين كم/لتر و لتر/١٠٠كم و MPG.',
    kw: 'وقود بنزين استهلاك mpg',
    fields: [NUM('value', 'القيمة', 12, 0, 1000), SEL('unit', 'الوحدة', [['kmpl', 'كم لكل لتر'], ['l100', 'لتر لكل ١٠٠ كم'], ['mpg', 'ميل لكل جالون (أمريكي)']], 'kmpl')],
    run: function (v) {
      var val = Number(v.value) || 0, kmpl = v.unit === 'kmpl' ? val : v.unit === 'l100' ? (val > 0 ? 100 / val : 0) : val * 0.425144;
      return { out: 'كم/لتر: ' + round(kmpl, 2) + '\nلتر/١٠٠كم: ' + (kmpl > 0 ? round(100 / kmpl, 2) : '—') + '\nMPG: ' + round(kmpl / 0.425144, 2) };
    },
    tests: [{ in: { value: 10, unit: 'kmpl' }, has: 'كم/لتر: 10' }]
  });

  t({
    slug: 'pin-generator', cat: 'security', name: 'مولّد PIN', action: 'ولّد',
    desc: 'يولّد أرقام سرية (PIN) عشوائية آمنة بطول تحدده.',
    kw: 'pin رقم سري رمز توليد',
    fields: [NUM('len', 'الطول', 6, 4, 12), NUM('count', 'عدد الأرقام', 3, 1, 20)],
    run: function (v) {
      var c = g.crypto, len = Math.max(4, Math.min(12, Number(v.len) || 6)), n = Math.max(1, Math.min(20, Number(v.count) || 3));
      var out = [];
      for (var i = 0; i < n; i++) {
        var s = '';
        for (var j = 0; j < len; j++) {
          var r = c && c.getRandomValues ? (c.getRandomValues(new Uint32Array(1))[0] % 10) : Math.floor(Math.random() * 10);
          s += r;
        }
        out.push(s);
      }
      return { out: out.join('\n'), msg: n + ' رقم بطول ' + len };
    },
    tests: [{ in: { len: 6, count: 2 }, check: 'regex', re: '^\\d{6}\\n\\d{6}$' }]
  });

  t({
    slug: 'calorie-burn', cat: 'utilities', name: 'السعرات المحروقة', action: 'احسب',
    desc: 'يقدّر السعرات المحروقة في نشاط حسب الوزن والمدة.',
    kw: 'حرق سعرات رياضة مشي جري',
    fields: [NUM('kg', 'الوزن (كجم)', 75, 20, 300), NUM('min', 'المدة (دقيقة)', 45, 1, 600), SEL('act', 'النشاط', [['3.5', 'مشي عادي'], ['5', 'مشي سريع'], ['7', 'جري خفيف'], ['9.8', 'جري'], ['6', 'دراجة'], ['4', 'أوزان']], '5')],
    run: function (v) {
      var met = Number(v.act) || 5;
      var cal = met * 3.5 * (Number(v.kg) || 0) / 200 * (Number(v.min) || 0);
      return { out: 'السعرات المحروقة: ' + Math.round(cal) + ' سعرة\n\n(' + Math.round(cal / (Number(v.min) || 1) * 60) + ' سعرة/ساعة) — تقدير تقريبي.' };
    },
    tests: [{ in: { kg: 75, min: 60, act: '5' }, has: '394' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch9.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
