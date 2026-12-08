/* واجهة الورشة لرسم النص العربي — بتفوّض للوحدة الكانونيكال tools/library/lib/arabic-text.js (window.LibArabic).
   مفيش خط ولا دالة رسم تانية هنا: الخط والاتجاه والرسم كلهم من LibArabic. الإضافة الوحيدة هنا: حدّ (stroke) وأرقام هندية اختيارية. */
(function (root) {
  'use strict';
  var L = root.LibArabic;
  if (!L) { throw new Error('وحدة النص العربي (library/lib/arabic-text.js) مش متحمّلة.'); }
  var FAMILY = 'LibArabic';
  function detectDir(t) { return L.textDirection(t); }
  function ensureFonts(sample, ms) {
    var t = new Promise(function (r) { setTimeout(r, ms || 3000); });
    return Promise.race([L.loadArabicFont(), t]);
  }
  /* opts: x, y, size, bold, color, align, baseline ('top' default), stroke(px), strokeColor, digits ('ar') */
  function drawArabicText(ctx, text, o) {
    o = o || {};
    var s = String(text == null ? '' : text);
    if (o.digits === 'ar') s = s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
    var size = o.size || 24, rtl = L.hasArabic(s);
    var align = o.align || 'center';
    var y = (o.y || 0) + (o.baseline === 'middle' ? 0 : size * 0.5);
    if (o.stroke > 0) {
      ctx.save();
      ctx.font = (o.bold ? '700 ' : '400 ') + size + 'px ' + L.AR_STACK;
      ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = align; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.lineWidth = o.stroke;
      ctx.strokeStyle = o.strokeColor || 'rgba(0,0,0,.82)';
      ctx.strokeText(s, o.x || 0, y);
      ctx.restore();
    }
    L.drawArabicText(ctx, s, { x: o.x || 0, y: y, size: size, bold: o.bold || (o.weight >= 600), color: o.color || '#fff', align: align });
    return rtl ? 'rtl' : 'ltr';
  }
  root.WBText = { FAMILY: FAMILY, detectDir: detectDir, ensureFonts: ensureFonts, drawArabicText: drawArabicText };
})(typeof window !== 'undefined' ? window : this);
