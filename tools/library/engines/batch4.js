/* دفعة ٤: ويب/CSS + أمان وتشفير + بيانات + تواريخ */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  function subtle() { var c = g.crypto; if (!c || !c.subtle) throw new Error('التشفير مش متاح في المتصفح ده.'); return c.subtle; }
  function b64(buf) {
    var bytes = new Uint8Array(buf), s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return g.btoa ? g.btoa(s) : Buffer.from(bytes).toString('base64');
  }
  function unb64(str) {
    var s = g.atob ? g.atob(str) : Buffer.from(str, 'base64').toString('binary');
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function hex(buf) {
    return Array.from(new Uint8Array(buf)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function enc(text) { return new TextEncoder().encode(text); }
  function dec(buf) { return new TextDecoder().decode(buf); }

  /* ---------- ويب / CSS ---------- */
  t({
    slug: 'css-specificity', cat: 'developer', name: 'حاسبة أولوية CSS', action: 'احسب',
    desc: 'تحسب وزن المحدِّد (specificity) في CSS وتقول أنهي أقوى.',
    kw: 'css specificity اولوية محدد',
    fields: [TXT('a', 'المحدِّد الأول', '#main .card a'), TXT('b', 'المحدِّد التاني (اختياري)', '.card a:hover')],
    run: function (v) {
      function score(sel) {
        var ids = (sel.match(/#[\w-]+/g) || []).length;
        var classes = (sel.match(/\.[\w-]+/g) || []).length + (sel.match(/\[[^\]]+\]/g) || []).length + (sel.match(/:(?!:)[\w-]+/g) || []).length;
        var els = (sel.match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length + (sel.match(/::[\w-]+/g) || []).length;
        return [ids, classes, els];
      }
      var a = score(v.a || ''), b = v.b ? score(v.b) : null;
      var out = 'الأول: ' + a.join('-') + '  (' + (v.a || '') + ')';
      if (b) {
        out += '\nالتاني: ' + b.join('-') + '  (' + v.b + ')';
        var cmp = 0;
        for (var i = 0; i < 3; i++) { if (a[i] !== b[i]) { cmp = a[i] > b[i] ? 1 : -1; break; } }
        out += '\n\nالأقوى: ' + (cmp > 0 ? 'الأول' : cmp < 0 ? 'التاني' : 'الاتنين متساويين (اللي بعدهم في الملف بيكسب)');
      }
      return { out: out };
    },
    tests: [{ in: { a: '#id .cls p', b: '' }, has: '1-1-1' }]
  });

  t({
    slug: 'box-shadow-generator', cat: 'developer', name: 'مولّد ظل CSS', action: 'ولّد',
    desc: 'يولّد كود box-shadow من الإزاحة والتمويه واللون.',
    kw: 'css ظل shadow box-shadow',
    fields: [NUM('x', 'إزاحة أفقية (px)', 0, -200, 200), NUM('y', 'إزاحة رأسية (px)', 8, -200, 200), NUM('blur', 'تمويه (px)', 24, 0, 200), NUM('spread', 'انتشار (px)', -20, -200, 200), TXT('color', 'اللون', 'rgba(0,0,0,.35)'), CHK('inset', 'داخلي (inset)', false)],
    run: function (v) {
      var css = (v.inset ? 'inset ' : '') + v.x + 'px ' + v.y + 'px ' + v.blur + 'px ' + v.spread + 'px ' + (v.color || '#000');
      return { out: 'box-shadow: ' + css + ';\n-webkit-box-shadow: ' + css + ';', lang: 'css' };
    },
    tests: [{ in: { x: 0, y: 8, blur: 24, spread: -20, color: 'rgba(0,0,0,.35)', inset: false }, out: 'box-shadow: 0px 8px 24px -20px rgba(0,0,0,.35);\n-webkit-box-shadow: 0px 8px 24px -20px rgba(0,0,0,.35);' }]
  });

  t({
    slug: 'gradient-generator', cat: 'developer', name: 'مولّد تدرّج CSS', action: 'ولّد',
    desc: 'يولّد كود linear-gradient أو radial-gradient بلونين أو أكتر.',
    kw: 'css تدرج gradient الوان',
    fields: [TXT('c1', 'اللون الأول', '#1f5fd6'), TXT('c2', 'اللون التاني', '#c9a227'), NUM('angle', 'الزاوية', 135, 0, 360), SEL('type', 'النوع', [['linear', 'خطي'], ['radial', 'دائري']], 'linear')],
    run: function (v) {
      var css = v.type === 'radial'
        ? 'radial-gradient(circle, ' + v.c1 + ' 0%, ' + v.c2 + ' 100%)'
        : 'linear-gradient(' + v.angle + 'deg, ' + v.c1 + ' 0%, ' + v.c2 + ' 100%)';
      return { out: 'background: ' + css + ';\nbackground-image: ' + css + ';', lang: 'css' };
    },
    tests: [{ in: { c1: '#000', c2: '#fff', angle: 90, type: 'linear' }, out: 'background: linear-gradient(90deg, #000 0%, #fff 100%);\nbackground-image: linear-gradient(90deg, #000 0%, #fff 100%);' }]
  });

  t({
    slug: 'http-headers-parse', cat: 'developer', name: 'قراءة هيدرز HTTP', action: 'اقرا',
    desc: 'يفك هيدرز HTTP الخام لقايمة اسم وقيمة.',
    kw: 'http headers هيدرز قراءة',
    fields: [TXT('text', 'الهيدرز', 'Content-Type: application/json\nCache-Control: no-cache\nSet-Cookie: a=1; Path=/', 6)],
    run: function (v) {
      var out = [];
      lines(v.text).forEach(function (l) {
        var i = l.indexOf(':');
        if (i < 1) return;
        out.push(l.slice(0, i).trim().toLowerCase() + ' → ' + l.slice(i + 1).trim());
      });
      return { out: out.join('\n') || 'مفيش هيدرز مفهومة.', msg: out.length + ' هيدر' };
    },
    tests: [{ in: { text: 'A: 1\nB: 2' }, out: 'a → 1\nb → 2' }]
  });

  t({
    slug: 'curl-to-fetch', cat: 'developer', name: 'curl ← fetch', action: 'حوّل',
    desc: 'يحوّل أمر curl لاستدعاء fetch في JavaScript.',
    kw: 'curl fetch javascript تحويل',
    fields: [TXT('text', 'أمر curl', "curl -X POST 'https://api.example.com/v1/items' -H 'Content-Type: application/json' -d '{\"name\":\"test\"}'", 5)],
    run: function (v) {
      var cmd = String(v.text || '').trim();
      if (!/^curl\s/.test(cmd)) return { error: 'لازم يبدأ بـcurl.' };
      var url = (cmd.match(/['"](https?:\/\/[^'"]+)['"]/) || cmd.match(/(https?:\/\/\S+)/) || [])[1];
      if (!url) return { error: 'مفيش لينك في الأمر.' };
      var method = (cmd.match(/-X\s*([A-Z]+)/) || [])[1] || (/--data|(?:^|\s)-d\s/.test(cmd) ? 'POST' : 'GET');
      var headers = {}, re = /-H\s*['"]([^'"]+)['"]/g, m;
      while ((m = re.exec(cmd))) {
        var i = m[1].indexOf(':');
        if (i > 0) headers[m[1].slice(0, i).trim()] = m[1].slice(i + 1).trim();
      }
      var body = (cmd.match(/(?:-d|--data)\s*'([^']*)'/) || cmd.match(/(?:-d|--data)\s*"([^"]*)"/) || [])[1];
      var parts = ['const res = await fetch(' + JSON.stringify(url) + ', {'];
      parts.push('  method: ' + JSON.stringify(method) + ',');
      if (Object.keys(headers).length) parts.push('  headers: ' + JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ') + ',');
      if (body) parts.push('  body: ' + JSON.stringify(body) + ',');
      parts.push('});');
      parts.push('const data = await res.json();');
      return { out: parts.join('\n'), lang: 'js' };
    },
    tests: [{ in: { text: "curl -X POST 'https://a.example/x' -H 'A: b' -d 'hi'" }, has: 'method: "POST"' }]
  });

  t({
    slug: 'user-agent-parse', cat: 'developer', name: 'قراءة User-Agent', action: 'اقرا',
    desc: 'يستخرج المتصفح والنظام من نص User-Agent.',
    kw: 'user agent متصفح نظام قراءة',
    fields: [TXT('text', 'User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36', 4)],
    run: function (v) {
      var ua = String(v.text || '');
      var browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'غير معروف';
      var os = /Windows NT/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'غير معروف';
      var ver = (ua.match(/(?:Chrome|Firefox|Edg|OPR|Version)\/([\d.]+)/) || [])[1] || '—';
      var mobile = /Mobile|Android|iPhone/.test(ua) ? 'موبايل' : 'كمبيوتر';
      return { out: 'المتصفح: ' + browser + '\nالإصدار: ' + ver + '\nالنظام: ' + os + '\nالجهاز: ' + mobile };
    },
    tests: [{ in: { text: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120.0.0.0 Safari/537.36' }, has: 'Chrome' }]
  });

  t({
    slug: 'uuid-validate', cat: 'developer',name: 'فحص صيغة UUID والبريد والترميز', action: 'افحص',
    desc: 'يتأكد إن النص UUID أو Base64 أو Hex أو بريد إلكتروني صحيح.',
    kw: 'تحقق uuid base64 hex email',
    fields: [TXT('text', 'النص', '550e8400-e29b-41d4-a716-446655440000'), SEL('type', 'النوع', [['uuid', 'UUID'], ['base64', 'Base64'], ['hex', 'Hex'], ['email', 'بريد إلكتروني'], ['url', 'لينك']], 'uuid')],
    run: function (v) {
      var s = String(v.text || '').trim(), ok = false, why = '';
      if (v.type === 'uuid') { ok = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s); why = ok ? 'UUID نسخة ' + s[14] : 'مش UUID بصيغة قياسية'; }
      else if (v.type === 'base64') { ok = /^[A-Za-z0-9+/]+={0,2}$/.test(s) && s.length % 4 === 0; why = ok ? 'Base64 صحيح الطول' : 'فيه حروف مش Base64 أو الطول مش مضاعف ٤'; }
      else if (v.type === 'hex') { ok = /^[0-9a-f]+$/i.test(s) && s.length % 2 === 0; why = ok ? (s.length / 2) + ' بايت' : 'لازم أرقام وحروف a-f بعدد زوجي'; }
      else if (v.type === 'email') { ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); why = ok ? 'صيغة بريد مقبولة' : 'صيغة البريد غلط'; }
      else { try { new URL(s); ok = true; why = 'لينك صالح'; } catch (e) { why = 'مش لينك صالح'; } }
      return { out: (ok ? '✅ ' : '❌ ') + why };
    },
    tests: [{ in: { text: '550e8400-e29b-41d4-a716-446655440000', type: 'uuid' }, has: '✅' }]
  });

  t({
    slug: 'filename-sanitize', cat: 'utilities', name: 'تنظيف اسم ملف', action: 'نظّف',
    desc: 'يشيل الرموز الممنوعة من اسم الملف ويرتّبه.',
    kw: 'اسم ملف تنظيف رموز filename',
    fields: [TXT('text', 'اسم الملف', 'تقرير: المبيعات/2026 (نهائي)?.pdf'), SEL('space', 'المسافات', [['-', 'شرطة'], ['_', 'تحتية'], ['keep', 'زي ما هي']], '-')],
    run: function (v) {
      var name = String(v.text || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (v.space === '-') name = name.replace(/\s+/g, '-');
      else if (v.space === '_') name = name.replace(/\s+/g, '_');
      name = name.replace(/^[.\s-]+|[.\s-]+$/g, '');
      return { out: name || 'ملف' };
    },
    tests: [{ in: { text: 'a/b:c?.txt', space: '-' }, out: 'a-b-c-.txt' }]
  });

  /* ---------- أمان وتشفير ---------- */
  t({
    slug: 'aes-gcm', cat: 'security', name: 'تشفير AES-GCM', action: 'نفّذ',
    desc: 'يشفّر نص بكلمة سر أو يفك تشفيره محليًا بـWebCrypto (AES-256-GCM).',
    kw: 'تشفير aes فك تشفير كلمة سر',
    fields: [SEL('dir', 'العملية', [['enc', 'تشفير'], ['dec', 'فك تشفير']], 'enc'), TXT('text', 'النص أو النص المشفّر', 'كلام سري', 4), TXT('pass', 'كلمة السر', 'my-strong-pass'), NUM('iter', 'عدد تكرار اشتقاق المفتاح', 150000, 10000, 1000000)],
    run: function (v) {
      var S = subtle();
      var pass = String(v.pass || '');
      if (!pass) return { error: 'اكتب كلمة السر.' };
      function keyFor(salt) {
        return S.importKey('raw', enc(pass), 'PBKDF2', false, ['deriveKey']).then(function (base) {
          return S.deriveKey({ name: 'PBKDF2', salt: salt, iterations: Number(v.iter) || 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        });
      }
      if (v.dir === 'enc') {
        var salt = g.crypto.getRandomValues(new Uint8Array(16)), iv = g.crypto.getRandomValues(new Uint8Array(12));
        return keyFor(salt).then(function (key) {
          return S.encrypt({ name: 'AES-GCM', iv: iv }, key, enc(String(v.text || '')));
        }).then(function (ct) {
          return { out: 'v1.' + b64(salt) + '.' + b64(iv) + '.' + b64(ct), msg: (function(){try{var f=window.I18N&&window.I18N.t;if(f){var m=f('ui.aes_encrypted');if(m)return m;}}catch(e){}return 'اتشفّر محليًا. احتفظ بالنص ده، محتاج نفس كلمة السر لفكّه.';})() };
        });
      }
      var parts = String(v.text || '').trim().split('.');
      if (parts.length !== 4 || parts[0] !== 'v1') return { error: 'الصيغة غلط. لازم تبدأ بـv1.' };
      return keyFor(unb64(parts[1])).then(function (key) {
        return S.decrypt({ name: 'AES-GCM', iv: unb64(parts[2]) }, key, unb64(parts[3]));
      }).then(function (pt) { return { out: dec(pt) }; }, function () { return { error: 'كلمة السر غلط أو النص اتغيّر.' }; });
    },
    tests: [{ kind: 'async', check: 'roundtrip', in: { dir: 'enc', text: 'سرّي ١٢٣', pass: 'pass1234', iter: 10000 } }]
  });

  t({
    slug: 'hmac-generate', cat: 'security', name: 'توقيع HMAC', action: 'احسب',
    desc: 'يحسب HMAC للرسالة بمفتاح، بـSHA-256 أو 384 أو 512.',
    kw: 'hmac توقيع sha256 مفتاح',
    fields: [TXT('text', 'الرسالة', 'hello world', 4), TXT('key', 'المفتاح', 'secret-key'), SEL('algo', 'الخوارزمية', [['SHA-256', 'SHA-256'], ['SHA-384', 'SHA-384'], ['SHA-512', 'SHA-512']], 'SHA-256')],
    run: function (v) {
      var S = subtle();
      return S.importKey('raw', enc(String(v.key || '')), { name: 'HMAC', hash: v.algo || 'SHA-256' }, false, ['sign'])
        .then(function (key) { return S.sign('HMAC', key, enc(String(v.text || ''))); })
        .then(function (sig) { return { out: hex(sig) }; });
    },
    tests: [{ kind: 'async', check: 'hmac', in: { text: 'hello world', key: 'secret-key', algo: 'SHA-256' } }]
  });

  t({
    slug: 'caesar-cipher', cat: 'security',name: 'شيفرة قيصر (إنجليزي)', action: 'نفّذ',
    desc: 'يشفّر أو يفك شيفرة قيصر بإزاحة تحددها (الإنجليزي).',
    kw: 'شيفرة قيصر تشفير ازاحة',
    fields: [TXT('text', 'النص', 'Hello World', 4), NUM('shift', 'الإزاحة', 3, 1, 25), SEL('dir', 'العملية', [['enc', 'تشفير'], ['dec', 'فك']], 'enc')],
    run: function (v) {
      var k = (Number(v.shift) || 3) * (v.dir === 'dec' ? -1 : 1);
      var out = String(v.text || '').replace(/[a-z]/gi, function (c) {
        var base = c === c.toLowerCase() ? 97 : 65;
        return String.fromCharCode(((c.charCodeAt(0) - base + k + 26) % 26) + base);
      });
      return { out: out };
    },
    tests: [{ in: { text: 'abc', shift: 3, dir: 'enc' }, out: 'def' }, { in: { text: 'def', shift: 3, dir: 'dec' }, out: 'abc' }]
  });

  t({
    slug: 'vigenere-cipher', cat: 'security', name: 'شيفرة فيجينير', action: 'نفّذ',
    desc: 'تشفير فيجينير بمفتاح حروف، بيدعم العربي كمان.',
    kw: 'فيجينير تشفير مفتاح',
    fields: [TXT('text', 'النص', 'HELLO', 4), TXT('key', 'المفتاح', 'KEY'), SEL('dir', 'العملية', [['enc', 'تشفير'], ['dec', 'فك']], 'enc')],
    run: function (v) {
      var key = String(v.key || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (!key) return { error: 'المفتاح لازم حروف إنجليزي.' };
      var ki = 0, sign = v.dir === 'dec' ? -1 : 1;
      var out = String(v.text || '').replace(/[a-z]/gi, function (c) {
        var base = c === c.toLowerCase() ? 97 : 65;
        var k = key.charCodeAt(ki % key.length) - 65;
        ki++;
        return String.fromCharCode(((c.charCodeAt(0) - base + sign * k + 26) % 26) + base);
      });
      return { out: out };
    },
    tests: [{ in: { text: 'HELLO', key: 'KEY', dir: 'enc' }, out: 'RIJVS' }]
  });

  t({
    slug: 'credit-card-luhn', cat: 'security', name: 'فحص رقم بطاقة (Luhn)', action: 'افحص',
    desc: 'يتحقق من رقم بطاقة بخوارزمية Luhn ويقول نوع البطاقة. الأداة بتشتغل على جهازك بس.',
    kw: 'بطاقة luhn تحقق فيزا ماستر',
    fields: [TXT('num', 'رقم البطاقة', '4111 1111 1111 1111')],
    run: function (v) {
      var digits = String(v.num || '').replace(/\D/g, '');
      if (digits.length < 12) return { error: 'الرقم قصير أوي.' };
      var sum = 0, alt = false;
      for (var i = digits.length - 1; i >= 0; i--) {
        var n = Number(digits[i]);
        if (alt) { n *= 2; if (n > 9) n -= 9; }
        sum += n; alt = !alt;
      }
      var ok = sum % 10 === 0;
      var brand = /^4/.test(digits) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(digits) ? 'Mastercard' : /^3[47]/.test(digits) ? 'American Express' : /^(60|65|64[4-9])/.test(digits) ? 'Discover' : 'غير معروفة';
      return { out: (ok ? '✅ الرقم يعدّي اختبار Luhn' : '❌ الرقم مبيعدّيش اختبار Luhn') + '\nالطول: ' + digits.length + ' رقم\nالعلامة: ' + brand + '\n\nملاحظة: ده فحص صيغة بس، مش تأكيد إن البطاقة شغالة.' };
    },
    tests: [{ in: { num: '4111111111111111' }, has: '✅' }, { in: { num: '4111111111111112' }, has: '❌' }]
  });

  t({
    slug: 'hash-file', cat: 'security', name: 'بصمة ملف (SHA-256)', action: 'احسب',
    desc: 'يحسب SHA-256 أو SHA-1 لملف من جهازك من غير رفعه.',
    kw: 'هاش ملف sha256 بصمة تحقق',
    fields: [{ k: 'file', type: 'file', label: 'الملف', hint: 'اسحب أي ملف', accept: '', required: true }, SEL('algo', 'الخوارزمية', [['SHA-256', 'SHA-256'], ['SHA-1', 'SHA-1'], ['SHA-512', 'SHA-512']], 'SHA-256')],
    run: function (v) {
      var f = v.file;
      if (!f) return { error: 'اختار ملف.' };
      return f.arrayBuffer().then(function (buf) { return subtle().digest(v.algo || 'SHA-256', buf); })
        .then(function (d) { return { out: hex(d), msg: 'بصمة ' + (v.algo || 'SHA-256') + ' للملف: ' + (f.name || '') }; });
    },
    tests: [{ kind: 'image', expect: { hex: 64 } }]
  });

  /* ---------- بيانات ---------- */
  t({
    slug: 'csv-to-html-table', cat: 'data', name: 'CSV ← جدول HTML', action: 'حوّل',
    desc: 'يحوّل CSV لجدول HTML جاهز، بصف عناوين وحدود.',
    kw: 'csv html جدول تحويل',
    fields: [TXT('text', 'CSV', 'الاسم,المدينة\nأسامة,القاهرة\nسارة,دبي', 6), CHK('header', 'الصف الأول عناوين', true)],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (!rows.length) return { error: 'مفيش بيانات.' };
      var out = ['<table>'];
      rows.forEach(function (r, i) {
        var cell = (v.header && i === 0) ? 'th' : 'td';
        out.push('  <tr>' + r.map(function (c) { return '<' + cell + '>' + c.trim() + '</' + cell + '>'; }).join('') + '</tr>');
      });
      out.push('</table>');
      return { out: out.join('\n'), lang: 'html' };
    },
    tests: [{ in: { text: 'a,b\n1,2', header: true }, has: '<th>a</th>' }]
  });

  t({
    slug: 'text-to-csv', cat: 'data', name: 'نص ← CSV', action: 'حوّل',
    desc: 'يحوّل الأسطر لصفوف CSV بفاصل تختاره.',
    kw: 'csv تحويل نص اسطر',
    fields: [TXT('text', 'النص', 'أسامة | القاهرة\nسارة | دبي', 6), SEL('sep', 'الفاصل في النص', [['|', '|'], [',', ','], ['tab', 'تاب'], ['space', 'مسافة']], '|')],
    run: function (v) {
      var sep = v.sep === 'tab' ? '\t' : v.sep === 'space' ? /\s+/ : v.sep;
      var out = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) {
        var cells = typeof sep === 'string' ? l.split(sep) : l.split(sep);
        return cells.map(function (c) {
          var s = c.trim();
          return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        }).join(',');
      });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a|b\n1|2', sep: '|' }, out: 'a,b\n1,2' }]
  });

  t({
    slug: 'json-array-to-object', cat: 'data',name: 'مصفوفة JSON ← كائن مفهرس', action: 'حوّل',
    desc: 'يحوّل مصفوفة كائنات لكائن مفهرس بمفتاح تختاره.',
    kw: 'json مصفوفة كائن فهرسة',
    fields: [TXT('text', 'JSON', '[{"id":"a","v":1},{"id":"b","v":2}]', 6), TXT('key', 'المفتاح', 'id')],
    run: function (v) {
      var arr;
      try { arr = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(arr)) return { error: 'لازم مصفوفة.' };
      var out = {};
      arr.forEach(function (item) {
        if (item && typeof item === 'object' && item[v.key] !== undefined) out[item[v.key]] = item;
      });
      if (!Object.keys(out).length) return { error: 'مفيش عنصر فيه المفتاح «' + v.key + '».' };
      return { out: JSON.stringify(out, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: '[{"id":"a"}]', key: 'id' }, has: '"a": {' }]
  });

  /* ---------- تواريخ ---------- */
  t({
    slug: 'timezone-convert', cat: 'utilities', name: 'تحويل بين المناطق الزمنية', action: 'حوّل',
    desc: 'يحوّل وقت من منطقة زمنية لمنطقة تانية بالاسم (Africa/Cairo مثلاً).',
    kw: 'منطقة زمنية توقيت تحويل timezone',
    fields: [TXT('when', 'الوقت (YYYY-MM-DD HH:mm)', '2026-12-08 14:00'), TXT('from', 'من منطقة', 'Africa/Cairo'), TXT('to', 'إلى منطقة', 'Europe/London')],
    run: function (v) {
      var m = String(v.when || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
      if (!m) return { error: 'الصيغة لازم تكون YYYY-MM-DD HH:mm' };
      function offset(tz, at) {
        var parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(at);
        var o = {};
        parts.forEach(function (p) { o[p.type] = p.value; });
        var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
        return asUTC - at.getTime();
      }
      try {
        var naive = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
        var guess = new Date(naive - offset(v.from, new Date(naive)));
        var real = new Date(naive - offset(v.from, guess));
        var fmt = function (d, tz) { return new Intl.DateTimeFormat('ar-EG', { timeZone: tz, dateStyle: 'full', timeStyle: 'short' }).format(d); };
        return { out: 'في ' + v.from + ':\n' + fmt(real, v.from) + '\n\nفي ' + v.to + ':\n' + fmt(real, v.to) + '\n\nUTC: ' + real.toISOString().replace('T', ' ').slice(0, 16) };
      } catch (e) { return { error: 'اسم المنطقة غلط: ' + e.message }; }
    },
    tests: [{ in: { when: '2026-12-08 14:00', from: 'Africa/Cairo', to: 'Europe/London' }, has: 'UTC: 2026-12-08 12:00' }]
  });

  t({
    slug: 'date-format', cat: 'utilities', name: 'تنسيق التاريخ', action: 'نسّق',
    desc: 'يحوّل تاريخ لصيغ مختلفة (عربي، ISO، أمريكي، أوروبي).',
    kw: 'تاريخ تنسيق صيغة date format',
    fields: [TXT('date', 'التاريخ (YYYY-MM-DD)', '2026-12-08'), SEL('style', 'الصيغة', [['ar', 'عربي كامل'], ['iso', 'ISO'], ['us', 'أمريكي'], ['eu', 'أوروبي'], ['short', 'قصير']], 'ar')],
    run: function (v) {
      var d = new Date(String(v.date || '') + 'T00:00:00Z');
      if (isNaN(d.getTime())) return { error: 'التاريخ مش مفهوم. استخدم YYYY-MM-DD' };
      var map = {
        ar: new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeZone: 'UTC' }).format(d),
        iso: d.toISOString().slice(0, 10),
        us: new Intl.DateTimeFormat('en-US', { timeZone: 'UTC' }).format(d),
        eu: new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(d),
        short: new Intl.DateTimeFormat('ar-EG', { dateStyle: 'short', timeZone: 'UTC' }).format(d)
      };
      return { out: map[v.style] || map.ar };
    },
    tests: [{ in: { date: '2026-12-08', style: 'iso' }, out: '2026-12-08' }]
  });

  t({
    slug: 'weekday-of-date', cat: 'utilities', name: 'يوم الأسبوع', action: 'اعرف',
    desc: 'يقول التاريخ ده يوم إيه، وكام يوم فاضل عليه.',
    kw: 'يوم اسبوع تاريخ',
    fields: [TXT('date', 'التاريخ (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) {
      var d = new Date(String(v.date || '') + 'T00:00:00Z');
      if (isNaN(d.getTime())) return { error: 'التاريخ مش مفهوم. استخدم YYYY-MM-DD' };
      var day = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: 'UTC' }).format(d);
      var today = new Date(), todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
      var diff = Math.round((d.getTime() - todayUTC) / 86400000);
      return { out: day + '\n' + (diff === 0 ? 'النهاردة' : diff > 0 ? 'بعد ' + diff + ' يوم' : 'فات عليه ' + Math.abs(diff) + ' يوم') };
    },
    tests: [{ in: { date: '2026-12-08' }, has: 'الثلاثاء' }]
  });

  t({
    slug: 'color-palette', cat: 'utilities', name: 'توليد لوحة ألوان', action: 'ولّد',
    desc: 'يطلع درجات أفتح وأغمق من لون واحد، بأكواد HEX جاهزة.',
    kw: 'الوان لوحة palette تدرجات',
    fields: [TXT('color', 'اللون الأساسي', '#1f5fd6'), NUM('steps', 'عدد الدرجات في كل اتجاه', 4, 1, 10)],
    run: function (v) {
      var h = String(v.color || '#1f5fd6').replace('#', '');
      if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
      if (!/^[0-9a-f]{6}$/i.test(h)) return { error: 'اللون لازم يكون HEX زي #1f5fd6' };
      var rgb = [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); });
      function mix(c, target, amt) { return Math.round(c + (target - c) * amt); }
      var n = Math.max(1, Math.min(10, Number(v.steps) || 4)), out = [];
      for (var i = n; i >= 1; i--) {
        var t = i / (n + 1);
        out.push('أفتح ' + Math.round(t * 100) + '%: #' + rgb.map(function (c) { return ('0' + mix(c, 255, t).toString(16)).slice(-2); }).join(''));
      }
      out.push('الأساسي: #' + h.toLowerCase());
      for (var j = 1; j <= n; j++) {
        var t2 = j / (n + 1);
        out.push('أغمق ' + Math.round(t2 * 100) + '%: #' + rgb.map(function (c) { return ('0' + mix(c, 0, t2).toString(16)).slice(-2); }).join(''));
      }
      return { out: out.join('\n') };
    },
    tests: [{ in: { color: '#000000', steps: 1 }, has: 'الأساسي: #000000' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch4.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
