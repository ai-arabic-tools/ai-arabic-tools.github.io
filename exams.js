(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function say(el, msg, ok) { el.textContent = msg; el.classList.toggle('okmsg', !!ok); }
  function fmt(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' ميجا' : Math.max(1, Math.round(n / 1024)) + ' كيلو'; }
  function save(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res;
      s.onerror = function () { rej(new Error('مش قادر أحمّل المكتبة')); };
      document.head.appendChild(s);
    });
  }
  function copyText(txt, el) {
    if (!txt) return;
    var done = function () { say(el, 'اتنسخ.', true); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
    else done();
  }

  /* ---------- ١ مصلّح النص ---------- */
  var fxIn = $('fx-in'), fxOut = $('fx-out'), fxStat = $('fx-stat');
  var AR = /[\u0600-\u06FF]/;
  function isMirrored(line) {
    var t = line.trim();
    if (!AR.test(t)) return false;
    if (/^[\.،؛:\]»]/.test(t)) return true;
    var words = t.split(/\s+/).filter(function (w) { return AR.test(w); });
    if (!words.length) return false;
    var odd = 0;
    for (var i = 0; i < words.length; i++) { if (/^[\u0629\u0649\u0640]/.test(words[i])) odd++; }
    return odd / words.length >= 0.3;
  }
  function reverseLine(s) {
    var chars = Array.from(s), out = [];
    for (var i = chars.length - 1; i >= 0; i--) {
      var c = chars[i];
      if (/[\u064B-\u0652\u0670]/.test(c)) continue;
      out.push(c);
    }
    var t = out.join('');
    t = t.replace(/\(/g, '\u0000').replace(/\)/g, '(').replace(/\u0000/g, ')');
    t = t.replace(/\[/g, '\u0001').replace(/\]/g, '[').replace(/\u0001/g, ']');
    t = t.replace(/»/g, '\u0003').replace(/«/g, '»').replace(/\u0003/g, '«');
    return t;
  }
  function joinBroken(s) {
    return s.replace(/(?:[\u0621-\u064A] ){2,}[\u0621-\u064A]/g, function (m) { return m.replace(/ /g, ''); });
  }
  function fixParens(s) {
    return s.replace(/\)([^()\n]{1,80})\(/g, '($1)').replace(/\]\s*([^\[\]\n]{1,80})\s*\[/g, '[$1]').replace(/»([^»«\n]{1,80})«/g, '«$1»');
  }
  function fxRun() {
    var t = fxIn.value;
    if (!t.trim()) { say(fxStat, 'الصق نص الأول.'); return; }
    var lines = t.split('\n'), flipped = 0;
    if ($('fx-rev').checked) lines = lines.map(function (l) { if (isMirrored(l)) { flipped++; return reverseLine(l); } return l; });
    var s = lines.join('\n');
    if ($('fx-join').checked) s = joinBroken(s);
    if ($('fx-paren').checked) s = fixParens(s);
    s = s.replace(/\u0640+/g, '').replace(/[ \t\u00A0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n');
    fxOut.value = s;
    say(fxStat, 'اتصلّح ' + flipped + ' سطر مقلوب. الحروف: ' + t.replace(/\s+/g, '').length + ' ← ' + s.replace(/\s+/g, '').length + '.', true);
  }
  $('fx-go').addEventListener('click', fxRun);
  $('fx-copy').addEventListener('click', function () { copyText(fxOut.value, fxStat); });
  $('fx-dl').addEventListener('click', function () { save('fixed-text.txt', new Blob([fxOut.value], { type: 'text/plain;charset=utf-8' })); });

  /* ---------- ٢ OCR ---------- */
  var OCR_DIR = '/vendor/ocr/', ocrFile = null, ocrWorker = null, ocrWorkerLang = null, ocrLib = false;
  var ocrOut = $('ocr-out'), ocrStat = $('ocr-stat'), ocrGo = $('ocr-go');
  $('ocr-file').addEventListener('change', function (e) {
    ocrFile = e.target.files && e.target.files[0] || null;
    ocrGo.disabled = !ocrFile;
    if (ocrFile) say(ocrStat, 'الصورة جاهزة: ' + ocrFile.name + ' (' + fmt(ocrFile.size) + '). اضغط «اقرأ الصورة».');
  });
  function ocrWorkerFor(lang) {
    if (ocrWorker && ocrWorkerLang === lang) return Promise.resolve(ocrWorker);
    var kill = ocrWorker ? ocrWorker.terminate().catch(function () {}) : Promise.resolve();
    return kill.then(function () {
      ocrWorker = null;
      say(ocrStat, 'بنجهّز محرك القراءة…');
      return Tesseract.createWorker(lang, 1, {
        workerPath: OCR_DIR + 'worker.min.js', corePath: OCR_DIR, langPath: OCR_DIR + 'lang', workerBlobURL: false,
        logger: function (m) {
          if (m.status === 'loading tesseract core') say(ocrStat, 'بنحمّل المحرك…');
          else if (m.status === 'loading language traineddata') say(ocrStat, 'بنحمّل بيانات اللغة…');
          else if (m.status === 'recognizing text') say(ocrStat, 'بنقرا الصورة… ' + Math.round((m.progress || 0) * 100) + '%');
        }
      }).then(function (w) { ocrWorker = w; ocrWorkerLang = lang; return w; });
    });
  }
  ocrGo.addEventListener('click', function () {
    if (!ocrFile) return;
    ocrGo.disabled = true;
    var p = ocrLib ? Promise.resolve() : loadScript(OCR_DIR + 'tesseract.min.js').then(function () { ocrLib = true; });
    p.then(function () { return ocrWorkerFor($('ocr-lang').value); })
      .then(function (w) { say(ocrStat, 'بنقرا الصورة…'); return w.recognize(ocrFile); })
      .then(function (r) {
        var text = (r && r.data && r.data.text) ? r.data.text : '';
        text = text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        ocrOut.value = text;
        say(ocrStat, text ? 'تم. ' + text.replace(/\s+/g, ' ').split(' ').length + ' كلمة.' : 'مفيش نص واضح في الصورة.', !!text);
      })
      .catch(function (e) { say(ocrStat, 'حصلت مشكلة: ' + e.message + '. جرّب صورة أوضح.'); })
      .then(function () { ocrGo.disabled = false; });
  });
  $('ocr-copy').addEventListener('click', function () { copyText(ocrOut.value, ocrStat); });

  /* ---------- ٣ تفريغ ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var stOut = $('st-out'), stStat = $('st-stat'), stGo = $('st-go'), stStop = $('st-stop'), rec = null, base = '';
  if (!SR) { stGo.disabled = true; say(stStat, 'المتصفح ده مش بيدعم التفريغ. استخدم Chrome أو Edge، أو صفحة الأداة الكاملة.'); }
  else {
    stGo.addEventListener('click', function () {
      if (rec) return;
      rec = new SR(); rec.lang = 'ar-EG'; rec.continuous = true; rec.interimResults = true;
      base = stOut.value ? stOut.value.replace(/\s+$/, '') + ' ' : '';
      rec.onresult = function (ev) {
        var fin = '', mid = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) fin += r[0].transcript + ' '; else mid += r[0].transcript;
        }
        if (fin) base += fin;
        stOut.value = (base + mid).replace(/[ \t]+/g, ' ');
        say(stStat, mid ? 'بيسمع…' : 'بيكتب…', true);
      };
      rec.onerror = function (ev) { say(stStat, ev.error === 'not-allowed' ? 'الميكروفون مقفول. افتح الإذن من المتصفح.' : 'وقف التفريغ: ' + ev.error); };
      rec.onend = function () { rec = null; stGo.disabled = false; stStop.disabled = true; say(stStat, 'وقف التفريغ. النص محفوظ تحت.', true); };
      try { rec.start(); stGo.disabled = true; stStop.disabled = false; say(stStat, 'بدأنا. اتكلم عادي.', true); }
      catch (e) { rec = null; say(stStat, 'مش قادر أبدأ التسجيل: ' + e.message); }
    });
    stStop.addEventListener('click', function () { if (rec) { try { rec.stop(); } catch (e) {} } });
  }
  $('st-copy').addEventListener('click', function () { copyText(stOut.value, stStat); });
  $('st-dl').addEventListener('click', function () { save('lecture.txt', new Blob([stOut.value], { type: 'text/plain;charset=utf-8' })); });

  /* ---------- ٥ دمج PDF ---------- */
  var mgFiles = [], mgGo = $('mg-go'), mgList = $('mg-list'), mgStat = $('mg-stat'), PDFLibReady = false;
  $('mg-file').addEventListener('change', function (e) {
    mgFiles = Array.prototype.slice.call(e.target.files || []);
    mgList.innerHTML = '';
    mgFiles.forEach(function (f) {
      var li = document.createElement('li');
      li.textContent = f.name + ' — ' + fmt(f.size);
      mgList.appendChild(li);
    });
    mgGo.disabled = mgFiles.length < 2;
    say(mgStat, mgFiles.length < 2 ? 'اختار ملفين على الأقل.' : mgFiles.length + ' ملفات بالترتيب فوق. اضغط «ادمج».');
  });
  mgGo.addEventListener('click', function () {
    if (mgFiles.length < 2) return;
    mgGo.disabled = true;
    var p = PDFLibReady ? Promise.resolve() : loadScript('/vendor/pdf-lib.min.js').then(function () { PDFLibReady = true; });
    p.then(function () { say(mgStat, 'بندمج…'); return PDFLib.PDFDocument.create(); })
      .then(function (out) {
        return mgFiles.reduce(function (chain, f) {
          return chain.then(function () {
            return f.arrayBuffer().then(function (buf) { return PDFLib.PDFDocument.load(buf, { ignoreEncryption: true }); })
              .then(function (doc) { return out.copyPages(doc, doc.getPageIndices()); })
              .then(function (pages) { pages.forEach(function (pg) { out.addPage(pg); }); });
          });
        }, Promise.resolve()).then(function () { return out.save(); });
      })
      .then(function (bytes) {
        save('merged.pdf', new Blob([bytes], { type: 'application/pdf' }));
        say(mgStat, 'تم: ' + mgFiles.length + ' ملفات في ملف واحد (' + fmt(bytes.length) + ').', true);
      })
      .catch(function (e) { say(mgStat, 'مش قادر أدمج: ' + e.message + '. لو الملف محمي بكلمة سر شيلها الأول.'); })
      .then(function () { mgGo.disabled = false; });
  });

  /* ---------- ٦ ضغط صورة ---------- */
  var cpFile = null, cpOutBlob = null, cpPrev = $('cp-prev'), cpDl = $('cp-dl'), cpStat = $('cp-stat'), cpGo = $('cp-go'), cpQ = $('cp-q');
  cpQ.addEventListener('input', function () { $('cp-qv').textContent = cpQ.value + '%'; });
  $('cp-file').addEventListener('change', function (e) {
    cpFile = e.target.files && e.target.files[0] || null;
    cpGo.disabled = !cpFile;
    cpDl.hidden = true; cpPrev.hidden = true;
    if (cpFile) say(cpStat, 'الصورة: ' + cpFile.name + ' (' + fmt(cpFile.size) + ').');
  });
  cpGo.addEventListener('click', function () {
    if (!cpFile) return;
    cpGo.disabled = true;
    say(cpStat, 'بضغط…');
    var img = new Image();
    img.onload = function () {
      var maxW = 2400, w = img.naturalWidth, h = img.naturalHeight;
      if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      c.toBlob(function (b) {
        if (!b) { say(cpStat, 'مش قادر أضغط الصورة دي.'); cpGo.disabled = false; return; }
        cpOutBlob = b;
        cpPrev.src = URL.createObjectURL(b); cpPrev.hidden = false;
        cpDl.hidden = false; cpDl.setAttribute('download', 'compressed-' + (cpFile.name || 'image') + '.jpg');
        var pct = Math.round((1 - b.size / cpFile.size) * 100);
        say(cpStat, 'قبل: ' + fmt(cpFile.size) + ' · بعد: ' + fmt(b.size) + ' (' + (pct > 0 ? 'أصغر ' + pct + '%' : 'مفيش توفير، جرّب جودة أقل') + ') · ' + w + '×' + h + ' بكسل', pct > 0);
        cpGo.disabled = false;
      }, 'image/jpeg', +cpQ.value / 100);
    };
    img.onerror = function () { say(cpStat, 'الملف ده مش صورة مقروءة.'); cpGo.disabled = false; };
    img.src = URL.createObjectURL(cpFile);
  });
  cpDl.addEventListener('click', function (e) {
    if (!cpOutBlob) { e.preventDefault(); return; }
    e.preventDefault(); save('compressed.jpg', cpOutBlob);
  });
})();
