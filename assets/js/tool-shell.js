(function () {
  function U(k, vars) {
    var lg = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
    var d = (window.I18N_UI && (window.I18N_UI[lg] || window.I18N_UI.ar)) || {};
    var v = d[k];
    if (v === undefined) v = (window.I18N_UI && window.I18N_UI.ar && window.I18N_UI.ar[k]) || '';
    if (vars && v) for (var x in vars) v = v.split('{' + x + '}').join(vars[x]);
    return v;
  }
  function label() { return U('ui.copy_result') || 'نسخ النتيجة'; }
  function copiedLabel() { return U('ui.copied') || 'اتنسخ ✓'; }
  var busy = false;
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
        b.textContent = label();
        b.addEventListener('click', function () {
          var v = (el.value !== undefined ? el.value : el.textContent) || '';
          if (!v.trim()) return;
          var done = function () {
            b.textContent = copiedLabel();
            b.classList.add('ok');
            setTimeout(function () { b.textContent = label(); b.classList.remove('ok'); }, 1400);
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
  document.addEventListener('i18n:lang', function () {
    var bs = document.querySelectorAll('.shell-copy');
    for (var i = 0; i < bs.length; i++) if (!bs[i].classList.contains('ok')) bs[i].textContent = label();
  });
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
