/* الدفعة التانية — نصوص وكتابة — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };
  var IN = function (k, label, ph, val) { return { k: k, type: 'text', label: label, placeholder: ph || '', value: val === undefined ? '' : val }; };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function mdToHtml(src) {
    var lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    var out = [], inCode = false, inList = false, inQuote = false;
    function closeBlocks() { if (inList) { out.push('</ul>'); inList = false; } if (inQuote) { out.push('</blockquote>'); inQuote = false; } }
    function inline(s) {
      s = esc(s);
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
      s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2">');
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
      return s;
    }
    lines.forEach(function (line) {
      if (/^```/.test(line)) {
        if (inCode) { out.push('</code></pre>'); inCode = false; } else { closeBlocks(); out.push('<pre><code>'); inCode = true; }
        return;
      }
      if (inCode) { out.push(esc(line)); return; }
      if (!line.trim()) { closeBlocks(); return; }
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) { closeBlocks(); out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); return; }
      if (/^\s*[-*+]\s+/.test(line)) { if (!inList) { out.push('<ul>'); inList = true; } out.push('<li>' + inline(line.replace(/^\s*[-*+]\s+/, '')) + '</li>'); return; }
      if (/^>\s?/.test(line)) { if (!inQuote) { out.push('<blockquote>'); inQuote = true; } out.push('<p>' + inline(line.replace(/^>\s?/, '')) + '</p>'); return; }
      if (/^(-{3,}|\*{3,})$/.test(line.trim())) { closeBlocks(); out.push('<hr>'); return; }
      closeBlocks();
      out.push('<p>' + inline(line) + '</p>');
    });
    if (inCode) out.push('</code></pre>');
    closeBlocks();
    return out.join('\n');
  }
  g.LIB_MD = { toHtml: mdToHtml };

  t({
    slug: 'markdown-to-html', cat: 'text', name: 'Markdown ← HTML', action: 'حوّل',
    desc: 'يحوّل Markdown لعناصر HTML نضيفة (عناوين، قوايم، كود، اقتباس).',
    kw: 'markdown html تحويل',
    fields: [TA('input', 'Markdown', '# عنوان\n\nنص **عريض** و[رابط](https://example.com).\n\n- أول\n- تاني')],
    run: function (v) { return { out: mdToHtml(v.input) }; },
    tests: [{ in: { input: '# t\n\n- a' }, has: '<h1>t</h1>' }]
  });

  t({
    slug: 'markdown-preview', cat: 'text', name: 'معاينة Markdown', action: 'اعرض',
    desc: 'يعرض Markdown بشكل منسّق زي ما هيظهر في الصفحة.',
    kw: 'markdown معاينة عرض',
    fields: [TA('input', 'Markdown', '## عنوان\n\nنص **عريض** و*مايل*.')],
    run: function (v) { return { html: mdToHtml(v.input), msg: '' }; },
    tests: [{ in: { input: '## t' }, has: '<h2>t</h2>' }]
  });

  t({
    slug: 'markdown-toc', cat: 'text', name: 'فهرس Markdown', action: 'ولّد',
    desc: 'يطلع فهرس روابط من عناوين Markdown بترقيم متداخل.',
    kw: 'markdown فهرس toc عناوين',
    fields: [TA('input', 'Markdown', '# أول\n## فرعي\n# تاني')],
    run: function (v) {
      var out = [];
      String(v.input).split('\n').forEach(function (line) {
        var m = line.match(/^(#{1,6})\s+(.*)$/);
        if (!m) return;
        var anchor = m[2].trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
        out.push(new Array(m[1].length).join('  ') + '- [' + m[2].trim() + '](#' + anchor + ')');
      });
      return { out: out.length ? out.join('\n') : '(مفيش عناوين)', msg: out.length + ' عنوان.' };
    },
    tests: [{ in: { input: '# أ\n## ب' }, has: '- [أ](#أ)' }]
  });

  t({
    slug: 'markdown-link-extractor', cat: 'text', name: 'روابط Markdown', action: 'استخرج',
    desc: 'يسحب كل الروابط والصور من ملف Markdown.',
    kw: 'markdown روابط صور استخراج',
    fields: [TA('input', 'Markdown', '[a](https://a.com) و ![img](https://b.com/x.png)')],
    run: function (v) {
      var links = [], imgs = [];
      String(v.input).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, url) { imgs.push(url); return m; })
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, txt, url) { links.push(url); return m; });
      var out = [];
      if (links.length) out.push('روابط:\n' + links.join('\n'));
      if (imgs.length) out.push('صور:\n' + imgs.join('\n'));
      return { out: out.join('\n\n') || '(مفيش روابط)', msg: (links.length + imgs.length) + ' عنصر.' };
    },
    tests: [{ in: { input: '[a](https://a.com)' }, has: 'https://a.com' }]
  });

  t({
    slug: 'html-to-markdown', cat: 'text', name: 'HTML ← Markdown', action: 'حوّل',
    desc: 'يحوّل HTML بسيط لـMarkdown (عناوين، روابط، قوايم، كود).',
    kw: 'html markdown تحويل',
    fields: [TA('input', 'HTML', '<h2>عنوان</h2><p>نص <b>عريض</b> و<a href="https://x.com">رابط</a></p>')],
    run: function (v) {
      var s = String(v.input)
        .replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, function (m, n, txt) { return '\n' + new Array(Number(n) + 1).join('#') + ' ' + txt.trim() + '\n'; })
        .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, function (m, txt) { return '- ' + txt.trim() + '\n'; })
        .replace(/<(b|strong)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
        .replace(/<(i|em)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
        .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
        .replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
        .replace(/<img[^>]*alt="([^"]*)"[^>]*src="([^"]+)"[^>]*>/gi, '![$1]($2)')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|ul|ol|blockquote)>/gi, '\n\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
        .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      return { out: s };
    },
    tests: [{ in: { input: '<h2>عنوان</h2>' }, out: '## عنوان' }]
  });

  t({
    slug: 'text-diff', cat: 'text', name: 'فرق موحّد (Unified diff)', action: 'قارن',
    desc: 'يقارن نصين ويوضّح السطور اللي اتغيرت.',
    kw: 'مقارنة نص اختلاف diff',
    fields: [TA('a', 'النص القديم', 'سطر أول\nسطر تاني'), TA('b', 'النص الجديد', 'سطر أول\nسطر تالت')],
    run: function (v) {
      var A = String(v.a).split('\n'), B = String(v.b).split('\n');
      var same = 0, diff = 0, out = [];
      var max = Math.max(A.length, B.length);
      for (var i = 0; i < max; i++) {
        if (A[i] === B[i]) { same++; out.push('  ' + (A[i] === undefined ? '' : A[i])); }
        else { diff++; if (A[i] !== undefined) out.push('- ' + A[i]); if (B[i] !== undefined) out.push('+ ' + B[i]); }
      }
      return { out: out.join('\n'), msg: same + ' سطر زي ما هو، ' + diff + ' سطر مختلف.' };
    },
    tests: [{ in: { a: 'a', b: 'b' }, has: '- a' }]
  });

  t({
    slug: 'shuffle-lines', cat: 'text', name: 'خلط الأسطر', action: 'اخلط',
    desc: 'يخلط ترتيب الأسطر عشوائيًا (فيشر-ييتس).',
    kw: 'خلط عشوائي أسطر shuffle',
    fields: [TA('input', 'الأسطر', 'a\nb\nc\nd')],
    run: function (v) {
      var arr = String(v.input).split('\n');
      for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; }
      return { out: arr.join('\n'), msg: arr.length + ' سطر اتخلطوا.' };
    },
    tests: [{ in: { input: 'a\nb\nc' }, has: 'a' }]
  });

  t({
    slug: 'duplicate-word-finder', cat: 'text', name: 'كلمات مكررة', action: 'افحص',
    desc: 'يلاقي الكلمات المتكررة ورا بعض زي «the the» والكلمات المستخدمة كتير.',
    kw: 'تكرار كلمات تدقيق',
    fields: [TA('input', 'النص', 'the the cat sat on on the mat')],
    run: function (v) {
      var words = String(v.input).toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
      var counts = {}, doubles = [];
      words.forEach(function (w, i) { counts[w] = (counts[w] || 0) + 1; if (i && words[i - 1] === w) doubles.push(w); });
      var top = Object.keys(counts).filter(function (k) { return counts[k] > 1; }).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 15);
      var out = [];
      if (doubles.length) out.push('متكررة ورا بعض: ' + doubles.join(', '));
      if (top.length) out.push('الأكتر استخدامًا:\n' + top.map(function (k) { return k + ' × ' + counts[k]; }).join('\n'));
      return { out: out.join('\n\n') || '(مفيش تكرار)', msg: words.length + ' كلمة.' };
    },
    tests: [{ in: { input: 'the the cat' }, has: 'the' }]
  });

  t({
    slug: 'repeated-phrase-finder', cat: 'text', name: 'عبارات مكررة', action: 'افحص',
    desc: 'يلاقي أي عبارة من كلمتين أو تلاتة اتكررت في النص.',
    kw: 'عبارات مكررة تكرار جمل',
    fields: [TA('input', 'النص', 'خطة العمل مهمة. خطة العمل بتوفر وقت.')],
    run: function (v) {
      var words = String(v.input).toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
      var found = {};
      for (var n = 2; n <= 3; n++) {
        for (var i = 0; i + n <= words.length; i++) {
          var phrase = words.slice(i, i + n).join(' ');
          found[phrase] = (found[phrase] || 0) + 1;
        }
      }
      var hits = Object.keys(found).filter(function (k) { return found[k] > 1; }).sort(function (a, b) { return found[b] - found[a] || b.length - a.length; }).slice(0, 20);
      return { out: hits.length ? hits.map(function (k) { return found[k] + ' × ' + k; }).join('\n') : '(مفيش عبارات متكررة)', msg: hits.length + ' عبارة.' };
    },
    tests: [{ in: { input: 'a b a b c' }, has: 'a b' }]
  });

  t({
    slug: 'sentence-counter', cat: 'text', name: 'عداد الجمل', action: 'عدّ',
    desc: 'عدد الجمل ومتوسط طولها ومؤشر سهولة القراءة.',
    kw: 'جمل عدد متوسط طول',
    fields: [TA('input', 'النص', 'دي جملة أولى. ودي جملة تانية أطول شوية!')],
    run: function (v) {
      var text = String(v.input).trim();
      var sentences = text ? text.split(/[.!?؟\n]+/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
      var words = text.match(/[\p{L}\p{N}']+/gu) || [];
      var avg = sentences.length ? words.length / sentences.length : 0;
      return { out: ['الجمل: ' + sentences.length, 'الكلمات: ' + words.length, 'متوسط الكلمات في الجملة: ' + (Math.round(avg * 10) / 10), 'أطول جملة: ' + sentences.reduce(function (m, s) { return Math.max(m, s.length); }, 0) + ' حرف'].join('\n') };
    },
    tests: [{ in: { input: 'a b. c d!' }, has: 'الجمل: 2' }]
  });

  t({
    slug: 'paragraph-counter', cat: 'text', name: 'عداد الفقرات', action: 'عدّ',
   desc: 'يحسب عدد الفقرات ومتوسط الكلمات في كل فقرة.',
    kw: 'فقرات عدد باراجراف',
    fields: [TA('input', 'النص', 'فقرة أولى.\n\nفقرة تانية أطول شوية.')],
    run: function (v) {
      var paras = String(v.input).split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
      var words = paras.map(function (p) { return (p.match(/[\p{L}\p{N}']+/gu) || []).length; });
      var total = words.reduce(function (a, b) { return a + b; }, 0);
      return { out: ['الفقرات: ' + paras.length, 'إجمالي الكلمات: ' + total, 'متوسط الكلمات في الفقرة: ' + (paras.length ? Math.round(total / paras.length) : 0)].join('\n') };
    },
    tests: [{ in: { input: 'a\n\nb' }, has: 'الفقرات: 2' }]
  });

  t({
    slug: 'extract-phone-numbers', cat: 'text', name: 'استخراج أرقام التليفون', action: 'استخرج',
    desc: 'يلاقي أرقام الموبايل المحلية والدولية في النص.',
    kw: 'موبايل تليفون ارقام استخراج',
    fields: [TA('input', 'النص', 'اتصل على +201099552221 أو 01012345678')],
    run: function (v) {
      var nums = String(v.input).match(/(?:\+|00)?\d[\d\s().-]{6,16}\d/g) || [];
      var clean = nums.map(function (n) { return n.trim(); }).filter(function (n) { return (n.replace(/\D/g, '').length >= 7); });
      var uniq = clean.filter(function (x, i) { return clean.indexOf(x) === i; });
      return { out: uniq.join('\n'), msg: uniq.length + ' رقم.' };
    },
    tests: [{ in: { input: 'اتصل 01012345678' }, has: '01012345678' }]
  });

  t({
    slug: 'smart-quotes', cat: 'text', name: 'علامات تنصيص ذكية', action: 'حوّل',
    desc: 'يحوّل علامات التنصيص المنحنية والشرطات الطويلة لعلامات عادية.',
    kw: 'علامات تنصيص تحويل quotes',
    fields: [TA('input', 'النص', '“مرحبا” و ‘كده’ — كده')],
    run: function (v) {
      var map = { '\u201c': '"', '\u201d': '"', '\u2018': "'", '\u2019': "'", '\u2013': '-', '\u2014': '-', '\u2026': '...', '\u00a0': ' ', '\u200f': '', '\u200e': '' };
      return { out: String(v.input).replace(/[\u201c\u201d\u2018\u2019\u2013\u2014\u2026\u00a0\u200f\u200e]/g, function (c) { return map[c]; }) };
    },
    tests: [{ in: { input: '“a”' }, out: '"a"' }]
  });

  t({
    slug: 'whitespace-visualizer', cat: 'text', name: 'كشف المسافات الخفية', action: 'اعرض',
    desc: 'يوضّح التابات والمسافات غير القابلة للكسر والحروف الخفية.',
    kw: 'مسافات خفية تاب nbsp',
    fields: [TA('input', 'النص', 'a\tb\u00a0c')],
    run: function (v) {
      var s = String(v.input);
      var shown = s.replace(/\t/g, '→').replace(/\u00a0/g, '⍽').replace(/ /g, '·').replace(/\r/g, '␍');
      var counts = { tabs: (s.match(/\t/g) || []).length, nbsp: (s.match(/\u00a0/g) || []).length, spaces: (s.match(/ /g) || []).length, hidden: (s.match(/[\u200b-\u200f\u202a-\u202e\ufeff]/g) || []).length };
      return { out: shown + '\n\nتاب: ' + counts.tabs + ' | مسافة غير قابلة للكسر: ' + counts.nbsp + ' | مسافات: ' + counts.spaces + ' | حروف خفية: ' + counts.hidden };
    },
    tests: [{ in: { input: 'a b' }, has: 'a·b' }]
  });

  t({
    slug: 'lorem-ipsum', cat: 'text', name: 'نص عشوائي', action: 'ولّد',
    desc: 'يولّد فقرات أو جمل أو كلمات نائبة (عربي أو لاتيني).',
    kw: 'lorem نص نائب تجريبي',
    fields: [{ k: 'kind', type: 'select', label: 'النوع', options: [{ value: 'p', label: 'فقرات' }, { value: 's', label: 'جمل' }, { value: 'w', label: 'كلمات' }], value: 'p' },
      { k: 'count', type: 'number', label: 'العدد', value: 3, min: 1, max: 50 },
      { k: 'lang', type: 'select', label: 'اللغة', options: [{ value: 'ar', label: 'عربي' }, { value: 'la', label: 'لاتيني' }], value: 'ar' }],
    run: function (v) {
      var ar = 'الوقت الفكرة العمل الخطة البيانات التجربة النتيجة السؤال الجواب المشروع الفريق التصميم المحتوى السرعة الدقة الجودة التطوير الاختبار التحسين المستخدم الواجهة الرسالة الصوت الصورة النص الرقم القيمة النظام الترتيب الخطوة الدليل'.split(' ');
      var la = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud'.split(' ');
      var pool = v.lang === 'ar' ? ar : la;
      function sent() { var n = 6 + Math.floor(Math.random() * 8), w = []; for (var i = 0; i < n; i++) w.push(pool[Math.floor(Math.random() * pool.length)]); return w.join(' ') + '.'; }
      function para() { var n = 3 + Math.floor(Math.random() * 3), s = []; for (var i = 0; i < n; i++) s.push(sent()); return s.join(' '); }
      var n2 = Math.max(1, Math.min(50, Number(v.count) || 1)), out = [];
      for (var i = 0; i < n2; i++) {
        if (v.kind === 'p') out.push(para());
        else if (v.kind === 's') out.push(sent());
        else { var words = []; for (var j = 0; j < 8; j++) words.push(pool[Math.floor(Math.random() * pool.length)]); out.push(words.join(' ')); }
      }
      return { out: out.join(v.kind === 'p' ? '\n\n' : '\n'), msg: n2 + ' عنصر.' };
    },
    tests: [{ in: { kind: 's', count: 2, lang: 'la' }, has: '.' }]
  });

  t({
    slug: 'fancy-text-generator', cat: 'text', name: 'نص مزخرف', action: 'حوّل',
    desc: 'يحوّل النص لأشكال يونيكود جاهزة للنسخ في البايو والبوستات.',
    kw: 'زخرفة نص fancy بايو',
    fields: [TA('input', 'النص', 'abc 123')],
    run: function (v) {
      var s = String(v.input);
      function mapFrom(offset, from) { return s.replace(new RegExp('[' + from + ']', 'g'), function (c) { return String.fromCodePoint(c.codePointAt(0) - from.charCodeAt(0) + offset); }); }
      var lower = 'abcdefghijklmnopqrstuvwxyz', upper = lower.toUpperCase(), digits = '0123456789';
      var styles = {
        'عريض': mapFrom(0x1D400, upper).replace(/[a-z]/g, function (c) { return String.fromCodePoint(0x1D41A + c.charCodeAt(0) - 97); }).replace(/[0-9]/g, function (d) { return String.fromCodePoint(0x1D7CE + Number(d)); }),
        'مايل': mapFrom(0x1D434, upper).replace(/[a-z]/g, function (c) { return String.fromCodePoint(0x1D44E + c.charCodeAt(0) - 97); }),
        'سكريبت': mapFrom(0x1D49C, upper).replace(/[a-z]/g, function (c) { return String.fromCodePoint(0x1D4B6 + c.charCodeAt(0) - 97); }),
        'دواير': mapFrom(0x24B6, upper).replace(/[a-z]/g, function (c) { return String.fromCodePoint(0x24D0 + c.charCodeAt(0) - 97); }).replace(/[0-9]/g, function (d) { return String.fromCodePoint(0x2460 + Number(d) - 1); }),
        'مربعات': mapFrom(0x1F130, upper).replace(/[a-z]/g, function (c) { return String.fromCodePoint(0x1F130 + c.charCodeAt(0) - 97); }),
        'عريض مايل': mapFrom(0x1D468, upper).replace(/[a-z]/g, function (c) { return String.fromCodePoint(0x1D482 + c.charCodeAt(0) - 97); })
      };
      return { out: Object.keys(styles).map(function (k) { return k + ': ' + styles[k]; }).join('\n\n') };
    },
    tests: [{ in: { input: 'A' }, has: '𝐀' }]
  });

  t({
    slug: 'bold-text-generator', cat: 'text', name: 'نص عريض يونيكود', action: 'حوّل',
    desc: 'يحوّل الحروف لأشكال عريضة بتظهر عريضة في أي مكان.',
    kw: 'عريض bold يونيكود',
    fields: [TA('input', 'النص', 'Bold text')],
    run: function (v) {
      var s = String(v.input);
      return { out: s.replace(/[A-Za-z]/g, function (c) { return String.fromCodePoint((c <= 'Z' ? 0x1D400 : 0x1D41A) + (c.toUpperCase().charCodeAt(0) - 65)); }).replace(/[0-9]/g, function (d) { return String.fromCodePoint(0x1D7CE + Number(d)); }) };
    },
    tests: [{ in: { input: 'Ab' }, out: '𝐀𝐛' }]
  });

  t({
    slug: 'italic-text-generator', cat: 'text', name: 'نص مايل يونيكود', action: 'حوّل',
    desc: 'يحوّل الحروف لشكل مايل (italic) يونيكود.',
    kw: 'مايل italic يونيكود',
    fields: [TA('input', 'النص', 'Italic text')],
    run: function (v) {
      return { out: String(v.input).replace(/[A-Za-z]/g, function (c) { return String.fromCodePoint((c <= 'Z' ? 0x1D434 : 0x1D44E) + (c.toUpperCase().charCodeAt(0) - 65)); }) };
    },
    tests: [{ in: { input: 'Ab' }, out: '𝐴𝑏' }]
  });

  t({
    slug: 'cursive-text-generator', cat: 'text', name: 'نص سكريبت', action: 'حوّل',
    desc: 'يحوّل الحروف لشكل سكريبت (خط متصل) للبوستات.',
    kw: 'سكريبت cursive زخرفة',
    fields: [TA('input', 'النص', 'Script text')],
    run: function (v) {
      return { out: String(v.input).replace(/[A-Za-z]/g, function (c) { return String.fromCodePoint((c <= 'Z' ? 0x1D49C : 0x1D4B6) + (c.toUpperCase().charCodeAt(0) - 65)); }) };
    },
    tests: [{ in: { input: 'Ab' }, has: '𝒜' }]
  });

  t({
    slug: 'strikethrough-text', cat: 'text', name: 'نص مشطوب', action: 'حوّل',
    desc: 'يضيف شرطة فوق كل حرف بعلامات يونيكود.',
    kw: 'مشطوب strikethrough شطب',
    fields: [TA('input', 'النص', 'مشطوب')],
    run: function (v) {
      return { out: String(v.input).split('').map(function (c) { return c === ' ' ? ' ' : c + '\u0336'; }).join('') };
    },
    tests: [{ in: { input: 'ab' }, has: '\u0336' }]
  });

  t({
    slug: 'upside-down-text', cat: 'text', name: 'نص مقلوب', action: 'حوّل',
    desc: 'يقلب النص رأسًا على عقب بحروف يونيكود مقلوبة.',
    kw: 'مقلوب upside down',
    fields: [TA('input', 'النص', 'hello')],
    run: function (v) {
      var map = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: '⅁', H: 'H', I: 'I', J: 'ſ', K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ', S: 'S', T: '⊥', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z', '?': '¿', '!': '¡', '.': '˙', ',': "'", "'": ',', '"': '„', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '&': '⅋', '_': '‾' };
      return { out: String(v.input).split('').reverse().map(function (c) { return map[c] || c; }).join('') };
    },
    tests: [{ in: { input: 'ab' }, out: 'qɐ' }]
  });

  t({
    slug: 'small-caps-text', cat: 'text', name: 'حروف كابيتال صغيرة', action: 'حوّل',
    desc: 'يحوّل الحروف لأشكال كابيتال صغيرة (sᴍᴀʟʟ ᴄᴀᴘs).',
    kw: 'كابيتال صغيرة small caps',
    fields: [TA('input', 'النص', 'Small caps')],
    run: function (v) {
      var map = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
      return { out: String(v.input).toLowerCase().split('').map(function (c) { return map[c] || c; }).join('') };
    },
    tests: [{ in: { input: 'ab' }, out: 'ᴀʙ' }]
  });

  t({
    slug: 'bubble-text', cat: 'text', name: 'نص دواير ومربعات', action: 'حوّل',
    desc: 'يحوّل الحروف والأرقام لدواير أو مربعات مزخرفة.',
    kw: 'دواير bubble مزخرف',
    fields: [TA('input', 'النص', 'abc 123'), { k: 'kind', type: 'select', label: 'الشكل', options: [{ value: 'circle', label: 'دواير' }, { value: 'square', label: 'مربعات' }], value: 'circle' }],
    run: function (v) {
      return {
        out: String(v.input).replace(/[A-Za-z0-9]/g, function (c) {
          if (v.kind === 'square') { if (c >= 'A' && c <= 'Z') return String.fromCodePoint(0x1F130 + c.charCodeAt(0) - 65); if (c >= 'a' && c <= 'z') return String.fromCodePoint(0x1F130 + c.charCodeAt(0) - 97); return c; }
          if (c >= 'A' && c <= 'Z') return String.fromCodePoint(0x24B6 + c.charCodeAt(0) - 65);
          if (c >= 'a' && c <= 'z') return String.fromCodePoint(0x24D0 + c.charCodeAt(0) - 97);
          return String.fromCodePoint(0x2460 + Number(c) - 1);
        })
      };
    },
    tests: [{ in: { input: 'A1', kind: 'circle' }, out: 'Ⓐ①' }]
  });

  t({
    slug: 'fancy-to-plain-text', cat: 'text', name: 'نص مزخرف ← عادي', action: 'نظّف',
    desc: 'يرجّع الحروف المزخرفة (يونيكود) لحروف عادية.',
    kw: 'ازالة زخرفة نص عادي',
    fields: [TA('input', 'النص المزخرف', '𝐁𝐨𝐥𝐝 Ⓐ ⓑ')],
    run: function (v) {
      var out = '';
      Array.from(String(v.input)).forEach(function (c) {
        var cp = c.codePointAt(0);
        if (cp >= 0x1D400 && cp <= 0x1D7FF) {
          var map = [[0x1D400, 65], [0x1D41A, 97], [0x1D434, 65], [0x1D44E, 97], [0x1D468, 65], [0x1D482, 97], [0x1D49C, 65], [0x1D4B6, 97], [0x1D7CE, 48]];
          var done = false;
          for (var i = 0; i < map.length; i++) {
            var base = map[i][0], start = map[i][1];
            if (cp >= base && cp < base + 26) { out += String.fromCharCode(start + (cp - base)); done = true; break; }
          }
          if (!done && cp >= 0x1D7CE && cp <= 0x1D7E2) out += String.fromCharCode(48 + cp - 0x1D7CE);
          else if (!done) out += c;
        } else if (cp >= 0x24B6 && cp <= 0x24CF) out += String.fromCharCode(65 + cp - 0x24B6);
        else if (cp >= 0x24D0 && cp <= 0x24E9) out += String.fromCharCode(97 + cp - 0x24D0);
        else if (cp >= 0x2460 && cp <= 0x2468) out += String.fromCharCode(49 + cp - 0x2460);
        else if (cp >= 0x1F130 && cp <= 0x1F149) out += String.fromCharCode(65 + cp - 0x1F130);
        else if (cp === 0x0336) { }
        else out += c;
      });
      return { out: out };
    },
    tests: [{ in: { input: '𝐀𝐛' }, out: 'Ab' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/text2.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
