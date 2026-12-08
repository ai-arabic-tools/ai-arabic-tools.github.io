/* وحدة مشتركة (كانونيكال) لرسم النص العربي على الكانفس — tools/library/lib/arabic-text.js
   الخط مضمّن مع الموقع في vendor/fonts. متاحة عالميًا كـ window.LibArabic. */
(function (g) {
/* وحدة مشتركة لرسم النص العربي على الكانفس.
   الخط مضمّن مع الموقع (vendor/fonts) عشان العربي يظهر صح على أي جهاز،
   مش معتمدين على خطوط جهاز المستخدم. */

var AR_FONT_URL = '../../vendor/fonts/noto-naskh-arabic-arabic-400-normal.woff2';
var AR_STACK = 'LibArabic, "Noto Naskh Arabic", Tahoma, Arial, sans-serif';

var AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

var arFontPromise = null;

function hasArabic(text) {
  return AR_RE.test(String(text || ''));
}

function textDirection(text) {
  return hasArabic(text) ? 'rtl' : 'ltr';
}

/* يحمّل الخط مرة واحدة وينتظر document.fonts.ready قبل أي رسم */
function loadArabicFont() {
  if (arFontPromise) return arFontPromise;
  if (typeof document === 'undefined' || !document.fonts || typeof FontFace === 'undefined') {
    return Promise.resolve(false);
  }
  try {
    var ff = new FontFace('LibArabic', 'url(' + AR_FONT_URL + ')', { weight: '400', style: 'normal' });
    arFontPromise = ff
      .load()
      .then(function (f) {
        document.fonts.add(f);
        return document.fonts.ready.then(function () { return true; });
      })
      .catch(function () { return false; });
  } catch (e) {
    arFontPromise = Promise.resolve(false);
  }
  return arFontPromise;
}

/* يرسم نص عربي/لاتيني مرة واحدة، باتجاه تلقائي وخط مضمّن */
function drawArabicText(ctx, text, opts) {
  opts = opts || {};
  var size = opts.size || 24;
  var weight = opts.bold ? '700' : '400';
  var rtl = hasArabic(text);
  ctx.save();
  ctx.font = weight + ' ' + size + 'px ' + AR_STACK;
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = opts.align || (rtl ? 'right' : 'left');
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.color || '#000000';
  if (opts.opacity != null) ctx.globalAlpha = opts.opacity;
  var x = opts.x == null ? (rtl ? ctx.canvas.width - 5 : 5) : opts.x;
  var y = opts.y == null ? ctx.canvas.height / 2 : opts.y;
  ctx.fillText(String(text || ''), x, y);
  ctx.restore();
  return true;
}

/* يحوّل نص عربي لصورة PNG جاهزة للـembed في PDF */
function textPng(text, size, color) {
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('رسم النص العربي محتاج متصفح.'));
  }
  var txt = String(text || '');
  return loadArabicFont().then(() => {
    var c = document.createElement('canvas');
    var ctx = c.getContext('2d');
    ctx.font = '400 ' + size + 'px ' + AR_STACK;
    var w = Math.ceil(ctx.measureText(txt).width) + 14;
    var h = Math.ceil(size * 1.9);
    c.width = Math.max(4, w);
    c.height = Math.max(4, h);
    ctx = c.getContext('2d');
    drawArabicText(ctx, txt, { size: size, color: color || '#000000' });
    return new Promise(function (res, rej) {
      c.toBlob(function (b) {
        if (!b) { rej(new Error('مش قادر أرسم النص.')); return; }
        b.arrayBuffer().then(function (buf) { res({ bytes: new Uint8Array(buf), w: c.width, h: c.height }); }, rej);
      }, 'image/png');
    });
  });
}

  g.LibArabic = { loadArabicFont: loadArabicFont, drawArabicText: drawArabicText, textPng: textPng, hasArabic: hasArabic, textDirection: textDirection, AR_STACK: AR_STACK, AR_FONT_URL: AR_FONT_URL };
})(typeof window !== 'undefined' ? window : this);
