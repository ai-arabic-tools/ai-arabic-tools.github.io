/* مشغّل مكتبة قوالب البرومبت — فلترة وبحث ونسخ، كله في المتصفح */
(function () {
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[ؤئ]/g, 'ء').replace(/\s+/g, ' ').trim();
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); res(); } catch (e) { rej(e); }
      ta.remove();
    });
  }
  function say(el, msg, ms) {
    if (!el) return;
    var old = el.textContent;
    el.textContent = msg;
    setTimeout(function () { el.textContent = old || ''; }, ms || 1600);
  }
  window.PROMPT_COPY = function (btn, text) {
    copyText(text).then(function () { say(btn, 'اتنسخ ✓'); })
      .catch(function () { say(btn, 'مقدرتش أنسخ'); });
  };

  /* صفحة قالب واحدة: زرار النسخ لازم يشتغل فعلاً */
  var copyBtn = document.getElementById('copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var box = document.getElementById('prompt');
      var txt = box ? (box.textContent || '') : '';
      var ok = document.getElementById('copied');
      if (!txt) return;
      copyText(txt).then(function () {
        say(ok, 'اتنسخ ✓'); say(copyBtn, 'اتنسخ ✓');
      }).catch(function () {
        try {
          var r = document.createRange(); r.selectNodeContents(box);
          var sel = document.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        } catch (e) {}
        say(ok, 'اختار النص واعمل Ctrl+C', 4000);
      });
    });
  }

  var grid = document.getElementById('grid');
  if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.prompt-card'));
  var q = document.getElementById('q');
  var count = document.getElementById('count');
  var cats = document.getElementById('cats');
  var empty = document.getElementById('empty');
  var cur = 'all';

  var names = {};
  cards.forEach(function (c) { names[c.getAttribute('data-c')] = c.getAttribute('data-cn'); });
  var order = [];
  cards.forEach(function (c) { var k = c.getAttribute('data-c'); if (order.indexOf(k) < 0) order.push(k); });

  function chip(k, label, n) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.setAttribute('data-cat', k);
    b.textContent = label + ' (' + n + ')';
    if (k === cur) b.classList.add('on');
    b.addEventListener('click', function () {
      cur = k;
      [].forEach.call(cats.children, function (x) { x.classList.toggle('on', x.getAttribute('data-cat') === k); });
      apply();
    });
    return b;
  }
  cats.appendChild(chip('all', 'كل الأقسام', cards.length));
  order.forEach(function (k) {
    var n = cards.filter(function (c) { return c.getAttribute('data-c') === k; }).length;
    cats.appendChild(chip(k, names[k] || k, n));
  });

  function apply() {
    var term = norm(q ? q.value : '');
    var shown = 0;
    cards.forEach(function (c) {
      var okCat = cur === 'all' || c.getAttribute('data-c') === cur;
      var okQ = !term || norm(c.getAttribute('data-k')).indexOf(term) >= 0;
      var on = okCat && okQ;
      c.hidden = !on;
      if (on) shown++;
    });
    if (count) count.textContent = shown + ' قالب' + (cur === 'all' ? '' : ' في ' + (names[cur] || cur));
    if (empty) empty.hidden = shown > 0;
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var txt = b.getAttribute('data-p') || '';
    copyText(txt).then(function () {
      var old = b.textContent; b.textContent = 'اتنسخ ✓';
      setTimeout(function () { b.textContent = old; }, 1600);
    }).catch(function () { b.textContent = 'مقدرتش أنسخ'; });
  });
  var m = /[?&]cat=([a-z-]+)/.exec(location.search);
  if (m && order.indexOf(m[1]) >= 0) {
    cur = m[1];
    [].forEach.call(cats.children, function (x) { x.classList.toggle('on', x.getAttribute('data-cat') === cur); });
  }
  if (q) q.addEventListener('input', apply);
  apply();
})();
