/* أدوات شائعة: مولّد كلمات سر + مولّد QR (مكتبة QR محلية في vendor/qrcode.min.js) */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }

  function rand(n) {
    var c = g.crypto || g.msCrypto;
    if (c && c.getRandomValues) {
      var a = new Uint32Array(1);
      c.getRandomValues(a);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = rand(i + 1), tmp = arr[i];
      arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  t({
    slug: 'password-generator', cat: 'utilities', name: 'مولّد كلمات سر', action: 'ولّد',
    desc: 'كلمات سر عشوائية قوية بطول تحدده، بحروف وأرقام ورموز، من غير أي اتصال.',
    kw: 'كلمة سر باسورد توليد عشوائي password',
    fields: [
      { k: 'len', type: 'range', label: 'الطول', value: 20, min: 8, max: 64, step: 1 },
      { k: 'count', type: 'number', label: 'عدد الكلمات', value: 5, min: 1, max: 50 },
      { k: 'upper', type: 'checkbox', label: 'حروف كبيرة (A-Z)', value: true },
      { k: 'lower', type: 'checkbox', label: 'حروف صغيرة (a-z)', value: true },
      { k: 'digits', type: 'checkbox', label: 'أرقام (0-9)', value: true },
      { k: 'symbols', type: 'checkbox', label: 'رموز (!@#$…)', value: true },
      { k: 'noAmbiguous', type: 'checkbox', label: 'استبعد الحروف المتلخبطة (O0Il1)', value: false }
    ],
    run: function (v) {
      var U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', Lo = 'abcdefghijklmnopqrstuvwxyz', D = '0123456789', S = '!@#$%^&*()-_=+[]{};:,.?/';
      var amb = 'O0Il1';
      var sets = [];
      if (v.upper) sets.push(U);
      if (v.lower) sets.push(Lo);
      if (v.digits) sets.push(D);
      if (v.symbols) sets.push(S);
      if (!sets.length) return { error: 'اختار نوع حرف واحد على الأقل.' };
      if (v.noAmbiguous) sets = sets.map(function (s) { return s.split('').filter(function (ch) { return amb.indexOf(ch) < 0; }).join(''); });
      var all = sets.join(''), len = Math.max(8, Math.min(64, Number(v.len) || 20)), count = Math.max(1, Math.min(50, Number(v.count) || 5));
      if (len < sets.length) return { error: 'الطول أقل من عدد أنواع الحروف المختارة.' };
      var out = [];
      for (var n = 0; n < count; n++) {
        var chars = sets.map(function (s) { return s[rand(s.length)]; });
        while (chars.length < len) chars.push(all[rand(all.length)]);
        out.push(shuffle(chars).join(''));
      }
      return { out: out.join('\n'), msg: count + ' كلمة سر بطول ' + len + ' حرف' };
    },
    tests: [{ in: { len: 20, count: 3, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false }, check: 'password' }]
  });

  t({
    slug: 'qr-generator', cat: 'utilities', name: 'مولّد QR', action: 'ولّد',
    desc: 'يحوّل أي نص أو لينك لكود QR قابل للتحميل، بيشتغل أوفلاين.',
    kw: 'qr كود باركود لينك',
    fields: [
      { k: 'text', type: 'textarea', label: 'النص أو اللينك', value: 'https://ai-arabic-tools.github.io/' },
      { k: 'size', type: 'number', label: 'المقاس (بكسل)', value: 320, min: 80, max: 1200 },
      { k: 'ecc', type: 'select', label: 'مستوى التصحيح', options: [{ value: 'L', label: 'منخفض' }, { value: 'M', label: 'متوسط' }, { value: 'Q', label: 'عالي' }, { value: 'H', label: 'أقصى' }], value: 'M' },
      { k: 'dark', type: 'text', label: 'لون الكود', value: '#000000', dir: 'ltr' },
      { k: 'light', type: 'text', label: 'لون الخلفية', value: '#ffffff', dir: 'ltr' }
    ],
    run: function (v) {
      var text = String(v.text || '').trim();
      if (!text) return { error: 'اكتب نص أو لينك الأول.' };
      var q = g.qrcode;
      if (!q) return { error: 'مكتبة QR لسه بتتحمّل، جرّب تاني.' };
      if (q.stringToBytesFuncs && q.stringToBytesFuncs['UTF-8']) q.stringToBytes = q.stringToBytesFuncs['UTF-8'];
      var qr;
      try {
        qr = q(0, v.ecc || 'M');
        qr.addData(text);
        qr.make();
      } catch (e) {
        return { error: 'النص طويل أوي على كود QR. قصّره شوية.' };
      }
      var n = qr.getModuleCount(), size = Math.max(80, Math.min(1200, Number(v.size) || 320));
      var quiet = 4, total = n + quiet * 2, scale = size / total;
      var c = document.createElement('canvas');
      c.width = size; c.height = size;
      var ctx = c.getContext('2d');
      ctx.fillStyle = v.light || '#ffffff';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = v.dark || '#000000';
      for (var r = 0; r < n; r++) {
        for (var col = 0; col < n; col++) {
          if (qr.isDark(r, col)) {
            ctx.fillRect(Math.floor((col + quiet) * scale), Math.floor((r + quiet) * scale), Math.ceil(scale), Math.ceil(scale));
          }
        }
      }
      return { canvas: c, msg: n + '×' + n + ' وحدة QR · ' + size + ' بكسل' };
    },
    tests: [{ kind: 'image', expect: { w: 320, h: 320 } }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/popular.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
