/* دفعة ١٢: مولّدات كود + نصوص (٣٢ أداة) */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  function F(k, label, val) { return { k: k, type: 'text', label: label, value: val || '' }; }
  function A(k, label, val, rows) { return { k: k, type: 'textarea', label: label, value: val || '', rows: rows || 5 }; }
  function N(k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; }
  function S(k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; }
  function C(k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; }
  function lines(s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); }
  function rnd(n) { var o = new Uint8Array(n); if (g.crypto && g.crypto.getRandomValues) g.crypto.getRandomValues(o); else for (var i = 0; i < n; i++) o[i] = Math.floor(Math.random() * 256); return o; }

  /* ============ developer ============ */
  t({
    slug: 'sql-join-builder', cat: 'developer', name: 'بناء JOIN', action: 'ولّد',
    desc: 'يبني استعلام JOIN بين جدولين بشرط الربط.',
    kw: 'sql join ربط جداول استعلام',
    fields: [F('a', 'الجدول الأول', 'orders'), F('b', 'الجدول التاني', 'users'), F('on', 'شرط الربط', 'orders.user_id = users.id'), S('type', 'النوع', [['INNER', 'INNER'], ['LEFT', 'LEFT'], ['RIGHT', 'RIGHT']], 'LEFT'), F('cols', 'الأعمدة', 'orders.id, users.name'), F('where', 'الشرط (اختياري)', '')],
    run: function (v) {
      var sql = 'SELECT ' + (String(v.cols || '').trim() || '*') + '\nFROM ' + v.a + '\n' + v.type + ' JOIN ' + v.b + '\n  ON ' + v.on;
      if (String(v.where || '').trim()) sql += '\nWHERE ' + String(v.where).trim();
      return { out: sql + ';', lang: 'sql' };
    },
    tests: [{ in: { a: 'a', b: 'b', on: 'a.id=b.id', type: 'INNER', cols: '*', where: '' }, has: 'INNER JOIN b' }]
  });
  t({
    slug: 'dockerfile-generator', cat: 'developer', name: 'مولّد Dockerfile', action: 'ولّد',
    desc: 'يولّد Dockerfile لـNode أو Python أو موقع ستاتيك.',
    kw: 'dockerfile docker node python صورة',
    fields: [S('base', 'الأساس', [['node:20-alpine', 'Node 20'], ['node:22-alpine', 'Node 22'], ['python:3.12-slim', 'Python 3.12'], ['nginx:alpine', 'Nginx (ستاتيك)']], 'node:20-alpine'), F('dir', 'مجلد الشغل', '/app'), N('port', 'البورت', 3000, 1, 65535), F('cmd', 'أمر التشغيل', 'npm start'), C('prod', 'نسخة إنتاج (multi-stage)', false)],
    run: function (v) {
      var out = [];
      if (v.prod) out.push('FROM ' + v.base + ' AS build', 'WORKDIR ' + v.dir, 'COPY package*.json ./', 'RUN npm ci', 'COPY . .', 'RUN npm run build', '', 'FROM ' + v.base);
      else out.push('FROM ' + v.base);
      out.push('WORKDIR ' + v.dir);
      if (!v.prod) out.push('COPY package*.json ./', 'RUN npm ci --omit=dev', 'COPY . .');
      out.push('ENV NODE_ENV=production', 'EXPOSE ' + v.port, 'CMD ["sh", "-c", "' + v.cmd + '"]');
      return { out: out.join('\n'), msg: 'docker build -t myapp .' };
    },
    tests: [{ in: { base: 'node:20-alpine', dir: '/app', port: 3000, cmd: 'npm start', prod: false }, has: 'EXPOSE 3000' }]
  });
  t({
    slug: 'makefile-basic', cat: 'developer', name: 'مولّد Makefile', action: 'ولّد',
    desc: 'يولّد Makefile بسيط بأوامر build وtest وrun.',
    kw: 'makefile make أوامر بناء',
    fields: [F('build', 'أمر البناء', 'npm run build'), F('test', 'أمر الاختبار', 'npm test'), F('run', 'أمر التشغيل', 'npm start'), F('install', 'أمر التثبيت', 'npm ci')],
    run: function (v) {
      var out = ['.PHONY: install build test run all', '', 'all: install build test', '', 'install:', '\t' + (v.install || 'npm ci'), '', 'build:', '\t' + (v.build || 'npm run build'), '', 'test:', '\t' + (v.test || 'npm test'), '', 'run:', '\t' + (v.run || 'npm start')];
      return { out: out.join('\n'), msg: 'استخدم تاب حقيقي مش مسافات' };
    },
    tests: [{ in: { build: 'b', test: 't', run: 'r', install: 'i' }, has: '.PHONY' }]
  });
  t({
    slug: 'env-to-compose', cat: 'developer', name: 'docker-compose من متغيّرات', action: 'ولّد',
    desc: 'يولّد خدمة docker-compose.yml من الصورة والمنافذ والمتغيّرات.',
    kw: 'docker compose yml خدمة',
    fields: [F('name', 'اسم الخدمة', 'app'), F('image', 'الصورة', 'node:20-alpine'), F('ports', 'المنافذ', '3000:3000'), A('env', 'متغيّرات (KEY=VALUE سطر لكل واحد)', 'NODE_ENV=production\nPORT=3000', 5), F('vol', 'مجلد', './:/app')],
    run: function (v) {
      var out = ['services:', '  ' + (v.name || 'app') + ':', '    image: ' + v.image, '    restart: unless-stopped'];
      var ports = String(v.ports || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      if (ports.length) { out.push('    ports:'); ports.forEach(function (p) { out.push('      - "' + p + '"'); }); }
      var env = lines(v.env).filter(function (l) { return l.trim(); });
      if (env.length) { out.push('    environment:'); env.forEach(function (e) { var i = e.indexOf('='); out.push('      - "' + e.trim() + '"'); }); }
      if (String(v.vol || '').trim()) { out.push('    volumes:'); out.push('      - "' + v.vol + '"'); }
      return { out: out.join('\n'), lang: 'yaml' };
    },
    tests: [{ in: { name: 'app', image: 'nginx', ports: '80:80', env: '', vol: '' }, has: 'image: nginx' }]
  });
  t({
    slug: 'cors-headers', cat: 'developer', name: 'هيدرات CORS', action: 'ولّد',
    desc: 'يولّد هيدرات CORS للسماح بمواقع محددة.',
    kw: 'cors headers api سماح',
    fields: [F('origins', 'المواقع المسموحة (فاصلة)', 'https://example.com'), F('methods', 'الطرق', 'GET, POST, PUT, DELETE'), F('headers', 'الهيدرات المسموحة', 'Content-Type, Authorization'), C('cred', 'السماح بالكوكيز', false)],
    run: function (v) {
      var out = ['Access-Control-Allow-Origin: ' + (v.origins || '*'), 'Access-Control-Allow-Methods: ' + (v.methods || 'GET, POST'), 'Access-Control-Allow-Headers: ' + (v.headers || 'Content-Type'), 'Access-Control-Max-Age: 86400'];
      if (v.cred) out.push('Access-Control-Allow-Credentials: true');
      if (v.cred) out.push('\n# ⚠️ مع الكوكيز مينفعش تحط * في Allow-Origin — لازم تحدد الدومين.');
      return { out: out.join('\n') };
    },
    tests: [{ in: { origins: 'https://a.com', methods: 'GET', headers: 'X', cred: false }, has: 'Access-Control-Allow-Origin: https://a.com' }]
  });
  t({
    slug: 'nginx-proxy', cat: 'developer', name: 'بلوك Nginx', action: 'ولّد',
    desc: 'يولّد server block لبروكسي عكسي مع SSL اختياري.',
    kw: 'nginx proxy عكس server بلوك',
    fields: [F('domain', 'الدومين', 'example.com'), F('upstream', 'الخدمة الداخلية', 'http://127.0.0.1:3000'), C('ssl', 'مع SSL (Let\'s Encrypt)', true), F('root', 'مجلد الملفات الستاتيك (اختياري)', '')],
    run: function (v) {
      var out = [];
      if (v.ssl) out.push('server {', '  listen 80;', '  server_name ' + v.domain + ';', '  return 301 https://$host$request_uri;', '}', '');
      out.push('server {', '  listen ' + (v.ssl ? '443 ssl http2' : '80') + ';', '  server_name ' + v.domain + ';');
      if (v.ssl) out.push('  ssl_certificate /etc/letsencrypt/live/' + v.domain + '/fullchain.pem;', '  ssl_certificate_key /etc/letsencrypt/live/' + v.domain + '/privkey.pem;');
      if (String(v.root || '').trim()) out.push('  root ' + v.root + ';', '  index index.html;');
      out.push('  location / {', '    proxy_pass ' + v.upstream + ';', '    proxy_set_header Host $host;', '    proxy_set_header X-Real-IP $remote_addr;', '    proxy_set_header X-Forwarded-Proto $scheme;', '  }', '}');
      return { out: out.join('\n'), msg: 'nginx -t للفحص قبل reload' };
    },
    tests: [{ in: { domain: 'a.com', upstream: 'http://x:1', ssl: false, root: '' }, has: 'proxy_pass http://x:1' }]
  });
  t({
    slug: 'apache-force-https', cat: 'developer', name: 'إجبار HTTPS (Apache)', action: 'ولّد',
    desc: 'يولّد قواعد .htaccess لتحويل كل الزيارات لـHTTPS.',
    kw: 'htaccess https تحويل apache redirect',
    fields: [F('domain', 'الدومين', 'example.com'), C('www', 'شيل www', false)],
    run: function (v) {
      var out = ['<IfModule mod_rewrite.c>', '  RewriteEngine On'];
      if (v.www) out.push('  RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]', '  RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]');
      out.push('  RewriteCond %{HTTPS} off', '  RewriteRule ^ https://' + (v.domain || '%{HTTP_HOST}') + '%{REQUEST_URI} [L,R=301]', '</IfModule>');
      return { out: out.join('\n') };
    },
    tests: [{ in: { domain: 'a.com', www: false }, has: 'RewriteCond %{HTTPS} off' }]
  });
  t({
    slug: 'html-iframe-embed', cat: 'developer', name: 'تضمين iframe', action: 'ولّد',
    desc: 'يولّد كود iframe متجاوب بنسبة أبعاد.',
    kw: 'iframe تضمين فيديو خريطة html',
    fields: [F('url', 'الرابط', 'https://www.youtube.com/embed/xxxx'), F('ratio', 'النسبة', '16/9'), F('title', 'وصف المحتوى', 'فيديو'), C('lazy', 'تحميل مؤجل', true)],
    run: function (v) {
      var html = '<div class="embed" style="position:relative;padding-top:' + (v.ratio === '4/3' ? '75' : v.ratio === '1/1' ? '100' : '56.25') + '%;">\n  <iframe src="' + v.url + '" title="' + v.title + '" loading="' + (v.lazy ? 'lazy' : 'eager') + '" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe>\n</div>';
      return { out: html, lang: 'html' };
    },
    tests: [{ in: { url: 'https://x/y', ratio: '16/9', title: 't', lazy: true }, has: 'loading="lazy"' }]
  });
  t({
    slug: 'html-video-tag', cat: 'developer',name: 'وسم فيديو HTML', action: 'ولّد',
    desc: 'يولّد وسم video مع مصادره وخياراته.',
    kw: 'video html فيديو وسم',
    fields: [F('src', 'رابط الفيديو', 'video.mp4'), F('poster', 'صورة الغلاف', ''), C('controls', 'أدوات التحكم', true), C('loop', 'تكرار', false), C('muted', 'صامت', false), C('autoplay', 'تشغيل تلقائي', false), F('w', 'العرض', '100%')],
    run: function (v) {
      var attrs = [];
      if (v.controls) attrs.push('controls');
      if (v.loop) attrs.push('loop');
      if (v.muted) attrs.push('muted');
      if (v.autoplay) attrs.push('autoplay playsinline');
      if (String(v.poster || '').trim()) attrs.push('poster="' + v.poster + '"');
      attrs.push('preload="metadata"');
      return { out: '<video src="' + v.src + '" ' + attrs.join(' ') + ' style="width:' + (v.w || '100%') + ';border-radius:12px;">\n  متصفحك مش بيدعم الفيديو.\n</video>', lang: 'html' };
    },
    tests: [{ in: { src: 'a.mp4', poster: '', controls: true, loop: false, muted: false, autoplay: false, w: '100%' }, has: '<video src="a.mp4" controls' }]
  });
  t({
    slug: 'html-figure', cat: 'developer', name: 'صورة بتعليق', action: 'ولّد',
    desc: 'يولّد وسم figure مع الصورة والتعليق.',
    kw: 'figure صورة تعليق caption html',
    fields: [F('src', 'رابط الصورة', 'photo.jpg'), F('alt', 'وصف الصورة', 'صورة'), F('caption', 'التعليق', 'تعليق الصورة'), F('credit', 'المصدر (اختياري)', '')],
    run: function (v) {
      var cap = v.caption + (String(v.credit || '').trim() ? ' <cite>' + v.credit + '</cite>' : '');
      return { out: '<figure>\n  <img src="' + v.src + '" alt="' + v.alt + '" loading="lazy" decoding="async">\n  <figcaption>' + cap + '</figcaption>\n</figure>', lang: 'html' };
    },
    tests: [{ in: { src: 'a.jpg', alt: 'x', caption: 'c', credit: '' }, has: '<figcaption>c</figcaption>' }]
  });
  t({
    slug: 'css-scroll-snap', cat: 'developer', name: 'تمرير بمحطات', action: 'ولّد',
    desc: 'يولّد كود CSS لتمرير أفقي بمحطات توقف.',
    kw: 'css scroll snap تمرير سلايدر',
    fields: [S('axis', 'الاتجاه', [['x', 'أفقي'], ['y', 'رأسي']], 'x'), S('align', 'المحاذاة', [['start', 'البداية'], ['center', 'النص']], 'start'), F('gap', 'المسافة', '16px'), F('size', 'عرض العنصر', '85%')],
    run: function (v) {
      var out = ['.snap {', '  display: flex;', '  gap: ' + v.gap + ';', '  overflow-' + v.axis + ': auto;', '  scroll-snap-type: ' + v.axis + ' mandatory;', '  scroll-behavior: smooth;', '  -webkit-overflow-scrolling: touch;', '}', '', '.snap > * {', '  flex: 0 0 ' + v.size + ';', '  scroll-snap-align: ' + v.align + ';', '}'];
      return { out: out.join('\n'), lang: 'css' };
    },
    tests: [{ in: { axis: 'x', align: 'start', gap: '8px', size: '80%' }, has: 'scroll-snap-type: x mandatory' }]
  });
  t({
    slug: 'css-truncate-text', cat: 'developer',name: 'اقتطاع النص بعدد سطور', action: 'ولّد',
    desc: 'يولّد كود CSS لقص النص بعدد سطور مع نقط.',
    kw: 'css truncate line clamp قص نص',
    fields: [N('lines', 'عدد السطور', 2, 1, 10), F('selector', 'المحدد', '.clamp')],
    run: function (v) {
      var sel = v.selector || '.clamp';
      return { out: sel + ' {\n  display: -webkit-box;\n  -webkit-line-clamp: ' + v.lines + ';\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}', lang: 'css' };
    },
    tests: [{ in: { lines: 3, selector: '.x' }, has: '-webkit-line-clamp: 3' }]
  });
  t({
    slug: 'css-dark-vars', cat: 'developer', name: 'متغيّرات الوضع الليلي', action: 'ولّد',
    desc: 'يولّد متغيّرات CSS لونية لوضع نهاري وليلي.',
    kw: 'css dark mode متغيرات الوان',
    fields: [F('names', 'أسماء المتغيّرات (فاصلة)', 'bg, text, accent'), F('light', 'ألوان النهاري (فاصلة)', '#ffffff, #111111, #2b6cb0'), F('dark', 'ألوان الليلي (فاصلة)', '#0f0f14, #f5f5f7, #7bb3ff')],
    run: function (v) {
      var names = String(v.names || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var l = String(v.light || '').split(',').map(function (s) { return s.trim(); });
      var d = String(v.dark || '').split(',').map(function (s) { return s.trim(); });
      if (!names.length || names.length !== l.length || names.length !== d.length) return { error: 'عدد الأسماء لازم يساوي عدد الألوان في النهاري والليلي.' };
      var out = [':root {'];
      names.forEach(function (n, i) { out.push('  --' + n + ': ' + l[i] + ';'); });
      out.push('}', '', '@media (prefers-color-scheme: dark) {', '  :root {');
      names.forEach(function (n, i) { out.push('    --' + n + ': ' + d[i] + ';'); });
      out.push('  }', '}');
      return { out: out.join('\n'), lang: 'css' };
    },
    tests: [{ in: { names: 'bg, text', light: '#fff, #000', dark: '#000, #fff' }, has: 'prefers-color-scheme: dark' }]
  });
  t({
    slug: 'js-debounce-snippet', cat: 'developer', name: 'كود debounce', action: 'ولّد',
    desc: 'يولّد دالة debounce جاهزة للاستخدام في JS.',
    kw: 'js debounce تأخير دالة',
    fields: [N('wait', 'التأخير (ملي ثانية)', 300, 0, 5000), C('immediate', 'نفّذ في الأول (leading)', false)],
    run: function (v) {
      var out = ['function debounce(fn, wait) {', '  let timer = null;', '  return function (...args) {', '    const ctx = this;', '    clearTimeout(timer);', '    timer = setTimeout(() => fn.apply(ctx, args), wait);', '  };', '}', '', '// الاستخدام', 'const onInput = debounce((e) => {', '  console.log(e.target.value);', '}, ' + v.wait + ');', 'input.addEventListener("input", onInput);'];
      return { out: out.join('\n'), lang: 'javascript', msg: v.immediate ? 'ده trailing بس؛ للـleading استخدم نسخة lodash.' : '' };
    },
    tests: [{ in: { wait: 200, immediate: false }, has: 'function debounce' }]
  });
  t({
    slug: 'json-to-rust', cat: 'developer', name: 'JSON ← Rust', action: 'ولّد',
    desc: 'يولّد struct في Rust مع serde من JSON.',
    kw: 'rust struct serde json تحويل',
    fields: [A('text', 'JSON', '{"name":"x","age":2,"tags":["a"]}', 6), F('name', 'اسم الـstruct', 'Item')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      function rt(val) {
        if (val === null) return 'Option<serde_json::Value>';
        if (typeof val === 'string') return 'String';
        if (typeof val === 'boolean') return 'bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'i64' : 'f64';
        if (Array.isArray(val)) return 'Vec<' + rt(val[0]) + '>';
        return 'serde_json::Value';
      }
      var out = ['use serde::{Deserialize, Serialize};', '', '#[derive(Debug, Clone, Serialize, Deserialize)]', 'pub struct ' + (v.name || 'Item') + ' {'];
      Object.keys(data).forEach(function (k) { out.push('    pub ' + k.replace(/[^\w]/g, '_') + ': ' + rt(data[k]) + ','); });
      out.push('}');
      return { out: out.join('\n'), lang: 'rust' };
    },
    tests: [{ in: { text: '{"name":"x"}', name: 'Item' }, has: 'pub struct Item' }]
  });
  t({
    slug: 'json-to-kotlin', cat: 'developer', name: 'JSON ← Kotlin', action: 'ولّد',
    desc: 'يولّد data class في Kotlin من JSON.',
    kw: 'kotlin data class json تحويل',
    fields: [A('text', 'JSON', '{"name":"x","age":2}', 6), F('name', 'اسم الكلاس', 'Item')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      function kt(val) {
        if (val === null) return 'Any?';
        if (typeof val === 'string') return 'String';
        if (typeof val === 'boolean') return 'Boolean';
        if (typeof val === 'number') return Number.isInteger(val) ? 'Int' : 'Double';
        if (Array.isArray(val)) return 'List<' + kt(val[0]) + '>';
        return 'Map<String, Any>';
      }
      var keys = Object.keys(data);
      var out = ['data class ' + (v.name || 'Item') + '(', keys.map(function (k, i) { return '    val ' + k.replace(/[^\w]/g, '_') + ': ' + kt(data[k]) + (i < keys.length - 1 ? ',' : ''); }).join('\n'), ')'];
      return { out: out.join('\n'), lang: 'kotlin' };
    },
    tests: [{ in: { text: '{"name":"x"}', name: 'Item' }, has: 'data class Item(' }]
  });
  t({
    slug: 'json-to-swift', cat: 'developer', name: 'JSON ← Swift', action: 'ولّد',
    desc: 'يولّد struct في Swift مع Codable من JSON.',
    kw: 'swift struct codable json تحويل',
    fields: [A('text', 'JSON', '{"name":"x","age":2}', 6), F('name', 'اسم الـstruct', 'Item')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (Array.isArray(data)) data = data[0] || {};
      if (!data || typeof data !== 'object') return { error: 'محتاج كائن JSON.' };
      function sw(val) {
        if (val === null) return 'String?';
        if (typeof val === 'string') return 'String';
        if (typeof val === 'boolean') return 'Bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'Int' : 'Double';
        if (Array.isArray(val)) return '[' + sw(val[0]) + ']';
        return '[String: String]';
      }
      var out = ['struct ' + (v.name || 'Item') + ': Codable {'];
      Object.keys(data).forEach(function (k) { out.push('    let ' + k.replace(/[^\w]/g, '_') + ': ' + sw(data[k])); });
      out.push('}');
      return { out: out.join('\n'), lang: 'swift' };
    },
    tests: [{ in: { text: '{"name":"x"}', name: 'Item' }, has: 'struct Item: Codable' }]
  });

  /* ============ text ============ */
  t({
    slug: 'each-word-line', cat: 'text', name: 'كلمة في كل سطر', action: 'حوّل',
    desc: 'يحط كل كلمة في سطر لوحدها.',
    kw: 'كلمات سطور تقسيم',
    fields: [A('text', 'النص', 'أنا بحب القهوة', 4)],
    run: function (v) { return { out: String(v.text || '').trim().split(/\s+/).filter(Boolean).join('\n') }; },
    tests: [{ in: { text: 'a b c' }, out: 'a\nb\nc' }]
  });
  t({
    slug: 'shuffle-words', cat: 'text', name: 'خلط الكلمات', action: 'اخلط',
    desc: 'يخلط ترتيب الكلمات عشوائيًا في كل سطر.',
    kw: 'خلط عشوائي كلمات ترتيب',
    fields: [A('text', 'النص', 'a b c', 4)],
    run: function (v) {
      return { out: lines(v.text).map(function (l) {
        var w = l.trim().split(/\s+/).filter(Boolean);
        for (var i = w.length - 1; i > 0; i--) { var j = rnd(2)[0] % (i + 1); var tmp = w[i]; w[i] = w[j]; w[j] = tmp; }
        return w.join(' ');
      }).join('\n') };
    },
    tests: [{ in: { text: 'a b c' }, check: 'regex', re: '^(a b c|a c b|b a c|b c a|c a b|c b a)$' }]
  });
  t({
    slug: 'sort-words', cat: 'text', name: 'ترتيب الكلمات', action: 'رتّب',
    desc: 'يرتّب كلمات كل سطر أبجديًا.',
    kw: 'ترتيب كلمات ابجدي',
    fields: [A('text', 'النص', 'c a b', 4), C('unique', 'شيل المكرر', false)],
    run: function (v) {
      return { out: lines(v.text).map(function (l) {
        var w = l.trim().split(/\s+/).filter(Boolean).sort(function (a, b) { return a.localeCompare(b); });
        if (v.unique) w = w.filter(function (x, i) { return w.indexOf(x) === i; });
        return w.join(' ');
      }).join('\n') };
    },
    tests: [{ in: { text: 'c a b', unique: false }, out: 'a b c' }]
  });
  t({
    slug: 'remove-vowels', cat: 'text', name: 'حذف حروف العلة', action: 'احذف',
    desc: 'يشيل حروف العلة الإنجليزية (a e i o u) من النص.',
    kw: 'حذف حروف علة vowels',
    fields: [A('text', 'النص', 'hello world', 4), C('y', 'شيل y كمان', false)],
    run: function (v) { return { out: String(v.text || '').replace(v.y ? /[aeiouy]/gi : /[aeiou]/gi, '') }; },
    tests: [{ in: { text: 'hello', y: false }, out: 'hll' }]
  });
  t({
    slug: 'count-vowels', cat: 'text', name: 'عدّ حروف العلة', action: 'احسب',
    desc: 'يعد حروف العلة وحروف الساكنة في النص.',
    kw: 'عد حروف علة ساكنة',
    fields: [A('text', 'النص', 'hello world', 4)],
    run: function (v) {
      var s = String(v.text || ''), vowels = (s.match(/[aeiou]/gi) || []).length, letters = (s.match(/[a-z]/gi) || []).length;
      return { out: 'حروف العلة: ' + vowels + '\nالساكنة: ' + (letters - vowels) + '\nنسبة العلة: ' + (letters ? Math.round(vowels / letters * 100) : 0) + '%' };
    },
    tests: [{ in: { text: 'hello' }, has: 'حروف العلة: 2' }]
  });
  t({
    slug: 'pig-latin', cat: 'text', name: 'لغة الخنازير', action: 'حوّل',
    desc: 'يحوّل الكلمات الإنجليزية لصيغة Pig Latin.',
    kw: 'pig latin لعبة كلمات تحويل',
    fields: [A('text', 'النص', 'hello world', 4)],
    run: function (v) {
      return { out: String(v.text || '').split(/(\s+)/).map(function (w) {
        if (!/^[a-zA-Z]+$/.test(w)) return w;
        if (/^[aeiouAEIOU]/.test(w)) return w + 'way';
        var m = w.match(/^[^aeiouAEIOU]+/);
        return w.slice(m[0].length) + m[0].toLowerCase() + 'ay';
      }).join('') };
    },
    tests: [{ in: { text: 'hello world' }, out: 'ellohay orldway' }]
  });
  t({
    slug: 'reverse-sentences', cat: 'text', name: 'عكس ترتيب الجمل', action: 'اعكس',
    desc: 'يقلب ترتيب الجمل ويسيب كل جملة زي ما هي.',
    kw: 'عكس جمل ترتيب',
    fields: [A('text', 'النص', 'أول جملة. تاني جملة.', 4)],
    run: function (v) {
      var parts = String(v.text || '').match(/[^.!?؟]+[.!?؟]*/g) || [];
      return { out: parts.map(function (s) { return s.trim(); }).filter(Boolean).reverse().join(' ') };
    },
    tests: [{ in: { text: 'One. Two.' }, out: 'Two. One.' }]
  });
  t({
    slug: 'capitalize-sentences', cat: 'text', name: 'تكبير أول كل جملة', action: 'كبّر',
    desc: 'يخلّي أول حرف في كل جملة كابيتال.',
    kw: 'جمل كابيتال تكبير حروف',
    fields: [A('text', 'النص', 'hello world. how are you?', 4)],
    run: function (v) {
      return { out: String(v.text || '').replace(/(^|[.!?]\s+)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }) };
    },
    tests: [{ in: { text: 'hello. world.' }, out: 'Hello. World.' }]
  });
  t({
    slug: 'extract-capitals', cat: 'text', name: 'استخراج الحروف الكابيتال', action: 'استخرج',
    desc: 'يطلع كل الحروف الكابيتال المتتالية في النص.',
    kw: 'كابيتال اختصارات استخراج',
    fields: [A('text', 'النص', 'Hello World NASA API', 4)],
    run: function (v) {
      var m = String(v.text || '').match(/\b[A-Z]{2,}\b/g) || [];
      return { out: m.length ? m.join('\n') : 'مفيش اختصارات كابيتال.', msg: m.length + ' اختصار' };
    },
    tests: [{ in: { text: 'Hello NASA API' }, out: 'NASA\nAPI' }]
  });
  t({
    slug: 'ascii-box', cat: 'text', name: 'إطار حول النص', action: 'غلّف',
    desc: 'يحط النص في إطار ASCII للمستندات والتيرمنال.',
    kw: 'اطار ascii نص box',
    fields: [A('text', 'النص', 'hi', 4)],
    run: function (v) {
      var ls = lines(v.text);
      var w = Math.max.apply(null, ls.map(function (l) { return l.length; }));
      var top = '+' + '-'.repeat(w + 2) + '+';
      return { out: [top].concat(ls.map(function (l) { return '| ' + l + ' '.repeat(w - l.length) + ' |'; })).concat([top]).join('\n') };
    },
    tests: [{ in: { text: 'hi' }, out: '+----+\n| hi |\n+----+' }]
  });
  t({
    slug: 'bullet-to-numbered', cat: 'text', name: 'نقط ← أرقام', action: 'حوّل',
    desc: 'يحوّل القوايم النقطية لأرقام مرتّبة.',
    kw: 'قائمة نقط ارقام تحويل',
    fields: [A('text', 'القائمة', '- أول\n- تاني\n- تالت', 6), S('style', 'الشكل', [['dot', '1.'], ['paren', '1)'], ['md', '1.'], ], 'dot')],
    run: function (v) {
      var n = 0;
      return { out: lines(v.text).map(function (l) {
        var m = l.match(/^\s*[-*•]\s+(.*)$/);
        if (!m) return l;
        n++;
        return (v.style === 'paren' ? n + ') ' : n + '. ') + m[1];
      }).join('\n'), msg: n + ' عنصر' };
    },
    tests: [{ in: { text: '- a\n- b', style: 'dot' }, out: '1. a\n2. b' }]
  });
  t({
    slug: 'text-trim-sides', cat: 'text', name: 'قص المسافات', action: 'قص',
    desc: 'يشيل المسافات من بداية أو نهاية كل سطر.',
    kw: 'مسافات قص تقليم trim',
    fields: [A('text', 'النص', '  a  ', 4), S('mode', 'الناحية', [['both', 'الاتنين'], ['start', 'البداية'], ['end', 'النهاية']], 'both')],
    run: function (v) {
      return { out: lines(v.text).map(function (l) {
        if (v.mode === 'start') return l.replace(/^\s+/, '');
        if (v.mode === 'end') return l.replace(/\s+$/, '');
        return l.trim();
      }).join('\n') };
    },
    tests: [{ in: { text: '  a  ', mode: 'both' }, out: 'a' }]
  });
  t({
    slug: 'text-insert-at', cat: 'text', name: 'إدخال نص في موضع', action: 'حط',
    desc: 'يحط نص في موضع معيّن داخل النص.',
    kw: 'ادخال نص موضع insert',
    fields: [A('text', 'النص', 'abcdef', 3), N('at', 'الموضع (يبدأ من ١)', 4, 1, 100000), F('add', 'النص المضاف', '-')],
    run: function (v) {
      var s = String(v.text || ''), at = Math.max(1, Math.min(s.length + 1, Number(v.at) || 1));
      return { out: s.slice(0, at - 1) + (v.add || '') + s.slice(at - 1) };
    },
    tests: [{ in: { text: 'abcdef', at: 4, add: '-' }, out: 'abc-def' }]
  });
  t({
    slug: 'text-between', cat: 'text', name: 'استخراج ما بين', action: 'استخرج',
    desc: 'يستخرج كل النصوص اللي بين علامتين.',
    kw: 'استخراج بين علامتين نص',
    fields: [A('text', 'النص', 'قيمة [أسامة] وقيمة [سارة]', 5), F('start', 'علامة البداية', '['), F('end', 'علامة النهاية', ']')],
    run: function (v) {
      var s = String(v.text || ''), a = v.start || '[', b = v.end || ']', out = [], i = 0;
      while (true) {
        var s1 = s.indexOf(a, i); if (s1 < 0) break;
        var s2 = s.indexOf(b, s1 + a.length); if (s2 < 0) break;
        out.push(s.slice(s1 + a.length, s2)); i = s2 + b.length;
      }
      if (!out.length) return { error: 'مالقيتش حاجة بين العلامتين.' };
      return { out: out.join('\n'), msg: out.length + ' نتيجة' };
    },
    tests: [{ in: { text: 'a [x] b [y]', start: '[', end: ']' }, out: 'x\ny' }]
  });
  t({
    slug: 'text-split-camel', cat: 'text', name: 'تفكيك camelCase', action: 'فكّك',
    desc: 'يفصل الكلمات في أسماء camelCase وPascalCase.',
    kw: 'camel pascal تفكيك كلمات',
    fields: [A('text', 'النص', 'camelCaseTest', 3), S('sep', 'الفاصل', [[' ', 'مسافة'], ['-', 'شرطة'], ['_', 'أندر_سكور']], ' ')],
    run: function (v) {
      var sep = v.sep;
      return { out: String(v.text || '').replace(/([a-z0-9])([A-Z])/g, '$1' + sep + '$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1' + sep + '$2') };
    },
    tests: [{ in: { text: 'camelCaseTest', sep: ' ' }, out: 'camel Case Test' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch12.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
