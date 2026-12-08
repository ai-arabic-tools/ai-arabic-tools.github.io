/* دفعة ٨: مولّدات ويب + نصوص + بيانات + حسابات */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- مولّدات ويب ---------- */
  t({
    slug: 'html-boilerplate', cat: 'developer', name: 'هيكل صفحة HTML', action: 'ولّد',
    desc: 'يولّد بداية صفحة HTML5 نظيفة مع تحديد اللغة والاتجاه والعنوان.',
    kw: 'html بداية قالب boilerplate',
    fields: [TXT('title', 'عنوان الصفحة', 'صفحتي'), TXT('lang', 'اللغة', 'ar'), SEL('dir', 'الاتجاه', [['rtl', 'من اليمين'], ['ltr', 'من الشمال']], 'rtl'), CHK('meta', 'ضيف viewport وcharset', true)],
    run: function (v) {
      var out = ['<!DOCTYPE html>', '<html lang="' + (v.lang || 'ar') + '" dir="' + (v.dir || 'rtl') + '">', '<head>'];
      if (v.meta) out.push('  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">');
      out.push('  <title>' + esc(v.title || 'صفحة') + '</title>', '</head>', '<body>', '  <h1>' + esc(v.title || '') + '</h1>', '', '</body>', '</html>');
      return { out: out.join('\n'), lang: 'html' };
    },
    tests: [{ in: { title: 'x', lang: 'ar', dir: 'rtl', meta: true }, has: '<html lang="ar" dir="rtl">' }]
  });

  t({
    slug: 'meta-tags-generator', cat: 'developer', name: 'مولّد ميتا وOG', action: 'ولّد',
    desc: 'يولّد وسوم SEO وOpen Graph وتويتر من بيانات الصفحة.',
    kw: 'seo meta og تويتر وسم',
    fields: [TXT('title', 'العنوان', 'مكتبة الأدوات'), TXT('desc', 'الوصف', '٣٤٢ أداة عربية بتشتغل في المتصفح'), TXT('url', 'الرابط', 'https://ai-arabic-tools.github.io/'), TXT('img', 'صورة المشاركة', 'https://ai-arabic-tools.github.io/og.png')],
    run: function (v) {
      var out = [
        '<title>' + esc(v.title) + '</title>',
        '<meta name="description" content="' + esc(v.desc) + '">',
        '<link rel="canonical" href="' + esc(v.url) + '">',
        '<meta property="og:type" content="website">',
        '<meta property="og:title" content="' + esc(v.title) + '">',
        '<meta property="og:description" content="' + esc(v.desc) + '">',
        '<meta property="og:url" content="' + esc(v.url) + '">',
        '<meta property="og:image" content="' + esc(v.img) + '">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:title" content="' + esc(v.title) + '">',
        '<meta name="twitter:description" content="' + esc(v.desc) + '">',
        '<meta name="twitter:image" content="' + esc(v.img) + '">'
      ];
      return { out: out.join('\n'), lang: 'html' };
    },
    tests: [{ in: { title: 't', desc: 'd', url: 'https://x.y/', img: 'https://x.y/i.png' }, has: 'og:title' }]
  });

  t({
    slug: 'robots-txt-generator', cat: 'developer', name: 'مولّد robots.txt', action: 'ولّد',
    desc: 'يبني ملف robots.txt بقواعد السماح والمنع وخريطة الموقع.',
    kw: 'robots txt seo منع سماح',
    fields: [TXT('allow', 'مسارات مسموحة (سطر لكل واحد)', '/', 4), TXT('disallow', 'مسارات ممنوعة', '/admin\n/private', 4), TXT('sitemap', 'لينك الـsitemap', 'https://example.com/sitemap.xml')],
    run: function (v) {
      var out = ['User-agent: *'];
      lines(v.allow).filter(function (l) { return l.trim(); }).forEach(function (l) { out.push('Allow: ' + l.trim()); });
      lines(v.disallow).filter(function (l) { return l.trim(); }).forEach(function (l) { out.push('Disallow: ' + l.trim()); });
      if (v.sitemap) out.push('', 'Sitemap: ' + String(v.sitemap).trim());
      return { out: out.join('\n') };
    },
    tests: [{ in: { allow: '', disallow: '/admin', sitemap: '' }, out: 'User-agent: *\nDisallow: /admin' }]
  });

  t({
    slug: 'htaccess-redirect', cat: 'developer', name: 'مولّد تحويل htaccess', action: 'ولّد',
    desc: 'يولّد قواعد تحويل 301 من مسار لمسار في Apache.',
    kw: 'htaccess تحويل 301 redirect',
    fields: [TXT('from', 'من مسار', '/old-page'), TXT('to', 'إلى مسار أو لينك', '/new-page'), SEL('code', 'نوع التحويل', [['301', 'دائم 301'], ['302', 'مؤقت 302']], '301'), CHK('www', 'ضيف تحويل www للدومين الأساسي', false), TXT('domain', 'الدومين', 'example.com')],
    run: function (v) {
      var out = ['RewriteEngine On'];
      if (v.www) {
        out.push('RewriteCond %{HTTP_HOST} ^www\\.' + String(v.domain || 'example.com').replace(/\./g, '\\.') + '$ [NC]');
        out.push('RewriteRule ^(.*)$ https://' + (v.domain || 'example.com') + '/$1 [' + (v.code || '301') + ',L,R=301]');
      }
      out.push('Redirect ' + (v.code || '301') + ' ' + (v.from || '/') + ' ' + (v.to || '/'));
      return { out: out.join('\n') };
    },
    tests: [{ in: { from: '/a', to: '/b', code: '301', www: false, domain: 'x.com' }, out: 'RewriteEngine On\nRedirect 301 /a /b' }]
  });

  t({
    slug: 'package-json-generator', cat: 'developer', name: 'مولّد package.json', action: 'ولّد',
    desc: 'يبني package.json أساسي باسم المشروع والإصدار والسكربتات.',
    kw: 'package json npm مشروع',
    fields: [TXT('name', 'اسم المشروع', 'my-app'), TXT('version', 'الإصدار', '1.0.0'), TXT('desc', 'الوصف', ''), TXT('entry', 'نقطة الدخول', 'index.js'), CHK('type', 'استخدم type: module', false)],
    run: function (v) {
      var name = String(v.name || 'my-app').toLowerCase().replace(/[^a-z0-9._-]/g, '-');
      var obj = { name: name, version: String(v.version || '1.0.0'), description: String(v.desc || ''), main: String(v.entry || 'index.js') };
      if (v.type) obj.type = 'module';
      obj.scripts = { start: 'node ' + (v.entry || 'index.js'), test: 'echo "no test yet"' };
      obj.keywords = [];
      obj.license = 'MIT';
      return { out: JSON.stringify(obj, null, 2), lang: 'json' };
    },
    tests: [{ in: { name: 'My App', version: '1.0.0', desc: '', entry: 'index.js', type: false }, has: '"name": "my-app"' }]
  });

  t({
    slug: 'json-to-curl', cat: 'developer', name: 'JSON ← أمر curl', action: 'ولّد',
    desc: 'يبني أمر curl لإرسال JSON على رابط.',
    kw: 'curl json api طلب',
    fields: [TXT('url', 'الرابط', 'https://api.example.com/v1/items'), SEL('method', 'النوع', [['POST', 'POST'], ['PUT', 'PUT'], ['PATCH', 'PATCH'], ['DELETE', 'DELETE']], 'POST'), TXT('body', 'جسم الطلب', '{"name":"test"}', 5), TXT('token', 'التوكن (اختياري)', '')],
    run: function (v) {
      var body = String(v.body || '{}').replace(/'/g, "'\\''");
      var out = ["curl -X " + (v.method || 'POST') + " '" + v.url + "' \\", "  -H 'Content-Type: application/json' \\"];
      if (v.token) out.push("  -H 'Authorization: Bearer " + v.token + "' \\");
      out.push("  -d '" + body + "'");
      return { out: out.join('\n') };
    },
    tests: [{ in: { url: 'https://x.y/z', method: 'POST', body: '{"a":1}', token: '' }, has: '-X POST' }]
  });

  t({
    slug: 'fetch-to-curl', cat: 'developer', name: 'fetch ← أمر curl', action: 'حوّل',
    desc: 'يحوّل استدعاء fetch في JavaScript لأمر curl.',
    kw: 'fetch curl تحويل api',
    fields: [TXT('text', 'كود fetch', "fetch('https://api.example.com/x', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({a:1})})", 6)],
    run: function (v) {
      var s = String(v.text || '');
      var url = (s.match(/fetch\(\s*['"]([^'"]+)['"]/) || [])[1];
      if (!url) return { error: 'مفيش لينك في كود fetch.' };
      var method = (s.match(/method\s*:\s*['"]([A-Za-z]+)['"]/) || [])[1] || 'GET';
      var body = (s.match(/body\s*:\s*([^,}]+)/) || [])[1];
      var out = ["curl -X " + method.toUpperCase() + " '" + url + "'"];
      if (/Content-Type/i.test(s)) out[0] += " \\\n  -H 'Content-Type: application/json'";
      if (body) out[0] += " \\\n  -d '" + body.replace(/JSON\.stringify\((.*)\)\s*$/, '$1').replace(/'/g, '') + "'";
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: "fetch('https://x.y/z', {method:'POST'})" }, has: '-X POST' }]
  });

  t({
    slug: 'hex-dump', cat: 'developer', name: 'عرض HEX للنص', action: 'اعرض',
    desc: 'يعرض بايتات النص بصيغة hexdump بعناوين ومقابل ASCII.',
    kw: 'hexdump bytes عرض نص',
    fields: [TXT('text', 'النص', 'Hello!', 4), NUM('per', 'عدد البايتات في السطر', 8, 4, 32)],
    run: function (v) {
      var bytes = new TextEncoder().encode(String(v.text || '')), per = Math.max(4, Math.min(32, Number(v.per) || 8)), out = [];
      for (var i = 0; i < bytes.length; i += per) {
        var chunk = bytes.slice(i, i + per);
        var hex = Array.from(chunk).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(' ');
        var ascii = Array.from(chunk).map(function (b) { return b >= 32 && b < 127 ? String.fromCharCode(b) : '.'; }).join('');
        out.push(('00000000' + i.toString(16)).slice(-8) + '  ' + hex.padEnd(per * 3 - 1) + '  |' + ascii + '|');
      }
      return { out: out.join('\n'), msg: bytes.length + ' بايت' };
    },
    tests: [{ in: { text: 'AB', per: 8 }, has: '41 42' }]
  });

  /* ---------- نصوص ---------- */
  t({
    slug: 'text-to-bullets', cat: 'text', name: 'نص ← نقاط', action: 'حوّل',
    desc: 'يحوّل الجمل لنقاط مرتبة، كل جملة في بند.',
    kw: 'نقاط قائمة تحويل',
    fields: [TXT('text', 'النص', 'أول فكرة. تاني فكرة! تالت فكرة؟', 6), SEL('mark', 'العلامة', [['-', 'شرطة'], ['•', 'نقطة'], ['1', 'أرقام']], '-')],
    run: function (v) {
      var parts = String(v.text || '').split(/(?<=[.!?؟])\s+|\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var out = parts.map(function (s, i) { return (v.mark === '1' ? (i + 1) + '. ' : v.mark + ' ') + s; });
      return { out: out.join('\n'), msg: parts.length + ' بند' };
    },
    tests: [{ in: { text: 'a. b.', mark: '-' }, out: '- a.\n- b.' }]
  });

  t({
    slug: 'remove-numbers', cat: 'text', name: 'شيل الأرقام', action: 'شيل',
    desc: 'يشيل كل الأرقام من النص (عربية ولاتينية).',
    kw: 'ارقام ازالة نص',
    fields: [TXT('text', 'النص', 'الطلب رقم 123 وصل في 2026', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/[0-9٠-٩]/g, '') }; },
    tests: [{ in: { text: 'a1b٢' }, out: 'ab' }]
  });

  t({
    slug: 'keep-only-numbers', cat: 'text', name: 'الأرقام بس', action: 'استخرج',
   desc: 'يسيب الأرقام بس من النص، مع خيار ترتيبها أو عدها.',
    kw: 'ارقام استخراج نص',
    fields: [TXT('text', 'النص', 'الطلب 123 والسعر 45.5 دولار', 4), CHK('dots', 'اسمح بالنقطة العشرية', true)],
    run: function (v) {
      var s = String(v.text || '').replace(/[٠-٩]/g, function (c) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)); });
      var out = s.match(v.dots ? /\d+(?:\.\d+)?/g : /\d+/g) || [];
      return { out: out.join('\n') || 'مفيش أرقام.', msg: out.length + ' رقم' };
    },
    tests: [{ in: { text: 'a 12 b 3.5', dots: true }, out: '12\n3.5' }]
  });

  t({
    slug: 'mirror-lines', cat: 'text', name: 'عكس كل سطر', action: 'اعكس',
    desc: 'يعكس حروف كل سطر لوحده، ويسيب ترتيب الأسطر.',
    kw: 'عكس سطور مرايا',
    fields: [TXT('text', 'النص', 'abc\ndef', 4)],
    run: function (v) { return { out: lines(v.text).map(function (l) { return Array.from(l).reverse().join(''); }).join('\n') }; },
    tests: [{ in: { text: 'abc\ndef' }, out: 'cba\nfed' }]
  });

  t({
    slug: 'text-entropy', cat: 'text', name: 'عشوائية النص (Entropy)', action: 'احسب',
    desc: 'يحسب إنتروبيا شانون للنص — مؤشر على العشوائية أو التكرار.',
    kw: 'entropy عشوائية شانون نص',
    fields: [TXT('text', 'النص', 'aaaaaaaaab', 4)],
    run: function (v) {
      var s = String(v.text || '');
      if (!s.length) return { error: 'النص فاضي.' };
      var m = {};
      Array.from(s).forEach(function (c) { m[c] = (m[c] || 0) + 1; });
      var h = 0, n = Array.from(s).length;
      Object.keys(m).forEach(function (c) { var p = m[c] / n; h -= p * Math.log2(p); });
      return { out: 'الإنتروبيا: ' + (Math.round(h * 1000) / 1000) + ' بِت/حرف\nالحروف المختلفة: ' + Object.keys(m).length + '\nالطول: ' + n + '\n\n' + (h > 4 ? 'عشوائية عالية' : h > 2.5 ? 'عشوائية متوسطة' : 'فيها تكرار كتير') };
    },
    tests: [{ in: { text: 'aaaa' }, has: '0 بِت' }]
  });

  t({
    slug: 'sql-like-escape', cat: 'text', name: 'تهريب نص لـLIKE', action: 'هرّب',
    desc: 'يهرّب % و_ و\\ عشان تستخدم النص جوه SQL LIKE.',
    kw: 'sql like تهريب escape',
    fields: [TXT('text', 'النص', '50% off_sale')],
    run: function (v) { return { out: String(v.text || '').replace(/[\\%_]/g, function (c) { return '\\' + c; }) }; },
    tests: [{ in: { text: 'a%b_c' }, out: 'a\\%b\\_c' }]
  });

  t({
    slug: 'capitalize-words', cat: 'text', name: 'تكبير أول حرف', action: 'كبّر',
    desc: 'يكبّر أول حرف في كل كلمة (للإنجليزي) ويسيب العربي زي ما هو.',
    kw: 'تكبير حروف كلمات capitalize',
    fields: [TXT('text', 'النص', 'hello world من مكتبة الأدوات', 4)],
    run: function (v) {
      return { out: String(v.text || '').replace(/([a-zA-Z])([a-zA-Z']*)/g, function (m, a, b) { return a.toUpperCase() + b.toLowerCase(); }) };
    },
    tests: [{ in: { text: 'hello WORLD' }, out: 'Hello World' }]
  });

  /* ---------- بيانات ---------- */
  t({
    slug: 'json-to-markdown-list', cat: 'data', name: 'JSON ← قايمة Markdown', action: 'حوّل',
    desc: 'يحوّل مصفوفة JSON لقايمة Markdown بنقاط أو مرقّمة.',
    kw: 'json markdown قايمة تحويل',
    fields: [TXT('text', 'JSON', '[{"name":"أسامة","age":22},{"name":"سارة","age":30}]', 6), TXT('fields', 'الحقول (فاضي = الكل)', 'name'), SEL('mark', 'العلامة', [['-', 'نقاط'], ['1', 'أرقام']], '-')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      var fields = String(v.fields || '').split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean);
      var out = data.map(function (item, i) {
        var label;
        if (item && typeof item === 'object') {
          var keys = fields.length ? fields.filter(function (k) { return k in item; }) : Object.keys(item);
          label = keys.map(function (k) { return item[k]; }).join(' — ');
        } else label = String(item);
        return (v.mark === '1' ? (i + 1) + '. ' : v.mark + ' ') + label;
      });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '["a","b"]', fields: '', mark: '-' }, out: '- a\n- b' }]
  });

  t({
    slug: 'csv-to-xml', cat: 'data', name: 'CSV ← XML', action: 'حوّل',
    desc: 'يحوّل جدول CSV لـXML بعناصر باسم كل عمود.',
    kw: 'csv xml تحويل بيانات',
    fields: [TXT('text', 'CSV', 'name,age\nأسامة,22', 6), TXT('root', 'اسم العنصر الأساسي', 'items'), TXT('item', 'اسم العنصر الفرعي', 'item')],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (rows.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var head = rows[0].map(function (h) { return h.trim().replace(/[^\w\u0600-\u06FF]/g, '_'); });
      var out = ['<?xml version="1.0" encoding="UTF-8"?>', '<' + (v.root || 'items') + '>'];
      rows.slice(1).forEach(function (r) {
        out.push('  <' + (v.item || 'item') + '>');
        head.forEach(function (h, i) { out.push('    <' + h + '>' + esc((r[i] || '').trim()) + '</' + h + '>'); });
        out.push('  </' + (v.item || 'item') + '>');
      });
      out.push('</' + (v.root || 'items') + '>');
      return { out: out.join('\n'), lang: 'xml' };
    },
    tests: [{ in: { text: 'a\n1', root: 'r', item: 'i' }, has: '<a>1</a>' }]
  });

  t({
    slug: 'json-array-split', cat: 'data', name: 'تقسيم مصفوفة لعدد مجموعات', action: 'قسّم',
    desc: 'يقسّم مصفوفة كبيرة لمجموعات بحجم محدد.',
    kw: 'json مصفوفة تقسيم مجموعات',
    fields: [TXT('text', 'JSON', '[1,2,3,4,5]', 6), NUM('size', 'حجم المجموعة', 2, 1, 1000)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      var size = Math.max(1, Number(v.size) || 2), out = [];
      for (var i = 0; i < data.length; i += size) out.push(data.slice(i, i + size));
      return { out: JSON.stringify(out, null, 2), lang: 'json', msg: out.length + ' مجموعة' };
    },
    tests: [{ in: { text: '[1,2,3]', size: 2 }, has: '[\n    1,\n    2\n  ]' }]
  });

  t({
    slug: 'json-array-dedupe', cat: 'data', name: 'شيل مكرر JSON', action: 'نظّف',
    desc: 'يشيل العناصر المكررة من مصفوفة JSON (كائنات أو قيم).',
    kw: 'json مكرر ازالة dedupe',
    fields: [TXT('text', 'JSON', '[{"id":1},{"id":1},{"id":2}]', 6), TXT('key', 'مفتاح للمقارنة (اختياري)', 'id')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      var seen = {}, out = [];
      data.forEach(function (item) {
        var k = v.key && item && typeof item === 'object' ? String(item[v.key]) : JSON.stringify(item);
        if (seen[k]) return;
        seen[k] = true; out.push(item);
      });
      return { out: JSON.stringify(out, null, 2), lang: 'json', msg: 'اتشال ' + (data.length - out.length) + ' مكرر' };
    },
    tests: [{ in: { text: '[1,1,2]', key: '' }, out: '[\n  1,\n  2\n]' }]
  });

  t({
    slug: 'ndjson-to-csv', cat: 'data', name: 'NDJSON ← CSV', action: 'حوّل',
    desc: 'يحوّل أسطر NDJSON لجدول CSV بعناوين موحدة.',
    kw: 'ndjson csv تحويل',
    fields: [TXT('text', 'NDJSON', '{"a":1,"b":2}\n{"a":3,"c":4}', 6)],
    run: function (v) {
      var rows = [], cols = [];
      lines(v.text).forEach(function (l) {
        if (!l.trim()) return;
        try {
          var obj = JSON.parse(l);
          Object.keys(obj).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); });
          rows.push(obj);
        } catch (e) {}
      });
      if (!rows.length) return { error: 'مفيش سطر JSON صالح.' };
      var out = [cols.join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return r[c] == null ? '' : String(r[c]).replace(/,/g, ' '); }).join(','); }));
      return { out: out.join('\n'), msg: rows.length + ' صف' };
    },
    tests: [{ in: { text: '{"a":1}\n{"a":2,"b":3}' }, out: 'a,b\n1,\n2,3' }]
  });

  /* ---------- حسابات ---------- */
  t({
    slug: 'time-until', cat: 'utilities', name: 'الوقت المتبقي', action: 'احسب',
    desc: 'يحسب كام يوم وساعة فاضلين على تاريخ معيّن.',
    kw: 'عكس تنازلي متبقي تاريخ',
    fields: [TXT('date', 'التاريخ (YYYY-MM-DD HH:mm)', '2027-01-01 00:00')],
    run: function (v) {
      var m = String(v.date || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/);
      if (!m) return { error: 'الصيغة لازم YYYY-MM-DD أو YYYY-MM-DD HH:mm' };
      var target = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
      var diff = target - Date.now(), past = diff < 0;
      var abs = Math.abs(diff);
      var d = Math.floor(abs / 86400000), h = Math.floor((abs % 86400000) / 3600000), mi = Math.floor((abs % 3600000) / 60000);
      return { out: (past ? 'فات عليه ' : 'فاضل ') + d + ' يوم و ' + h + ' ساعة و ' + mi + ' دقيقة' };
    },
    tests: [{ in: { date: '2020-01-01 00:00' }, has: 'فات عليه' }]
  });

  t({
    slug: 'overtime-pay', cat: 'utilities', name: 'حساب العمل الإضافي', action: 'احسب',
    desc: 'يحسب أجر الساعات الإضافية بمعامل ١.٥ أو ٢.',
    kw: 'اضافي اوفرتايم اجر ساعات',
    fields: [NUM('hourly', 'أجر الساعة', 50, 0, 1e6), NUM('hours', 'عدد ساعات الإضافي', 10, 0, 500), SEL('rate', 'المعامل', [['1.5', '×١.٥ (عادي)'], ['2', '×٢ (عطلة)'], ['1.25', '×١.٢٥']], '1.5')],
    run: function (v) {
      var pay = (Number(v.hourly) || 0) * (Number(v.hours) || 0) * (Number(v.rate) || 1.5);
      return { out: 'أجر الإضافي: ' + (Math.round(pay * 100) / 100).toLocaleString('en-US') + '\n\nالساعات: ' + v.hours + ' × ' + v.hourly + ' × ' + v.rate };
    },
    tests: [{ in: { hourly: 50, hours: 10, rate: '1.5' }, has: '750' }]
  });

  t({
    slug: 'phone-format', cat: 'utilities', name: 'تنسيق رقم موبايل', action: 'نسّق',
    desc: 'يظبط رقم الموبايل المصري لصيغة دولية +20.',
    kw: 'موبايل رقم مصر تنسيق دولي',
    fields: [TXT('num', 'الرقم', '01012345678'), SEL('out', 'الصيغة', [['intl', '+201012345678'], ['local', '01012345678'], ['spaced', '+20 101 234 5678']], 'intl')],
    run: function (v) {
      var d = String(v.num || '').replace(/[^\d+]/g, '').replace(/^\+/, '');
      if (/^0020/.test(d)) d = d.slice(2);
      if (/^20/.test(d) && d.length > 11) d = d.slice(2);
      if (/^0/.test(d)) d = d.slice(1);
      if (!/^1[0125]\d{8}$/.test(d)) return { error: 'الرقم مش مصري صحيح (لازم يبدأ بـ010/011/012/015 و٩ أرقام).' };
      var local = '0' + d;
      return { out: v.out === 'local' ? local : v.out === 'spaced' ? '+20 ' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : '+20' + d };
    },
    tests: [{ in: { num: '01012345678', out: 'intl' }, out: '+201012345678' }]
  });

  t({
    slug: 'email-validate-bulk', cat: 'utilities', name: 'فحص قايمة إيميلات', action: 'افحص',
    desc: 'يفحص قايمة إيميلات ويطلع الصالح والغلط.',
    kw: 'ايميل بريد فحص قايمة تحقق',
    fields: [TXT('text', 'الإيميلات (سطر لكل واحد)', 'a@example.com\nbad@@x\nb@test.co', 6)],
    run: function (v) {
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      var list = lines(v.text).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!list.length) return { error: 'مفيش إيميلات.' };
      var ok = list.filter(function (e) { return re.test(e); }), bad = list.filter(function (e) { return !re.test(e); });
      return { out: 'الصالح: ' + ok.length + '\nالغلط: ' + bad.length + '\n\n' + (bad.length ? 'الغلط:\n' + bad.join('\n') : 'كله سليم.') };
    },
    tests: [{ in: { text: 'a@b.co\nbad' }, has: 'الغلط: 1' }]
  });

  t({
    slug: 'sleep-cycle', cat: 'utilities', name: 'حاسبة دورات النوم', action: 'احسب',
    desc: 'يطلع أفضل أوقات النوم أو الاستيقاظ حسب دورات ٩٠ دقيقة.',
    kw: 'نوم دورات استيقاظ وقت',
    fields: [TXT('wake', 'وقت الاستيقاظ (HH:mm)', '07:00'), NUM('cycles', 'عدد الدورات', 5, 3, 7), NUM('fall', 'وقت الدخول في النوم (دقيقة)', 15, 0, 60)],
    run: function (v) {
      var m = String(v.wake || '').match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return { error: 'الوقت لازم HH:mm' };
      var total = (Number(v.cycles) || 5) * 90 + (Number(v.fall) || 0);
      var wakeMin = (+m[1]) * 60 + (+m[2]);
      var bed = (wakeMin - total + 1440) % 1440;
      var fmt = function (x) { return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
      var out = ['لو عايز تصحى ' + fmt(wakeMin) + ' بعد ' + v.cycles + ' دورات (' + v.cycles * 1.5 + ' ساعة):', 'تنام الساعة ' + fmt(bed), '', 'خيارات تانية:'];
      [3, 4, 5, 6].forEach(function (c) { out.push('  ' + c + ' دورات → تنام ' + fmt((wakeMin - (c * 90 + (Number(v.fall) || 0)) + 1440) % 1440)); });
      return { out: out.join('\n') };
    },
    tests: [{ in: { wake: '07:00', cycles: 5, fall: 15 }, has: 'تنام الساعة 23:15' }]
  });

  t({
    slug: 'water-intake', cat: 'utilities', name: 'احتياج الماء اليومي', action: 'احسب',
    desc: 'يقدّر كمية الماء اليومية من الوزن ومستوى الحركة.',
    kw: 'ماء شرب ليتر وزن يومي',
    fields: [NUM('kg', 'الوزن (كجم)', 75, 20, 300), SEL('act', 'النشاط', [['1', 'قليل'], ['1.1', 'متوسط'], ['1.2', 'عالي']], '1.1'), NUM('hot', 'درجة الحرارة (°م)', 30, 0, 55)],
    run: function (v) {
      var base = (Number(v.kg) || 0) * 0.033 * (Number(v.act) || 1);
      if (Number(v.hot) >= 30) base *= 1.1;
      var liters = Math.round(base * 100) / 100;
      return { out: 'الماء اليومي: ' + liters + ' لتر\nيعني حوالي ' + Math.round(liters * 4) + ' كوب (٢٥٠ مل).\n\nده تقدير عام، والحمل والمرض والحرارة بيغيّروه.' };
    },
    tests: [{ in: { kg: 75, act: '1', hot: 25 }, has: '2.48' }]
  });

  t({
    slug: 'grade-needed', cat: 'utilities', name: 'الدرجة المطلوبة', action: 'احسب',
    desc: 'يقول محتاج كام في الامتحان النهائي عشان توصل لهدفك.',
    kw: 'درجة امتحان هدف نسبة',
    fields: [NUM('current', 'درجتك الحالية %', 75, 0, 100), NUM('weight', 'وزن الامتحان النهائي %', 40, 1, 100), NUM('target', 'الهدف %', 85, 0, 100)],
    run: function (v) {
      var cur = Number(v.current) || 0, w = (Number(v.weight) || 40) / 100, target = Number(v.target) || 0;
      var need = (target - cur * (1 - w)) / w;
      if (need <= 0) return { out: '✅ وصلت هدفك بالفعل — محتاج 0% في النهائي.' };
      if (need > 100) return { out: '❌ محتاج ' + (Math.round(need * 10) / 10) + '% في النهائي — أعلى من ١٠٠، يعني الهدف صعب بالوزن ده.' };
      return { out: 'محتاج ' + (Math.round(need * 10) / 10) + '% في الامتحان النهائي عشان توصل ' + target + '%.' };
    },
    tests: [{ in: { current: 75, weight: 40, target: 85 }, has: '100' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch8.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
