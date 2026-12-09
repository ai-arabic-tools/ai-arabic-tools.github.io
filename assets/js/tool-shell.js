(function () {
  var LABEL = 'نسخ النتيجة', DONE = 'اتنسخ ✓', busy = false;
  function looksResult(el) {
    if (el.dataset && el.dataset.shellCopy) return false;
    if (el.tagName === 'TEXTAREA') return el.readOnly || /out|result|res/i.test(el.id || '');
    if (el.tagName === 'PRE') return true;
    return false;
  }
  function enhance() {
    if (busy) return;
    busy = true;
    try {
      var els = [].slice.call(document.querySelectorAll('textarea,pre'));
      els.forEach(function (el) {
        if (!looksResult(el) || !el.parentNode) return;
        el.dataset.shellCopy = '1';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'shell-copy';
        b.textContent = LABEL;
        b.addEventListener('click', function () {
          var v = (el.value !== undefined ? el.value : el.textContent) || '';
          if (!v.trim()) return;
          var done = function () {
            b.textContent = DONE;
            b.classList.add('ok');
            setTimeout(function () { b.textContent = LABEL; b.classList.remove('ok'); }, 1400);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(v).then(done, done);
          } else {
            el.select && el.select();
            try { document.execCommand('copy'); } catch (e) {}
            done();
          }
        });
        el.parentNode.insertBefore(b, el);
      });
    } finally {
      busy = false;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance);
  else enhance();
  new MutationObserver(function () { setTimeout(enhance, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();

/* قالب tool-shell القديم: يحمّل theme.js لو الصفحة مش حاملاه، عشان مبدّل الثيم يشتغل */
(function () {
  if (document.querySelector('script[src*="theme.js"]')) return;
  var s = document.createElement('script');
  s.src = '/theme.js?v=68';
  s.defer = true;
  document.head.appendChild(s);
})();
