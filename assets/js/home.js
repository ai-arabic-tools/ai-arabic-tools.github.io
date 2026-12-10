(function(){
  const $ = s => document.querySelector(s);
  const grid = $('#grid'), countEl = $('#count'), emptyEl = $('#empty'), chips = $('#chips');
  let cards = [];
  const sections = Array.from(grid.querySelectorAll('.group'));
  const catTotal = sections.length;
  const total = parseInt(grid.dataset.total || '0', 10) || 0;
  function recollect() {
    cards = Array.from(grid.querySelectorAll('.card'));
    cards.forEach((c, i) => {
      c.__home = c.closest('.group').querySelector('.grid');
      c.__i = i;
    });
  }
  recollect();
  window.__homeRecollect = function () { recollect(); };

  /* ---- فهرس البحث: الاسم الأول، وبعده الوصف ---- */
  /* ---- تطبيع عربي موحّد قبل المطابقة ---- */
  const AR_D = '٠١٢٣٤٥٦٧٨٩';
  const N = s => (s || '').toString().toLowerCase()
    .replace(/[٠-٩]/g, d => AR_D.indexOf(d))
    .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
    .replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\w\u0621-\u064A0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ').trim();

  /* ---- قاموس عامية ← مصطلح (بيوسّع البحث، مش بيشترط التطابق) ---- */
  const PHRASES = [
    ['شيل الخلفيه', ['ازاله الخلفيه', 'حذف الخلفيه', 'خلفيه', 'background']],
    ['امسح الخلفيه', ['ازاله الخلفيه', 'حذف الخلفيه', 'خلفيه', 'background']],
    ['نضف الخلفيه', ['ازاله الخلفيه', 'خلفيه']],
    ['ضغط صوره', ['ضغط الصور', 'ضغط', 'compress']],
    ['صغر الصوره', ['ضغط الصور', 'تغيير المقاس', 'resize']],
    ['كبر الصوره', ['تكبير الصوره', 'تحسين الجوده', 'upscale']],
    ['حسن الصوره', ['تحسين الجوده', 'تكبير الصوره', 'enhance']],
    ['مقاس الصوره', ['تغيير المقاس', 'resize']],
    ['غير الصيغه', ['تحويل الصيغه', 'convert']],
    ['لوجو', ['لوجو', 'شعار', 'logo']],
    ['قص فيديو', ['تحرير فيديو', 'مونتاج', 'فيديو', 'capcut', 'descript', 'subtitle', 'سبتايتل']],
    ['قص الفيديو', ['تحرير فيديو', 'مونتاج', 'فيديو', 'capcut', 'descript', 'subtitle', 'سبتايتل']],
    ['تحرير فيديو', ['تحرير فيديو', 'مونتاج', 'فيديو', 'capcut', 'descript']],
    ['مونتاج', ['تحرير فيديو', 'مونتاج', 'فيديو', 'capcut', 'descript']],
    ['سبتايتل', ['سبتايتل', 'ترجمه الفيديو', 'subtitle', 'transcri']],
    ['ازاله سايلنت', ['ازاله الصوت', 'سايلنت', 'silence']],
    ['شيل الصوت', ['ازاله الصوت', 'سايلنت', 'silence']],
    ['سي في', ['سيره ذاتيه', 'cv', 'resume']],
    ['سيره ذاتيه', ['سيره ذاتيه', 'cv', 'resume']],
    ['ديزاين', ['تصميم', 'design']],
    ['نص من صوت', ['تحويل الصوت الي نص', 'تفريغ', 'speech to text', 'transcrib']],
    ['صوت الي كلام', ['تحويل الصوت الي نص', 'تفريغ']],
    ['كلام من فيديو', ['تحويل الصوت الي نص', 'فيديو']],
    ['قص فيديو', ['قص الفيديو', 'trim', 'video']],
    ['اقطع فيديو', ['قص الفيديو', 'trim']],
    ['توليد فيديو', ['توليد الفيديو', 'video']],
    ['نطق', ['تحويل النص الي كلام', 'speech']],
    ['لخص', ['تلخيص', 'ملخص', 'summar']],
    ['تلخيص', ['تلخيص', 'ملخص', 'summar']],
    ['ترجم', ['ترجمه', 'translate']],
    ['صحح', ['تصحيح', 'تدقيق', 'grammar']],
    ['اعاده صياغه', ['اعاده الصياغه', 'paraphrase']],
    ['كلام', ['محادثه', 'دردشه', 'chat']],
    ['شات', ['محادثه', 'chat']],
    ['كود', ['برمجه', 'code']],
    ['برمجه', ['برمجه', 'code']],
    ['سي في', ['سيره ذاتيه', 'cv', 'resume']],
    ['شغل', ['سيره ذاتيه', 'وظيفه', 'cv']],
    ['فاتوره', ['فاتوره', 'invoice']],
    ['ورق', ['مستند', 'وثيقه', 'document']],
    ['بي دي اف', ['pdf', 'مستند']],
    ['عرض تقديمي', ['عرض', 'سلايد', 'slides', 'presentation']],
    ['سلايد', ['عرض تقديمي', 'slides']],
    ['بحث', ['بحث', 'research']],
    ['دراسه', ['دراسه', 'study']],
    ['امتحان', ['اختبار', 'اسئله', 'quiz']],
    ['فلوس', ['ماليه', 'محاسبه', 'finance']],
    ['تسويق', ['تسويق', 'marketing']],
    ['سوشيال', ['سوشيال ميديا', 'social']],
    ['ترند', ['ترند', 'social']]
  ];
  const SYN = {
    'خلفيه': ['background'], 'صوره': ['صور'], 'صور': ['صوره'],
    'فيديو': ['فيديوهات'], 'كلمه': ['كلمات', 'نص'], 'نص': ['كلمه', 'كلمات'],
    'جوده': ['تحسين'], 'ملخص': ['تلخيص'], 'محادثه': ['شات'], 'برمجه': ['كود'],
    'مستند': ['ورق', 'pdf'], 'pdf': ['مستند']
  };

  cards.forEach(c => {
    const en = c.querySelector('.en'), desc = c.querySelector('.desc');
    c.__s = {
      name: N(c.dataset.name),
      en: N(en ? en.textContent : ''),
      desc: N(desc ? desc.textContent : ''),
      all: N(c.dataset.search)
    };
  });
  function wordHit(hay, tok){
    if (!hay || !tok) return 0;
    if (hay === tok) return 14;
    if (hay.indexOf(tok) === 0) return 12;
    if ((' ' + hay).indexOf(' ' + tok) !== -1) return 10;
    return 0;
  }
  function alts(t){ return [t].concat(SYN[t] || []); }
  function bestHit(hay, t){
    let s = wordHit(hay, t);
    if (!s){
      const words = hay.split(' ');
      for (let w = 0; w < words.length; w++){ if (words[w].indexOf(t) === 0){ s = 4; break; } }
    }
    if (!s && hay.indexOf(t) !== -1) s = 1;
    return s;
  }
  function scoreCard(c, toks, boost){
    let total = 0;
    const name = c.__s.name, en = c.__s.en;
    const body = c.__s.desc + ' ' + c.__s.all;
    for (let k = 0; k < toks.length; k++){
      const list = alts(toks[k]);
      let best = 0;
      for (let a = 0; a < list.length; a++){
        const t = list[a];
        let sc = bestHit(name, t) * 3 || bestHit(en, t) * 3 || bestHit(body, t);
        if (sc > best) best = sc;
      }
      if (!best) return 0;
      total += best;
    }
    if (boost && boost.length){
      for (let b = 0; b < boost.length; b++){
        const t = boost[b];
        if (bestHit(name, t) >= 10 || bestHit(en, t) >= 10) total += 9;
        else if (bestHit(body, t)) total += 3;
      }
    }
    return total;
  }
  /* ---- توكنات الاستعلام + توسيع المرادفات، مرة واحدة لكل render ---- */
  let QT = [], QB = [], QOR = false;
  function refreshQ(){
    const q = N(state.q);
    QT = q.split(' ').filter(Boolean);
    QB = [];
    for (let i = 0; i < PHRASES.length; i++){
      if (q.indexOf(PHRASES[i][0]) !== -1){
        for (let k = 0; k < PHRASES[i][1].length; k++) QB.push(N(PHRASES[i][1][k]));
      }
    }
    const seen = {};
    QB = QB.filter(v => (seen[v] ? false : (seen[v] = 1)));
    QOR = QB.length > 0;
  }
  function scoreAny(c, toks){
    const name = c.__s.name, en = c.__s.en;
    const body = c.__s.desc + ' ' + c.__s.all;
    let total = 0;
    for (let k = 0; k < toks.length; k++){
      const list = alts(toks[k]);
      let best = 0;
      for (let a = 0; a < list.length; a++){
        const t = list[a];
        let sc = bestHit(name, t) * 3 || bestHit(en, t) * 3 || bestHit(body, t);
        if (sc > best) best = sc;
      }
      if (best) total += best;
    }
    return total;
  }
  function qTokens(){ return QT; }

  const flat = document.createElement('div');
  flat.className = 'grid'; flat.id = 'flat'; flat.hidden = true;
  grid.parentNode.insertBefore(flat, grid.nextSibling);

  /* ---- نتائج إضافية في البحث: مهام ومقارنات ووصفات ---- */
  const extras = document.createElement('div');
  extras.className = 'xgrid'; extras.id = 'extras'; extras.hidden = true;
  flat.parentNode.insertBefore(extras, flat.nextSibling);
  let EXTRA = [], EXTRA_LOADED = false;
  /* ملف نتائج المكتبة والاستوديو والقوالب (٢٤٥ كيلو) بيتحمّل أول ما المستخدم يبدأ يكتب، مش مع الصفحة */
  function loadExtras(){
    if (EXTRA_LOADED) return;
    EXTRA_LOADED = true;
    fetch('data/search-extra.json?v=2', {cache: 'force-cache'}).then(r => r.ok ? r.json() : {items: []}).then(j => {
      EXTRA = (j.items || []).map(x => ({url: x.url, title: x.title, desc: x.desc, kind: x.kind,
        t: N(x.title), d: N(x.desc + ' ' + (x.kw || ''))}));
      if (state.q) render();
    }).catch(() => {});
  }
  function scoreExtra(x, toks, boost){
    let total = 0;
    for (let k = 0; k < toks.length; k++){
      const t = toks[k];
      let best = wordHit(x.t, t);
      if (!best){
        const words = x.d.split(' ');
        for (let w = 0; w < words.length; w++){ if (words[w].indexOf(t) === 0){ best = 3; break; } }
      }
      if (!best && x.d.indexOf(t) !== -1) best = 1;
      if (!best) return 0;
      total += best;
    }
    if (boost && boost.length){
      for (let b = 0; b < boost.length; b++){ if (x.d.indexOf(boost[b]) !== -1 || x.t.indexOf(boost[b]) !== -1) total += 2; }
    }
    return total;
  }
  function renderExtras(){
    const toks = QT;
    if (!state.q || !EXTRA.length || (!RANK && !toks.length)){ extras.hidden = true; extras.innerHTML = ''; return 0; }
    const cardUrls = new Set(cards.map(c => 'tools/' + c.dataset.id));
    const byUrl = new Map(EXTRA.map(x => [x.url, x]));
    const hits = (RANK
        ? RANK.res.filter(r => !cardUrls.has(r.url))
            .map(r => ({x: byUrl.get(r.url) || {url: r.url, title: r.title, desc: r.desc || '', kind: r.kind || ''}, s: RANK.urls.get(r.url), i: r.intent || 0}))
            .sort((a, b) => a.s - b.s)
        : EXTRA.map(x => ({x: x, s: scoreExtra(x, toks, QB)})).filter(o => o.s).sort((a, b) => b.s - a.s))
      .slice(0, 12);
    if (!hits.length){ extras.hidden = true; extras.innerHTML = ''; extraTop = null; return 0; }
    extraTop = RANK ? hits[0].s : null;
    extraIntent = RANK ? (hits[0].i || 0) : 0;
    extras.hidden = false;
    extras.innerHTML = '<h3 class="xtitle">كمان في الموقع</h3>' + hits.map(o =>
      '<a class="xcard" href="' + o.x.url + '"><span class="xkind">' + o.x.kind + '</span><b>' + o.x.title +
      '</b><span class="xdesc">' + o.x.desc + '</span></a>').join('');
    return hits.length;
  }

  const state = { q: '', cat: 'all', free: 'all', sort: 'cat', ar: 'all', fav: false };
  const collator = new Intl.Collator('ar');
  const rank = { free: 0, limited: 1, trial: 2 };

  /* ---- المفضلة ---- */
  const FAV_KEY = 'ai_tools_favs';
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); } catch(e) { favs = new Set(); }
  function isFav(id){ return favs.has(id); }
  function saveFavs(){ try { localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favs))); } catch(e) {} }
  function paintFavs(){
    cards.forEach(c => {
      const b = c.querySelector('.fav'); if (!b) return;
      const on = favs.has(c.dataset.id);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.innerHTML = on ? '&#9733;' : '&#9734;';
      c.classList.toggle('is-fav', on);
    });
  }

  /* ---- المحرك الجديد: ترتيب النتائج من search-match.js ---- */
  let RANK = null, extraTop = null, extraIntent = 0, extraFirst = false;
  function rankMap(){
    const S = window.__SEARCH;
    if (!S || !state.q) return null;
    const res = S.search(state.q, 300);
    const m = { ids: new Map(), urls: new Map(), res: res };
    res.forEach((r, i) => { if (r.id) m.ids.set(r.id, i); m.urls.set(r.url, i); });
    return m;
  }
  document.addEventListener('searchready', () => { if (state.q) render(); });

  function matches(c){
    const d = c.dataset;
    if (state.cat !== 'all' && d.cats.split(',').indexOf(state.cat) === -1) return false;
    if (state.free !== 'all' && d.free !== state.free) return false;
    if (state.ar === 'full' && d.ar !== 'full') return false;
    if (state.ar === 'en' && d.ar === 'full') return false;
    if (state.q){
      if (RANK){ if (!RANK.ids.has(d.id)) return false; }
      else if (QOR ? !scoreAny(c, QB) : (!QT.length || !scoreCard(c, QT, QB))) return false;
    }
    if (state.fav && !isFav(d.id)) return false;
    return true;
  }

  function cmp(a, b){
    const A = a.dataset, B = b.dataset;
    if (state.sort === 'az') return collator.compare(A.name, B.name);
    if (state.sort === 'free') return (rank[A.free] - rank[B.free]) || collator.compare(A.name, B.name);
    if (state.sort === 'new') return (+B.i) - (+A.i);
    return (+A.order - +B.order) || collator.compare(A.name, B.name);
  }

  const copyBtn = $('#copyfilter'), resetBtn = $('#resetfilter');
  function hasFilter(){
    return !!(state.q || state.cat !== 'all' || state.free !== 'all' || state.sort !== 'cat' || state.ar !== 'all' || state.fav);
  }
  function paintFilterBtns(){ const on = hasFilter(); if (copyBtn) copyBtn.hidden = !on; if (resetBtn) resetBtn.hidden = !on; }

  function render(){
    if (window.__homeEnsureAll && hasFilter() && !window.__homeAllReady) {
      window.__homeEnsureAll().then(function () { recollect(); render(); });
    }
    refreshQ();
    RANK = rankMap();
    paintFilterBtns();
    const list = cards.filter(matches);
    const extraN = renderExtras();
    let firstCardRank = null;
    if (RANK) list.forEach(c => { const r = RANK.ids.get(c.dataset.id); if (r != null && (firstCardRank === null || r < firstCardRank)) firstCardRank = r; });
    /* بنطلّع المكتبة فوق الكروت بس لما الاستعلام يطابق نية معروفة (دفعة النية >= 0.5)،
       عشان البحث الحرفي القديم يفضل بنفس ترتيبه. */
    extraFirst = !!(RANK && extraTop != null && extraIntent >= 0.5 && (firstCardRank === null || extraTop < firstCardRank));
    /* لو أقرب نتيجة للمستخدم في المكتبة/الاستوديو وسبقت أول أداة في الدليل،
       بنطلّعها فوق النتائج بدل ما تتدفن تحت كل الكروت. */
    const xt = extras.querySelector('.xtitle');
    if (xt) xt.textContent = extraFirst ? 'أقرب نتيجة لطلبك' : 'كمان في الموقع';
    if (extraFirst && flat.nextSibling === extras) flat.parentNode.insertBefore(extras, flat);
    else if (!extraFirst && extras.nextSibling === flat) flat.parentNode.insertBefore(extras, flat.nextSibling);
    if (state.q && !RANK && !window.__SEARCH && !list.length){ countEl.textContent = 'بندوّر…'; }
    else if (!hasFilter() && !extraN) countEl.textContent = total + ' أداة في ' + catTotal + ' مجال';
    else countEl.textContent = (list.length + extraN) + ' نتيجة مطابقة' +
      (extraN ? ' — ' + list.length + ' في الدليل و' + extraN + ' في المكتبة والاستوديو والقوالب' : '');

    if (!list.length){
      grid.hidden = true; flat.hidden = true;
      emptyEl.hidden = !extras.hidden;
      writeURL();
      return;
    }
    emptyEl.hidden = true;

    const grouped = state.cat === 'all' && !state.q && state.sort === 'cat' && state.ar === 'all' && !state.fav && state.free === 'all';
    if (grouped){
      flat.hidden = true; grid.hidden = false;
      const keep = new Set(list);
      cards.forEach(c => {
        if (c.parentNode !== c.__home) c.__home.appendChild(c);
        c.hidden = !keep.has(c);
      });
      sections.forEach(s => {
        s.hidden = !Array.from(s.querySelectorAll('.card')).some(c => !c.hidden);
      });
    } else {
      grid.hidden = true; flat.hidden = false;
      cards.forEach(c => { c.hidden = true; });
      const order = state.q
        ? list.slice().sort((a, b) => ((RANK ? (RANK.ids.get(a.dataset.id) - RANK.ids.get(b.dataset.id)) : (scoreCard(b, QT, QB) - scoreCard(a, QT, QB))) || collator.compare(a.dataset.name, b.dataset.name)))
        : list.slice().sort(cmp);
      order.forEach(c => { c.hidden = false; flat.appendChild(c); });
    }
    writeURL();
  }

  /* ---- مشاركة الفلاتر عبر رابط ---- */
  function readURL(){
    const p = new URLSearchParams(location.search);
    state.q = (p.get('q') || '').trim();
    state.cat = p.get('cat') || 'all';
    state.free = p.get('free') || 'all';
    state.sort = p.get('sort') || 'cat';
    state.fav = p.get('fav') === '1';
    const ar = p.get('ar');
    state.ar = (ar === 'full' || ar === 'en') ? ar : 'all';
    if (['free','limited','trial','all'].indexOf(state.free) === -1) state.free = 'all';
    if (['cat','az','free','new'].indexOf(state.sort) === -1) state.sort = 'cat';
  }

  function writeURL(){
    /* نبدأ من اللي في الرابط ونشيل بس اللي الصفحة دي بتتحكم فيه،
       عشان ما نضيّعش باراميترات تانية زي ?preview=1 أو ?theme= أو utm */
    const p = new URLSearchParams(location.search);
    ['q','cat','free','sort','fav','ar'].forEach(k => p.delete(k));
    if (state.q) p.set('q', state.q);
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.free !== 'all') p.set('free', state.free);
    if (state.sort !== 'cat') p.set('sort', state.sort);
    if (state.fav) p.set('fav', '1');
    if (state.ar !== 'all') p.set('ar', state.ar);
    const qs = p.toString();
    const next = location.pathname + (qs ? '?' + qs : '');
    if (location.pathname + location.search !== next){
      history.replaceState(null, '', next);
    }
  }

  function syncControls(){
    const q = $('#q');
    if (q) q.value = state.q;
    if (chips){
      const known = Array.from(chips.querySelectorAll('.chip')).some(x => x.dataset.cat === state.cat);
      if (!known) state.cat = 'all';
      chips.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x.dataset.cat === state.cat));
    }
    const catSel = $('#catselect');
    if (catSel) catSel.value = state.cat;
    document.querySelectorAll('#freefilter .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.free === state.free));
    const sortSel = $('#sort');
    if (sortSel) sortSel.value = state.sort;
    const arSel = $('#arfilter');
    if (arSel) arSel.value = state.ar;
    const favBtn = $('#favfilter');
    if (favBtn) favBtn.classList.toggle('active', state.fav);
  }

  function setCat(v){
    state.cat = v;
    if (chips) chips.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x.dataset.cat === v));
    const catSel = $('#catselect');
    if (catSel) catSel.value = v;
    render();
  }

  if (chips){
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (b) setCat(b.dataset.cat);
    });
  }

  const catSel = $('#catselect');
  if (catSel) catSel.addEventListener('change', () => setCat(catSel.value));

  let timer;
  const q = $('#q');
  if (q) q.addEventListener('input', e => {
    loadExtras();
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = e.target.value.trim(); render(); }, 120);
  });

  document.querySelectorAll('#freefilter .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#freefilter .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.free = b.dataset.free;
      render();
    });
  });

  const sortSel = $('#sort');
  if (sortSel) sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(); });


  const arSel = $('#arfilter');
  if (arSel) arSel.addEventListener('change', () => { state.ar = arSel.value; render(); });

  document.querySelectorAll('[data-embed]').forEach(btn => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.oss-card');
      const src = box.getAttribute('data-src');
      const frame = document.createElement('iframe');
      frame.src = src; frame.loading = 'lazy';
      frame.title = box.getAttribute('data-title') || 'Hugging Face Space';
      frame.setAttribute('allow', 'clipboard-write; microphone');
      box.querySelector('.oss-facade').replaceWith(frame);
    });
  });

  const top = $('#totop');
  if (top){
    const onScroll = () => top.classList.toggle('show', window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    onScroll();
  }

  /* ---- المفضلة + أزرار الفلتر ---- */
  paintFavs();
  document.addEventListener('click', e => {
    const b = e.target.closest('.fav');
    if (!b) return;
    e.preventDefault();
    const id = b.closest('.card').dataset.id;
    if (favs.has(id)) favs.delete(id); else favs.add(id);
    saveFavs(); paintFavs();
    if (state.fav) render();
  });

  const favBtn = $('#favfilter');
  if (favBtn) favBtn.addEventListener('click', () => {
    state.fav = !state.fav;
    favBtn.classList.toggle('active', state.fav);
    favBtn.setAttribute('aria-pressed', state.fav ? 'true' : 'false');
    render();
  });

  if (copyBtn) copyBtn.addEventListener('click', () => {
    const url = location.href;
    const done = ok => {
      copyBtn.textContent = ok ? 'تم نسخ الرابط ✓' : 'انسخ الرابط من شريط العنوان';
      setTimeout(() => { copyBtn.textContent = 'انسخ رابط الفلتر'; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => done(true)).catch(() => done(false));
    } else {
      const ta = document.createElement('textarea');
      ta.value = url; document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch(e) {}
      ta.remove(); done(ok);
    }
  });

  if (resetBtn) resetBtn.addEventListener('click', () => {
    state.q = ''; state.cat = 'all'; state.free = 'all'; state.sort = 'cat';
    state.ar = 'all'; state.fav = false;
    syncControls(); render();
  });

  readURL();
  syncControls();
  render();
})();
