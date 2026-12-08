/* دفعة ٧: مطوّرين + نصوص + بيانات + حسابات */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TXT = function (k, label, val, rows) { return rows ? { k: k, type: 'textarea', label: label, value: val || '', rows: rows } : { k: k, type: 'text', label: label, value: val || '' }; };
  var NUM = function (k, label, val, min, max) { return { k: k, type: 'number', label: label, value: val, min: min, max: max }; };
  var SEL = function (k, label, opts, val) { return { k: k, type: 'select', label: label, options: opts.map(function (o) { return { value: o[0], label: o[1] }; }), value: val }; };
  var CHK = function (k, label, val) { return { k: k, type: 'checkbox', label: label, value: !!val }; };
  var lines = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };

  /* ---------- مطوّرين ---------- */
  t({
    slug: 'ini-to-json', cat: 'developer', name: 'INI ← JSON', action: 'حوّل',
    desc: 'يحوّل ملف إعدادات INI لكائن JSON بأقسامه.',
    kw: 'ini json اعدادات تحويل',
    fields: [TXT('text', 'INI', '[server]\nhost=localhost\nport=8080\n\n[user]\nname=osama', 8)],
    run: function (v) {
      var out = {}, section = 'default';
      out[section] = {};
      lines(v.text).forEach(function (l) {
        var s = l.trim();
        if (!s || s[0] === ';' || s[0] === '#') return;
        var sec = s.match(/^\[(.+)\]$/);
        if (sec) { section = sec[1].trim(); out[section] = out[section] || {}; return; }
        var i = s.indexOf('=');
        if (i < 0) return;
        var key = s.slice(0, i).trim(), val = s.slice(i + 1).trim();
        out[section][key] = /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val;
      });
      if (!Object.keys(out.default).length) delete out.default;
      return { out: JSON.stringify(out, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: '[a]\nx=1' }, has: '"x": 1' }]
  });

  t({
    slug: 'json-to-ini', cat: 'developer', name: 'JSON ← INI', action: 'حوّل',
    desc: 'يحوّل كائن JSON لملف INI بأقسام.',
    kw: 'json ini تحويل اعدادات',
    fields: [TXT('text', 'JSON', '{"server":{"host":"localhost","port":8080},"debug":true}', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var out = [];
      Object.keys(data).forEach(function (k) {
        if (data[k] && typeof data[k] === 'object') {
          out.push('[' + k + ']');
          Object.keys(data[k]).forEach(function (kk) { out.push(kk + '=' + data[k][kk]); });
          out.push('');
        }
      });
      var flat = Object.keys(data).filter(function (k) { return !data[k] || typeof data[k] !== 'object'; });
      if (flat.length) {
        out.push('[main]');
        flat.forEach(function (k) { out.push(k + '=' + data[k]); });
      }
      return { out: out.join('\n').trim() };
    },
    tests: [{ in: { text: '{"a":{"b":1}}' }, out: '[a]\nb=1' }]
  });

  t({
    slug: 'markdown-frontmatter', cat: 'developer', name: 'استخراج Frontmatter', action: 'استخرج',
    desc: 'يسحب بيانات YAML من أول ملف Markdown ويحوّلها JSON.',
    kw: 'markdown frontmatter yaml json',
    fields: [TXT('text', 'المحتوى', '---\ntitle: مقال\nslug: my-post\ndraft: true\n---\n\n# المحتوى', 8)],
    run: function (v) {
      var m = String(v.text || '').match(/^---\n([\s\S]*?)\n---/);
      if (!m) return { error: 'مفيش frontmatter في أول الملف.' };
      var obj = {};
      m[1].split('\n').forEach(function (l) {
        var i = l.indexOf(':');
        if (i < 0) return;
        var key = l.slice(0, i).trim(), val = l.slice(i + 1).trim().replace(/^["']|["']$/g, '');
        obj[key] = val === 'true' ? true : val === 'false' ? false : /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val;
      });
      return { out: JSON.stringify(obj, null, 2), lang: 'json', msg: Object.keys(obj).length + ' مفتاح' };
    },
    tests: [{ in: { text: '---\ntitle: x\n---\nbody' }, has: '"title": "x"' }]
  });

  t({
    slug: 'code-comment-strip', cat: 'developer', name: 'شيل تعليقات الكود', action: 'شيل',
    desc: 'يشيل تعليقات // و/* */ من الكود (بيسيب النصوص زي ما هي).',
    kw: 'تعليقات كود ازالة comments',
    fields: [TXT('text', 'الكود', '// تعليق\nvar a = 1; /* وسط */ var b = "// مش تعليق";', 6)],
    run: function (v) {
      var s = String(v.text || ''), out = '', i = 0, str = null;
      while (i < s.length) {
        var c = s[i], n = s[i + 1];
        if (str) { out += c; if (c === str && s[i - 1] !== '\\') str = null; i++; continue; }
        if (c === '"' || c === "'" || c === '`') { str = c; out += c; i++; continue; }
        if (c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
        if (c === '/' && n === '*') { i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++; i += 2; continue; }
        out += c; i++;
      }
      return { out: out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() };
    },
    tests: [{ in: { text: 'a; // x\nb;' }, has: 'a;' }]
  });

  t({
    slug: 'url-relative-resolve', cat: 'developer', name: 'حل اللينك النسبي', action: 'احسب',
    desc: 'يحوّل لينك نسبي لرابط كامل بالنسبة لصفحة أساسية.',
    kw: 'url نسبي مطلق resolve',
    fields: [TXT('base', 'الصفحة الأساسية', 'https://example.com/blog/posts/'), TXT('rel', 'اللينك النسبي', '../images/a.png')],
    run: function (v) {
      try { return { out: new URL(String(v.rel || ''), String(v.base || '')).href }; }
      catch (e) { return { error: 'الصفحة الأساسية مش لينك صالح.' }; }
    },
    tests: [{ in: { base: 'https://example.com/a/b/', rel: '../c' }, out: 'https://example.com/a/c' }]
  });

  t({
    slug: 'git-remote-parse', cat: 'developer', name: 'قراءة لينك Git', action: 'اقرا',
    desc: 'يحلّل رابط ريموت Git ويستخرج المالك والمستودع والرابط.',
    kw: 'git remote github مستودع لينك',
    fields: [TXT('text', 'اللينك', 'git@github.com:ai-arabic-tools/ai-arabic-tools.github.io.git')],
    run: function (v) {
      var s = String(v.text || '').trim();
      var m = s.match(/^(?:git@|https?:\/\/)([^:\/]+)[:\/]([^\/]+)\/([^\/]+?)(?:\.git)?$/);
      if (!m) return { error: 'الصيغة مش مفهومة.' };
      return { out: 'الاستضافة: ' + m[1] + '\nالمالك: ' + m[2] + '\nالمستودع: ' + m[3] + '\n\nالرابط: https://' + m[1] + '/' + m[2] + '/' + m[3] };
    },
    tests: [{ in: { text: 'git@github.com:me/repo.git' }, has: 'المستودع: repo' }]
  });

  t({
    slug: 'yaml-validate', cat: 'developer', name: 'فحص YAML', action: 'افحص',
    desc: 'يفحص أخطاء YAML الشائعة: تاب بدل مسافات، تكرار مفتاح، شرطة ناقصة.',
    kw: 'yaml فحص تحقق اخطاء',
    fields: [TXT('text', 'YAML', 'name: أسامة\nlist:\n  - a\n  - b', 8)],
    run: function (v) {
      var ls = lines(v.text), issues = [], keys = {}, indentStack = [];
      ls.forEach(function (l, idx) {
        if (!l.trim() || /^\s*#/.test(l)) return;
        if (/\t/.test(l)) issues.push('سطر ' + (idx + 1) + ': فيه تاب — YAML لازم مسافات.');
        var indent = l.match(/^\s*/)[0].length;
        var key = l.trim().match(/^([\w\u0600-\u06FF.-]+):/);
        if (key) {
          var id = indent + ':' + key[1];
          if (keys[id]) issues.push('سطر ' + (idx + 1) + ': المفتاح «' + key[1] + '» مكرر.');
          keys[id] = true;
        }
        if (indent % 2 !== 0) issues.push('سطر ' + (idx + 1) + ': المسافة البادئة فردية (' + indent + ') — الغالب ٢ أو ٤.');
      });
      return { out: (issues.length ? 'فيه ' + issues.length + ' ملاحظة:\n' : '✅ الشكل سليم مبدئيًا\n') + issues.join('\n') };
    },
    tests: [{ in: { text: 'a: 1\n\tb: 2' }, has: 'تاب' }]
  });

  t({
    slug: 'json-pick-keys', cat: 'data', name: 'اختيار مفاتيح JSON', action: 'اختار',
    desc: 'يسيب مفاتيح محددة بس من كل عناصر الـJSON.',
    kw: 'json مفاتيح اختيار pick',
    fields: [TXT('text', 'JSON', '[{"id":1,"name":"a","secret":"x"}]', 6), TXT('keys', 'المفاتيح (افصل بفاصلة)', 'id,name')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || 'null'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var keys = String(v.keys || '').split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!keys.length) return { error: 'اكتب مفتاح واحد على الأقل.' };
      var pick = function (o) { var out = {}; keys.forEach(function (k) { if (o && k in o) out[k] = o[k]; }); return out; };
      var out = Array.isArray(data) ? data.map(pick) : pick(data);
      return { out: JSON.stringify(out, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: '[{"a":1,"b":2}]', keys: 'a' }, out: '[\n  {\n    "a": 1\n  }\n]' }]
  });

  /* ---------- نصوص ---------- */
  t({
    slug: 'palindrome-check', cat: 'text',name: 'فحص التناظر العكسي (Palindrome)', action: 'افحص',
    desc: 'يتأكد إن الكلمة أو الجملة تتقرا زي ما هي من الاتجاهين.',
    kw: 'جناس palindrome مقلوب',
    fields: [TXT('text', 'النص', 'سلسلة'), CHK('ignore', 'تجاهل المسافات والعلامات', true)],
    run: function (v) {
      var s = String(v.text || '');
      if (v.ignore) s = s.replace(/[\s\p{P}]/gu, '');
      var norm = Array.from(s.toLowerCase());
      var rev = norm.slice().reverse().join('');
      var ok = norm.join('') === rev;
      return { out: (ok ? '✅ ' : '❌ ') + (ok ? 'دي جناس — تتقرا من الاتجاهين زي بعض.' : 'مش جناس.') + '\n\nالأصل: ' + norm.join('') + '\nالمقلوب: ' + rev };
    },
    tests: [{ in: { text: 'خوخ', ignore: true }, has: '✅' }]
  });

  t({
    slug: 'anagram-check', cat: 'text',name: 'فحص تطابق حروف كلمتين (Anagram)', action: 'افحص',
    desc: 'يتأكد إن كلمتين فيهم نفس الحروف بترتيب مختلف.',
    kw: 'anagram جناس حروف',
    fields: [TXT('a', 'الكلمة الأولى', 'listen'), TXT('b', 'الكلمة التانية', 'silent')],
    run: function (v) {
      var norm = function (s) { return Array.from(String(s || '').toLowerCase().replace(/[\s\p{P}]/gu, '')).sort().join(''); };
      var A = norm(v.a), B = norm(v.b);
      if (!A || !B) return { error: 'اكتب الكلمتين.' };
      return { out: (A === B ? '✅ ' : '❌ ') + (A === B ? 'فيهم نفس الحروف بالظبط.' : 'الحروف مختلفة.') };
    },
    tests: [{ in: { a: 'listen', b: 'silent' }, has: '✅' }]
  });

  t({
    slug: 'word-length-distribution', cat: 'text', name: 'توزيع أطوال الكلمات', action: 'احسب',
    desc: 'يوزّع الكلمات حسب عدد حروفها ويطلع المتوسط.',
    kw: 'اطوال كلمات توزيع احصاء',
    fields: [TXT('text', 'النص', 'أنا بحب القهوة الصبح', 4)],
    run: function (v) {
      var words = String(v.text || '').match(/[\p{L}\p{N}]+/gu) || [];
      if (!words.length) return { error: 'مفيش كلمات.' };
      var m = {}, total = 0;
      words.forEach(function (w) { var n = Array.from(w).length; m[n] = (m[n] || 0) + 1; total += n; });
      var out = Object.keys(m).sort(function (a, b) { return a - b; }).map(function (n) { return n + ' حرف: ' + m[n] + ' كلمة'; });
      out.push('', 'المتوسط: ' + (Math.round(total / words.length * 10) / 10) + ' حرف');
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a bb ccc' }, has: '1 حرف: 1 كلمة' }]
  });

  t({
    slug: 'bidi-check', cat: 'text', name: 'فحص خلط الاتجاهات', action: 'افحص',
    desc: 'يكشف خلط العربي بالإنجليزي والأرقام اللي بيلخبط العرض.',
    kw: 'اتجاه rtl bidi خلط نصوص',
    fields: [TXT('text', 'النص', 'مرحبا hello 123 عالم', 4)],
    run: function (v) {
      var ls = lines(v.text), issues = [];
      ls.forEach(function (l, i) {
        var ar = /[\u0600-\u06FF]/.test(l), lat = /[A-Za-z]/.test(l);
        if (ar && lat) issues.push('سطر ' + (i + 1) + ': فيه عربي وإنجليزي مع بعض — استخدم علامات عزل أو لف النص بـdir="auto".');
        if (ar && /[0-9]/.test(l) && /[\u0600-\u06FF][0-9]|[0-9][\u0600-\u06FF]/.test(l)) issues.push('سطر ' + (i + 1) + ': رقم ملزوق بحرف عربي — ممكن يظهر في مكان غلط.');
      });
      return { out: issues.length ? 'فيه ' + issues.length + ' ملاحظة:\n' + issues.join('\n') : '✅ مفيش خلط مشكلة في الاتجاهات.' };
    },
    tests: [{ in: { text: 'مرحبا hello' }, has: 'عربي وإنجليزي' }]
  });

  t({
    slug: 'arabic-tatweel', cat: 'text', name: 'تطويل الحروف (كشيدة)', action: 'طوّل',
    desc: 'يضيف كشيدة بعد الحروف اللي بتوصل عشان يمد الكلمة.',
    kw: 'كشيدة تطويل عربي',
    fields: [TXT('text', 'النص', 'مرحبا'), NUM('times', 'عدد مرات الكشيدة', 2, 1, 10)],
    run: function (v) {
      var n = Math.max(1, Math.min(10, Number(v.times) || 2));
      var kashida = '\u0640'.repeat(n);
      var out = String(v.text || '').replace(/([\u0628-\u064A])(?=[\u0628-\u064A])/g, function (m) { return m + kashida; });
      return { out: out };
    },
    tests: [{ in: { text: 'مرحبا', times: 2 }, has: '\u0640' }]
  });

  t({
    slug: 'text-columns', cat: 'text', name: 'توزيع النص على أعمدة', action: 'وزّع',
    desc: 'يحط سطور النص في كذا عمود جنب بعض بمحاذاة.',
    kw: 'اعمدة نص توزيع columns',
    fields: [TXT('text', 'النص', 'a\nb\nc\nd', 6), NUM('cols', 'عدد الأعمدة', 2, 2, 6), NUM('width', 'عرض العمود', 20, 4, 100)],
    run: function (v) {
      var ls = lines(v.text).filter(function (l) { return l.trim(); });
      if (!ls.length) return { error: 'النص فاضي.' };
      var cols = Math.max(2, Math.min(6, Number(v.cols) || 2)), width = Math.max(4, Number(v.width) || 20);
      var per = Math.ceil(ls.length / cols), out = [];
      for (var r = 0; r < per; r++) {
        var row = [];
        for (var c = 0; c < cols; c++) {
          var val = ls[c * per + r] || '';
          row.push(val.length >= width ? val.slice(0, width - 1) + '…' : val + ' '.repeat(width - val.length));
        }
        out.push(row.join(' | ').trimEnd());
      }
      return { out: out.join('\n') };
    },
    tests: [{ in: { text: 'a\nb\nc\nd', cols: 2, width: 3 }, has: 'a' }]
  });

  t({
    slug: 'remove-repeated-words', cat: 'text', name: 'شيل الكلمات المكررة ورا بعض', action: 'شيل',
    desc: 'يشيل التكرار المتتالي للكلمة نفسها (زي «أنا أنا»).',
    kw: 'تكرار كلمات متتالي ازالة',
    fields: [TXT('text', 'النص', 'أنا أنا بحب بحب القهوة', 4), CHK('ci', 'تجاهل حالة الحروف', true)],
    run: function (v) {
      var prev = null;
      var out = String(v.text || '').split(/(\s+)/).filter(function (tok) {
        if (!tok.trim()) return true;
        var key = v.ci ? tok.toLowerCase() : tok;
        if (key === prev) return false;
        prev = key;
        return true;
      }).join('').replace(/[ \t]{2,}/g, ' ');
      return { out: out };
    },
    tests: [{ in: { text: 'a a b', ci: true }, out: 'a b' }]
  });

  /* ---------- بيانات ---------- */
  t({
    slug: 'csv-merge', cat: 'data', name: 'دمج ملفين CSV', action: 'ادمج',
    desc: 'يضم صفوف ملفين فوق بعض، بعناوين واحدة أو من غير عناوين.',
    kw: 'csv دمج ضم صفوف',
    fields: [TXT('a', 'الملف الأول', 'a,b\n1,2', 5), TXT('b', 'الملف التاني', 'a,b\n3,4', 5), CHK('header', 'فيه صف عناوين', true)],
    run: function (v) {
      var A = lines(v.a).filter(function (l) { return l.trim(); }), B = lines(v.b).filter(function (l) { return l.trim(); });
      if (!A.length) return { error: 'الملف الأول فاضي.' };
      var out = v.header ? [A[0]].concat(A.slice(1), B.slice(1)) : A.concat(B);
      return { out: out.join('\n'), msg: out.length + ' سطر' };
    },
    tests: [{ in: { a: 'h\n1', b: 'h\n2', header: true }, out: 'h\n1\n2' }]
  });

  t({
    slug: 'json-to-ndjson', cat: 'data', name: 'JSON ← NDJSON', action: 'حوّل',
    desc: 'يحوّل مصفوفة JSON لأسطر NDJSON (كائن في كل سطر).',
    kw: 'ndjson jsonl تحويل',
    fields: [TXT('text', 'JSON', '[{"a":1},{"a":2}]', 6)],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '[]'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      if (!Array.isArray(data)) return { error: 'لازم مصفوفة.' };
      return { out: data.map(function (x) { return JSON.stringify(x); }).join('\n'), msg: data.length + ' سطر' };
    },
    tests: [{ in: { text: '[{"a":1},{"a":2}]' }, out: '{"a":1}\n{"a":2}' }]
  });

  t({
    slug: 'ndjson-to-json', cat: 'data', name: 'NDJSON ← JSON', action: 'حوّل',
    desc: 'يحوّل أسطر NDJSON لمصفوفة JSON.',
    kw: 'ndjson jsonl مصفوفة تحويل',
    fields: [TXT('text', 'NDJSON', '{"a":1}\n{"a":2}', 6)],
    run: function (v) {
      var out = [], bad = 0;
      lines(v.text).forEach(function (l) {
        if (!l.trim()) return;
        try { out.push(JSON.parse(l)); } catch (e) { bad++; }
      });
      if (!out.length) return { error: 'مفيش سطر JSON صالح.' };
      return { out: JSON.stringify(out, null, 2), lang: 'json', msg: bad ? bad + ' سطر اتخطّى' : '' };
    },
    tests: [{ in: { text: '{"a":1}\n{"a":2}' }, has: '"a": 1' }]
  });

  t({
    slug: 'json-omit-keys', cat: 'data', name: 'حذف مفاتيح JSON', action: 'احذف',
    desc: 'يشيل مفاتيح محددة من كل عناصر الـJSON.',
    kw: 'json حذف مفاتيح omit',
    fields: [TXT('text', 'JSON', '[{"id":1,"password":"x","name":"a"}]', 6), TXT('keys', 'المفاتيح اللي تتشال', 'password')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || 'null'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      var keys = String(v.keys || '').split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean);
      (function walk(node) {
        if (Array.isArray(node)) { node.forEach(walk); return; }
        if (!node || typeof node !== 'object') return;
        keys.forEach(function (k) { delete node[k]; });
        Object.keys(node).forEach(function (k) { walk(node[k]); });
      })(data);
      return { out: JSON.stringify(data, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: '[{"a":1,"b":2}]', keys: 'b' }, out: '[\n  {\n    "a": 1\n  }\n]' }]
  });

  t({
    slug: 'json-sort-arrays', cat: 'data', name: 'ترتيب مصفوفات JSON', action: 'رتّب',
    desc: 'يرتّب كل مصفوفة قيم جوه الـJSON.',
    kw: 'json ترتيب مصفوفة sort',
    fields: [TXT('text', 'JSON', '{"tags":["ب","أ","ج"],"nums":[3,1,2]}', 6), SEL('dir', 'الاتجاه', [['asc', 'تصاعدي'], ['desc', 'تنازلي']], 'asc')],
    run: function (v) {
      var data;
      try { data = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; }
      (function walk(node) {
        if (Array.isArray(node)) {
          if (node.every(function (x) { return typeof x !== 'object' || x === null; })) {
            node.sort(function (a, b) { var c = String(a).localeCompare(String(b), 'ar', { numeric: true }); return v.dir === 'desc' ? -c : c; });
          }
          node.forEach(walk);
          return;
        }
        if (node && typeof node === 'object') Object.keys(node).forEach(function (k) { walk(node[k]); });
      })(data);
      return { out: JSON.stringify(data, null, 2), lang: 'json' };
    },
    tests: [{ in: { text: '{"n":[3,1,2]}', dir: 'asc' }, has: '"n": [\n    1,\n    2,\n    3\n  ]' }]
  });

  t({
    slug: 'csv-row-filter', cat: 'data', name: 'فلترة صفوف CSV', action: 'فلتر',
    desc: 'يسيب الصفوف اللي فيها كلمة معيّنة أو يستبعدها.',
    kw: 'csv فلتر بحث صفوف',
    fields: [TXT('text', 'CSV', 'الاسم,المدينة\nأسامة,القاهرة\nسارة,دبي', 6), TXT('q', 'الكلمة', 'القاهرة'), SEL('mode', 'النمط', [['keep', 'يسيب اللي فيها الكلمة'], ['drop', 'يشيل اللي فيها الكلمة']], 'keep')],
    run: function (v) {
      var rows = lines(v.text).filter(function (l) { return l.trim(); });
      if (rows.length < 2) return { error: 'محتاج عناوين وصف بيانات.' };
      var head = rows[0], body = rows.slice(1), q = String(v.q || '');
      var kept = body.filter(function (r) { var has = r.indexOf(q) > -1; return v.mode === 'keep' ? has : !has; });
      return { out: [head].concat(kept).join('\n'), msg: kept.length + ' صف من ' + body.length };
    },
    tests: [{ in: { text: 'h\na\nb', q: 'a', mode: 'keep' }, out: 'h\na' }]
  });

  /* ---------- حسابات ---------- */
  t({
    slug: 'salary-convert', cat: 'utilities',name: 'تحويل الراتب بين الفترات', action: 'حوّل',
    desc: 'يحوّل بين أجر الساعة واليوم والشهر والسنة.',
    kw: 'راتب اجر ساعة شهر سنة',
    fields: [NUM('amount', 'المبلغ', 100, 0, 1e9), SEL('from', 'الوحدة', [['hour', 'في الساعة'], ['day', 'في اليوم'], ['month', 'في الشهر'], ['year', 'في السنة']], 'hour'), NUM('hours', 'ساعات العمل في اليوم', 8, 1, 24), NUM('days', 'أيام العمل في الشهر', 22, 1, 31)],
    run: function (v) {
      var h = Number(v.hours) || 8, d = Number(v.days) || 22, amt = Number(v.amount) || 0;
      var perHour = v.from === 'hour' ? amt : v.from === 'day' ? amt / h : v.from === 'month' ? amt / (h * d) : amt / (h * d * 12);
      var f = function (x) { return Math.round(x).toLocaleString('en-US'); };
      return { out: 'في الساعة: ' + f(perHour) + '\nفي اليوم: ' + f(perHour * h) + '\nفي الشهر: ' + f(perHour * h * d) + '\nفي السنة: ' + f(perHour * h * d * 12) };
    },
    tests: [{ in: { amount: 100, from: 'hour', hours: 8, days: 22 }, has: 'في الشهر: 17,600' }]
  });

  t({
    slug: 'date-add-months', cat: 'utilities', name: 'إضافة شهور لتاريخ', action: 'احسب',
    desc: 'يزوّد أو ينقص شهور من تاريخ مع ضبط آخر الشهر.',
    kw: 'تاريخ شهور اضافة',
    fields: [TXT('date', 'التاريخ (YYYY-MM-DD)', '2026-01-31'), NUM('months', 'عدد الشهور (سالب للنقص)', 1, -240, 240)],
    run: function (v) {
      var m = String(v.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return { error: 'الصيغة لازم YYYY-MM-DD' };
      var y = +m[1], mo = +m[2] - 1 + (Number(v.months) || 0), day = +m[3];
      var last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
      var d = new Date(Date.UTC(y, mo, Math.min(day, last)));
      return { out: d.toISOString().slice(0, 10) };
    },
    tests: [{ in: { date: '2026-01-31', months: 1 }, out: '2026-02-28' }]
  });

  t({
    slug: 'duration-format', cat: 'utilities', name: 'تنسيق المدة الزمنية', action: 'نسّق',
    desc: 'يحوّل الثواني لصيغة مفهومة (ساعة ودقيقة وثانية).',
    kw: 'مدة ثواني دقايق ساعات تنسيق',
    fields: [NUM('sec', 'عدد الثواني', 3661, 0, 1e10)],
    run: function (v) {
      var s = Math.max(0, Math.floor(Number(v.sec) || 0));
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      var parts = [];
      if (d) parts.push(d + ' يوم');
      if (h) parts.push(h + ' ساعة');
      if (m) parts.push(m + ' دقيقة');
      if (s || !parts.length) parts.push(s + ' ثانية');
      return { out: parts.join(' و ') + '\n\n' + String(Math.floor(Number(v.sec) / 3600)).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') };
    },
    tests: [{ in: { sec: 3661 }, has: '1 ساعة و 1 دقيقة و 1 ثانية' }]
  });

  t({
    slug: 'recipe-scale', cat: 'utilities', name: 'تكبير مقادير وصفة', action: 'كبّر',
    desc: 'يضاعف أو يقسّم مقادير وصفة بعدد الأشخاص.',
    kw: 'وصفة مقادير تكبير تصغير',
    fields: [TXT('text', 'المقادير (سطر لكل مقدار)', '2 كوب دقيق\n1.5 ملعقة سكر\n3 بيضة', 6), NUM('from', 'الوصفة تكفي (أشخاص)', 4, 1, 200), NUM('to', 'عايزها تكفي (أشخاص)', 6, 1, 200)],
    run: function (v) {
      var k = (Number(v.to) || 1) / (Number(v.from) || 1);
      var out = lines(v.text).filter(function (l) { return l.trim(); }).map(function (l) {
        return l.replace(/(\d+(?:\.\d+)?)/, function (n) {
          var val = Number(n) * k;
          return String(Math.round(val * 100) / 100);
        });
      });
      return { out: out.join('\n'), msg: 'المعامل ×' + (Math.round(k * 100) / 100) };
    },
    tests: [{ in: { text: '2 كوب', from: 4, to: 8 }, out: '4 كوب' }]
  });

  t({
    slug: 'base32-decode', cat: 'developer', name: 'فك Base32', action: 'حوّل',
    desc: 'يفك ترميز Base32 (RFC 4648) لأي نص أو بايت.',
    kw: 'base32 فك ترميز',
    fields: [TXT('text', 'النص المشفّر', 'JBSWY3DP')],
    run: function (v) {
      var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', clean = String(v.text || '').toUpperCase().replace(/[=\s-]/g, '');
      var bits = 0, value = 0, out = [];
      for (var i = 0; i < clean.length; i++) {
        var idx = alphabet.indexOf(clean[i]);
        if (idx < 0) return { error: 'فيه حرف مش Base32: ' + clean[i] };
        value = (value << 5) | idx; bits += 5;
        if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
      }
      return { out: new TextDecoder().decode(new Uint8Array(out)) };
    },
    tests: [{ in: { text: 'JBSWY3DP' }, out: 'Hello' }]
  });

  t({
    slug: 'bmi-range', cat: 'utilities', name: 'نطاق الوزن الصحي', action: 'احسب',
    desc: 'يطلع نطاق الوزن الصحي لطولك حسب مؤشر كتلة الجسم.',
    kw: 'وزن صحي طول bmi نطاق',
    fields: [NUM('cm', 'الطول (سم)', 175, 100, 250)],
    run: function (v) {
      var m = (Number(v.cm) || 0) / 100;
      if (!m) return { error: 'اكتب الطول.' };
      var lo = 18.5 * m * m, hi = 24.9 * m * m;
      var r = function (x) { return Math.round(x * 10) / 10; };
      return { out: 'الوزن الصحي: ' + r(lo) + ' – ' + r(hi) + ' كجم\n\nنقص وزن: أقل من ' + r(lo) + ' كجم\nزيادة: أكتر من ' + r(hi) + ' كجم' };
    },
    tests: [{ in: { cm: 175 }, has: '56.7' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch7.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
