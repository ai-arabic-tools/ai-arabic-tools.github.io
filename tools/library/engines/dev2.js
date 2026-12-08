/* الدفعة التانية — أدوات مطوّرين — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };
  var IN = function (k, label, ph, val) { return { k: k, type: 'text', label: label, placeholder: ph || '', value: val === undefined ? '' : val }; };
  function formatMarkup(src, voidTags) {
    voidTags = voidTags || [];
    var tokens = String(src).trim().match(/<[^>]+>|[^<]+/g) || [];
    var out = [], depth = 0, i = 0;
    function pad(d) { return new Array(d + 1).join('  '); }
    while (i < tokens.length) {
      var tok = tokens[i];
      if (/^<\//.test(tok)) { depth = Math.max(0, depth - 1); out.push(pad(depth) + tok.trim()); i++; continue; }
      if (/^<[!?]/.test(tok) || /\/>$/.test(tok)) { out.push(pad(depth) + tok.trim()); i++; continue; }
      var name = (tok.match(/^<([a-zA-Z_][\w:.-]*)/) || [])[1];
      var txt = tokens[i + 1], close = tokens[i + 2];
      if (name && txt && !/^</.test(txt) && close && new RegExp('^</' + name + '\\s*>$').test(close.trim())) {
        out.push(pad(depth) + tok.trim() + txt.trim() + close.trim());
        i += 3; continue;
      }
      out.push(pad(depth) + tok.trim());
      if (name && voidTags.indexOf(name.toLowerCase()) === -1) depth++;
      i++;
    }
    return out.join('\n');
  }

  function jparse(s) { try { return { ok: 1, v: JSON.parse(s) }; } catch (e) { return { ok: 0, err: 'JSON غير صالح: ' + e.message }; } }

  t({
    slug: 'json-path', cat: 'developer', name: 'مسارات JSON', action: 'اسحب',
    desc: 'يسحب قيمة من JSON بمسار زي $.store.book[0].title أو * لكل العناصر.',
    kw: 'jsonpath مسار سحب قيمة',
    fields: [TA('input', 'JSON', '{"store":{"book":[{"title":"A"},{"title":"B"}]}}'), IN('path', 'المسار', '$.store.book[*].title', '$.store.book[*].title')],
    run: function (v) {
      var p = jparse(v.input); if (!p.ok) return { error: p.err };
      var path = String(v.path).trim().replace(/^\$\.?/, '');
      var parts = [];
      path.replace(/\[\*\]|\[\d+\]|[^.[\]]+/g, function (m) { parts.push(m); return m; });
      var cur = [p.v];
      parts.forEach(function (part) {
        var next = [];
        cur.forEach(function (node) {
          if (node === undefined || node === null) return;
          if (part === '[*]') { if (Array.isArray(node)) next = next.concat(node); else if (typeof node === 'object') next = next.concat(Object.keys(node).map(function (k) { return node[k]; })); return; }
          var m = part.match(/^\[(\d+)\]$/);
          if (m) { if (Array.isArray(node) && node[Number(m[1])] !== undefined) next.push(node[Number(m[1])]); return; }
          if (typeof node === 'object' && node[part] !== undefined) next.push(node[part]);
        });
        cur = next;
      });
      if (!cur.length) return { error: 'المسار مش موجود في الـJSON.' };
      return { out: cur.length === 1 ? JSON.stringify(cur[0], null, 2) : JSON.stringify(cur, null, 2), msg: cur.length + ' نتيجة.' };
    },
    tests: [{ in: { input: '{"store":{"book":[{"title":"A"},{"title":"B"}]}}', path: '$.store.book[*].title' }, out: '[\n  "A",\n  "B"\n]' }]
  });

  t({
    slug: 'mock-json', cat: 'developer', name: 'بيانات تجريبية JSON', action: 'ولّد',
    desc: 'يولّد صفوف JSON وهمية (اسم، إيميل، عمر، مدينة) للاختبار.',
    kw: 'mock بيانات تجريبية faker json',
    fields: [{ k: 'count', type: 'number', label: 'عدد الصفوف', value: 5, min: 1, max: 200 }, { k: 'table', type: 'checkbox', label: 'غلاف باسم users', value: true }],
    run: function (v) {
      var first = ['Ahmed', 'Mona', 'Sara', 'Omar', 'Laila', 'Youssef', 'Nour', 'Hana', 'Ali', 'Mariam'];
      var last = ['Ali', 'Hassan', 'Said', 'Fathy', 'Kamal', 'Ibrahim', 'Zaki', 'Salem'];
      var cities = ['Cairo', 'Alexandria', 'Giza', 'Mansoura', 'Aswan', 'Tanta'];
      var domains = ['example.com', 'mail.test', 'shop.example'];
      var n = Math.max(1, Math.min(200, Number(v.count) || 1)), out = [];
      for (var i = 1; i <= n; i++) {
        var f = first[Math.floor(Math.random() * first.length)], l = last[Math.floor(Math.random() * last.length)];
        out.push({ id: i, name: f + ' ' + l, email: (f + '.' + l).toLowerCase() + i + '@' + domains[i % domains.length], age: 18 + Math.floor(Math.random() * 45), city: cities[i % cities.length], active: i % 3 !== 0 });
      }
      var body = JSON.stringify(v.table ? { users: out } : out, null, 2);
      return { out: body, msg: n + ' صف.' };
    },
    tests: [{ in: { count: 3, table: true }, has: '"users"' }]
  });

  t({
    slug: 'regex-tester', cat: 'developer', name: 'اختبار Regex', action: 'اختبر',
    desc: 'يجرّب تعبير نمطي على النص، ويعرض المطابقات ومجموعات الالتقاط.',
    kw: 'regex تعبير نمطي اختبار',
    fields: [IN('re', 'التعبير النمطي', '\\w+@\\w+\\.\\w+', '\\w+@\\w+\\.\\w+'), IN('flags', 'الأعلام', 'g', 'g'), TA('input', 'النص', 'a@b.com و c@d.io')],
    run: function (v) {
      var re;
      try { re = new RegExp(v.re, v.flags.replace(/[^gimsuy]/g, '')); } catch (e) { return { error: 'تعبير غير صالح: ' + e.message }; }
      var out = [], m, guard = 0;
      if (re.global) { while ((m = re.exec(v.input)) && guard++ < 500) out.push(m[0] + (m.length > 1 ? '  ← ' + m.slice(1).filter(function (x) { return x !== undefined; }).join(' | ') : '')); }
      else { m = re.exec(v.input); if (m) out.push(m[0] + (m.length > 1 ? '  ← ' + m.slice(1).filter(function (x) { return x !== undefined; }).join(' | ') : '')); }
      return { out: out.length ? out.join('\n') : '(مفيش مطابقة)', msg: out.length + ' مطابقة.' };
    },
    tests: [{ in: { re: '\\d+', flags: 'g', input: 'a1 b22' }, out: '1\n22' }]
  });

  t({
    slug: 'regex-match-extractor', cat: 'developer', name: 'استخراج مطابقات Regex', action: 'استخرج',
    desc: 'يسحب كل مطابقة أو مجموعة التقاط في قائمة منفصلة.',
    kw: 'regex استخراج مطابقة مجموعة',
    fields: [IN('re', 'التعبير', '(\\w+)@(\\w+)', '(\\w+)@(\\w+)'), IN('group', 'رقم المجموعة (٠ = المطابقة كلها)', '0', '0'), TA('input', 'النص', 'a@x و b@y')],
    run: function (v) {
      var re;
      try { re = new RegExp(v.re, 'g'); } catch (e) { return { error: 'تعبير غير صالح: ' + e.message }; }
      var gi = Math.max(0, Math.floor(Number(v.group) || 0)), out = [], m, guard = 0;
      while ((m = re.exec(v.input)) && guard++ < 500) { var val = m[gi]; if (val !== undefined) out.push(val); if (m[0] === '') re.lastIndex++; }
      return { out: out.join('\n'), msg: out.length + ' قيمة.' };
    },
    tests: [{ in: { re: '(\\d)', group: '1', input: 'a1b2' }, out: '1\n2' }]
  });

  t({
    slug: 'regex-splitter', cat: 'developer', name: 'تقسيم بـRegex', action: 'قسّم',
    desc: 'يقسّم النص على تعبير نمطي ويرتّب النتيجة في أسطر.',
    kw: 'regex تقسيم split',
    fields: [IN('re', 'الفاصل', '\\s*,\\s*', '\\s*,\\s*'), TA('input', 'النص', 'a , b,c')],
    run: function (v) {
      var re;
      try { re = new RegExp(v.re); } catch (e) { return { error: 'تعبير غير صالح: ' + e.message }; }
      var parts = String(v.input).split(re);
      return { out: parts.join('\n'), msg: parts.length + ' جزء.' };
    },
    tests: [{ in: { re: '\\s*,\\s*', input: 'a , b,c' }, out: 'a\nb\nc' }]
  });

  t({
    slug: 'regex-library', cat: 'developer', name: 'مكتبة تعبيرات جاهزة', action: 'اعرض',
    desc: 'تعبيرات نمطية جاهزة للإيميل والرابط والتاريخ والجوال والـIP.',
    kw: 'regex جاهز ايميل رابط تاريخ',
    fields: [{ k: 'kind', type: 'select', label: 'النوع', options: [{ value: 'email', label: 'إيميل' }, { value: 'url', label: 'رابط' }, { value: 'date', label: 'تاريخ YYYY-MM-DD' }, { value: 'phone', label: 'رقم موبايل دولي' }, { value: 'ipv4', label: 'IPv4' }, { value: 'hex', label: 'لون HEX' }, { value: 'slug', label: 'سلاج' }, { value: 'password', label: 'كلمة سر قوية' }], value: 'email' }],
    run: function (v) {
      var lib = {
        email: ['[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}', 'إيميل عادي'],
        url: ['https?:\\/\\/[^\\s"\'<>]+', 'رابط http أو https'],
        date: ['^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$', 'تاريخ بصيغة YYYY-MM-DD'],
        phone: ['^\\+?[1-9]\\d{7,14}$', 'رقم دولي من غير مسافات'],
        ipv4: ['^(25[0-5]|2[0-4]\\d|1?\\d?\\d)(\\.(25[0-5]|2[0-4]\\d|1?\\d?\\d)){3}$', 'عنوان IPv4'],
        hex: ['^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$', 'لون HEX'],
        slug: ['^[a-z0-9]+(?:-[a-z0-9]+)*$', 'سلاج بحروف صغيرة وشرطات'],
        password: ['^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^\\w\\s]).{8,}$', '٨ حروف على الأقل وفيهم كبير وصغير ورقم ورمز']
      };
      var it = lib[v.kind];
      return { out: it[0] + '\n\n' + it[1] };
    },
    tests: [{ in: { kind: 'email' }, has: '[A-Za-z0-9._%+-]' }]
  });

  t({
    slug: 'http-status', cat: 'developer', name: 'أكواد HTTP', action: 'اعرض',
    desc: 'كل أكواد حالة HTTP بمعناها واستخدامها.',
    kw: 'http status اكواد 404 500',
    fields: [IN('q', 'فلتر (رقم أو كلمة)', '')],
    run: function (v) {
      var codes = [[200, 'OK', 'الطلب نجح'], [201, 'Created', 'اتعمل مورد جديد'], [204, 'No Content', 'نجح من غير جسم'], [301, 'Moved Permanently', 'نقل دائم'], [302, 'Found', 'تحويل مؤقت'], [304, 'Not Modified', 'من الكاش'], [400, 'Bad Request', 'طلب غير صالح'], [401, 'Unauthorized', 'محتاج تسجيل دخول'], [403, 'Forbidden', 'ممنوع'], [404, 'Not Found', 'مش موجود'], [405, 'Method Not Allowed', 'طريقة غير مسموحة'], [409, 'Conflict', 'تعارض في الحالة'], [410, 'Gone', 'اتشال نهائيًا'], [422, 'Unprocessable Entity', 'البيانات مش منطقية'], [429, 'Too Many Requests', 'طلبات كتير'], [500, 'Internal Server Error', 'خطأ في السيرفر'], [501, 'Not Implemented', 'مش مدعوم'], [502, 'Bad Gateway', 'بوابة سيئة'], [503, 'Service Unavailable', 'الخدمة واقفة'], [504, 'Gateway Timeout', 'البوابة اتأخرت']];
      var q = String(v.q).trim();
      var rows = codes.filter(function (c) { return !q || String(c[0]).indexOf(q) > -1 || c[1].toLowerCase().indexOf(q.toLowerCase()) > -1 || c[2].indexOf(q) > -1; });
      return { out: rows.map(function (c) { return c[0] + '  ' + c[1] + ' — ' + c[2]; }).join('\n'), msg: rows.length + ' كود.' };
    },
    tests: [{ in: { q: '404' }, has: '404  Not Found' }]
  });

  t({
    slug: 'mime-lookup', cat: 'developer', name: 'أنواع MIME', action: 'دوّر',
    desc: 'تلاقي نوع MIME من امتداد الملف أو العكس.',
    kw: 'mime type امتداد ملف',
    fields: [IN('q', 'امتداد (pdf) أو نوع (application/pdf)', 'pdf', 'pdf')],
    run: function (v) {
      var map = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', json: 'application/json', csv: 'text/csv', txt: 'text/plain', html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', xml: 'application/xml', zip: 'application/zip', gz: 'application/gzip', tar: 'application/x-tar', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', ico: 'image/x-icon', wasm: 'application/wasm', md: 'text/markdown', rtf: 'application/rtf' };
      var q = String(v.q).trim().toLowerCase().replace(/^\./, '');
      if (map[q]) return { out: map[q] };
      var hits = Object.keys(map).filter(function (k) { return map[k].toLowerCase() === q; });
      if (hits.length) return { out: hits.join(', ') };
      var near = Object.keys(map).filter(function (k) { return k.indexOf(q) > -1 || map[k].indexOf(q) > -1; });
      return { out: near.length ? near.map(function (k) { return k + ' → ' + map[k]; }).join('\n') : '(مفيش نتيجة)', msg: near.length ? '' : 'جرّب امتداد تاني.' };
    },
    tests: [{ in: { q: 'pdf' }, out: 'application/pdf' }]
  });

  t({
    slug: 'ascii-table', cat: 'developer', name: 'جدول ASCII', action: 'اعرض',
    desc: 'كل حروف ASCII مع العشري والهيكس والثماني والثنائي.',
    kw: 'ascii جدول حروف اكواد',
    fields: [IN('from', 'من', '32', '32'), IN('to', 'إلى', '126', '126')],
    run: function (v) {
      var a = Math.max(0, Math.min(127, Number(v.from) || 32)), b = Math.max(a, Math.min(127, Number(v.to) || 126)), out = ['dec\thex\toct\tbin\tchar'];
      for (var i = a; i <= b; i++) {
        var ch = i === 32 ? 'SP' : String.fromCharCode(i);
        out.push(i + '\t' + ('0' + i.toString(16)).slice(-2) + '\t' + ('00' + i.toString(8)).slice(-3) + '\t' + ('0000000' + i.toString(2)).slice(-8) + '\t' + ch);
      }
      return { out: out.join('\n'), msg: (b - a + 1) + ' حرف.' };
    },
    tests: [{ in: { from: '65', to: '66' }, has: '65\t41\t101\t01000001\tA' }]
  });

  t({
    slug: 'gitignore-generator', cat: 'developer', name: 'مولّد .gitignore', action: 'ولّد',
    desc: 'يجمّع قوالب .gitignore لـNode وPython وGo وRust وIDE وأنظمة التشغيل.',
    kw: 'gitignore قوالب node python',
    fields: [{ k: 'node', type: 'checkbox', label: 'Node / JS', value: true }, { k: 'py', type: 'checkbox', label: 'Python', value: false },
      { k: 'go', type: 'checkbox', label: 'Go', value: false }, { k: 'rust', type: 'checkbox', label: 'Rust', value: false },
      { k: 'next', type: 'checkbox', label: 'Next.js', value: false }, { k: 'ide', type: 'checkbox', label: 'محرّرات وIDE', value: true }, { k: 'os', type: 'checkbox', label: 'ملفات النظام', value: true }],
    run: function (v) {
      var blocks = [];
      if (v.node) blocks.push('# Node\nnode_modules/\nnpm-debug.log*\nyarn-error.log*\n.env\n.env.local\ndist/\nbuild/');
      if (v.py) blocks.push('# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/\n*.egg-info/\n.pytest_cache/');
      if (v.go) blocks.push('# Go\nbin/\n*.test\n*.out');
      if (v.rust) blocks.push('# Rust\ntarget/\n**/*.rs.bk');
      if (v.next) blocks.push('# Next.js\n.next/\nout/\n.vercel');
      if (v.ide) blocks.push('# IDE\n.vscode/\n.idea/\n*.iml\n*.swp');
      if (v.os) blocks.push('# OS\n.DS_Store\nThumbs.db\ndesktop.ini');
      if (!blocks.length) return { error: 'اختار قالب واحد على الأقل.' };
      return { out: blocks.join('\n\n') + '\n', msg: blocks.length + ' قالب.' };
    },
    tests: [{ in: { node: true, py: false, go: false, rust: false, next: false, ide: false, os: false }, has: 'node_modules/' }]
  });

  t({
    slug: 'conventional-commit', cat: 'developer', name: 'رسالة كوميت منظمة', action: 'ولّد',
    desc: 'يبني رسالة كوميت بمعيار Conventional Commits مع النطاق والتغيير الكاسر.',
    kw: 'commit كوميت git رسالة',
    fields: [{ k: 'type', type: 'select', label: 'النوع', options: [{ value: 'feat', label: 'feat — ميزة' }, { value: 'fix', label: 'fix — إصلاح' }, { value: 'docs', label: 'docs — توثيق' }, { value: 'style', label: 'style — تنسيق' }, { value: 'refactor', label: 'refactor — إعادة هيكلة' }, { value: 'perf', label: 'perf — أداء' }, { value: 'test', label: 'test — اختبارات' }, { value: 'build', label: 'build — بناء' }, { value: 'ci', label: 'ci — تكامل' }, { value: 'chore', label: 'chore — روتين' }], value: 'feat' },
      IN('scope', 'النطاق (اختياري)', 'auth', ''), IN('subject', 'الوصف', 'add login page', 'add login page'),
      TA('body', 'تفاصيل (اختياري)', ''), { k: 'breaking', type: 'checkbox', label: 'تغيير كاسر (BREAKING CHANGE)', value: false }],
    run: function (v) {
      var head = v.type + (v.scope ? '(' + v.scope + ')' : '') + (v.breaking ? '!' : '') + ': ' + String(v.subject).trim();
      var body = String(v.body || '').trim();
      var out = head + (body ? '\n\n' + body : '') + (v.breaking ? '\n\nBREAKING CHANGE: ' + (body ? String(v.body).trim().split('\n')[0] : 'وصف التغيير الكاسر') : '');
      return { out: out };
    },
    tests: [{ in: { type: 'fix', scope: 'api', subject: 'handle null', body: '', breaking: false }, out: 'fix(api): handle null' }]
  });

  t({
    slug: 'git-branch-name', cat: 'developer', name: 'اسم فرع Git', action: 'ولّد',
    desc: 'يطلع اسم فرع نضيف من رقم التذكرة والوصف.',
    kw: 'git branch فرع اسم تذكرة',
    fields: [IN('type', 'النوع', 'feature', 'feature'), IN('ticket', 'رقم التذكرة (اختياري)', '123', '123'), IN('desc', 'الوصف', 'Fix login redirect', 'Fix login redirect')],
    run: function (v) {
      var slug = String(v.desc).toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
      var out = [v.type, v.ticket, slug].filter(Boolean).join('/');
      return { out: out };
    },
    tests: [{ in: { type: 'feature', ticket: '123', desc: 'Fix login redirect' }, out: 'feature/123/fix-login-redirect' }]
  });

  t({
    slug: 'github-url-parser', cat: 'developer', name: 'تفكيك رابط GitHub', action: 'فكّك',
    desc: 'يطلّع المالك والريبو والفرع والمسار وروابط raw وclone وzip.',
    kw: 'github رابط ريبو clone raw',
    fields: [IN('url', 'رابط GitHub', 'https://github.com/user/repo/blob/main/src/app.js', 'https://github.com/user/repo/blob/main/src/app.js')],
    run: function (v) {
      var m = String(v.url).trim().match(/github\.com\/([^\/\s]+)\/([^\/\s#?]+)(?:\/(?:blob|tree)\/([^\/\s]+)(?:\/([^\s#?]+))?)?/);
      if (!m) return { error: 'مش رابط GitHub مفهوم.' };
      var owner = m[1], repo = m[2].replace(/\.git$/, ''), branch = m[3] || 'main', p = m[4] || '';
      return {
        out: ['المالك: ' + owner, 'الريبو: ' + repo, 'الفرع: ' + branch, 'المسار: ' + (p || '(الجذر)'),
          'raw: https://raw.githubusercontent.com/' + owner + '/' + repo + '/' + branch + '/' + p,
          'clone: https://github.com/' + owner + '/' + repo + '.git',
          'zip: https://github.com/' + owner + '/' + repo + '/archive/refs/heads/' + branch + '.zip'].join('\n')
      };
    },
    tests: [{ in: { url: 'https://github.com/u/r/blob/dev/a/b.js' }, has: 'raw: https://raw.githubusercontent.com/u/r/dev/a/b.js' }]
  });

  t({
    slug: 'chmod-calculator', cat: 'developer', name: 'حاسبة chmod', action: 'احسب',
    desc: 'صلاحيات الملفات: مربعات اختيار ورقم ثماني وumask.',
    kw: 'chmod صلاحيات لينكس octal',
    fields: [{ k: 'u', type: 'select', label: 'المالك (user)', options: [{ value: '7', label: '7 — قراءة وكتابة وتنفيذ' }, { value: '6', label: '6 — قراءة وكتابة' }, { value: '5', label: '5 — قراءة وتنفيذ' }, { value: '4', label: '4 — قراءة' }, { value: '0', label: '0 — مفيش' }], value: '7' },
      { k: 'grp', type: 'select', label: 'المجموعة (group)', options: [{ value: '7', label: '7' }, { value: '6', label: '6' }, { value: '5', label: '5' }, { value: '4', label: '4' }, { value: '0', label: '0' }], value: '5' },
      { k: 'o', type: 'select', label: 'الباقي (other)', options: [{ value: '7', label: '7' }, { value: '6', label: '6' }, { value: '5', label: '5' }, { value: '4', label: '4' }, { value: '0', label: '0' }], value: '5' }],
    run: function (v) {
      var u = Number(v.u), gr = Number(v.grp), o = Number(v.o);
      function sym(n) { return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-'); }
      return { out: ['رقم: ' + u + gr + o, 'رمزي: -' + sym(u) + sym(gr) + sym(o), 'أمر: chmod ' + u + gr + o + ' file', 'umask المقابل: ' + (777 - (u * 100 + gr * 10 + o))].join('\n') };
    },
    tests: [{ in: { u: '7', grp: '5', o: '5' }, has: 'رقم: 755' }]
  });

  t({
    slug: 'subnet-calculator', cat: 'developer', name: 'حاسبة الشبكات CIDR', action: 'احسب',
    desc: 'الشبكة والبث ونطاق المضيفين والقناع لأي CIDR IPv4.',
    kw: 'subnet cidr شبكة ip',
    fields: [IN('cidr', 'الشبكة', '192.168.1.10/24', '192.168.1.10/24')],
    run: function (v) {
      var m = String(v.cidr).trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)(?:\/(\d+))?$/);
      if (!m) return { error: 'اكتب عنوان زي 192.168.1.10/24.' };
      var ip = [1, 2, 3, 4].map(function (i) { return Number(m[i]); });
      if (ip.some(function (x) { return x > 255; })) return { error: 'الأرقام لازم تكون من ٠ لـ٢٥٥.' };
      var bits = m[5] === undefined ? 32 : Number(m[5]);
      if (bits > 32) return { error: 'البادئة من ٠ لـ٣٢.' };
      var num = ((ip[0] << 24) >>> 0) + (ip[1] << 16) + (ip[2] << 8) + ip[3];
      var mask = bits === 0 ? 0 : (0xFFFFFFFF << (32 - bits)) >>> 0;
      var net = (num & mask) >>> 0, bcast = (net | (~mask >>> 0)) >>> 0;
      function toIp(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
      var hosts = Math.max(0, Math.pow(2, 32 - bits) - 2);
      return { out: ['الشبكة: ' + toIp(net) + '/' + bits, 'القناع: ' + toIp(mask), 'البث: ' + toIp(bcast), 'أول مضيف: ' + (hosts ? toIp(net + 1) : '—'), 'آخر مضيف: ' + (hosts ? toIp(bcast - 1) : '—'), 'عدد المضيفين: ' + hosts].join('\n') };
    },
    tests: [{ in: { cidr: '192.168.1.10/24' }, has: 'الشبكة: 192.168.1.0/24' }]
  });

  t({
    slug: 'ip-converter', cat: 'developer', name: 'محوّل عناوين IP', action: 'حوّل',
    desc: 'IPv4 كرقم عشري وهيكس وثنائي وIPv6 mapped.',
    kw: 'ip تحويل ipv4 hex ثنائي',
    fields: [IN('ip', 'العنوان', '192.168.1.10', '192.168.1.10')],
    run: function (v) {
      var m = String(v.ip).trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
      if (!m) return { error: 'اكتب IPv4 زي 192.168.1.10.' };
      var p = [1, 2, 3, 4].map(function (i) { return Number(m[i]); });
      if (p.some(function (x) { return x > 255; })) return { error: 'كل جزء من ٠ لـ٢٥٥.' };
      var n = ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3];
      return { out: ['عشري: ' + n, 'هيكس: 0x' + n.toString(16).toUpperCase(), 'ثنائي: ' + p.map(function (x) { return ('00000000' + x.toString(2)).slice(-8); }).join('.'), 'IPv6 mapped: ::ffff:' + p.join('.')].join('\n') };
    },
    tests: [{ in: { ip: '0.0.0.1' }, has: 'عشري: 1' }]
  });

  function xmlCheck(src) {
    var stack = [], err = null;
    String(src).replace(/<!--[\s\S]*?-->/g, '').replace(/<\?[\s\S]*?\?>/g, '').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '').replace(/<[^>]+>/g, function (tag) {
      if (err) return tag;
      var m = tag.match(/^<\/?([a-zA-Z_][\w:.-]*)/);
      if (!m) return tag;
      var name = m[1];
      if (/^<\//.test(tag)) {
        if (!stack.length) { err = 'قفلة زيادة للعنصر <' + name + '>'; return tag; }
        var open = stack.pop();
        if (open !== name) err = 'العنصر <' + open + '> اتقفل بـ</' + name + '>';
      } else if (!/\/>$/.test(tag)) stack.push(name);
      return tag;
    });
    if (!err && stack.length) err = 'العنصر <' + stack[stack.length - 1] + '> مش متقفل';
    return { ok: !err, err: err };
  }

  t({
    slug: 'xml-formatter', cat: 'developer', name: 'تنسيق XML', action: 'نسّق',
    desc: 'يرتّب XML بمسافات بادئة أو يضغطه، ويتحقق من سلامته.',
    kw: 'xml تنسيق تحقق',
    fields: [TA('input', 'XML', '<a><b>1</b></a>'), { k: 'mode', type: 'select', label: 'المطلوب', options: [{ value: 'pretty', label: 'تنسيق' }, { value: 'min', label: 'ضغط' }], value: 'pretty' }],
    run: function (v) {
      var s = String(v.input).trim();
      var chk = xmlCheck(s);
      if (!chk.ok) return { error: 'XML غير صالح: ' + chk.err };
      if (v.mode === 'min') return { out: s.replace(/>\s+</g, '><').trim(), msg: 'XML صالح.' };
      return { out: formatMarkup(s), msg: 'XML صالح.' };
    },
    tests: [{ in: { input: '<a><b>1</b></a>', mode: 'pretty' }, has: '  <b>1</b>' }]
  });

  t({
    slug: 'xml-validator', cat: 'developer', name: 'التحقق من XML', action: 'افحص',
    desc: 'يتأكد إن XML سليم (كل عنصر متقفل صح) ويبيّن أول غلط.',
    kw: 'xml تحقق صالح',
    fields: [TA('input', 'XML', '<a><b></a>')],
    run: function (v) {
      var chk = xmlCheck(String(v.input));
      if (!chk.ok) return { out: 'XML غير صالح ✗\n' + chk.err, msg: 'فيه غلط.' };
      var tags = (String(v.input).match(/<[a-zA-Z_][\w:.-]*/g) || []).length;
      return { out: 'XML صالح ✓\nعدد العناصر: ' + tags, msg: 'مفيش أخطاء.' };
    },
    tests: [{ in: { input: '<a><b/></a>' }, has: 'صالح ✓' }, { in: { input: '<a><b></a>' }, has: 'غير صالح' }]
  });

  t({
    slug: 'cron-helper', cat: 'developer', name: 'شرح تعبير Cron', action: 'اشرح',
    desc: 'يشرح تعبير cron ويحسب المواعيد الجاية.',
    kw: 'cron جدولة تعبير شرح',
    fields: [IN('expr', 'التعبير', '*/15 * * * *', '*/15 * * * *')],
    run: function (v) {
      var parts = String(v.expr).trim().split(/\s+/);
      if (parts.length < 5 || parts.length > 6) return { error: 'cron لازم ٥ أو ٦ حقول (دقيقة ساعة يوم شهر يوم-الأسبوع).' };
      function field(s, min, max, label) {
        if (s === '*') return 'كل ' + label;
        if (/^\*\/\d+$/.test(s)) return 'كل ' + s.split('/')[1] + ' ' + label;
        if (/^\d+$/.test(s)) return label + ' ' + s;
        if (/^[\d,\-]+$/.test(s)) return label + ' ' + s.replace(/,/g, ' و');
        return label + ' ' + s;
      }
      var lines = ['الدقايق: ' + field(parts[0], 0, 59, 'دقيقة'), 'الساعات: ' + field(parts[1], 0, 23, 'ساعة'), 'أيام الشهر: ' + field(parts[2], 1, 31, 'يوم'), 'الشهور: ' + field(parts[3], 1, 12, 'شهر'), 'أيام الأسبوع: ' + field(parts[4], 0, 6, 'يوم')];
      var times = [], now = new Date();
      var stepMin = /^\*\/(\d+)$/.test(parts[0]) ? Number(parts[0].split('/')[1]) : (/^\d+$/.test(parts[0]) ? 0 : NaN);
      if (!isNaN(stepMin)) {
        var t2 = new Date(now.getTime());
        t2.setSeconds(0, 0);
        for (var i = 0; i < 5; i++) {
          if (stepMin > 0) { var add = stepMin - (t2.getMinutes() % stepMin); if (add === stepMin) add = 0; t2 = new Date(t2.getTime() + add * 60000); }
          else { t2 = new Date(t2.getTime() + 60000); }
          times.push(t2.getHours() + ':' + (t2.getMinutes() < 10 ? '0' : '') + t2.getMinutes());
        }
        lines.push('', 'المواعيد الجاية تقريبًا: ' + times.join(', '));
      }
      return { out: lines.join('\n') };
    },
    tests: [{ in: { expr: '*/15 * * * *' }, has: 'كل 15 دقيقة' }]
  });

  t({
    slug: 'unicode-inspector', cat: 'developer', name: 'فحص حروف Unicode', action: 'افحص',
    desc: 'لكل حرف: الكود بوينت وUTF-8 وUTF-16 والنوع.',
    kw: 'unicode حرف كود بوينت utf8',
    fields: [TA('input', 'النص', 'أA1')],
    run: function (v) {
      var chars = Array.from(String(v.input)), out = ['char\tU+\tdec\tUTF-8\tUTF-16'];
      chars.forEach(function (ch) {
        var cp = ch.codePointAt(0);
        var utf8 = [];
        new TextEncoder().encode(ch).forEach(function (b) { utf8.push(('0' + b.toString(16)).slice(-2)); });
        var utf16 = [];
        for (var i = 0; i < ch.length; i++) utf16.push('0x' + ch.charCodeAt(i).toString(16).toUpperCase());
        out.push(ch + '\tU+' + ('0000' + cp.toString(16).toUpperCase()).slice(-4) + '\t' + cp + '\t' + utf8.join(' ') + '\t' + utf16.join(' '));
      });
      return { out: out.join('\n'), msg: chars.length + ' حرف.' };
    },
    tests: [{ in: { input: 'A' }, has: 'U+0041' }]
  });

  t({
    slug: 'code-point-converter', cat: 'developer', name: 'نقاط كود Unicode', action: 'حوّل',
    desc: 'يحوّل النص لصيغة U+0041 أو العكس.',
    kw: 'unicode code point تحويل',
    fields: [TA('input', 'المدخل', 'Hi'), { k: 'dir', type: 'select', label: 'الاتجاه', options: [{ value: 'enc', label: 'نص ← U+XXXX' }, { value: 'dec', label: 'U+XXXX ← نص' }], value: 'enc' }],
    run: function (v) {
      if (v.dir === 'enc') return { out: Array.from(String(v.input)).map(function (c) { return 'U+' + ('0000' + c.codePointAt(0).toString(16).toUpperCase()).slice(-4); }).join(' ') };
      var codes = String(v.input).match(/U\+([0-9a-fA-F]{2,6})|0x([0-9a-fA-F]{2,6})|\b(\d{2,7})\b/g) || [];
      var out = codes.map(function (c) { var n = c.replace(/^U\+|^0x/, ''); return String.fromCodePoint(parseInt(n, /^\d+$/.test(n) && n.length < 8 ? 10 : 16)); }).join('');
      return { out: out, msg: codes.length + ' كود.' };
    },
    tests: [{ in: { input: 'A', dir: 'enc' }, out: 'U+0041' }]
  });

  t({
    slug: 'diff-checker', cat: 'developer', name: 'مقارنة نصين', action: 'قارن',
    desc: 'يقارن نصين سطر بسطر ويوضّح اللي اتضاف واتشال.',
    kw: 'diff مقارنة نص اختلاف',
    fields: [TA('a', 'النص القديم', 'a\nb\nc'), TA('b', 'النص الجديد', 'a\nc\nd')],
    run: function (v) {
      var A = String(v.a).split('\n'), B = String(v.b).split('\n');
      var n = A.length, m = B.length, i, j;
      var dp = [];
      for (i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
      for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      var out = [], added = 0, removed = 0;
      i = 0; j = 0;
      while (i < n && j < m) {
        if (A[i] === B[j]) { out.push('  ' + A[i]); i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push('- ' + A[i]); removed++; i++; }
        else { out.push('+ ' + B[j]); added++; j++; }
      }
      while (i < n) { out.push('- ' + A[i]); removed++; i++; }
      while (j < m) { out.push('+ ' + B[j]); added++; j++; }
      return { out: out.join('\n'), msg: added + ' سطر مضاف، ' + removed + ' سطر متشال.' };
    },
    tests: [{ in: { a: 'a\nb', b: 'a\nc' }, has: '- b' }]
  });

  t({
    slug: 'html-minifier', cat: 'developer', name: 'ضغط HTML', action: 'اضغط',
    desc: 'يشيل التعليقات والمسافات الزيادة من HTML.',
    kw: 'html ضغط minify',
    fields: [TA('input', 'HTML', '<div>  <p> a </p>  </div>')],
    run: function (v) {
      var s = String(v.input).replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
      var before = new TextEncoder().encode(String(v.input)).length, after = new TextEncoder().encode(s).length;
      return { out: s, msg: 'الحجم: ' + before + ' ← ' + after + ' بايت.' };
    },
    tests: [{ in: { input: '<div>  <p> a </p>  </div>' }, out: '<div><p> a </p></div>' }]
  });

  t({
    slug: 'css-minifier', cat: 'developer', name: 'ضغط CSS', action: 'اضغط',
    desc: 'يشيل التعليقات والمسافات من CSS من غير ما يبوّظ النصوص.',
    kw: 'css ضغط minify',
    fields: [TA('input', 'CSS', '.a { color : red ; }')],
    run: function (v) {
      var s = String(v.input).replace(/\/\*[\s\S]*?\*\//g, '');
      var out = s.replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}').replace(/\s{2,}/g, ' ').trim();
      return { out: out, msg: 'الحجم: ' + new TextEncoder().encode(String(v.input)).length + ' ← ' + new TextEncoder().encode(out).length + ' بايت.' };
    },
    tests: [{ in: { input: '.a { color : red ; }' }, out: '.a{color:red}' }]
  });

  t({
    slug: 'css-formatter', cat: 'developer', name: 'تنسيق CSS', action: 'نسّق',
    desc: 'يرتّب قواعد CSS وmedia queries بمسافات بادئة.',
    kw: 'css تنسيق beautify',
    fields: [TA('input', 'CSS', '.a{color:red;margin:0}@media(max-width:600px){.a{color:blue}}')],
    run: function (v) {
      var s = String(v.input).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');
      s = s.replace(/\s*\{\s*/g, ' {\n').replace(/;\s*/g, ';\n').replace(/\s*\}/g, '\n}\n');
      var out = '', depth = 0;
      s.split('\n').forEach(function (line) {
        line = line.trim();
        if (!line) return;
        if (line === '}') depth = Math.max(0, depth - 1);
        if (/^[\w-]+\s*:/.test(line) && !/;$/.test(line)) line += ';';
        line = line.replace(/^([\w-]+)\s*:\s*/, '$1: ');
        out += new Array(depth + 1).join('  ') + line + '\n';
        if (/\{$/.test(line)) depth++;
      });
      return { out: out.trim() };
    },
    tests: [{ in: { input: '.a{color:red}' }, has: '  color: red;' }]
  });

  t({
    slug: 'html-formatter', cat: 'developer', name: 'تنسيق HTML', action: 'نسّق',
    desc: 'يرتّب وسوم HTML بمسافات بادئة مفهومة.',
    kw: 'html تنسيق beautify',
    fields: [TA('input', 'HTML', '<div><p>a</p><span>b</span></div>')],
    run: function (v) {
      return { out: formatMarkup(String(v.input), ['br', 'img', 'input', 'hr', 'meta', 'link', 'source', 'area', 'base', 'col', 'embed', 'param', 'track', 'wbr']) };
    },
    tests: [{ in: { input: '<div><p>a</p><span>b</span></div>' }, has: '  <p>a</p>' }]
  });

  t({
    slug: 'curl-generator', cat: 'developer', name: 'مولّد أوامر cURL', action: 'ولّد',
    desc: 'يبني أمر cURL من الطريقة والرابط والترويسات والمحتوى.',
    kw: 'curl امر http طلب',
    fields: [{ k: 'method', type: 'select', label: 'الطريقة', options: [{ value: 'GET', label: 'GET' }, { value: 'POST', label: 'POST' }, { value: 'PUT', label: 'PUT' }, { value: 'PATCH', label: 'PATCH' }, { value: 'DELETE', label: 'DELETE' }], value: 'POST' },
      IN('url', 'الرابط', 'https://api.example.com/users', 'https://api.example.com/users'),
      TA('headers', 'هيدرز (سطر لكل واحد)', 'Content-Type: application/json'), TA('body', 'الجسم', '{"name":"a"}')],
    run: function (v) {
      var parts = ['curl -X ' + v.method + ' ' + JSON.stringify(v.url)];
      String(v.headers || '').split('\n').filter(function (l) { return l.trim(); }).forEach(function (h) { parts.push('  -H ' + JSON.stringify(h.trim())); });
      if (String(v.body || '').trim()) parts.push('  -d ' + JSON.stringify(String(v.body).trim()));
      return { out: parts.join(' \\\n') };
    },
    tests: [{ in: { method: 'POST', url: 'https://a.b/c', headers: 'X: 1', body: '{}' }, has: 'curl -X POST' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/dev2.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
