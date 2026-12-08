/* أدوات مطوّرين متنوعة — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };

  function b64urlDecode(s) {
    var clean = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4) clean += '=';
    var bin = atob(clean), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(arr);
  }
  function rnd(n) {
    var out = new Uint8Array(n);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(out);
    else for (var i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 256);
    return out;
  }
  function uuid4() {
    var b = rnd(16);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = []; for (var i = 0; i < 16; i++) h.push(('0' + b[i].toString(16)).slice(-2));
    return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') + '-' + h.slice(8, 10).join('') + '-' + h.slice(10, 16).join('');
  }

  t({
    slug: 'uuid-generator', cat: 'developer', name: 'مولّد UUID', action: 'ولّد',
    desc: 'يولّد UUID v4 بالعدد اللي تحدده وبأشكال مختلفة.',
    kw: 'uuid v4 توليد معرّف',
    fields: [{ k: 'count', type: 'number', label: 'العدد', value: 5, min: 1, max: 500 },
      { k: 'style', type: 'select', label: 'الشكل', options: [{ value: 'plain', label: 'حروف صغيرة 8-4-4-4-12' }, { value: 'upper', label: 'حروف كبيرة' }, { value: 'nohyphen', label: 'بدون شرطات' }, { value: 'braces', label: 'بين { }' }], value: 'plain' }],
    run: function (v) {
      var n = Math.max(1, Math.min(500, Number(v.count) || 1)), out = [];
      for (var i = 0; i < n; i++) {
        var u = uuid4();
        if (v.style === 'upper') u = u.toUpperCase();
        else if (v.style === 'nohyphen') u = u.replace(/-/g, '');
        else if (v.style === 'braces') u = '{' + u + '}';
        out.push(u);
      }
      return { out: out.join('\n'), msg: n + ' معرّف جاهز.' };
    },
    tests: [{ in: { count: 2, style: 'braces' }, has: '{' }, { in: { count: 1, style: 'nohyphen' }, has: '' }]
  });

  t({
    slug: 'nanoid-generator', cat: 'developer', name: 'مولّد Nano ID', action: 'ولّد',
    desc: 'معرّفات قصيرة آمنة للروابط بحروف وأرقام تختارها.',
    kw: 'nanoid توليد معرّف قصير',
    fields: [{ k: 'count', type: 'number', label: 'العدد', value: 5, min: 1, max: 200 }, { k: 'size', type: 'number', label: 'الطول', value: 21, min: 4, max: 64 },
      { k: 'alphabet', type: 'text', label: 'الحروف المتاحة', value: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-', dir: 'ltr' }],
    run: function (v) {
      var n = Math.max(1, Math.min(200, Number(v.count) || 1)), size = Math.max(4, Math.min(64, Number(v.size) || 21));
      var ab = String(v.alphabet) || 'abcdefghijklmnopqrstuvwxyz0123456789';
      var out = [];
      for (var i = 0; i < n; i++) {
        var s = '', bytes = rnd(size);
        for (var j = 0; j < size; j++) s += ab[bytes[j] % ab.length];
        out.push(s);
      }
      return { out: out.join('\n'), msg: n + ' معرّف بطول ' + size + '.' };
    },
    tests: [{ in: { count: 2, size: 8, alphabet: 'ab' }, has: 'a' }]
  });

  t({
    slug: 'jwt-decoder', cat: 'developer', name: 'فك JWT', action: 'فك',
    desc: 'يعرض هيدر وclaims أي JWT من غير تحقّق من التوقيع.',
    kw: 'jwt decode توكن فك',
    fields: [TA('input', 'التوكن', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc')],
    run: function (v) {
      var parts = String(v.input).trim().split('.');
      if (parts.length < 2) return { error: 'JWT لازم يكون ٣ أجزاء مفصولة بنقطة.' };
      try {
        var head = JSON.parse(b64urlDecode(parts[0])), body = JSON.parse(b64urlDecode(parts[1]));
        var exp = body.exp ? '\n\nالانتهاء: ' + new Date(body.exp * 1000).toISOString() : '';
        var now = Date.now() / 1000;
        var state = body.exp ? (body.exp < now ? 'التوكن منتهي.' : 'التوكن ساري.') : '';
        return { out: 'الهيدر:\n' + JSON.stringify(head, null, 2) + '\n\nالمحتوى:\n' + JSON.stringify(body, null, 2) + exp, msg: state + ' التوقيع مش بيتحقّق منه هنا.' };
      } catch (e) { return { error: 'مش قادر أفك التوكن: ' + e.message }; }
    },
    tests: [{ in: { input: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.x' }, has: '"sub": "123"' }]
  });

  t({
    slug: 'url-parser', cat: 'developer', name: 'تفكيك URL', action: 'فكّك',
    desc: 'يقسّم اللينك لبروتوكول وهوست ومسار وباراميترات وfragment.',
    kw: 'url parse تفكيك رابط',
    fields: [TA('input', 'اللينك', 'https://user:pass@example.com:8080/a/b?x=1#top')],
    run: function (v) {
      var s = String(v.input).trim();
      if (!/^[a-z]+:\/\//i.test(s)) s = 'https://' + s;
      var u;
      try { u = new URL(s); } catch (e) { return { error: 'لينك غير صالح.' }; }
      var rows = [
        ['البروتوكول', u.protocol.replace(':', '')], ['الهوست', u.hostname], ['البورت', u.port || '(افتراضي)'],
        ['المسار', u.pathname], ['الاستعلام', u.search || '(مفيش)'], ['الجزء', u.hash || '(مفيش)'],
        ['المستخدم', u.username || '(مفيش)'], ['الأصل', u.origin]
      ];
      var q = [];
      u.searchParams.forEach(function (val, key) { q.push('  ' + key + ' = ' + val); });
      return { out: rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + (q.length ? '\n\nالباراميترات:\n' + q.join('\n') : '') };
    },
    tests: [{ in: { input: 'https://e.com:8080/a?x=1#t' }, has: 'الهوست: e.com' }]
  });

  t({
    slug: 'query-string-parser', cat: 'developer', name: 'فك Query String', action: 'فك',
    desc: 'يعرض كل باراميتر في اللينك بعد فك الترميز، أو يرجّعه JSON.',
    kw: 'query string parse باراميتر',
    fields: [TA('input', 'اللينك أو الاستعلام', 'https://e.com/?a=1&b=%D9%85&a=2'), { k: 'json', type: 'checkbox', label: 'اعرضه JSON', value: false }],
    run: function (v) {
      var s = String(v.input).trim();
      var qs = s.indexOf('?') > -1 ? s.split('?')[1].split('#')[0] : s.replace(/^[?&]/, '');
      var sp = new URLSearchParams(qs), obj = {};
      sp.forEach(function (val, key) { if (obj[key] === undefined) obj[key] = val; else if (Array.isArray(obj[key])) obj[key].push(val); else obj[key] = [obj[key], val]; });
      if (v.json) return { out: JSON.stringify(obj, null, 2) };
      var lines = Object.keys(obj).map(function (k) { return k + ' = ' + (Array.isArray(obj[k]) ? obj[k].join(' | ') : obj[k]); });
      return { out: lines.length ? lines.join('\n') : '(مفيش باراميترات)', msg: Object.keys(obj).length + ' باراميتر.' };
    },
    tests: [{ in: { input: '?a=1&b=2', json: false }, out: 'a = 1\nb = 2' }]
  });

  t({
    slug: 'query-string-builder', cat: 'developer', name: 'بناء Query String', action: 'ابنِ',
    desc: 'يحوّل قائمة key=value لاستعلام مرمّز صح.',
    kw: 'query string builder استعلام',
    fields: [TA('input', 'سطر لكل باراميتر: key=value', 'q=مرحبا\npage=2')],
    run: function (v) {
      var sp = new URLSearchParams();
      String(v.input).split('\n').forEach(function (line) {
        if (!line.trim()) return;
        var i = line.indexOf('=');
        if (i < 0) sp.append(line.trim(), '');
        else sp.append(line.slice(0, i).trim(), line.slice(i + 1).trim());
      });
      var out = sp.toString();
      return { out: out ? '?' + out : '(مفيش باراميترات)' };
    },
    tests: [{ in: { input: 'q=a b&x=1\npage=2' }, out: '?q=a+b%26x%3D1&page=2' }]
  });

  t({
    slug: 'timestamp-converter', cat: 'developer', name: 'محوّل الوقت Unix', action: 'حوّل',
    desc: 'يحوّل توقيت Unix لثواني أو ميلي أو ISO 8601 والعكس.',
    kw: 'unix timestamp epoch تحويل وقت',
    fields: [{ k: 'input', type: 'text', label: 'القيمة (فاضية = الوقت الحالي)', value: '', dir: 'ltr' },
      { k: 'unit', type: 'select', label: 'الوحدة', options: [{ value: 'auto', label: 'تلقائي' }, { value: 's', label: 'ثواني' }, { value: 'ms', label: 'ميلي ثانية' }], value: 'auto' }],
    run: function (v) {
      var raw = String(v.input).trim(), d, sec;
      if (!raw) { d = new Date(); sec = Math.floor(d.getTime() / 1000); }
      else if (/^\d+$/.test(raw)) {
        var n = Number(raw);
        var isMs = v.unit === 'ms' || (v.unit === 'auto' && raw.length > 10);
        sec = isMs ? Math.floor(n / 1000) : n;
        d = new Date(sec * 1000);
      } else {
        d = new Date(raw);
        if (isNaN(d.getTime())) return { error: 'مش قادر أقرا القيمة دي.' };
        sec = Math.floor(d.getTime() / 1000);
      }
      return { out: ['Unix (ثواني): ' + sec, 'Unix (ميلي): ' + sec * 1000, 'ISO 8601: ' + d.toISOString(), 'UTC: ' + d.toUTCString(), 'محلي: ' + d.toString()].join('\n') };
    },
    tests: [{ in: { input: '0', unit: 's' }, has: '1970-01-01T00:00:00.000Z' }]
  });

  t({
    slug: 'hash-generator', cat: 'developer', name: 'توليد Hash', action: 'احسب',
    desc: 'يحسب SHA-1 وSHA-256 وSHA-384 وSHA-512 لنص بصيغة هيكس. ده بصمة تحقّق، مش تشفير — مفيش مفتاح ومش بيتفك.',
    kw: 'hash sha256 sha1 بصمة تحقق',
    fields: [TA('input', 'النص', 'hello'), { k: 'alg', type: 'select', label: 'الخوارزمية', options: [{ value: 'SHA-256', label: 'SHA-256' }, { value: 'SHA-1', label: 'SHA-1' }, { value: 'SHA-384', label: 'SHA-384' }, { value: 'SHA-512', label: 'SHA-512' }], value: 'SHA-256' }],
    run: function (v) {
      var subtle = (typeof crypto !== 'undefined' && crypto.subtle) ? crypto.subtle : null;
      if (!subtle) return { error: 'المتصفح مش بيسمح بـcrypto هنا. افتح الصفحة على https.' };
      return subtle.digest(v.alg, new TextEncoder().encode(v.input)).then(function (buf) {
        var b = new Uint8Array(buf), out = [];
        for (var i = 0; i < b.length; i++) out.push(('0' + b[i].toString(16)).slice(-2));
        return { out: out.join('') };
      });
    },
    tests: [{ in: { input: 'hello', alg: 'SHA-256' }, out: '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824' }]
  });

  t({
    slug: 'semver-calculator', cat: 'developer', name: 'حاسبة SemVer', action: 'احسب',
    desc: 'يفكّك الإصدار لأجزاءه، يقارن إصدارين، ويطلع الإصدار التالي.',
    kw: 'semver version إصدار مقارنة',
    fields: [{ k: 'a', type: 'text', label: 'الإصدار الأول', value: '1.2.3', dir: 'ltr' }, { k: 'b', type: 'text', label: 'الإصدار الثاني (اختياري)', value: '', dir: 'ltr' }],
    run: function (v) {
      function parse(s) {
        var m = String(s).trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/);
        if (!m) return null;
        return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] || '', build: m[5] || '' };
      }
      function cmp(x, y) {
        if (x.major !== y.major) return x.major - y.major;
        if (x.minor !== y.minor) return x.minor - y.minor;
        if (x.patch !== y.patch) return x.patch - y.patch;
        if (!x.pre && y.pre) return 1;
        if (x.pre && !y.pre) return -1;
        return x.pre < y.pre ? -1 : x.pre > y.pre ? 1 : 0;
      }
      var a = parse(v.a);
      if (!a) return { error: 'الإصدار الأول مش semver صالح (مثال: 1.2.3).' };
      var lines = ['major: ' + a.major, 'minor: ' + a.minor, 'patch: ' + a.patch, 'pre-release: ' + (a.pre || '(مفيش)'), 'build: ' + (a.build || '(مفيش)')];
      if (v.b) {
        var b = parse(v.b);
        if (!b) return { error: 'الإصدار الثاني مش semver صالح.' };
        var c = cmp(a, b);
        lines.push('', c === 0 ? 'الإصدارين متساويين.' : (c > 0 ? 'الأول أكبر من التاني.' : 'التاني أكبر من الأول.'));
      }
      lines.push('', 'التالي patch: ' + a.major + '.' + a.minor + '.' + (a.patch + 1), 'التالي minor: ' + a.major + '.' + (a.minor + 1) + '.0', 'التالي major: ' + (a.major + 1) + '.0.0');
      return { out: lines.join('\n') };
    },
    tests: [{ in: { a: '1.2.3', b: '1.3.0' }, has: 'التاني أكبر من الأول.' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/dev-misc.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
