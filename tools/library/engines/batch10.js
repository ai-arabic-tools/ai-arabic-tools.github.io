/* دفعة ١٠: CSS/SQL/لغات + CSV + حسابات + نصوص */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var round = function (x, n) { var p = Math.pow(10, n || 2); return Math.round(x * p) / p; };
  var parseCSV = function (s) {
    return lines(s).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
  };

  /* ---------- developer ---------- */
  t({
    slug: 'css-flex-code', cat: 'developer', name: 'مولّد Flexbox', action: 'ولّد',
    desc: 'يولّد كود flexbox جاهز للنسخ.',
    kw: 'css flexbox كود تخطيط',
    fields: [SEL('dir', 'الاتجاه', [['row', 'صف'], ['column', 'عمود']], 'row'), SEL('justify', 'التوزيع الأفقي', [['flex-start', 'البداية'], ['center', 'الوسط'], ['space-between', 'بينهم'], ['space-around', 'حواليهم'], ['flex-end', 'النهاية']], 'space-between'), SEL('align', 'التوزيع الرأسي', [['stretch', 'تمدد'], ['center', 'وسط'], ['flex-start', 'بداية'], ['flex-end', 'نهاية']], 'center'), TXT('gap', 'المسافة', '16px'), CHK('wrap', 'يسمح بالالتفاف', true)],
    run: function (v) {
      var out = ['.flex {', '  display: flex;', '  flex-direction: ' + v.dir + ';', '  justify-content: ' + v.justify + ';', '  align-items: ' + v.align + ';'];
      if (v.gap) out.push('  gap: ' + v.gap + ';');
      if (v.wrap) out.push('  flex-wrap: wrap;');
      out.push('}');
      return { out: out.join('\n'), lang: 'css' };
    },
    tests: [{ in: { dir: 'row', justify: 'center', align: 'center', gap: '8px', wrap: false }, has: 'justify-content: center' }]
  });

  t({
    slug: 'css-animation-code', cat: 'developer', name: 'مولّد حركة CSS', action: 'ولّد',
    desc: 'يولّد @keyframes مع animation جاهزة للاستخدام.',
    kw: 'css animation keyframes حركة',
    fields: [TXT('name', 'اسم الحركة', 'fadeUp'), NUM('y', 'إزاحة Y (px)', 20, -200, 200), NUM('opacity', 'الشفافية في البداية', 0, 0, 1), TXT('dur', 'المدة', '0.6s'), SEL('ease', 'الانسيابية', [['ease', 'ease'], ['ease-in-out', 'ease-in-out'], ['linear', 'linear'], ['cubic-bezier(.4,0,.2,1)', 'cubic-bezier']], 'ease'), TXT('delay', 'التأخير', '0s')],
    run: function (v) {
      var out = ['@keyframes ' + v.name + ' {', '  from { opacity: ' + v.opacity + '; transform: translateY(' + v.y + 'px); }', '  to   { opacity: 1; transform: translateY(0); }', '}', '', '.' + v.name + ' {', '  animation: ' + v.name + ' ' + v.dur + ' ' + v.ease + ' ' + v.delay + ' both;', '}'];
      return { out: out.join('\n'), lang: 'css' };
    },
    tests: [{ in: { name: 'fadeUp', y: 20, opacity: 0, dur: '0.6s', ease: 'ease', delay: '0s' }, has: '@keyframes fadeUp' }]
  });

  t({
    slug: 'css-font-stack', cat: 'developer', name: 'خطوط النظام', action: 'اعرض',
    desc: 'مجموعات خطوط آمنة جاهزة (عربي وإنجليزي) للـCSS.',
    kw: 'خطوط font stack عربي css',
    fields: [SEL('kind', 'النوع', [['system', 'خطوط النظام'], ['sans', 'Sans عربي'], ['serif', 'Serif عربي'], ['mono', 'Monospace']], 'system')],
    run: function (v) {
      var stacks = {
        system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        sans: '"Segoe UI", Tahoma, "Noto Kufi Arabic", "Cairo", "Dubai", sans-serif',
        serif: '"Noto Naskh Arabic", "Amiri", Georgia, "Times New Roman", serif',
        mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace'
      };
      return { out: 'font-family: ' + stacks[v.kind || 'system'] + ';', lang: 'css' };
    },
    tests: [{ in: { kind: 'system' }, has: '-apple-system' }]
  });

  t({
    slug: 'css-media-queries', cat: 'developer', name: 'مولّد Media Queries', action: 'ولّد',
    desc: 'يولّد بلوكات @media لكل نقاط التوقف اللي تحددها.',
    kw: 'css media queries responsive نقاط توقف',
    fields: [TXT('bps', 'نقاط التوقف (مفصولة بفاصلة)', '1200, 992, 768, 576'), SEL('mode', 'النوع', [['max', 'max-width'], ['min', 'min-width']], 'max'), TXT('selector', 'المحدد', '.container')],
    run: function (v) {
      var bps = String(v.bps || '').split(',').map(function (s) { return parseInt(s, 10); }).filter(function (n) { return n > 0; });
      if (!bps.length) return { error: 'اكتب نقطة توقف واحدة على الأقل.' };
      var out = [];
      bps.forEach(function (bp) {
        out.push('@media (' + (v.mode || 'max') + '-width: ' + bp + 'px) {');
        out.push('  ' + (v.selector || '.container') + ' {');
        out.push('    /* ... */');
        out.push('  }');
        out.push('}');
      });
      return { out: out.join('\n'), lang: 'css', msg: bps.length + ' نقطة توقف' };
    },
    tests: [{ in: { bps: '768', mode: 'max', selector: '.wrap' }, has: '@media (max-width: 768px)' }]
  });

  t({
    slug: 'css-transition-code', cat: 'developer', name: 'مولّد Transition', action: 'ولّد',
    desc: 'يولّد كود انتقال CSS لخصائص متعددة.',
    kw: 'css transition انتقال حركة',
    fields: [TXT('props', 'الخصائص (مفصولة بفاصلة)', 'opacity, transform'), TXT('dur', 'المدة', '0.3s'), SEL('ease', 'الانسيابية', [['ease', 'ease'], ['ease-in-out', 'ease-in-out'], ['linear', 'linear']], 'ease-in-out'), TXT('delay', 'التأخير', '0s')],
    run: function (v) {
      var props = String(v.props || 'all').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var out = props.map(function (p) { return 'transition: ' + p + ' ' + v.dur + ' ' + v.ease + ' ' + v.delay + ';'; });
      return { out: out.join('\n'), lang: 'css' };
    },
    tests: [{ in: { props: 'opacity', dur: '0.2s', ease: 'ease', delay: '0s' }, out: 'transition: opacity 0.2s ease 0s;' }]
  });

  t({
    slug: 'sql-update-builder', cat: 'developer',name: 'بناء استعلام UPDATE', action: 'ولّد',
    desc: 'يبني استعلام UPDATE من التعيينات والشرط.',
    kw: 'sql update تعديل استعلام',
    fields: [TXT('table', 'الجدول', 'users'), TXT('set', 'التعيينات (col=val)', 'name=\'أسامة\', age=22'), TXT('where', 'الشرط', 'id=1')],
    run: function (v) {
      if (!String(v.set || '').trim()) return { error: 'اكتب عمود واحد على الأقل في SET.' };
      var sql = 'UPDATE ' + String(v.table || 'table') + ' SET ' + String(v.set).trim();
      if (String(v.where || '').trim()) sql += ' WHERE ' + String(v.where).trim();
      return { out: sql + ';', lang: 'sql', msg: String(v.where || '').trim() ? '' : '⚠️ من غير WHERE هيعدّل كل الصفوف.' };
    },
    tests: [{ in: { table: 't', set: 'a=1', where: 'id=2' }, out: 'UPDATE t SET a=1 WHERE id=2;' }]
  });

  t({
    slug: 'json-to-csharp', cat: 'developer', name: 'JSON ← C#', action: 'ولّد',
    desc: 'يولّد كلاس C# من كائن JSON.',
    kw: 'csharp كلاس json تحويل',
    fields: [TXT('text', 'JSON', '{"name":"x","age":2,"active":true}', 6), TXT('name', 'اسم الكلاس', 'Root')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      var csType = function (val) {
        if (val === null) return 'object';
        if (typeof val === 'string') return 'string';
        if (typeof val === 'boolean') return 'bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'double';
        if (Array.isArray(val)) return 'List<' + csType(val[0]) + '>';
        return 'object';
      };
      var pascal = function (s) { return String(s).replace(/(^|[_\-\s])(\w)/g, function (m, a, b) { return b.toUpperCase(); }); };
      var out = ['public class ' + (v.name || 'Root'), '{'];
      Object.keys(data).forEach(function (k) {
        out.push('    public ' + csType(data[k]) + ' ' + pascal(k) + ' { get; set; }');
      });
      out.push('}');
      return { out: out.join('\n'), lang: 'csharp' };
    },
    tests: [{ in: { text: '{"name":"x"}', name: 'Root' }, has: 'public class Root' }]
  });

  t({
    slug: 'json-to-php', cat: 'developer', name: 'JSON ← PHP', action: 'ولّد',
    desc: 'يحوّل JSON لمصفوفة PHP متداخلة.',
    kw: 'php array json تحويل',
    fields: [TXT('text', 'JSON', '{"name":"x","tags":["a"]}', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var esc = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); };
      var build = function (node, depth) {
        var pad = '    '.repeat(depth + 1);
        if (Array.isArray(node)) {
          if (!node.length) return '[]';
          return '[\n' + node.map(function (x) { return pad + build(x, depth + 1) + ','; }).join('\n') + '\n' + '    '.repeat(depth) + ']';
        }
        if (node && typeof node === 'object') {
          var ks = Object.keys(node);
          if (!ks.length) return '[]';
          return '[\n' + ks.map(function (k) { return pad + "'" + esc(k) + "' => " + build(node[k], depth + 1) + ','; }).join('\n') + '\n' + '    '.repeat(depth) + ']';
        }
        if (typeof node === 'string') return "'" + esc(node) + "'";
        if (typeof node === 'boolean') return node ? 'true' : 'false';
        if (node === null) return 'null';
        return String(node);
      };
      return { out: '$data = ' + build(data, 0) + ';', lang: 'php' };
    },
    tests: [{ in: { text: '{"a":1}' }, has: "'a' => 1" }]
  });

  t({
    slug: 'htaccess-gzip', cat: 'developer', name: 'ضغط وتخزين Apache', action: 'ولّد',
    desc: 'يولّد قواعد .htaccess للضغط والتخزين المؤقت.',
    kw: 'htaccess gzip cache ضغط apache',
    fields: [NUM('days', 'مدة التخزين (يوم)', 30, 1, 365), CHK('gzip', 'ضغط gzip', true), CHK('cache', 'تخزين مؤقت', true)],
    run: function (v) {
      var out = [];
      if (v.gzip) out.push('<IfModule mod_deflate.c>', '  AddOutputFilterByType DEFLATE text/html text/css text/plain text/xml', '  AddOutputFilterByType DEFLATE application/javascript application/json application/xml', '  AddOutputFilterByType DEFLATE image/svg+xml', '</IfModule>');
      if (v.cache) out.push('<IfModule mod_expires.c>', '  ExpiresActive On', '  ExpiresByType image/jpeg "access plus ' + v.days + ' days"', '  ExpiresByType image/png "access plus ' + v.days + ' days"', '  ExpiresByType text/css "access plus ' + v.days + ' days"', '  ExpiresByType application/javascript "access plus ' + v.days + ' days"', '</IfModule>');
      return { out: out.join('\n') || '# مفيش حاجة مختارة.' };
    },
    tests: [{ in: { days: 30, gzip: true, cache: false }, has: 'mod_deflate' }]
  });

  t({
    slug: 'regex-cheatsheet', cat: 'developer', name: 'مرجع Regex', action: 'اعرض',
    desc: 'ورقة مرجعية سريعة لرموز التعبيرات النمطية.',
    kw: 'regex مرجع رموز cheatsheet',
    fields: [SEL('part', 'الجزء', [['basic', 'الأساسيات'], ['classes', 'الفئات'], ['quant', 'التكرار'], ['all', 'الكل']], 'all')],
    run: function (v) {
      var parts = {
        basic: ['.  أي حرف ما عدا السطر', '^  بداية السطر', '$  نهاية السطر', '|  أو', '( )  مجموعة', '\\  هروب من رمز'],
        classes: ['\\d رقم | \\D غير رقم', '\\w حرف أو رقم أو _ | \\W العكس', '\\s مسافة | \\S غير مسافة', '[abc] واحد من', '[^abc] أي حاجة ما عدا', '[a-z] مدى'],
        quant: ['*  صفر أو أكثر', '+  واحد أو أكثر', '?  صفر أو واحد', '{3}  ثلاث مرات بالظبط', '{2,5}  من ٢ لـ٥', '*?  أقل عدد ممكن']
      };
      var out = [];
      Object.keys(parts).forEach(function (k) {
        if (v.part === 'all' || v.part === k) { out.push('== ' + k + ' =='); out.push.apply(out, parts[k]); out.push(''); }
      });
      return { out: out.join('\n').trim() };
    },
    tests: [{ in: { part: 'quant' }, has: '{2,5}' }]
  });

  t({
    slug: 'markdown-checklist', cat: 'developer', name: 'قائمة مهام Markdown', action: 'حوّل',
    desc: 'يحوّل سطور لقائمة مهام Markdown (بدون أو مع علامة تم).',
    kw: 'markdown checklist مهام todo',
    fields: [TXT('text', 'السطور', 'شغل\nمراجعة\nنشر', 6), CHK('done', 'علّمهم كمنتهيين', false)],
    run: function (v) {
      var ls = lines(v.text).filter(function (l) { return l.trim(); });
      return { out: ls.map(function (l) { return '- [' + (v.done ? 'x' : ' ') + '] ' + l.trim(); }).join('\n'), msg: ls.length + ' مهمة' };
    },
    tests: [{ in: { text: 'a\nb', done: false }, out: '- [ ] a\n- [ ] b' }]
  });

  t({
    slug: 'docker-run-generator', cat: 'developer', name: 'مولّد docker run', action: 'ولّد',
    desc: 'يبني أمر docker run من الصورة والمنافذ والمتغيّرات.',
    kw: 'docker run حاوية أمر',
    fields: [TXT('image', 'الصورة', 'nginx:alpine'), TXT('name', 'اسم الحاوية', 'web'), TXT('ports', 'المنافذ (host:container)', '8080:80'), TXT('env', 'متغيّرات (KEY=VALUE مفصولة بفاصلة)', ''), TXT('vol', 'مجلد (host:container)', ''), CHK('detach', 'شغّلها في الخلفية -d', true), CHK('rm', 'امسحها بعد التوقف --rm', false)],
    run: function (v) {
      var parts = ['docker run'];
      if (v.detach) parts.push('-d');
      if (v.rm) parts.push('--rm');
      if (String(v.name || '').trim()) parts.push('--name ' + String(v.name).trim());
      String(v.ports || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (p) { parts.push('-p ' + p); });
      String(v.env || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (e) { parts.push('-e ' + e); });
      String(v.vol || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (m) { parts.push('-v ' + m); });
      parts.push(String(v.image || 'image').trim());
      return { out: parts.join(' ') };
    },
    tests: [{ in: { image: 'nginx', name: 'web', ports: '8080:80', env: '', vol: '', detach: true, rm: false }, out: 'docker run -d --name web -p 8080:80 nginx' }]
  });

  t({
    slug: 'issue-to-branch', cat: 'developer', name: 'اسم فرع من مهمة', action: 'ولّد',
    desc: 'يحوّل عنوان مهمة لاسم فرع Git منظّم.',
    kw: 'git branch فرع اسم مهمة',
    fields: [TXT('title', 'العنوان', 'Fix login redirect bug'), NUM('num', 'رقم المهمة', 42, 0, 999999), SEL('type', 'النوع', [['feat', 'feat'], ['fix', 'fix'], ['chore', 'chore'], ['docs', 'docs'], ['refactor', 'refactor']], 'feat'), TXT('user', 'اسمك (اختياري)', '')],
    run: function (v) {
      var slug = String(v.title || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
      var name = (v.type || 'feat') + '/' + (Number(v.num) > 0 ? Number(v.num) + '-' : '') + slug;
      if (String(v.user || '').trim()) name = String(v.user).trim() + '/' + name;
      return { out: name, msg: 'git checkout -b ' + name };
    },
    tests: [{ in: { title: 'Fix login', num: 42, type: 'fix', user: '' }, out: 'fix/42-fix-login' }]
  });

  /* ---------- data ---------- */
  t({
    slug: 'csv-column-drop', cat: 'data', name: 'حذف أعمدة من CSV', action: 'احذف',
    desc: 'يشيل أعمدة محددة بالاسم أو الترتيب.',
    kw: 'csv حذف اعمدة',
    fields: [TXT('text', 'CSV', 'a,b,c\n1,2,3', 6), TXT('cols', 'الأعمدة (اسم أو رقم من ١)', 'b')],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var head = rows[0].map(function (h) { return h.trim(); });
      var drop = String(v.cols || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).map(function (c) {
        var n = parseInt(c, 10);
        if (!isNaN(n) && String(n) === c) return n - 1;
        return head.indexOf(c);
      }).filter(function (i) { return i >= 0; });
      if (!drop.length) return { error: 'مالقيتش الأعمدة دي.' };
      var out = rows.map(function (r) { return r.filter(function (_, i) { return drop.indexOf(i) < 0; }).join(','); });
      return { out: out.join('\n'), msg: 'اتشال ' + drop.length + ' عمود' };
    },
    tests: [{ in: { text: 'a,b,c\n1,2,3', cols: 'b' }, out: 'a,c\n1,3' }]
  });

  t({
    slug: 'csv-column-rename', cat: 'data',name: 'إعادة تسمية أعمدة CSV', action: 'غيّر',
    desc: 'يغيّر أسماء أعمدة CSV بقائمة قديم=جديد.',
    kw: 'csv تسمية اعمدة rename',
    fields: [TXT('text', 'CSV', 'a,b\n1,2', 6), TXT('map', 'الخريطة', 'a=الاسم,b=العمر')],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var map = {};
      String(v.map || '').split(',').forEach(function (p) { var i = p.indexOf('='); if (i > 0) map[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
      rows[0] = rows[0].map(function (h) { var k = h.trim(); return map[k] != null ? map[k] : h; });
      return { out: rows.map(function (r) { return r.join(','); }).join('\n') };
    },
    tests: [{ in: { text: 'a,b\n1,2', map: 'a=x' }, out: 'x,b\n1,2' }]
  });

  t({
    slug: 'csv-row-number', cat: 'data', name: 'ترقيم صفوف CSV', action: 'رقّم',
    desc: 'يضيف عمود ترقيم في أول الجدول.',
    kw: 'csv ترقيم صفوف عمود',
    fields: [TXT('text', 'CSV', 'a\nx\ny', 6), TXT('name', 'اسم العمود', '#'), NUM('start', 'يبدأ من', 1, 0, 100000)],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var start = Number(v.start) || 1;
      var out = [(v.name || '#') + ',' + rows[0].join(',')];
      rows.slice(1).forEach(function (r, i) { out.push((start + i) + ',' + r.join(',')); });
      return { out: out.join('\n'), msg: (rows.length - 1) + ' صف' };
    },
    tests: [{ in: { text: 'a\nx\ny', name: '#', start: 1 }, out: '#,a\n1,x\n2,y' }]
  });

  t({
    slug: 'csv-to-html-list', cat: 'data', name: 'عمود ← قائمة HTML', action: 'حوّل',
    desc: 'يحوّل عمود واحد لقائمة HTML مرتّبة أو غير مرتّبة.',
    kw: 'csv html قائمة ul ol',
    fields: [TXT('text', 'القيم (سطر لكل عنصر)', 'الأول\nالتاني', 6), SEL('tag', 'النوع', [['ul', '<ul>'], ['ol', '<ol>']], 'ul')],
    run: function (v) {
      var ls = lines(v.text).filter(function (l) { return l.trim(); });
      if (!ls.length) return { error: 'مفيش عناصر.' };
      var tag = v.tag === 'ol' ? 'ol' : 'ul';
      var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
      return { out: '<' + tag + '>\n' + ls.map(function (l) { return '  <li>' + esc(l.trim()) + '</li>'; }).join('\n') + '\n</' + tag + '>', lang: 'html' };
    },
    tests: [{ in: { text: 'a', tag: 'ul' }, out: '<ul>\n  <li>a</li>\n</ul>' }]
  });

  t({
    slug: 'csv-split-by-value', cat: 'data', name: 'تقسيم CSV بقيمة عمود', action: 'قسّم',
    desc: 'يجمع صفوف CSV في مجموعات حسب قيمة عمود معيّن.',
    kw: 'csv تقسيم تجميع عمود',
    fields: [TXT('text', 'CSV', 'dept,name\nA,أسامة\nB,سارة\nA,علي', 7), TXT('col', 'اسم العمود', 'dept')],
    run: function (v) {
      var rows = parseCSV(v.text);
      if (rows.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var head = rows[0].map(function (h) { return h.trim(); });
      var idx = head.indexOf(String(v.col || '').trim());
      if (idx < 0) return { error: 'العمود "' + v.col + '" مش موجود.' };
      var groups = {}, order = [];
      rows.slice(1).forEach(function (r) {
        var k = (r[idx] || '').trim();
        if (!(k in groups)) { groups[k] = []; order.push(k); }
        groups[k].push(r.join(','));
      });
      var out = [];
      order.forEach(function (k) { out.push('== ' + k + ' (' + groups[k].length + ')'); out.push(rows[0].join(',')); out.push.apply(out, groups[k]); out.push(''); });
      return { out: out.join('\n').trim(), msg: order.length + ' مجموعة' };
    },
    tests: [{ in: { text: 'd,n\nA,1\nB,2\nA,3', col: 'd' }, has: '== A (2)' }]
  });

  /* ---------- utilities ---------- */
  t({
    slug: 'oven-temperature', cat: 'utilities', name: 'حرارة الفرن', action: 'حوّل',
    desc: 'يحوّل حرارة الفرن بين مئوية وفهرنهايت ودرجة الغاز.',
    kw: 'فرن حرارة غاز مئوية فهرنهايت',
    fields: [NUM('c', 'الحرارة (مئوية)', 180, 50, 300)],
    run: function (v) {
      var c = Number(v.c) || 0;
      var f = Math.round(c * 9 / 5 + 32);
      var gas = Math.round((c - 121) / 14);
      return { out: 'مئوية: ' + c + '°\nفهرنهايت: ' + f + '°\nدرجة الغاز: ' + (gas > 0 ? gas : '—') };
    },
    tests: [{ in: { c: 180 }, has: 'درجة الغاز: 4' }]
  });

  t({
    slug: 'shoe-size', cat: 'utilities', name: 'مقاسات الأحذية', action: 'حوّل',
    desc: 'يحوّل مقاس الحذاء بين EU وUK وUS بالسنتيمتر.',
    kw: 'مقاس حذاء eu uk us',
    fields: [SEL('sys', 'النظام', [['eu', 'EU (أوروبي)'], ['uk', 'UK (بريطاني)'], ['us', 'US (أمريكي رجالي)']], 'eu'), NUM('size', 'المقاس', 42, 20, 55)],
    run: function (v) {
      var size = Number(v.size) || 0, eu;
      if (v.sys === 'eu') eu = size;
      else if (v.sys === 'uk') eu = size + 33.5;
      else eu = size + 33;
      var uk = eu - 33.5, us = eu - 33;
      var cm = round((eu + 2) / 1.5 * 1.0, 1);
      var cmReal = round(6.67 + 0.667 * eu / 1.0, 1);
      return { out: 'EU: ' + round(eu, 1) + '\nUK: ' + round(uk, 1) + '\nUS: ' + round(us, 1) + '\nطول القدم ≈ ' + round((eu * 2 / 3) - 0.5, 1) + ' سم (تقديري)' };
    },
    tests: [{ in: { sys: 'eu', size: 42 }, has: 'UK: 8.5' }]
  });

  t({
    slug: 'work-hours', cat: 'utilities', name: 'ساعات الشغل', action: 'احسب',
    desc: 'يحسب ساعات العمل بين وقتين بعد خصم البريك.',
    kw: 'ساعات عمل شغل بريك حساب',
    fields: [TXT('start', 'من', '09:00'), TXT('end', 'لـ', '17:30'), NUM('brk', 'بريك (دقيقة)', 60, 0, 300)],
    run: function (v) {
      var parse = function (s) { var m = String(s || '').match(/^(\d{1,2}):(\d{2})$/); if (!m) return null; return Number(m[1]) * 60 + Number(m[2]); };
      var a = parse(v.start), b = parse(v.end);
      if (a == null || b == null) return { error: 'اكتب الوقت بصيغة HH:MM.' };
      var mins = b - a; if (mins < 0) mins += 1440;
      var net = mins - (Number(v.brk) || 0);
      if (net < 0) net = 0;
      return { out: 'ساعات العمل: ' + (Math.round(net / 60 * 100) / 100) + '\nبصيغة الساعة: ' + Math.floor(net / 60) + ':' + ('0' + (net % 60)).slice(-2) + '\n\nإجمالي قبل البريك: ' + (Math.round(mins / 60 * 100) / 100) + ' ساعة' };
    },
    tests: [{ in: { start: '09:00', end: '17:00', brk: 60 }, has: 'ساعات العمل: 7' }]
  });

  t({
    slug: 'meeting-cost', cat: 'utilities', name: 'تكلفة الاجتماع', action: 'احسب',
    desc: 'يحسب تكلفة الاجتماع من عدد الحاضرين وأجر الساعة.',
    kw: 'اجتماع تكلفة وقت فلوس',
    fields: [NUM('people', 'عدد الحاضرين', 5, 1, 500), NUM('rate', 'متوسط أجر الساعة', 100, 0, 100000), NUM('min', 'مدة الاجتماع (دقيقة)', 60, 1, 600)],
    run: function (v) {
      var hours = (Number(v.min) || 0) / 60;
      var cost = (Number(v.people) || 0) * (Number(v.rate) || 0) * hours;
      return { out: 'تكلفة الاجتماع: ' + (Math.round(cost * 100) / 100) + '\n\n' + v.people + ' شخص × ' + v.rate + '/ساعة × ' + round(hours, 2) + ' ساعة\nتكلفة الدقيقة: ' + (Math.round(cost / (Number(v.min) || 1) * 100) / 100) };
    },
    tests: [{ in: { people: 5, rate: 100, min: 60 }, has: '500' }]
  });

  t({
    slug: 'savings-goal', cat: 'utilities', name: 'هدف التوفير', action: 'احسب',
    desc: 'يحسب المبلغ الشهري المطلوب للوصول لهدف في مدة محددة.',
    kw: 'توفير هدف ادخار شهري',
    fields: [NUM('goal', 'الهدف', 50000, 0, 100000000), NUM('have', 'متوفّر حاليًا', 5000, 0, 100000000), NUM('months', 'المدة (شهر)', 24, 1, 600), NUM('rate', 'عائد سنوي % (اختياري)', 0, 0, 50)],
    run: function (v) {
      var need = (Number(v.goal) || 0) - (Number(v.have) || 0);
      if (need <= 0) return { out: '✅ إنت وصلت للهدف خلاص.' };
      var months = Number(v.months) || 1, r = (Number(v.rate) || 0) / 100 / 12;
      var monthly = r > 0 ? need * r / (Math.pow(1 + r, months) - 1) : need / months;
      return { out: 'المطلوب شهريًا: ' + (Math.round(monthly * 100) / 100) + '\n\nالباقي: ' + need + '\nالمدة: ' + months + ' شهر' + (r > 0 ? '\n(بفايدة ' + v.rate + '% سنويًا)' : '') };
    },
    tests: [{ in: { goal: 12000, have: 0, months: 12, rate: 0 }, has: '1000' }]
  });

  t({
    slug: 'rent-affordability', cat: 'utilities', name: 'الإيجار المناسب', action: 'احسب',
    desc: 'يقدّر أقصى إيجار مناسب من الدخل الشهري (قاعدة ٣٠٪).',
    kw: 'ايجار دخل ميزانية سكن',
    fields: [NUM('income', 'الدخل الشهري', 15000, 0, 10000000), NUM('other', 'مصاريف ثابتة أخرى', 0, 0, 10000000), NUM('pct', 'نسبة الإيجار %', 30, 10, 50)],
    run: function (v) {
      var base = (Number(v.income) || 0) - (Number(v.other) || 0);
      var max = base * (Number(v.pct) || 30) / 100;
      return { out: 'أقصى إيجار مقترح: ' + Math.round(max) + '\n\nالدخل المتاح: ' + base + '\nالنسبة: ' + v.pct + '%\nالمتبقي للمصاريف: ' + Math.round(base - max) };
    },
    tests: [{ in: { income: 10000, other: 0, pct: 30 }, has: '3000' }]
  });

  /* ---------- text ---------- */
  t({
    slug: 'word-reverse-each', cat: 'text', name: 'عكس حروف كل كلمة', action: 'اعكس',
    desc: 'يقلب حروف كل كلمة ويسيب ترتيب الكلمات زي ما هو.',
    kw: 'عكس حروف كلمة',
    fields: [TXT('text', 'النص', 'abc def', 4)],
    run: function (v) {
      return { out: lines(v.text).map(function (l) { return l.split(/(\s+)/).map(function (w) { return /\s/.test(w) ? w : w.split('').reverse().join(''); }).join(''); }).join('\n') };
    },
    tests: [{ in: { text: 'abc def' }, out: 'cba fed' }]
  });

  t({
    slug: 'word-wrap', cat: 'text', name: 'تقطيع النص بعرض', action: 'قطّع',
    desc: 'يقطّع النص لسطور بعرض أقصى من غير ما يقطع كلمة.',
    kw: 'تقطيع نص عرض سطور wrap',
    fields: [TXT('text', 'النص', 'كلام طويل بيتقطّع على عرض معين من غير ما يقطع الكلمات', 6), NUM('width', 'أقصى عرض (حرف)', 40, 10, 200)],
    run: function (v) {
      var width = Math.max(10, Number(v.width) || 40);
      var out = [];
      lines(v.text).forEach(function (l) {
        var words = l.split(/\s+/).filter(Boolean), cur = '';
        words.forEach(function (w) {
          if (!cur) cur = w;
          else if ((cur + ' ' + w).length <= width) cur += ' ' + w;
          else { out.push(cur); cur = w; }
        });
        out.push(cur);
      });
      return { out: out.join('\n'), msg: out.length + ' سطر' };
    },
    tests: [{ in: { text: 'aaa bbb ccc', width: 7 }, out: 'aaa bbb\nccc' }]
  });

  t({
    slug: 'bracket-check', cat: 'text', name: 'فحص الأقواس', action: 'افحص',
    desc: 'يتأكد إن الأقواس والدعامات متوازنة في الكود.',
    kw: 'اقواس توازن كود فحص brackets',
    fields: [TXT('text', 'الكود', 'function f() { return [1,2]; }', 6)],
    run: function (v) {
      var s = String(v.text || ''), stack = [], pairs = { ')': '(', ']': '[', '}': '{' }, bad = -1;
      for (var i = 0; i < s.length; i++) {
        var ch = s[i];
        if (ch === '(' || ch === '[' || ch === '{') stack.push({ ch: ch, i: i });
        else if (pairs[ch]) {
          var top = stack.pop();
          if (!top || top.ch !== pairs[ch]) { bad = i; break; }
        }
      }
      if (bad >= 0) return { out: '❌ قوس مقفول غلط عند الحرف رقم ' + (bad + 1) + ': ' + s.slice(Math.max(0, bad - 15), bad + 1) };
      if (stack.length) return { out: '❌ فيه ' + stack.length + ' قوس مفتوح من غير قفل (أول واحد عند ' + (stack[0].i + 1) + ')' };
      return { out: '✅ كل الأقواس متوازنة.' };
    },
    tests: [{ in: { text: '([{}])' }, has: '✅' }, { in: { text: '([)' }, has: '❌' }]
  });

  t({
    slug: 'text-mask', cat: 'text', name: 'إخفاء أجزاء النص', action: 'اخفي',
    desc: 'يخفي وسط كل كلمة طويلة (زي الإيميلات والأرقام) للخصوصية.',
    kw: 'اخفاء خصوصية نجوم mask',
    fields: [TXT('text', 'النص', 'osama@example.com 01012345678', 5), NUM('keep', 'عدد الحروف الظاهرة من كل ناحية', 2, 0, 10), TXT('mask', 'رمز الإخفاء', '*')],
    run: function (v) {
      var keep = Number(v.keep) || 0, mk = v.mask == null ? '*' : String(v.mask);
      var out = String(v.text || '').replace(/\S{5,}/g, function (w) {
        if (w.length <= keep * 2 + 1) return w;
        return w.slice(0, keep) + mk.repeat(w.length - keep * 2) + w.slice(-keep);
      });
      return { out: out };
    },
    tests: [{ in: { text: 'osama@example.com', keep: 2, mask: '*' }, out: 'os*************om' }]
  });

  t({
    slug: 'acronym', cat: 'text', name: 'اختصار الأحرف الأولى', action: 'ولّد',
    desc: 'يطلع أول حرف من كل كلمة لعمل اختصار.',
    kw: 'اختصار احرف اولى acronym',
    fields: [TXT('text', 'النص', 'as soon as possible', 4), CHK('upper', 'حروف كابيتال', true)],
    run: function (v) {
      var words = String(v.text || '').trim().split(/\s+/).filter(Boolean);
      var out = words.map(function (w) { return w[0] || ''; }).join('');
      return { out: v.upper ? out.toUpperCase() : out, msg: words.length + ' كلمة' };
    },
    tests: [{ in: { text: 'as soon as possible', upper: true }, out: 'ASAP' }]
  });

  t({
    slug: 'swap-case', cat: 'text', name: 'قلب حالة الحروف', action: 'اقلب',
    desc: 'يقلب الكبير صغير والصغير كبير.',
    kw: 'حالة حروف كابيتال swap case',
    fields: [TXT('text', 'النص', 'Hello World', 4)],
    run: function (v) {
      return { out: String(v.text || '').replace(/[a-zA-Z]/g, function (c) { return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); }) };
    },
    tests: [{ in: { text: 'aB' }, out: 'Ab' }]
  });

  t({
    slug: 'split-by-delimiter', cat: 'text', name: 'تقسيم بفاصل', action: 'قسّم',
   desc: 'يقسّم النص على فاصل ويحط كل جزء في سطر.',
    kw: 'تقسيم فاصل سطور split',
    fields: [TXT('text', 'النص', 'أ,ب,ج', 5), TXT('sep', 'الفاصل', ','), CHK('trim', 'شيل المسافات الزيادة', true)],
    run: function (v) {
      var parts = String(v.text || '').split(v.sep == null || v.sep === '' ? ',' : v.sep);
      if (v.trim) parts = parts.map(function (p) { return p.trim(); });
      return { out: parts.join('\n'), msg: parts.length + ' جزء' };
    },
    tests: [{ in: { text: 'a, b', sep: ',', trim: true }, out: 'a\nb' }]
  });

  t({
    slug: 'text-ellipsis-middle', cat: 'text', name: 'اختصار وسط النص', action: 'اختصر',
   desc: 'يختصر النص الطويل من الوسط ويسيب البداية والنهاية.',
    kw: 'اختصار نص ellipsis قص',
    fields: [TXT('text', 'النص', 'abcdefghijklmnop', 3), NUM('max', 'أقصى طول', 10, 5, 200)],
    run: function (v) {
      var s = String(v.text || ''), max = Math.max(5, Number(v.max) || 10);
      if (s.length <= max) return { out: s };
      var keep = max - 1, head = Math.ceil(keep / 2), tail = keep - head;
      return { out: s.slice(0, head) + '…' + (tail ? s.slice(-tail) : '') };
    },
    tests: [{ in: { text: 'abcdefghijklmnop', max: 10 }, out: 'abcde…mnop' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch10.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
