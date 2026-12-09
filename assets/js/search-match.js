/**
 * search-match.js — طبقة مطابقة البحث العربي لموقع ai-arabic-tools
 * بتقرا search-normalize.json + search-intents.json وبتشتغل على data/search-index.json.
 * مفيش أي اعتماديات. تشتغل في المتصفح (ES module أو window.SearchMatch) وفي Node.
 *
 * الاستخدام في المتصفح:
 *   <script type="module">
 *     import { createSearch } from './search-match.js';
 *     const [idx, norm, intents] = await Promise.all([
 *       fetch('/data/search-index.json').then(r => r.json()),
 *       fetch('/data/search-normalize.json').then(r => r.json()),
 *       fetch('/data/search-intents.json').then(r => r.json()),
 *     ]);
 *     const S = createSearch(idx, norm, intents);
 *     S.search('اشيل خلفية الصورة', 5); // [{id,title,url,score,lexical,intent}]
 *   </script>
 *
 * المعادلة: score = lexNorm + 1.6 × intentNorm + بونص اسم صريح + بونص أداة in-page
 * lexNorm    = المطابقة الحرفية بعد التطبيع والتجذيع، مقسومة على أقصى ممكن (0..1).
 * intentNorm = دفعة النية (0..1) بترتيب الأهداف في search-intents.json.
 * البونص     = المستخدم كتب اسم الأداة نفسه، أو الأداة بتشتغل جوه الصفحة من غير رفع/تسجيل.
 */

/* ---------------- 1. التطبيع ---------------- */

export function createNormalizer(cfg) {
  const steps = (cfg.pipeline_order || [])
    .map(id => (cfg.steps || []).find(s => s.id === id))
    .filter(Boolean)
    .map(step => compileStep(step, cfg));

  const aliases = ((cfg.aliases && cfg.aliases.list) || [])
    .map(a => ({ from: applySteps(a.from, steps), to: applySteps(a.to, steps) }))
    .filter(a => a.from && a.to)
    .sort((a, b) => b.from.length - a.from.length);

  function applySteps(s, list) {
    let out = String(s == null ? '' : s);
    for (const fn of list) out = fn(out);
    return out;
  }

  function normalize(text) {
    let s = applySteps(text, steps);
    for (const a of aliases) {
      const re = new RegExp('(^| )' + escapeRe(a.from) + '( |$)', 'g');
      s = s.replace(re, (m, p1, p2) => p1 + a.to + p2);
    }
    return s.replace(/\s+/g, ' ').trim();
  }
  return normalize;
}

function compileStep(step, cfg) {
  if (step.op === 'normalize') return s => s.normalize(step.form || 'NFKC');
  if (step.op === 'lower') return s => s.toLowerCase();
  if (step.op === 'replace') {
    const re = new RegExp(step.pattern, 'g');
    const rep = unescapeUnicode(step.replace || '');
    return s => s.replace(re, rep);
  }
  if (step.op === 'map') {
    const maps = (step.maps || []).map(name => (cfg.maps || {})[name]).filter(Boolean);
    return s => {
      let out = '';
      for (const ch of s) {
        let c = ch;
        for (const m of maps) { if (m[c] !== undefined) { c = m[c]; break; } }
        out += c;
      }
      return out;
    };
  }
  return s => s;
}

const unescapeUnicode = s => s.replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ---------------- 2. التقطيع، الجذر، وأشكال الاستعلام ---------------- */

