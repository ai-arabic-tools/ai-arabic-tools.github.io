/* دفعة ٢٣: ١٢ أداة */
(function (g) {
  var T = [], t = function (o) { T.push(o); };
  var F = function (k, l, v) { return { k: k, type: 'text', label: l, value: v || '' }; };
  var A = function (k, l, v, r) { return { k: k, type: 'textarea', label: l, value: v || '', rows: r || 5 }; };
  var N = function (k, l, v, a, b) { return { k: k, type: 'number', label: l, value: v, min: a, max: b }; };
  var L = function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n'); };
  var R = function (s) { return L(s).filter(function (x) { return x.trim(); }).map(function (x) { return x.split(','); }); };
  var rd = function (x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; };

  t({ slug: 'arabic-digits-normalize', cat: 'text',name: 'أرقام هندية ← لاتينية', action: 'حوّل', desc: 'يحوّل الأرقام العربية الهندية (٠١٢) لأرقام لاتينية والعكس.', kw: 'ارقام عربية تحويل هندية',
    fields: [A('text', 'النص', 'السعر ١٥٠ جنيه', 4), F('dir', 'الاتجاه', 'toLatin')],
    run: function (v) { var ar = '٠١٢٣٤٥٦٧٨٩', la = '0123456789', out = String(v.text || '').split('').map(function (c) { var i = ar.indexOf(c); if (v.dir === 'toArabic') { var j = la.indexOf(c); return j >= 0 ? ar[j] : c; } return i >= 0 ? la[i] : c; }).join(''); return { out: out }; },
    tests: [{ in: { text: '١٥٠', dir: 'toLatin' }, out: '150' }] });
  t({ slug: 'normalize-ellipsis', cat: 'text', name: 'توحيد النقط', action: 'وحّد', desc: 'يوحّد النقط المتتالية والشرطات الطويلة لعلامات موحدة.', kw: 'نقط شرطة توحيد نص',
    fields: [A('text', 'النص', 'انتظر... وبعدين -- خلاص', 4)],
    run: function (v) { return { out: String(v.text || '').replace(/\.{3,}/g, '…').replace(/-{2,}/g, '—').replace(/\s+/g, ' ').trim() }; },
    tests: [{ in: { text: 'a... b' }, out: 'a… b' }] });
  t({ slug: 'strip-trailing-punct', cat: 'text', name: 'شيل ترقيم آخر السطر', action: 'شيل', desc: 'يشيل علامات الترقيم من آخر كل سطر.', kw: 'ترقيم اخر سطر حذف',
    fields: [A('text', 'السطور', 'أول،\nتاني.', 5)],
    run: function (v) { return { out: L(v.text).map(function (l) { return l.replace(/[,.;:!?،؛؟]+$/, ''); }).join('\n') }; },
    tests: [{ in: { text: 'a.' }, out: 'a' }] });
  t({ slug: 'json-to-html-dl', cat: 'data', name: 'JSON ← قائمة تعريف', action: 'حوّل', desc: 'يحوّل كائن JSON لقائمة تعريف HTML (dl/dt/dd).', kw: 'json html dl تعريف تحويل',
    fields: [A('text', 'JSON', '{"الاسم":"أسامة","المدينة":"القاهرة"}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'محتاج كائن JSON.' }; var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }; var out = ['<dl>']; Object.keys(d).forEach(function (k) { out.push('  <dt>' + esc(k) + '</dt>'); out.push('  <dd>' + esc(typeof d[k] === 'object' ? JSON.stringify(d[k]) : d[k]) + '</dd>'); }); out.push('</dl>'); return { out: out.join('\n'), lang: 'html' }; },
    tests: [{ in: { text: '{"a":"b"}' }, has: '<dt>a</dt>' }] });
  t({ slug: 'csv-to-json-arrays', cat: 'data', name: 'CSV ← مصفوفات', action: 'حوّل', desc: 'يحوّل CSV لمصفوفة JSON من مصفوفات (من غير مفاتيح).', kw: 'csv json مصفوفات تحويل',
    fields: [A('text', 'CSV', 'a,b\n1,2', 6)],
    run: function (v) { var r = R(v.text); if (!r.length) return { error: 'مفيش بيانات.' }; return { out: JSON.stringify(r), msg: r.length + ' صف (مع العناوين)' }; },
    tests: [{ in: { text: 'a,b\n1,2' }, out: '[["a","b"],["1","2"]]' }] });
  t({ slug: 'json-depth', cat: 'data', name: 'عمق JSON', action: 'احسب', desc: 'يحسب أقصى عمق تداخل في JSON.', kw: 'json عمق تداخل nested',
    fields: [A('text', 'JSON', '{"a":{"b":{"c":1}}}', 6)],
    run: function (v) { var d; try { d = JSON.parse(v.text || '{}'); } catch (e) { return { error: 'JSON مش صالح: ' + e.message }; } var depth = function (n) { if (Array.isArray(n)) return 1 + Math.max.apply(null, [0].concat(n.map(depth))); if (n && typeof n === 'object') { var ks = Object.keys(n); return 1 + Math.max.apply(null, [0].concat(ks.map(function (k) { return depth(n[k]); }))); } return 0; }; return { out: 'أقصى عمق: ' + depth(d) + ' مستوى' }; },
    tests: [{ in: { text: '{"a":{"b":1}}' }, has: 'أقصى عمق: 2' }] });
  t({ slug: 'pace-convert', cat: 'utilities', name: 'تحويل الإيقاع والسرعة', action: 'حوّل', desc: 'يحوّل بين دقايق/كم وكم/ساعة.', kw: 'ايقاع سرعة جري تحويل',
    fields: [N('val', 'القيمة', 6, 0.1, 1000), F('unit', 'الوحدة', 'minKm')],
    run: function (v) { var val = Number(v.val) || 0; var kmh = v.unit === 'kmh' ? val : (val > 0 ? 60 / val : 0); var minKm = kmh > 0 ? 60 / kmh : 0; var mm = Math.floor(minKm), ss = Math.round((minKm - mm) * 60); return { out: 'كم/ساعة: ' + rd(kmh, 2) + '\nالإيقاع: ' + mm + ':' + ('0' + ss).slice(-2) + ' لكل كم\nالميل: ' + rd(minKm * 1.60934, 2) + ' دقيقة' }; },
    tests: [{ in: { val: 6, unit: 'minKm' }, has: 'كم/ساعة: 10' }] });
  t({ slug: 'discount-from-prices', cat: 'utilities', name: 'نسبة الخصم من سعرين', action: 'احسب', desc: 'يحسب نسبة الخصم من السعر الأصلي وسعر البيع.', kw: 'خصم نسبة سعر اصلي',
    fields: [N('old', 'السعر الأصلي', 500, 0, 100000000), N('now', 'السعر الحالي', 350, 0, 100000000)],
    run: function (v) { var o = Number(v.old) || 0, n = Number(v.now) || 0; if (!o) return { error: 'السعر الأصلي لازم أكبر من صفر.' }; return { out: 'الخصم: ' + rd(o - n) + '\nالنسبة: ' + rd((o - n) / o * 100) + '%\n\n' + (n > o ? '⚠️ السعر الحالي أعلى من الأصلي!' : '') }; },
    tests: [{ in: { old: 500, now: 350 }, has: 'النسبة: 30%' }] });
  t({ slug: 'markup-from-margin', cat: 'utilities',name: 'حساب السعر من الهامش', action: 'احسب', desc: 'يحسب سعر البيع من التكلفة ونسبة الهامش المطلوبة.', kw: 'تسعير هامش سعر تكلفة',
    fields: [N('cost', 'التكلفة', 100, 0, 100000000), N('margin', 'الهامش المطلوب %', 30, 0, 95)],
    run: function (v) { var c = Number(v.cost) || 0, m = (Number(v.margin) || 0) / 100; if (m >= 1) return { error: 'الهامش لازم أقل من ١٠٠٪.' }; var price = c / (1 - m); return { out: 'سعر البيع: ' + rd(price) + '\nالربح: ' + rd(price - c) + '\nالزيادة على التكلفة: ' + rd((price - c) / (c || 1) * 100) + '%' }; },
    tests: [{ in: { cost: 100, margin: 30 }, has: 'سعر البيع: 142.86' }] });
  t({ slug: 'savings-months', cat: 'utilities', name: 'مدة الوصول للهدف', action: 'احسب', desc: 'يحسب كام شهر محتاج للوصول لمبلغ توفير.', kw: 'توفير مدة هدف شهور',
    fields: [N('goal', 'الهدف', 100000, 0, 100000000), N('have', 'المتوفّر', 20000, 0, 100000000), N('monthly', 'بتوفّر شهريًا', 4000, 1, 10000000)],
    run: function (v) { var need = (Number(v.goal) || 0) - (Number(v.have) || 0); if (need <= 0) return { out: '✅ الهدف اتحقق خلاص.' }; var months = need / (Number(v.monthly) || 1); return { out: 'المدة: ' + Math.ceil(months) + ' شهر\n= ' + rd(months / 12, 1) + ' سنة\n\nالباقي: ' + need }; },
    tests: [{ in: { goal: 60000, have: 20000, monthly: 4000 }, has: 'المدة: 10 شهر' }] });
  t({ slug: 'html-details-faq', cat: 'developer', name: 'أسئلة قابلة للفتح', action: 'ولّد', desc: 'يولّد أكورديون أسئلة شائعة بـdetails/summary من غير JS.', kw: 'html faq details accordion اسئلة',
    fields: [A('text', 'الأسئلة (سؤال=إجابة، سطر لكل واحد)', 'إيه ده؟=أداة بتعمل حاجة\nبفلوس؟=لأ', 6)],
    run: function (v) { var out = ['<div class="faq">']; L(v.text).filter(function (x) { return x.trim(); }).forEach(function (l, i) { var p = l.split('='); out.push('  <details' + (i === 0 ? ' open' : '') + '>'); out.push('    <summary>' + (p[0] || '').trim() + '</summary>'); out.push('    <p>' + (p.slice(1).join('=') || '').trim() + '</p>'); out.push('  </details>'); }); out.push('</div>'); return { out: out.join('\n'), lang: 'html' }; },
    tests: [{ in: { text: 'س=ج' }, has: '<summary>س</summary>' }] });
  t({ slug: 'css-scrollbar-style', cat: 'developer', name: 'تنسيق شريط التمرير', action: 'ولّد', desc: 'يولّد كود CSS لتنسيق شريط التمرير.', kw: 'css scrollbar شريط تمرير تنسيق',
    fields: [F('width', 'العرض', '10px'), F('thumb', 'لون المقبض', '#c6f24e'), F('track', 'لون المسار', 'rgba(255,255,255,.08)')],
    run: function (v) { return { out: '* {\n  scrollbar-width: thin;\n  scrollbar-color: ' + (v.thumb || '#c6f24e') + ' ' + (v.track || 'transparent') + ';\n}\n\n::-webkit-scrollbar {\n  width: ' + (v.width || '10px') + ';\n  height: ' + (v.width || '10px') + ';\n}\n\n::-webkit-scrollbar-thumb {\n  background: ' + (v.thumb || '#c6f24e') + ';\n  border-radius: 999px;\n}\n\n::-webkit-scrollbar-track {\n  background: ' + (v.track || 'transparent') + ';\n}', lang: 'css' }; },
    tests: [{ in: { width: '8px', thumb: '#fff', track: '#000' }, has: '::-webkit-scrollbar-thumb' }] });

  (g.LIB_REG = g.LIB_REG || []).push.apply(g.LIB_REG, T);
  (g.LIB_FILES = g.LIB_FILES || {})['engines/batch23.js'] = T;
})(typeof self !== 'undefined' ? self : globalThis);
