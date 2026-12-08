/* أدوات الترميز — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };

  function utf8(s) { return new TextEncoder().encode(s); }
  function fromBytes(bytes) { return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes)); }
  function b64encode(s) { var b = utf8(s), bin = ''; for (var i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]); return btoa(bin); }
  function b64decode(s) {
    var clean = String(s).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4) clean += '=';
    var bin = atob(clean), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return fromBytes(arr);
  }
  var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  function b32enc(s) {
    var b = utf8(s), bits = 0, val = 0, out = '';
    for (var i = 0; i < b.length; i++) {
      val = (val << 8) | b[i]; bits += 8;
      while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += B32[(val << (5 - bits)) & 31];
    while (out.length % 8) out += '=';
    return out;
  }
  function b32dec(s) {
    var clean = String(s).replace(/=+$/, '').replace(/\s+/g, '').toUpperCase(), bits = 0, val = 0, out = [];
    for (var i = 0; i < clean.length; i++) {
      var idx = B32.indexOf(clean[i]); if (idx < 0) throw new Error('حرف مش من Base32: ' + clean[i]);
      val = (val << 5) | idx; bits += 5;
      if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
    }
    return fromBytes(out);
  }
  var MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '-': '-....-', '/': '-..-.', '@': '.--.-.', ':': '---...', "'": '.----.', '(': '-.--.', ')': '-.--.-', '"': '.-..-.', '=': '-...-' };
  var RMORSE = {}; Object.keys(MORSE).forEach(function (k) { RMORSE[MORSE[k]] = k; });
  var TRACK = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'fbclid', 'gclid', 'gclsrc', 'dclid', 'msclkid', 'mc_cid', 'mc_eid', 'igshid', 'ref', 'ref_src', 'yclid', '_hsenc', '_hsmi', 'mkt_tok', 'spm', 'scm', 'si'];

  function stripTracking(url) {
    var m = String(url).match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    if (!m) return url;
    var q = (m[2] || '').replace(/^\?/, '');
    if (!q) return url;
    var kept = q.split('&').filter(function (pair) {
      if (!pair) return false;
      var k = decodeURIComponent(pair.split('=')[0] || '');
      return TRACK.indexOf(k.toLowerCase()) === -1 && !/^utm_/i.test(k);
    });
    return m[1] + (kept.length ? '?' + kept.join('&') : '') + (m[3] || '');
  }

  t({
    slug: 'base64', cat: 'developer', name: 'ترميز Base64', action: 'رمّز',
    desc: 'يحوّل نص عربي أو إنجليزي لـBase64 (UTF-8) وdata URL اختياري.',
    kw: 'base64 ترميز encode',
    fields: [TA('input', 'النص', 'مرحبا hello'), { k: 'dataurl', type: 'checkbox', label: 'اعرضه كـdata URL كمان', value: false }],
    run: function (v) {
      var out = b64encode(v.input);
      return { out: v.dataurl ? out + '\n\ndata:text/plain;charset=utf-8;base64,' + out : out };
    },
    tests: [{ in: { input: 'hello' }, out: 'aGVsbG8=' }, { in: { input: 'مرحبا' }, out: '2YXYsdit2KjYpw==' }]
  });

  t({
    slug: 'base64-decode', cat: 'developer', name: 'فك Base64', action: 'فك',
    desc: 'يفك Base64 لنص UTF-8، ويتجاهل data URL والمسافات.',
    kw: 'base64 فك decode',
    fields: [TA('input', 'Base64', 'aGVsbG8=')],
    run: function (v) {
      try { return { out: b64decode(String(v.input).replace(/^data:[^,]*,/, '')) }; }
      catch (e) { return { error: 'مش Base64 صالح.' }; }
    },
    tests: [{ in: { input: 'aGVsbG8=' }, out: 'hello' }]
  });

  t({
    slug: 'url-encoder', cat: 'developer', name: 'ترميز URL', action: 'رمّز',
    desc: 'يحوّل النص لشكل آمن في الروابط (%D9%85…).',
    kw: 'url encode ترميز رابط',
    fields: [TA('input', 'النص', 'مرحبا بالعالم'), { k: 'whole', type: 'checkbox', label: 'رمّز كل حاجة كمان (encodeURIComponent)', value: true }],
    run: function (v) { return { out: v.whole ? encodeURIComponent(v.input) : encodeURI(v.input) }; },
    tests: [{ in: { input: 'a b&c', whole: true }, out: 'a%20b%26c' }]
  });

  t({
    slug: 'url-decoder', cat: 'developer', name: 'فك ترميز URL', action: 'فك',
    desc: 'يفك الروابط المرمّزة ويرجّع النص الأصلي.',
    kw: 'url decode فك رابط',
    fields: [TA('input', 'رابط مرمّز', 'a%20b%26c')],
    run: function (v) {
      try { return { out: decodeURIComponent(String(v.input).replace(/\+/g, ' ')) }; }
      catch (e) { return { error: 'ترميز غير صالح.' }; }
    },
    tests: [{ in: { input: 'a%20b%26c' }, out: 'a b&c' }]
  });

  t({
    slug: 'url-cleaner', cat: 'developer', name: 'تنظيف روابط التتبع', action: 'نظّف',
    desc: 'يشيل utm_ وfbclid وgclid وأي باراميتر تتبع من اللينك.',
    kw: 'url cleaner utm fbclid gclid تتبع',
    fields: [TA('input', 'اللينك', 'https://example.com/p?utm_source=x&id=5&fbclid=abc')],
    run: function (v) {
      var out = v.input.split(/\s+/).filter(Boolean).map(stripTracking).join('\n');
      return { out: out };
    },
    tests: [{ in: { input: 'https://e.com/p?utm_source=x&id=5&fbclid=a' }, out: 'https://e.com/p?id=5' }]
  });

  t({
    slug: 'utm-builder', cat: 'developer', name: 'بناء لينك UTM', action: 'ابنِ',
    desc: 'يجهّز لينك حملة بـutm_source وmedium وcampaign وباقي الوسوم.',
    kw: 'utm builder حملة تسويق لينك',
    fields: [{ k: 'url', type: 'text', label: 'اللينك', value: 'https://example.com/', dir: 'ltr' },
      { k: 'source', type: 'text', label: 'utm_source', value: 'whatsapp', dir: 'ltr' },
      { k: 'medium', type: 'text', label: 'utm_medium', value: 'social', dir: 'ltr' },
      { k: 'campaign', type: 'text', label: 'utm_campaign', value: 'launch', dir: 'ltr' },
      { k: 'term', type: 'text', label: 'utm_term (اختياري)', value: '', dir: 'ltr' },
      { k: 'content', type: 'text', label: 'utm_content (اختياري)', value: '', dir: 'ltr' }],
    run: function (v) {
      var base = String(v.url).split('#')[0];
      var parts = ['utm_source=' + encodeURIComponent(v.source), 'utm_medium=' + encodeURIComponent(v.medium), 'utm_campaign=' + encodeURIComponent(v.campaign)];
      if (v.term) parts.push('utm_term=' + encodeURIComponent(v.term));
      if (v.content) parts.push('utm_content=' + encodeURIComponent(v.content));
      var out = base + (base.indexOf('?') > -1 ? '&' : '?') + parts.join('&');
      return { out: out };
    },
    tests: [{ in: { url: 'https://e.com/p', source: 'wa', medium: 'social', campaign: 'x', term: '', content: '' }, out: 'https://e.com/p?utm_source=wa&utm_medium=social&utm_campaign=x' }]
  });

  t({
    slug: 'html-entities', cat: 'developer', name: 'ترميز HTML', action: 'رمّز',
    desc: 'يهرّب الرموز اللي بتكسر HTML (& < > " \').',
    kw: 'html entities escape ترميز',
    fields: [TA('input', 'النص', '<b>a & b</b>')],
    run: function (v) {
      return { out: String(v.input).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') };
    },
    tests: [{ in: { input: '<b>&' }, out: '&lt;b&gt;&amp;' }]
  });

  var ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '\u00a9', reg: '\u00ae', hellip: '\u2026', mdash: '\u2014', ndash: '\u2013', laquo: '\u00ab', raquo: '\u00bb', times: '\u00d7', divide: '\u00f7', euro: '\u20ac', pound: '\u00a3', yen: '\u00a5', deg: '\u00b0', middot: '\u00b7', bull: '\u2022', trade: '\u2122', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d' };

  t({
    slug: 'html-decode', cat: 'developer', name: 'فك ترميز HTML', action: 'فك',
    desc: 'يرجّع &amp; و&quot; والرموز الرقمية لأصلها.',
    kw: 'html decode فك entities',
    fields: [TA('input', 'نص مرمّز', '&lt;b&gt;&amp;')],
    run: function (v) {
      var out = String(v.input)
        .replace(/&#(\d+);/g, function (m, n) { return String.fromCodePoint(+n); })
        .replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCodePoint(parseInt(n, 16)); })
        .replace(/&([a-z][a-z0-9]*);/gi, function (m, name) { var k = name.toLowerCase(); return ENT[k] !== undefined ? ENT[k] : m; });
      return { out: out };
    },
    tests: [{ in: { input: '&lt;b&gt;&amp;' }, out: '<b>&' }, { in: { input: '&quot;x&quot;' }, out: '"x"' }]
  });

  t({
    slug: 'hex-encoder', cat: 'developer', name: 'ترميز Hex', action: 'رمّز',
    desc: 'يحوّل النص إلى بايتات UTF-8 بصيغة هيكس.',
    kw: 'hex ترميز سداسي',
    fields: [TA('input', 'النص', 'Hi'), { k: 'spaces', type: 'checkbox', label: 'بمسافة بين البايتات', value: true }],
    run: function (v) {
      var b = utf8(v.input), out = [];
      for (var i = 0; i < b.length; i++) out.push(('0' + b[i].toString(16)).slice(-2));
      return { out: out.join(v.spaces ? ' ' : '') };
    },
    tests: [{ in: { input: 'Hi', spaces: true }, out: '48 69' }]
  });

  t({
    slug: 'hex-decoder', cat: 'developer', name: 'فك Hex', action: 'فك',
    desc: 'يرجّع بايتات الهيكس لنص UTF-8.',
    kw: 'hex decode فك سداسي',
    fields: [TA('input', 'هيكس', '48 69')],
    run: function (v) {
      var clean = String(v.input).replace(/[^0-9a-fA-F]/g, '');
      if (clean.length % 2) return { error: 'عدد أرقام الهيكس فردي.' };
      var arr = [];
      for (var i = 0; i < clean.length; i += 2) arr.push(parseInt(clean.substr(i, 2), 16));
      return { out: fromBytes(arr) };
    },
    tests: [{ in: { input: '48 69' }, out: 'Hi' }]
  });

  t({
    slug: 'binary-converter', cat: 'developer', name: 'نص ⇄ ثنائي', action: 'حوّل',
    desc: 'يحوّل النص لبايتات ثنائية 8 بت أو العكس.',
    kw: 'binary ثنائي تحويل',
    fields: [TA('input', 'المدخل', 'Hi'), { k: 'dir', type: 'select', label: 'الاتجاه', options: [{ value: 'enc', label: 'نص ← ثنائي' }, { value: 'dec', label: 'ثنائي ← نص' }], value: 'enc' }],
    run: function (v) {
      if (v.dir === 'enc') {
        var b = utf8(v.input), out = [];
        for (var i = 0; i < b.length; i++) out.push(('0000000' + b[i].toString(2)).slice(-8));
        return { out: out.join(' ') };
      }
      var bits = String(v.input).replace(/[^01]/g, '');
      if (bits.length % 8) return { error: 'عدد البتات مش من مضاعفات ٨.' };
      var arr = [];
      for (var j = 0; j < bits.length; j += 8) arr.push(parseInt(bits.substr(j, 8), 2));
      return { out: fromBytes(arr) };
    },
    tests: [{ in: { input: 'Hi', dir: 'enc' }, out: '01001000 01101001' }, { in: { input: '01001000 01101001', dir: 'dec' }, out: 'Hi' }]
  });

  t({
    slug: 'ascii-converter', cat: 'developer', name: 'نص ⇄ ASCII', action: 'حوّل',
    desc: 'يحوّل الحروف لأرقام بايت عشرية أو العكس.',
    kw: 'ascii تحويل أرقام',
    fields: [TA('input', 'المدخل', 'Hi'), { k: 'dir', type: 'select', label: 'الاتجاه', options: [{ value: 'enc', label: 'نص ← أرقام' }, { value: 'dec', label: 'أرقام ← نص' }], value: 'enc' }],
    run: function (v) {
      if (v.dir === 'enc') { var b = utf8(v.input), out = []; for (var i = 0; i < b.length; i++) out.push(b[i]); return { out: out.join(' ') }; }
      var nums = String(v.input).split(/[\s,]+/).filter(Boolean).map(Number);
      if (nums.some(function (n) { return !isFinite(n) || n < 0 || n > 255; })) return { error: 'في رقم بره المدى ٠–٢٥٥.' };
      return { out: fromBytes(nums) };
    },
    tests: [{ in: { input: 'Hi', dir: 'enc' }, out: '72 105' }, { in: { input: '72 105', dir: 'dec' }, out: 'Hi' }]
  });

  t({
    slug: 'unicode-converter', cat: 'developer', name: 'ترميز Unicode', action: 'حوّل',
    desc: 'يحوّل النص لتهريب \\uXXXX أو العكس.',
    kw: 'unicode escape ترميز',
    fields: [TA('input', 'المدخل', 'Hi'), { k: 'dir', type: 'select', label: 'الاتجاه', options: [{ value: 'enc', label: 'نص ← \\uXXXX' }, { value: 'dec', label: '\\uXXXX ← نص' }], value: 'enc' }],
    run: function (v) {
      if (v.dir === 'enc') {
        var out = '';
        for (var i = 0; i < v.input.length; i++) {
          var code = v.input.charCodeAt(i);
          out += code > 126 || code < 32 ? '\\u' + ('000' + code.toString(16)).slice(-4) : v.input[i];
        }
        return { out: out };
      }
      try { return { out: JSON.parse('"' + String(v.input).replace(/\\/g, '\\\\').replace(/\\\\u/g, '\\u').replace(/"/g, '\\"') + '"') }; }
      catch (e) { return { error: 'صيغة \\uXXXX غير صالحة.' }; }
    },
    tests: [{ in: { input: 'Hi', dir: 'enc' }, out: 'Hi' }, { in: { input: '\\u0645', dir: 'dec' }, out: 'م' }]
  });

  t({
    slug: 'base32-encoder', cat: 'developer', name: 'ترميز وفك Base32', action: 'حوّل',
    desc: 'يحوّل النص لـBase32 (RFC 4648) والعكس — نفس الترميز اللي بيتستخدم في مفاتيح TOTP.',
    kw: 'base32 totp ترميز فك',
    fields: [TA('input', 'المدخل', 'hello'), { k: 'dir', type: 'select', label: 'الاتجاه', options: [{ value: 'enc', label: 'ترميز' }, { value: 'dec', label: 'فك' }], value: 'enc' }],
    run: function (v) {
      try { return { out: v.dir === 'enc' ? b32enc(v.input) : b32dec(v.input) }; }
      catch (e) { return { error: e.message }; }
    },
    tests: [{ in: { input: 'hello', dir: 'enc' }, out: 'NBSWY3DP' }, { in: { input: 'NBSWY3DP', dir: 'dec' }, out: 'hello' }]
  });

  t({
    slug: 'rot13', cat: 'developer', name: 'ROT13', action: 'لف',
    desc: 'شيفرة ROT13 الكلاسيكية: كل حرف إنجليزي بيتزحزح ١٣ خطوة.',
    kw: 'rot13 شيفرة تشفير',
    fields: [TA('input', 'النص', 'Hello')],
    run: function (v) {
      return { out: String(v.input).replace(/[a-zA-Z]/g, function (c) { var b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); }) };
    },
    tests: [{ in: { input: 'Hello' }, out: 'Uryyb' }]
  });

  t({
    slug: 'morse-code', cat: 'developer', name: 'شفرة مورس', action: 'حوّل',
    desc: 'يحوّل النص لمورس والعكس، بفاصل / بين الكلمات.',
    kw: 'morse مورس تحويل',
    fields: [TA('input', 'المدخل', 'SOS'), { k: 'dir', type: 'select', label: 'الاتجاه', options: [{ value: 'enc', label: 'نص ← مورس' }, { value: 'dec', label: 'مورس ← نص' }], value: 'enc' }],
    run: function (v) {
      if (v.dir === 'enc') {
        return { out: String(v.input).toLowerCase().split('').map(function (c) { if (c === ' ') return '/'; return MORSE[c] || ''; }).filter(function (x) { return x !== ''; }).join(' ') };
      }
      var out = String(v.input).trim().split(/\s+/).map(function (code) { if (code === '/' || code === '|') return ' '; return RMORSE[code] || '?'; }).join('');
      return { out: out };
    },
    tests: [{ in: { input: 'SOS', dir: 'enc' }, out: '... --- ...' }, { in: { input: '... --- ...', dir: 'dec' }, out: 'sos' }]
  });

  t({
    slug: 'regex-escape', cat: 'developer', name: 'تهريب Regex', action: 'هرّب',
    desc: 'يهرّب الرموز الخاصة عشان النص يتطابق حرفيًا في التعبير النمطي.',
    kw: 'regex escape تهريب تعبير نمطي',
    fields: [TA('input', 'النص', 'a.b*c')],
    run: function (v) { return { out: String(v.input).replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&') }; },
    tests: [{ in: { input: 'a.b' }, out: 'a\\.b' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/dev-encode.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
