/* أدوات نصوص إضافية — كل الحساب جوه المتصفح */
(function (g) {
  var T = [];
  function t(o) { T.push(o); }
  var TA = function (k, label, ph, val) { return { k: k, type: 'textarea', label: label, placeholder: ph || '', value: val || '', mono: true, rows: 8 }; };

  t({
    slug: 'strip-html-tags', cat: 'text', name: 'شيل وسوم HTML', action: 'نظّف',
    desc: 'يطلّع النص الصافي من أي HTML، مع خيار سيب أسطر الفقرات.',
    kw: 'html نصوص وسوم strip',
    fields: [TA('input', 'HTML', '<p>مرحبا <b>بالعالم</b></p>'), { k: 'breaks', type: 'checkbox', label: 'خلّي أسطر الفقرات', value: true }],
    run: function (v) {
      var s = String(v.input)
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, v.breaks ? '\n' : ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      s = s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      return { out: s, msg: s ? 'النص الصافي جاهز.' : 'مفيش نص في المدخل.' };
    },
    tests: [{ in: { input: '<p>مرحبا <b>بالعالم</b></p>', breaks: true }, out: 'مرحبا بالعالم' }]
  });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/text-extra.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
