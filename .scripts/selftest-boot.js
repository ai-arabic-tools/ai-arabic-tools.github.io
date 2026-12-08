(function () {
  var base = '../tools/library/engines/';
  var files = ['dev-json.js','dev-encode.js','dev-misc.js','dev2.js','text-case.js','text-lines.js','text-extract.js','text-extra.js','text2.js','data.js','data2.js','utilities.js','util2.js','image.js','pdf.js','popular.js','batch3.js','batch4.js','batch5.js'];
  var i = 0;
  function next() {
    if (i >= files.length) { window.runAll(); return; }
    var s = document.createElement('script');
    s.src = base + files[i++];
    s.onload = next;
    s.onerror = function () { document.getElementById('out').textContent = 'RESULT_JSON:' + JSON.stringify([{ slug: '__load__', ok: false, errs: [files[i - 1]] }]); };
    document.head.appendChild(s);
  }
  window.LIB_REG = []; window.LIB_FILES = {};
  next();
})();
