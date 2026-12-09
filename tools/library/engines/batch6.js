/* دفعة ٦: مطوّرين + أمان (JWT/TOTP) + نصوص + بيانات + حسابات */
(function (g) {
  var T = [];
  function U(k, vars) {
    var lg = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
    var d = (window.I18N_UI && (window.I18N_UI[lg] || window.I18N_UI.ar)) || {};
    var v = d[k];
    if (v === undefined) v = (window.I18N_UI && window.I18N_UI.ar && window.I18N_UI.ar[k]) || '';
    if (vars && v) for (var x in vars) v = v.split('{' + x + '}').join(vars[x]);
    return v;
  }
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  function subtle() { var c = g.crypto; if (!c || !c.subtle) throw new Error('WebCrypto مش متاح.'); return c.subtle; }
  function b64url(bytes) {
    bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    var b = g.btoa ? g.btoa(s) : Buffer.from(bytes).toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64url(str) {
    var s = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var raw = g.atob ? g.atob(s) : Buffer.from(s, 'base64').toString('binary');
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function hex(buf) { return Array.from(new Uint8Array(buf)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function enc(s) { return new TextEncoder().encode(s); }

  /* ---------- مطوّرين ---------- */
  t({
    slug: 'semver-bump', cat: 'developer', name: 'ترقية إصدار SemVer', action: 'رقّي',
    desc: 'يزوّد نسخة major أو minor أو patch ويطلع النسخة الجديدة.',
    kw: 'اصدار semver نسخة ترقية',
    fields: [TXT('ver', 'النسخة الحالية', '1.4.2'), SEL('part', 'الجزء', [['major', 'major'], ['minor', 'minor'], ['patch', 'patch']], 'patch')],
    run: function (v) {
      var m = String(v.ver || '').trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
      if (!m) return { error: 'النسخة لازم تكون زي 1.4.2' };
      var a = +m[1], b = +m[2], c = +m[3];
      if (v.part === 'major') { a++; b = 0; c = 0; }
      else if (v.part === 'minor') { b++; c = 0; }
      else c++;
      return { out: a + '.' + b + '.' + c };
    },
    tests: [{ in: { ver: '1.4.2', part: 'minor' }, out: '1.5.0' }]
  });

  t({
    slug: 'base64url', cat: 'developer', name: 'Base64 آمن للروابط', action: 'حوّل',
    desc: 'يحوّل لـBase64 URL-safe أو يفكّه (بدون + و/ و=).',
    kw: 'base64url رابط ترميز',
    fields: [TXT('text', 'النص', 'مرحبا?page=1'), SEL('dir', 'العملية', [['enc', 'ترميز'], ['dec', 'فك']], 'enc')],
    run: function (v) {
      if (v.dir === 'dec') {
        try { return { out: new TextDecoder().decode(unb64url(v.text)) }; } catch (e) { return { error: 'مش Base64 صالح.' }; }
      }
      return { out: b64url(enc(String(v.text || ''))) };
    },
    tests: [{ in: { text: 'a?b', dir: 'enc' }, out: 'YT9i' }]
  });

  t({
    slug: 'code-lines-count', cat: 'developer', name: 'عدّ أسطر الكود', action: 'احسب',
    desc: 'يعدّ الأسطر الكلية والكود الفعلي والتعليقات والفاضي في ملف.',
    kw: 'اسطر كود loc sloc تعليقات',
    fields: [TXT('text', 'الكود', '// تعليق\nfunction a() {\n  return 1;\n}\n\n/* متعدد\n   سطور */', 8), SEL('lang', 'اللغة', [['js', 'JavaScript/CSS'], ['hash', 'Python/Shell'], ['html', 'HTML']], 'js')],
    run: function (v) {
      var ls = lines(v.text), total = ls.length, blank = 0, comment = 0, code = 0, inBlock = false;
      ls.forEach(function (l) {
        var s = l.trim();
        if (!s) { blank++; return; }
        if (v.lang === 'html') {
          if (/^<!--/.test(s)) { comment++; if (!/-->/.test(s)) inBlock = true; return; }
          if (inBlock) { comment++; if (/-->/.test(s)) inBlock = false; return; }
          code++; return;
        }
        var cm = v.lang === 'hash' ? '#' : '//';
        if (inBlock) { comment++; if (s.indexOf('*/') > -1) inBlock = false; return; }
        if (s.indexOf('/*') === 0) { comment++; if (s.indexOf('*/') < 0) inBlock = true; return; }
        if (s.indexOf(cm) === 0) { comment++; return; }
        code++;
      });
      return { out: 'الأسطر الكلية: ' + total + '\nكود: ' + code + '\nتعليقات: ' + comment + '\nفاضي: ' + blank + '\n\nنسبة التعليقات: ' + (total ? Math.round(comment / total * 100) : 0) + '%' };
    },
    tests: [{ in: { text: 'a\n\n// c\nb', lang: 'js' }, has: 'كود: 2' }]
  });

  t({
    slug: 'indent-convert', cat: 'developer', name: 'تحويل المسافات البادئة', action: 'حوّل',
    desc: 'يحوّل بين تاب ومسافات، أو بين ٢ و٤ مسافات.',
    kw: 'مسافات بادئة تاب indent',
    fields: [TXT('text', 'الكود', 'function a() {\n    return 1;\n}', 8), SEL('from', 'من', [['4', '٤ مسافات'], ['2', '٢ مسافات'], ['tab', 'تاب']], '4'), SEL('to', 'إلى', [['2', '٢ مسافات'], ['4', '٤ مسافات'], ['tab', 'تاب']], '2')],
    run: function (v) {
      var out = lines(v.text).map(function (l) {
        var m = l.match(/^[ \t]+/);
        if (!m) return l;
        var depth = v.from === 'tab' ? m[0].replace(/ /g, '').length : Math.floor(m[0].replace(/\t/g, '    ').length / Number(v.from));
        var unit = v.to === 'tab' ? '\t' : ' '.repeat(Number(v.to));
        return unit.repeat(depth) + l.replace(/^[ \t]+/, '');
      });
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '    a', from: '4', to: '2' }, out: '  a' }]
  });

  t({
    slug: 'html-attributes', cat: 'developer', name: 'استخراج خصائص HTML', action: 'استخرج',
    desc: 'يسرد خصائص أي عنصر HTML وقيمها.',
    kw: 'html خصائص attributes استخراج',
    fields: [TXT('text', 'العنصر', '<a href="/x" class="btn primary" target="_blank">اضغط</a>', 4)],
    run: function (v) {
      var s = String(v.text || ''), tag = (s.match(/<\s*([a-zA-Z][\w-]*)/) || [])[1];
      if (!tag) return { error: 'مفيش عنصر HTML مفهوم.' };
      var out = ['العنصر: ' + tag.toLowerCase()], re = /([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g, m;
      while ((m = re.exec(s))) out.push('  ' + m[1] + ' = ' + (m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : m[5]));
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: '<a href="/x" class="b">t</a>' }, has: 'href = /x' }]
  });

  t({
    slug: 'remove-html-comments', cat: 'developer', name: 'شيل تعليقات HTML', action: 'شيل',
    desc: 'يشيل تعليقات <!-- --> من الكود.',
    kw: 'html تعليقات ازالة comments',
    fields: [TXT('text', 'HTML', '<div>أهلا</div>\n<!-- تعليق هنا -->\n<p>باي</p>', 6)],
    run: function (v) { return { out: String(v.text || '').replace(/<!--[\s\S]*?-->/g, '').replace(/\n{3,}/g, '\n\n').trim() }; },
    tests: [{ in: { text: 'a<!-- x -->b' }, out: 'ab' }]
  });

  t({
    slug: 'css-vars-extract', cat: 'developer', name: 'استخراج متغيّرات CSS', action: 'استخرج',
    desc: 'يسرد متغيّرات CSS (--name) وقيمها في الكود.',
    kw: 'css متغيرات var استخراج',
    fields: [TXT('text', 'CSS', ':root {\n  --brand: #1f5fd6;\n  --radius: 14px;\n}\n.a { color: var(--brand); }', 8)],
    run: function (v) {
      var re = /(--[\w-]+)\s*:\s*([^;}\n]+)/g, m, out = [];
      while ((m = re.exec(String(v.text || '')))) out.push(m[1] + ' = ' + m[2].trim());
      return { out: out.join('\n') || 'مفيش متغيّرات.', msg: out.length + ' متغيّر' };
    },
    tests: [{ in: { text: ':root{--a:#fff}' }, out: '--a = #fff' }]
  });

  /* ---------- أمان ---------- */
  t({
    slug: 'jwt-verify', cat: 'security', name: 'تحقق من JWT (HS256)', action: 'تحقق',
    desc: 'يتحقق من توقيع JWT بمفتاح HS256/384/512 ويقرا المحتوى.',
    kw: 'jwt تحقق توقيع hs256',
    fields: [TXT('token', 'التوكن', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.xxx', 4), TXT('secret', 'المفتاح', 'my-secret'), SEL('algo', 'الخوارزمية', [['SHA-256', 'HS256'], ['SHA-384', 'HS384'], ['SHA-512', 'HS512']], 'SHA-256')],
    run: function (v) {
      var S = subtle(), parts = String(v.token || '').trim().split('.');
      if (parts.length !== 3) return { error: 'التوكن لازم ٣ أجزاء مفصولة بنقطة.' };
      return S.importKey('raw', enc(String(v.secret || '')), { name: 'HMAC', hash: v.algo || 'SHA-256' }, false, ['sign'])
        .then(function (key) { return S.sign('HMAC', key, enc(parts[0] + '.' + parts[1])); })
        .then(function (sig) {
          var expected = b64url(sig), ok = expected === parts[2];
          var payload = {};
          try { payload = JSON.parse(new TextDecoder().decode(unb64url(parts[1]))); } catch (e) {}
          var header = {};
          try { header = JSON.parse(new TextDecoder().decode(unb64url(parts[0]))); } catch (e) {}
          var exp = payload.exp ? new Date(payload.exp * 1000).toLocaleString('ar-EG') : 'مفيش';
          return {
            out: (ok ? '✅ التوقيع صحيح' : '❌ التوقيع غلط') + '\n\nالخوارزمية: ' + (header.alg || '—') + '\nالمحتوى:\n' + JSON.stringify(payload, null, 2) + '\n\nانتهاء الصلاحية: ' + exp
          };
        });
    },
    tests: [{ kind: 'async', check: 'jwt', in: { secret: 'my-secret', algo: 'SHA-256' } }]
  });

  function b32decode(str) {
    var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', clean = String(str).toUpperCase().replace(/[=\s]/g, '');
    var bits = 0, value = 0, out = [];
    for (var i = 0; i < clean.length; i++) {
      var idx = alphabet.indexOf(clean[i]);
      if (idx < 0) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(out);
  }
  t({
    slug: 'totp-generate', cat: 'security', name: 'كود TOTP', action: 'ولّد',
    desc: 'يولّد كود التحقق بخطوتين (6 أرقام) من مفتاح Base32.',
    kw: 'totp 2fa تحقق كود مصادقة',
    fields: [TXT('secret', 'المفتاح (Base32)', 'JBSWY3DPEHPK3PXP'), NUM('digits', 'عدد الأرقام', 6, 6, 8), NUM('period', 'المدة (ثانية)', 30, 10, 120)],
    run: function (v) {
      var S = subtle(), key = b32decode(v.secret);
      if (!key.length) return { error: 'المفتاح مش Base32 صالح.' };
      var period = Number(v.period) || 30, digits = Number(v.digits) || 6;
      var counter = Math.floor(Date.now() / 1000 / period);
      var msg = new Uint8Array(8);
      for (var i = 7; i >= 0; i--) { msg[i] = counter & 255; counter = Math.floor(counter / 256); }
      return S.importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
        .then(function (k) { return S.sign('HMAC', k, msg); })
        .then(function (sig) {
          var h = new Uint8Array(sig), off = h[h.length - 1] & 0xf;
          var code = ((h[off] & 0x7f) << 24) | ((h[off + 1] & 255) << 16) | ((h[off + 2] & 255) << 8) | (h[off + 3] & 255);
          var otp = String(code % Math.pow(10, digits)).padStart(digits, '0');
          var left = period - (Math.floor(Date.now() / 1000) % period);
          return { out: otp, msg: U('ui.totp_left', { n: left }) || ('الكود صالح لمدة ' + left + ' ثانية') };
        });
    },
    tests: [{ kind: 'async', check: 'totp', in: { secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ' } }]
  });

  t({
    slug: 'otpauth-uri', cat: 'security', name: 'لينك تطبيق المصادقة', action: 'ولّد',
    desc: 'يبني رابط otpauth:// لبرامج المصادقة من المفتاح.',
    kw: 'otpauth 2fa رابط مصادقة',
    fields: [TXT('secret', 'المفتاح (Base32)', 'JBSWY3DPEHPK3PXP'), TXT('issuer', 'الجهة', 'ai-arabic-tools'), TXT('account', 'الحساب', 'user@example.com'), NUM('digits', 'عدد الأرقام', 6, 6, 8), NUM('period', 'المدة (ثانية)', 30, 10, 120)],
    run: function (v) {
      var label = encodeURIComponent(v.issuer || '') + ':' + encodeURIComponent(v.account || '');
      var q = 'secret=' + String(v.secret || '').replace(/\s/g, '').toUpperCase() + '&issuer=' + encodeURIComponent(v.issuer || '') + '&algorithm=SHA1&digits=' + (Number(v.digits) || 6) + '&period=' + (Number(v.period) || 30);
      return { out: 'otpauth://totp/' + label + '?' + q };
    },
    tests: [{ in: { secret: 'ABC', issuer: 'x', account: 'a@b.c', digits: 6, period: 30 }, has: 'otpauth://totp/x:a%40b.c?secret=ABC' }]
  });

  /* ---------- نصوص ---------- */
  t({
    slug: 'markdown-to-plain', cat: 'text', name: 'Markdown ← نص عادي', action: 'حوّل',
    desc: 'يشيل رموز Markdown ويسيب النص واللينكات.',
    kw: 'markdown نص عادي تحويل',
    fields: [TXT('text', 'Markdown', '# عنوان\n**عريض** و*مائل* و[لينك](https://example.com)\n- بند', 6)],
    run: function (v) {
      var s = String(v.text || '');
      s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/^\s*[-*+]\s+/gm, '• ')
        .replace(/(\*\*|__)(.*?)\1/g, '$2')
        .replace(/(\*|_)(.*?)\1/g, '$2')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/^>\s?/gm, '')
        .replace(/^---+$/gm, '');
      return { out: s.trim() };
    },
    tests: [{ in: { text: '**a** b' }, out: 'a b' }]
  });

  t({
    slug: 'emoji-strip', cat: 'text', name: 'شيل الإيموجي', action: 'شيل',
    desc: 'يشيل الإيموجي من النص ويسيب الكلام.',
    kw: 'ايموجي ازالة emoji',
    fields: [TXT('text', 'النص', 'أهلا 😀 بالعالم 🌍!', 4), SEL('mode', 'البديل', [['none', 'يشيله خالص'], ['space', 'مسافة'], ['count', 'يستبدله بـ[إيموجي]']], 'none')],
    run: function (v) {
      var re = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/gu;
      var n = (String(v.text || '').match(re) || []).length;
      var out = String(v.text || '').replace(re, v.mode === 'space' ? ' ' : v.mode === 'count' ? '[إيموجي]' : '');
      return { out: out, msg: n + ' إيموجي' };
    },
    tests: [{ in: { text: 'a😀b', mode: 'none' }, out: 'ab' }]
  });

  t({
    slug: 'text-to-hex', cat: 'text', name: 'نص ← HEX', action: 'حوّل',
   desc: 'يحوّل النص لتمثيل HEX (UTF-8) أو العكس.',
    kw: 'hex نص تحويل utf8',
    fields: [TXT('text', 'النص', 'مرحبا'), SEL('dir', 'الاتجاه', [['enc', 'نص ← HEX'], ['dec', 'HEX ← نص']], 'enc')],
    run: function (v) {
      if (v.dir === 'dec') {
        var clean = String(v.text || '').replace(/[^0-9a-f]/gi, '');
        if (clean.length % 2) return { error: 'عدد الحروف لازم يكون زوجي.' };
        var bytes = new Uint8Array(clean.length / 2);
        for (var i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
        return { out: new TextDecoder().decode(bytes) };
      }
      return { out: hex(enc(String(v.text || ''))) };
    },
    tests: [{ in: { text: 'AB', dir: 'enc' }, out: '4142' }, { in: { text: '4142', dir: 'dec' }, out: 'AB' }]
  });

  t({
    slug: 'word-scramble', cat: 'text', name: 'خلط حروف الكلمات', action: 'اخلط',
    desc: 'يخلط حروف كل كلمة مع الحفاظ على أول وآخر حرف.',
    kw: 'خلط حروف كلمات scramble',
    fields: [TXT('text', 'النص', 'الكتابة بالعربي سهلة جدا', 4), CHK('keepEnds', 'سيب أول وآخر حرف زي ما هما', true), NUM('seed', 'بذرة (نفس البذرة = نفس النتيجة)', 7, 1, 999999)],
    run: function (v) {
      var seed = Number(v.seed) || 7;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      var out = String(v.text || '').replace(/[\p{L}\p{N}]+/gu, function (w) {
        var chars = Array.from(w);
        if (chars.length < 4) return w;
        var head = v.keepEnds ? chars.shift() : null, tail = v.keepEnds ? chars.pop() : null;
        for (var i = chars.length - 1; i > 0; i--) {
          var j = Math.floor(rnd() * (i + 1)), tmp = chars[i];
          chars[i] = chars[j]; chars[j] = tmp;
        }
        return (head || '') + chars.join('') + (tail || '');
      });
      return { out: out };
    },
    tests: [{ in: { text: 'الكتابة', keepEnds: true, seed: 7 }, has: 'ا' }]
  });

  t({
    slug: 'lorem-arabic', cat: 'text', name: 'نص عربي تجريبي', action: 'ولّد',
    desc: 'يولّد نص عربي تجريبي بعدد فقرات أو جمل.',
    kw: 'نص تجريبي عربي lorem',
    fields: [NUM('count', 'العدد', 3, 1, 50), SEL('unit', 'الوحدة', [['para', 'فقرات'], ['sent', 'جمل']], 'para')],
    run: function (v) {
      var bank = [
        'الكتابة الجيدة بتبدأ من فكرة واضحة قبل أي كلمة.',
        'التفاصيل الصغيرة هي اللي بتفرق في الشغل اليومي.',
        'الوقت اللي بتديه لأداة واحدة بيرجع عليك بسرعة أكبر.',
        'الخصوصية مش رفاهية، هي أساس الثقة بين المستخدم والموقع.',
        'كل أداة بسيطة بتوفر دقايق، والدقايق بتتجمع.',
        'اللغة العربية فيها من المرونة ما يكفي للتعبير عن أي فكرة تقنية.',
        'التجربة الحسنة بتتكرر، والتجربة الوحيدة اللي بتفضل في الدماغ هي البسيطة.',
        'الأدوات اللي بتشتغل على جهازك بتخليك مطمن على بياناتك.'
      ];
      var n = Math.max(1, Math.min(50, Number(v.count) || 3)), out = [];
      for (var i = 0; i < n; i++) {
        if (v.unit === 'sent') out.push(bank[i % bank.length]);
        else out.push(bank[i % bank.length] + ' ' + bank[(i + 3) % bank.length] + ' ' + bank[(i + 5) % bank.length]);
      }
      return { out: out.join(v.unit === 'sent' ? '\n' : '\n\n') };
    },
    tests: [{ in: { count: 2, unit: 'sent' }, has: 'الكتابة الجيدة' }]
  });

  t({
    slug: 'number-format', cat: 'text', name: 'تنسيق الأرقام', action: 'نسّق',
    desc: 'يحط فواصل الآلاف ويظبط الخانات العشرية.',
    kw: 'ارقام فواصل تنسيق format',
    fields: [TXT('num', 'الرقم', '1234567.891'), NUM('dec', 'عدد الخانات العشرية', 2, 0, 8), SEL('style', 'النمط', [['en', 'إنجليزي 1,234'], ['ar', 'عربي ١٬٢٣٤'], ['plain', 'من غير فواصل']], 'en')],
    run: function (v) {
      var n = Number(String(v.num || '').replace(/,/g, ''));
      if (isNaN(n)) return { error: 'مش رقم.' };
      var dec = Math.max(0, Math.min(8, Number(v.dec) || 0));
      if (v.style === 'plain') return { out: n.toFixed(dec) };
      var loc = v.style === 'ar' ? 'ar-EG' : 'en-US';
      return { out: new Intl.NumberFormat(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n) };
    },
    tests: [{ in: { num: '1234567', dec: 0, style: 'en' }, out: '1,234,567' }]
  });

  /* ---------- بيانات ---------- */
  t({
    slug: 'csv-to-sql-insert', cat: 'data', name: 'CSV ← INSERT SQL', action: 'حوّل',
    desc: 'يولّد أوامر INSERT من جدول CSV باسم جدول تحدده.',
    kw: 'csv sql insert تحويل',
    fields: [TXT('text', 'CSV', 'name,age\nأسامة,22\nسارة,30', 6), TXT('table', 'اسم الجدول', 'users')],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) { return l.split(','); });
      if (rows.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var head = rows[0].map(function (h) { return h.trim(); }), table = String(v.table || 'my_table').replace(/[^\w.]/g, '');
      var out = rows.slice(1).map(function (r) {
        var vals = head.map(function (h, i) {
          var val = (r[i] == null ? '' : r[i]).trim();
          return val !== '' && !isNaN(Number(val)) ? val : "'" + val.replace(/'/g, "''") + "'";
        });
        return 'INSERT INTO ' + table + ' (' + head.join(', ') + ') VALUES (' + vals.join(', ') + ');';
      });
      return { out: out.join('\n'), msg: out.length + ' سطر' };
    },
    tests: [{ in: { text: 'a,b\n1,x', table: 't' }, out: "INSERT INTO t (a, b) VALUES (1, 'x');" }]
  });

  t({
    slug: 'html-table-to-csv', cat: 'data', name: 'جدول HTML ← CSV', action: 'حوّل',
    desc: 'يحوّل جدول HTML بسيط لـCSV.',
    kw: 'html جدول csv تحويل',
    fields: [TXT('text', 'HTML', '<table><tr><th>الاسم</th><th>العمر</th></tr><tr><td>أسامة</td><td>22</td></tr></table>', 6)],
    run: function (v) {
      var s = String(v.text || ''), rows = [];
      var trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi, m;
      while ((m = trRe.exec(s))) {
        var cells = [], cellRe = /<(t[hd])[^>]*>([\s\S]*?)<\/\1>/gi, c;
        while ((c = cellRe.exec(m[1]))) cells.push(c[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
        if (cells.length) rows.push(cells);
      }
      if (!rows.length) return { error: 'مفيش جدول HTML مفهوم.' };
      return { out: rows.map(function (r) { return r.map(function (c) { return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n') };
    },
    tests: [{ in: { text: '<table><tr><th>a</th></tr><tr><td>1</td></tr></table>' }, out: 'a\n1' }]
  });

  t({
    slug: 'text-to-array', cat: 'data', name: 'نص ← مصفوفة', action: 'حوّل',
    desc: 'يقسّم النص لفاصل تختاره ويطلع مصفوفة JSON.',
    kw: 'مصفوفة تقسيم json فاصل',
    fields: [TXT('text', 'النص', 'أحمر، أخضر، أزرق', 4), SEL('sep', 'الفاصل', [['comma', 'فاصلة'], ['semi', 'فاصلة منقوطة'], ['space', 'مسافة'], ['line', 'سطر'], ['pipe', '|']], 'comma'), CHK('trim', 'شيل الفراغات', true)],
    run: function (v) {
      var sepMap = { comma: /[,،]/, semi: /[;؛]/, space: /\s+/, line: /\n/, pipe: /\|/ };
      var arr = String(v.text || '').split(sepMap[v.sep] || /,/).map(function (s) { return v.trim ? s.trim() : s; }).filter(function (s) { return s.length; });
      return { out: JSON.stringify(arr, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: 'a,b , c', sep: 'comma', trim: true }, out: '[\n  "a",\n  "b",\n  "c"\n]' }]
  });

  t({
    slug: 'json-rename-keys', cat: 'data', name: 'إعادة تسمية مفاتيح JSON', action: 'غيّر',
    desc: 'يغيّر أسماء مفاتيح JSON حسب خريطة old:new.',
    kw: 'json مفاتيح اعادة تسمية',
    fields: [TXT('text', 'JSON', '{"user_name":"أسامة","user_age":22}', 5), TXT('map', 'الخريطة (سطر لكل مفتاح: قديم=جديد)', 'user_name=name\nuser_age=age', 4)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var map = {};
      lines(v.map).forEach(function (l) {
        var i = l.indexOf('=');
        if (i > 0) map[l.slice(0, i).trim()] = l.slice(i + 1).trim();
      });
      (function walk(node) {
        if (Array.isArray(node)) { node.forEach(walk); return; }
        if (!node || typeof node !== 'object') return;
        Object.keys(node).forEach(function (k) {
          if (map[k]) { node[map[k]] = node[k]; delete node[k]; }
          walk(node[map[k] || k]);
        });
      })(data);
      return { out: JSON.stringify(data, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: '{"a":1}', map: 'a=b' }, has: '"b": 1' }]
  });

  /* ---------- حسابات ---------- */
  t({
    slug: 'gpa-calculator', cat: 'utilities', name: 'حساب المعدل التراكمي', action: 'احسب',
    desc: 'يحسب GPA من الدرجات وعدد الساعات بنظام ٤ نقاط.',
    kw: 'معدل تراكمي gpa جامعة درجات',
    fields: [TXT('rows', 'سطر لكل مادة: الدرجة (من 100), الساعات', '90,3\n80,3\n70,4', 6), NUM('scale', 'النظام', 4, 4, 5)],
    run: function (v) {
      var rows = lines(v.rows).map(function (l) { return l.split(/[,\t]/).map(function (x) { return Number(x.trim()); }); })
        .filter(function (r) { return r.length >= 2 && !isNaN(r[0]) && !isNaN(r[1]); });
      if (!rows.length) return { error: 'محتاج سطور بالشكل: الدرجة, الساعات' };
      var pts = 0, hours = 0;
      rows.forEach(function (r) {
        var g = r[0] >= 90 ? 4 : r[0] >= 80 ? 3 : r[0] >= 70 ? 2 : r[0] >= 60 ? 1 : 0;
        pts += g * r[1]; hours += r[1];
      });
      var gpa = pts / hours;
      return { out: 'المعدل: ' + (Math.round(gpa * 100) / 100) + ' من ' + v.scale + '\nالساعات: ' + hours + '\nالمواد: ' + rows.length + '\n\n' + (gpa >= 3.5 ? 'امتياز' : gpa >= 3 ? 'جيد جدًا' : gpa >= 2 ? 'جيد' : 'محتاج تحسين') };
    },
    tests: [{ in: { rows: '90,3\n80,3', scale: 4 }, has: '3.5' }]
  });

  t({
    slug: 'zakat-calculator', cat: 'utilities', name: 'حساب الزكاة', action: 'احسب',
    desc: 'يحسب زكاة المال ٢.٥٪ ويقارنها بالنصاب.',
    kw: 'زكاة مال نصاب ٢.٥',
    fields: [NUM('cash', 'الكاش والمدخرات', 100000, 0, 1e12), NUM('gold', 'قيمة الذهب', 0, 0, 1e12), NUM('invest', 'استثمارات وأسهم', 0, 0, 1e12), NUM('debts', 'ديون عليك', 0, 0, 1e12), NUM('nisab', 'النصاب (قيمة ٨٥ جرام ذهب)', 30000, 0, 1e12)],
    run: function (v) {
      var net = (Number(v.cash) || 0) + (Number(v.gold) || 0) + (Number(v.invest) || 0) - (Number(v.debts) || 0);
      var nisab = Number(v.nisab) || 0;
      if (net <= 0) return { out: 'مفيش مال خاضع للزكاة (الصافي: ' + net + ')' };
      var zakat = net * 0.025;
      return { out: 'صافي المال: ' + net.toLocaleString('ar-EG') + '\nالنصاب: ' + nisab.toLocaleString('ar-EG') + '\n\n' + (net >= nisab ? '✅ وصل النصاب\nالزكاة (٢.٥٪): ' + zakat.toLocaleString('ar-EG', { maximumFractionDigits: 2 }) : '⚠️ لسه تحت النصاب — مفيش زكاة (الناقص: ' + (nisab - net).toLocaleString('ar-EG') + ')') };
    },
    tests: [{ in: { cash: 100000, gold: 0, invest: 0, debts: 0, nisab: 30000 }, has: 'وصل النصاب' }]
  });

  t({
    slug: 'hijri-date', cat: 'utilities', name: 'التاريخ الهجري', action: 'حوّل',
    desc: 'يحوّل بين التاريخ الميلادي والهجري.',
    kw: 'هجري ميلادي تاريخ تحويل',
    fields: [TXT('date', 'التاريخ الميلادي (YYYY-MM-DD)', '2026-12-08')],
    run: function (v) {
      var d = new Date(String(v.date || '') + 'T12:00:00Z');
      if (isNaN(d.getTime())) return { error: 'التاريخ مش مفهوم. استخدم YYYY-MM-DD' };
      var hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
      var greg = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeZone: 'UTC' }).format(d);
      return { out: 'هجري: ' + hijri + '\nميلادي: ' + greg };
    },
    tests: [{ in: { date: '2026-12-08' }, has: 'هجري:' }]
  });

  t({
    slug: 'angle-convert', cat: 'utilities', name: 'تحويل الزوايا', action: 'حوّل',
    desc: 'يحوّل بين الدرجات والراديان والجراد.',
    kw: 'زاوية راديان درجة تحويل',
    fields: [NUM('value', 'القيمة', 180, -1e9, 1e9), SEL('unit', 'الوحدة', [['deg', 'درجة'], ['rad', 'راديان'], ['grad', 'جراد']], 'deg')],
    run: function (v) {
      var val = Number(v.value) || 0;
      var deg = v.unit === 'rad' ? val * 180 / Math.PI : v.unit === 'grad' ? val * 0.9 : val;
      var r = function (x) { return Math.round(x * 1e6) / 1e6; };
      return { out: 'درجة: ' + r(deg) + '\nراديان: ' + r(deg * Math.PI / 180) + '\nجراد: ' + r(deg / 0.9) };
    },
    tests: [{ in: { value: 180, unit: 'deg' }, has: 'راديان: 3.141593' }]
  });

  t({
    slug: 'calorie-needs', cat: 'utilities', name: 'احتياج السعرات', action: 'احسب',
   desc: 'يحسب السعرات اليومية من الوزن والطول والعمر والنشاط.',
    kw: 'سعرات كالوري bmr تديي',
    fields: [SEL('sex', 'النوع', [['m', 'ذكر'], ['f', 'أنثى']], 'm'), NUM('age', 'العمر', 25, 10, 100), NUM('kg', 'الوزن (كجم)', 75, 20, 300), NUM('cm', 'الطول (سم)', 175, 100, 250), SEL('act', 'النشاط', [['1.2', 'قليل الحركة'], ['1.375', 'خفيف'], ['1.55', 'متوسط'], ['1.725', 'عالي'], ['1.9', 'عالي جدًا']], '1.375')],
    run: function (v) {
      var bmr = 10 * v.kg + 6.25 * v.cm - 5 * v.age + (v.sex === 'm' ? 5 : -161);
      var tdee = bmr * Number(v.act);
      var r = Math.round;
      return { out: 'السعرات الأساسية (BMR): ' + r(bmr) + '\nاحتياجك اليومي: ' + r(tdee) + ' سعرة\n\nللتخسيس: ' + r(tdee - 500) + '\nللتثبيت: ' + r(tdee) + '\nللزيادة: ' + r(tdee + 300) + '\n\nده تقدير تقريبي مش بديل عن استشارة.' };
    },
    tests: [{ in: { sex: 'm', age: 25, kg: 75, cm: 175, act: '1.375' }, has: 'BMR' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch6.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
