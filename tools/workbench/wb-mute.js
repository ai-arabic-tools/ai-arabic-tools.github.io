/* ==========================================================================
   كتم صوت الفيديو — شيل مسار الصوت من MP4/MOV جوه المتصفح.
   مفيش رفع لأي سيرفر ومفيش مكتبات خارجية: كل الشغل على الحاوية نفسها.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var drop = $('wbDrop'), video = $('wbPreview'), emptyEl = $('wbEmpty');
  var file = null, srcUrl = null, outUrl = null, outBlob = null, outName = '';

  function fmtSize(b) {
    if (!b && b !== 0) return '—';
    var u = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'], i = 0, n = b;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i === 0 ? Math.round(n) : n.toFixed(n < 10 ? 2 : 1)) + ' ' + u[i];
  }
  function fmtDur(s) {
    if (!isFinite(s) || s <= 0) return '—';
    var m = Math.floor(s / 60), r = Math.round(s % 60);
    return (m ? m + ':' + (r < 10 ? '0' : '') + r : r + ' ثانية');
  }
  function say(el, text, kind) {
    if (!el) return;
    el.textContent = text || '';
    el.className = 'wb-msg' + (kind ? ' ' + kind : '');
  }
  function status(text, on) {
    var el = $('wbStatus');
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; el.classList.remove('on'); return; }
    el.hidden = false; el.textContent = text; el.classList.toggle('on', !!on);
  }
  function withTimeout(p, ms, msg) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error(msg)); }, ms);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  function resetResult() {
    $('wbResult').hidden = true;
    outBlob = null; outName = '';
    if (outUrl) { URL.revokeObjectURL(outUrl); outUrl = null; }
  }

  function load(f) {
    if (!f) return;
    var okType = /\.(mp4|mov|m4v|qt)$/i.test(f.name) || /video\/(mp4|quicktime)/i.test(f.type);
    if (!okType) {
      say($('wbMsg'), 'الصيغة دي مش مدعومة. الأداة بتشتغل على MP4 و MOV — حوّل الفيديو لـMP4 وجرّب تاني.', 'err');
      return;
    }
    file = f;
    resetResult();
    say($('wbMsg'), '');
    $('wbGo').disabled = true;
    $('wbInfo').hidden = true;
    $('wbVidName').textContent = f.name;
    $('wbVidMeta').textContent = fmtSize(f.size);

    if (srcUrl) { URL.revokeObjectURL(srcUrl); srcUrl = null; }
    srcUrl = URL.createObjectURL(f);
    video.hidden = false;
    emptyEl.hidden = true;
    video.src = srcUrl;
    status('بنقرا الفيديو…', true);

    var meta = new Promise(function (res) {
      video.onloadedmetadata = function () { res(); };
      video.onerror = function () { res(); };
    });

    withTimeout(meta, 15000, 'المتصفح مش قادر يفتح الفيديو ده')
      .then(function () {
        return withTimeout(f.arrayBuffer(), 120000, 'قراءة الملف خدت وقت طويل — يمكن الملف كبير أوي');
      })
      .then(function (buf) {
        var info = window.MP4Mute.analyze(buf);
        status('');
        if (!info.ok) {
          say($('wbMsg'), 'الملف مش MP4/MOV سليم أو مفيهوش مسار فيديو. جرّب ملف تاني.', 'err');
          return;
        }
        $('wbInfo').hidden = false;
        $('wbInfoDims').textContent = info.width + ' × ' + info.height;
        $('wbInfoDur').textContent = fmtDur(info.durationSec);
        $('wbInfoCodec').textContent = info.codec || '—';
        $('wbInfoSize').textContent = fmtSize(f.size);
        if (!info.audio.length) {
          $('wbInfoAudio').textContent = 'مفيش صوت أصلاً';
          say($('wbMsg'), 'الفيديو ده مفيهوش صوت من الأصل، فمفيش حاجة تتشال.', '');
          $('wbGo').disabled = true;
          return;
        }
        $('wbInfoAudio').textContent = info.audio.map(function (a) { return a.codec || 'صوت'; }).join(' + ') +
          (info.audio.length > 1 ? ' (' + info.audio.length + ' مسارات)' : '');
        $('wbGo').disabled = false;
        say($('wbMsg'), 'جاهز — دوس «شيل الصوت ونزّل».', 'ok');
      })
      .catch(function (err) {
        status('');
        say($('wbMsg'), (err && err.message) || 'حصلت مشكلة في قراءة الملف.', 'err');
      });
  }

  function run() {
    if (!file) return;
    $('wbGo').disabled = true;
    resetResult();
    say($('wbMsg'), '');
    status('بنشيل الصوت من الفيديو…', true);

    /* سيب المتصفح يرسم الحالة الأول */
    setTimeout(function () {
      try {
        var t0 = Date.now();
        file.arrayBuffer().then(function (buf) {
          var r;
          try {
            r = window.MP4Mute.mute(buf);
          } catch (e) {
            status('');
            say($('wbMsg'), (e && e.message) || 'مش قادر أعدّل الملف ده.', 'err');
            $('wbGo').disabled = false;
            return;
          }
          outBlob = new Blob([r.buffer], { type: 'video/mp4' });
          outName = (file.name || 'video').replace(/\.[^.]+$/, '').replace(/[^\w\-. ]+/g, '-') + '-muted.mp4';
          if (outUrl) URL.revokeObjectURL(outUrl);
          outUrl = URL.createObjectURL(outBlob);
          video.src = outUrl;
          video.muted = false;
          $('wbVidName').textContent = outName;
          $('wbVidMeta').textContent = fmtSize(outBlob.size);
          $('wbResult').hidden = false;
          $('wbBefore').textContent = fmtSize(r.stats.before);
          $('wbAfter').textContent = fmtSize(r.stats.after);
          var pct = r.stats.before ? Math.round(r.stats.saved / r.stats.before * 1000) / 10 : 0;
          $('wbSaved').textContent = fmtSize(r.stats.saved) + ' (' + pct + '%)';
          status('');
          say($('wbMsg'), 'تم في ' + Math.max(1, Math.round((Date.now() - t0) / 1000)) + ' ثانية. الفيديو اللي في المشغّل ده هو الناتج — شغّله وجرّب الصوت.', 'ok');
          download(outBlob, outName);
          $('wbGo').disabled = false;
        }, function () {
          status('');
          say($('wbMsg'), 'مش قادر أقرا الملف من الجهاز.', 'err');
          $('wbGo').disabled = false;
        });
      } catch (e) {
        status('');
        say($('wbMsg'), (e && e.message) || 'حصل خطأ غير متوقع.', 'err');
        $('wbGo').disabled = false;
      }
    }, 60);
  }

  /* ---------------- ربط ---------------- */
  $('wbFile').addEventListener('change', function () {
    if (this.files && this.files[0]) load(this.files[0]);
  });
  $('wbGo').addEventListener('click', run);
  $('wbAgain').addEventListener('click', function () {
    if (outBlob) download(outBlob, outName || 'video-muted.mp4');
  });

  ['dragenter', 'dragover'].forEach(function (t) {
    drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (t) {
    drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('over'); });
  });
  drop.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) load(e.dataTransfer.files[0]);
  });

  window.addEventListener('beforeunload', function () {
    if (srcUrl) URL.revokeObjectURL(srcUrl);
    if (outUrl) URL.revokeObjectURL(outUrl);
  });

  try { window.__wb = { file: function () { return file; } }; window.__wbReady = true; } catch (e) {}
})();