export function createTokenizer(cfg) {
  const sw = new Set();
  const stopCfg = cfg.stopwords || {};
  for (const key of Object.keys(stopCfg)) {
    const v = stopCfg[key];
    if (Array.isArray(v)) v.forEach(w => sw.add(w));
    else if (v && Array.isArray(v.list)) v.list.forEach(w => sw.add(w));
  }

  const tr = cfg.token_rules || {};
  const pre = tr.strip_prefixes || null;
  const suf = tr.strip_suffixes || null;
  const trail = tr.strip_trailing || null;
  const qv = tr.query_variants || {};
  const CONJ = new RegExp('^[' + ((qv.conjunctions && qv.conjunctions.list) || ['و', 'ف', 'ب', 'ل', 'ك']).join('') + ']');
  const VERB = new RegExp('^[' + ((qv.verb_prefixes && qv.verb_prefixes.list) || ['ا', 'ي', 'ت', 'ن']).join('') + ']');
  const CONJ_MIN = (qv.conjunctions && qv.conjunctions.min_remaining) || 3;
  const VERB_MIN = (qv.verb_prefixes && qv.verb_prefixes.min_remaining) || 3;

  function stem(tok) {
    let t = tok;
    if (pre && pre.list) {
      for (const p of pre.list) {
        if (t.startsWith(p) && t.length - p.length >= (pre.min_remaining || 3)) { t = t.slice(p.length); break; }
      }
    }
    if (suf && suf.list && t.length >= (suf.min_length || 5)) {
      for (const s of suf.list) {
        if (t.endsWith(s) && t.length - s.length >= (suf.min_remaining || 3)) { t = t.slice(0, -s.length); break; }
      }
    }
    if (trail && trail.list && t.length >= (trail.min_length || 4)) {
      for (const s of trail.list) {
        if (t.endsWith(s) && t.length - s.length >= (trail.min_remaining || 3)) { t = t.slice(0, -s.length); break; }
      }
    }
    return t;
  }

  // أشكال الاستعلام: الجذر + من غير واو/باء/لام + من غير حرف المضارعة
  function variants(surface, st) {
    const out = [];
    const push = v => { if (v && v.length >= 2 && !out.includes(v)) out.push(v); };
    push(st);
    if (surface !== st) push(surface);
    for (const base of [...out]) {
      const c = base.replace(CONJ, '');
      if (c !== base && c.length >= CONJ_MIN) push(c);
    }
    for (const base of [...out]) {
      const v = base.replace(VERB, '');
      if (v !== base && v.length >= VERB_MIN) push(v);
    }
    return out;
  }

  function tokenize(normalizedText) {
    const out = [];
    for (const raw of String(normalizedText || '').split(' ')) {
      if (!raw) continue;
      out.push({ surface: raw, stem: stem(raw) });
    }
    return out;
  }

  // تحليل الاستعلام: بيشيل الوقف ويوسّع بالمرادفات وأشكال البادئات
  function analyze(text) {
    const res = [];
    for (const t of tokenize(text)) {
      const vs = variants(t.surface, t.stem);
      if (sw.has(t.surface) || vs.some(v => sw.has(v))) continue;
      res.push({ surface: t.surface, stem: t.stem, variants: vs });
    }
    return res;
  }

  tokenize.isStopword = w => sw.has(w);
  tokenize.stem = stem;
  tokenize.variants = variants;
  tokenize.analyze = analyze;
  return tokenize;
}

/* ---------------- 3. التشابه ---------------- */

const uniq = a => [...new Set(a)];

// توكن = مجموعة أشكاله. توكنين متطابقين لو في أي شكل مشترك أو بادئة مشتركة.
function tokMatch(a, b) {
  for (const x of a) {
    for (const y of b) {
      if (x === y) return true;
      if (x.length >= 4 && y.length >= 4 && (x.startsWith(y) || y.startsWith(x))) return true;
    }
  }
  return false;
}

function tokDice(A, B) {
  if (!A.length || !B.length) return 0;
  const used = new Array(B.length).fill(false);
  let m = 0;
  for (const a of A) {
    for (let i = 0; i < B.length; i++) {
      if (used[i]) continue;
      if (tokMatch(a, B[i])) { used[i] = true; m++; break; }
    }
  }
  return (2 * m) / (A.length + B.length);
}

