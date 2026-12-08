/* دفعة ٣٠: أداتين لإكمال ٨٠٥ بعد تنضيف المكرر */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'stairs-steps', cat: 'utilities', name: 'حساب درجات السلم', action: 'احسب', desc: 'يحسب عدد الدرجات وارتفاع القائمة وعمق النائمة لسلم بارتفاع معيّن.', kw: 'سلم درج درجات قائمة نائمة',
    fields: [N('height', 'ارتفاع الدور (سم)', 300, 50, 1000), N('riser', 'ارتفاع القائمة المطلوب (سم)', 17, 10, 25), N('tread', 'عمق النائمة (سم)', 28, 20, 40)],
    run: function (v) { var h = Number(v.height) || 0, r = Number(v.riser) || 17; var steps = Math.round(h / r); if (!steps) return { error: 'راجع الارتفاع.' }; var real = h / steps; var run = (steps - 1) * (Number(v.tread) || 28); return { out: 'عدد الدرجات: ' + steps + '\nارتفاع القائمة الفعلي: ' + rd(real, 1) + ' سم\nعمق النائمة: ' + v.tread + ' سم\nطول السلم الأفقي: ' + rd(run / 100, 2) + ' م\n\nقاعدة الراحة: ' + rd(2 * real + Number(v.tread)) + ' سم (المثالي ٦٣–٦٥)' }; },
    tests: [{ in: { height: 300, riser: 17, tread: 28 }, has: 'عدد الدرجات: 18' }] });
  t({ slug: 'water-tank-fill', cat: 'utilities', name: 'وقت ملء التانك', action: 'احسب', desc: 'يحسب وقت ملء تانك من سعته ومعدل ضخ المضخة.', kw: 'تانك ملء وقت مضخة لتر',
    fields: [N('liters', 'سعة التانك (لتر)', 1000, 1, 1000000), N('flow', 'معدل الضخ (لتر/دقيقة)', 30, 0.1, 100000), N('current', 'الموجود حاليًا (لتر)', 0, 0, 1000000)],
    run: function (v) { var need = (Number(v.liters) || 0) - (Number(v.current) || 0); if (need <= 0) return { out: '✅ التانك مليان خلاص.' }; var mins = need / (Number(v.flow) || 1); return { out: 'محتاج: ' + rd(need) + ' لتر\nالوقت: ' + rd(mins) + ' دقيقة\n= ' + Math.floor(mins / 60) + ' س ' + Math.round(mins % 60) + ' د' }; },
    tests: [{ in: { liters: 600, flow: 30, current: 0 }, has: 'الوقت: 20 دقيقة' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch30.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