function phraseSim(qStr, qToks, pStr, pToks) {
  if (!qStr || !pStr) return 0;
  if (qStr === pStr) return 1;
  let best = tokDice(qToks, pToks);
  if (qStr.length >= 5 && pStr.includes(qStr)) best = Math.max(best, 0.72 + 0.28 * (qStr.length / pStr.length));
  else if (pStr.length >= 5 && qStr.includes(pStr)) best = Math.max(best, 0.72 + 0.28 * (pStr.length / qStr.length));
  return Math.min(1, best);
}

/* ---------------- 4. المحرك ---------------- */

export function createSearch(index, normCfg, intentsCfg, opts = {}) {
  const normalize = createNormalizer(normCfg);
  const tokenize = createTokenizer(normCfg);

  const SYN = new Map();
  const addSyn = (k, list) => {
    if (!k) return;
    const cur = SYN.get(k) || [];
    for (const x of list) if (x && !cur.includes(x)) cur.push(x);
    SYN.set(k, cur);
  };
  for (const [k, v] of Object.entries((normCfg.synonyms && normCfg.synonyms.map) || {})) {
    const key = normalize(k).split(' ')[0];
    const vals = (v || []).map(x => normalize(x).split(' ')[0]).filter(Boolean);
    addSyn(key, vals);
    // المفتاح والمرادف بيتسجلو بالجذر كمان عشان المطابقة على الجذوع تلاقيهم
    addSyn(tokenize.stem(key), vals.map(x => tokenize.stem(x)));
    for (const v2 of vals) addSyn(tokenize.stem(v2), [tokenize.stem(key)]);
  }

  const INTENT_MIN = opts.intentMin != null ? opts.intentMin : 0.55;
  const TARGET_BOOST = opts.targetBoost || [12, 9, 8, 7, 6, 5, 4, 4, 3, 3, 3, 3];
  const INTENT_WEIGHT = opts.intentWeight != null ? opts.intentWeight : 1.6;
  const IN_PAGE_BONUS = opts.inPageBonus != null ? opts.inPageBonus : 0.25;
  const FIELD_W = { title: 3, id: 2, desc: 1 };
  const IN_PAGE = u => /^(studio|tools\/workbench|tools\/library)\//.test(String(u || ''));
  const GENERIC = new Set(((normCfg.generic_terms && normCfg.generic_terms.list) || []).map(x => normalize(x).split(' ')[0]));

  const items = (index.items || []).map(raw => {
    const title = normalize(raw.t || '');
    const desc = normalize(raw.d || '');
    const idText = normalize(String(raw.id || '').replace(/[._\-/]+/g, ' ') + ' ' + String(raw.u || '').replace(/[._\-/]+/g, ' '));
    const tT = tokenize(title).map(x => x.stem);
    const tD = tokenize(desc).map(x => x.stem);
    const tI = tokenize(idText).map(x => x.stem);
    return { raw, title, desc, idText, tT, tD, tI, tokens: [...new Set([...tT, ...tI, ...tD])] };
  });

  const df = new Map();
  for (const it of items) for (const t of new Set(it.tokens)) df.set(t, (df.get(t) || 0) + 1);
  const N = items.length || 1;
  const idf = t => Math.log(1 + N / (1 + (df.get(t) || 0)));

  // توكنات المطابقة: من غير وقف، وكل توكن معاه أشكاله ومرادفاته
  const tokOf = (text) => tokenize.analyze(text).map(t => {
    const vs = [...t.variants];
    for (const v of t.variants) for (const s of (SYN.get(v) || [])) if (!vs.includes(s)) vs.push(s);
    return vs;
  });

  const intents = (intentsCfg.intents || []).map(it => ({
    ...it,
    _phrases: (it.phrases || []).map(p => {
      const s = normalize(p);
      return { s, toks: tokOf(s) };
    }),
  }));

  const RM = (normCfg.intent_modifiers && normCfg.intent_modifiers.remove) || {};
  const REMOVE_VERBS = new Set(((RM.list) || []).map(x => normalize(x).split(' ')[0]));
  const hasRemoveVerb = qStr => String(qStr || '').split(' ').some(w => {
    if (REMOVE_VERBS.has(w)) return true;
    const stem = tokenize.stem(w);
    if (REMOVE_VERBS.has(stem)) return true;
    const v = stem.replace(/^[ايتن]/, '');
    return v !== stem && REMOVE_VERBS.has(v);
  });

  function detectIntents(qStr, qToks) {
    const qSet = new Set(qToks.flat());
    const removeVerb = hasRemoveVerb(qStr);
    const scored = [];
    for (const it of intents) {
      let best = 0, bestPhrase = '';
      for (const p of it._phrases) {
        let s = phraseSim(qStr, qToks, p.s, p.toks);
        // كلمة واحدة مميزة في صيغة قصيرة وموجودة في الاستعلام = مطابقة قوية
        // (زي «qr» أو «بريزنتيشن» وسط استعلام طويل)
        if (p.toks.length === 1) {
          const k = p.toks[0].find(v => qSet.has(v));
          if (k && idf(k) >= 3.2 && !GENERIC.has(k)) s = Math.max(s, 0.82);
        }
        // صيغة فيها فعل إزالة والاستعلام مفيهوش: بتنزل شوية عشان ما تخطفش استعلام إنشاء
        if (!removeVerb && hasRemoveVerb(p.s)) s = Math.max(0, s - 0.12);
        if (s > best) { best = s; bestPhrase = p.s; }
      }
      if (best >= 0.4 && removeVerb && it.kind) {
        if (it.kind === 'remove') best = Math.min(1, best + RM.boost_remove);
        else if (it.kind === 'create') best = Math.max(0, best - RM.penalty_create);
      }
      if (best >= 0.4 && it.signals && it.signals.length) {
        let bonus = 0;
        for (const sig of it.signals) {
          const s1 = normalize(sig).split(' ')[0];
          if (qSet.has(s1) || qSet.has(tokenize.stem(s1))) bonus += 0.1;
        }
        best = Math.min(1, best + Math.min(0.25, bonus));
      }
      if (best >= INTENT_MIN) scored.push({ intent: it, score: best, phrase: bestPhrase });
    }
    scored.sort((a, b) => b.score * (b.intent.weight || 1) - a.score * (a.intent.weight || 1));
    return scored.slice(0, 2);
  }

  function tokenHit(docTokens, variantsArr) {
    let best = 0;
    variantsArr.forEach((v, i) => {
      const factor = i === 0 ? 1 : 0.85;
      for (const d of docTokens) {
        let s = 0;
        if (d === v) s = 10;
        else if (v.length >= 4 && d.length >= 4 && (d.startsWith(v) || v.startsWith(d))) s = 5;
        if (s * factor > best) best = s * factor;
      }
    });
    return best;
  }

  function lexical(it, qTok) {
    let total = 0, hits = 0;
    for (const tok of qTok) {
      const vs = [...tok.variants];
      for (const v of tok.variants) for (const s of (SYN.get(v) || [])) if (!vs.includes(s)) vs.push(s);
      let best = 0;
      for (const [field, weight] of [['tT', FIELD_W.title], ['tI', FIELD_W.id], ['tD', FIELD_W.desc]]) {
        const s = tokenHit(it[field], vs) * weight;
        if (s > best) best = s;
      }
      if (!best && it.tokens.some(d => tok.variants.some(v => v.length >= 3 && d.includes(v)))) best = 1;
      if (best) { hits++; total += best * idf(tok.stem); }
    }
    const coverage = qTok.length ? hits / qTok.length : 0;
    return { score: total * coverage, hits, coverage };
  }

  /* الهدف في search-intents.json بيتكتب بأكتر من شكل: id المجرّد أو مسار الموقع
     (tools/x.html، /tools/x، https://…/tools/x.html). بنوحّد الشكلين قبل المطابقة
     عشان الدفعة توصل للأداة الصح مهما كان شكل الهدف. */
  function canonTarget(v) {
    return String(v == null ? '' : v).trim().toLowerCase()
      .replace(/^https?:\/\/[^/]+\//, '')
      .replace(/^\.?\//, '')
      .replace(/^tools\//, '')
      .replace(/\.html?$/, '')
      .replace(/\/+$/, '');
  }

  function search(query, limit = 10) {
    const qStr = normalize(query);
    const qTok = tokenize.analyze(qStr);
    const qToks = qTok.map(t => {
      const vs = [...t.variants];
      for (const v of t.variants) for (const s of (SYN.get(v) || [])) if (!vs.includes(s)) vs.push(s);
      return vs;
    });
    if (!qStr) return [];

    let lexMax = 0;
    for (const t of qTok) lexMax += 30 * idf(t.stem);
    if (lexMax <= 0) lexMax = 1;

    const active = detectIntents(qStr, qToks);
    const bestFactor = active.length ? active[0].score * (active[0].intent.weight || 1) : 0;

    const boostRaw = new Map();
    const catBoost = new Map();
    active.forEach((a, order) => {
      const decay = order === 0 ? 1 : 0.45;
      const factor = a.score * (a.intent.weight || 1) * decay;
      (a.intent.targets || []).forEach((id, i) => {
        const base = TARGET_BOOST[i] != null ? TARGET_BOOST[i] : 3;
        const k = canonTarget(id);
        boostRaw.set(k, (boostRaw.get(k) || 0) + base * factor);
      });
      if (a.intent.category) catBoost.set(a.intent.category, Math.max(catBoost.get(a.intent.category) || 0, 0.10 * factor));
    });
    const denom = 12 * (bestFactor || 1);

    const results = [];
    for (const it of items) {
      const lex = lexical(it, qTok);
      let intentNorm = 0;
      const b = boostRaw.get(it.cid || (it.cid = canonTarget(it.raw.id)));
      if (b) intentNorm = Math.min(1, b / denom);
      else if (it.raw.c && catBoost.has(it.raw.c)) intentNorm = catBoost.get(it.raw.c);

      const lexNorm = Math.min(1, lex.score / lexMax);
      let score = lexNorm + INTENT_WEIGHT * intentNorm;
      if (IN_PAGE(it.raw.u)) score += IN_PAGE_BONUS;

      const idPlain = normalize(String(it.raw.id || '').replace(/[._\-/]+/g, ' '));
      if (qStr === it.title) score += 3;
      else if (qStr === idPlain) score += 2.5;
      else if (qStr.length >= 4 && it.title.startsWith(qStr)) score += 0.6;

      if (score <= 0) continue;
      if (!lex.hits && !intentNorm) continue;
      results.push({
        id: it.raw.id,
        title: it.raw.t,
        url: it.raw.u,
        kind: it.raw.k,
        cat: it.raw.c,
        desc: it.raw.d,
        inPage: IN_PAGE(it.raw.u),
        score: Math.round(score * 1000) / 1000,
        lexical: Math.round(lexNorm * 100) / 100,
        intent: Math.round(intentNorm * 100) / 100,
      });
    }

    results.sort((a, b) => b.score - a.score || a.title.length - b.title.length);
    const seen = new Set();
    const out = [];
    for (const r of results) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      out.push(r);
      if (out.length >= limit) break;
    }
    return out;
  }

  const detect = q => {
    const s = normalize(q);
    const toks = tokenize.analyze(s).map(t => {
      const vs = [...t.variants];
      for (const v of t.variants) for (const s2 of (SYN.get(v) || [])) if (!vs.includes(s2)) vs.push(s2);
      return vs;
    });
    return detectIntents(s, toks);
  };

  return { search, normalize, tokenize, items, intents, detectIntents: detect };
}

if (typeof window !== 'undefined') window.SearchMatch = { createSearch, createNormalizer, createTokenizer };
