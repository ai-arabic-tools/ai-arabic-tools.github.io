/* ==========================================================================
   MP4Mute — شيل مسار الصوت من ملف MP4/MOV بدون أي مكتبة خارجية.
   بيشتغل على مستوى الحاوية: بينسخ بايتات الفيديو زي ما هي (نفس الكوديك ونفس
   الجودة) وبيرمي مسار/مسارات الصوت، وبيعيد بناء جدول أماكن الشرائح.
   ========================================================================== */
(function (root) {
  'use strict';

  var CONTAINERS = {
    moov: 1, trak: 1, mdia: 1, minf: 1, stbl: 1, dinf: 1, edts: 1, udta: 1,
    mvex: 1, moof: 1, traf: 1, mfra: 1, ilst: 1
  };

  function u32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }
  function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
  function u64(b, o) { return u32(b, o) * 4294967296 + u32(b, o + 4); }
  function fourcc(b, o) {
    return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  }
  function put32(b, o, v) {
    b[o] = (v >>> 24) & 255; b[o + 1] = (v >>> 16) & 255; b[o + 2] = (v >>> 8) & 255; b[o + 3] = v & 255;
  }

  function parseBoxes(b, start, end) {
    var out = [], o = start, guard = 0;
    while (o + 8 <= end && guard++ < 100000) {
      var size = u32(b, o), type = fourcc(b, o + 4), hdr = 8;
      if (size === 1) {
        if (o + 16 > end) break;
        size = u64(b, o + 8); hdr = 16;
      } else if (size === 0) {
        size = end - o;
      }
      if (size < hdr || o + size > end) break;
      var box = { type: type, start: o, size: size, payloadStart: o + hdr, payloadEnd: o + size };
      if (CONTAINERS[type] && type !== 'ilst') box.children = parseBoxes(b, box.payloadStart, box.payloadEnd);
      out.push(box);
      o += size;
    }
    return out;
  }

  function child(box, type) {
    if (!box || !box.children) return null;
    for (var i = 0; i < box.children.length; i++) if (box.children[i].type === type) return box.children[i];
    return null;
  }
  function children(box, type) {
    var r = [];
    if (!box || !box.children) return r;
    for (var i = 0; i < box.children.length; i++) if (box.children[i].type === type) r.push(box.children[i]);
    return r;
  }

  function boxHeader(type, size) {
    var h = new Uint8Array(8);
    put32(h, 0, size);
    for (var i = 0; i < 4; i++) h[4 + i] = type.charCodeAt(i) & 255;
    return h;
  }

  function build(b, box, repl) {
    if (repl && repl.has(box)) {
      var p = repl.get(box);
      var h0 = boxHeader(box.type, p.length + 8);
      var o0 = new Uint8Array(h0.length + p.length);
      o0.set(h0, 0); o0.set(p, h0.length);
      return o0;
    }
    if (box.children) {
      var parts = [], total = 0;
      for (var i = 0; i < box.children.length; i++) {
        var c = build(b, box.children[i], repl);
        parts.push(c); total += c.length;
      }
      var out = new Uint8Array(total + 8);
      out.set(boxHeader(box.type, total + 8), 0);
      var at = 8;
      for (var j = 0; j < parts.length; j++) { out.set(parts[j], at); at += parts[j].length; }
      return out;
    }
    return b.subarray(box.start, box.payloadEnd);
  }

  function handlerType(b, trak) {
    var mdia = child(trak, 'mdia');
    var hdlr = child(mdia, 'hdlr');
    if (!hdlr || hdlr.payloadStart + 12 > hdlr.payloadEnd) return '';
    return fourcc(b, hdlr.payloadStart + 8);
  }

  function trackTimescale(b, trak) {
    var mdhd = child(child(trak, 'mdia'), 'mdhd');
    if (!mdhd) return 0;
    var v = b[mdhd.payloadStart];
    return v === 1 ? u32(b, mdhd.payloadStart + 20) : u32(b, mdhd.payloadStart + 12);
  }

  function trackDuration(b, trak) {
    var mdhd = child(child(trak, 'mdia'), 'mdhd');
    if (!mdhd) return 0;
    var v = b[mdhd.payloadStart];
    if (v === 1) return u64(b, mdhd.payloadStart + 24);
    return u32(b, mdhd.payloadStart + 16);
  }

  function trackSize(b, trak) {
    var tkhd = child(trak, 'tkhd');
    if (!tkhd) return { w: 0, h: 0 };
    var v = b[tkhd.payloadStart];
    var base = tkhd.payloadStart + (v === 1 ? 88 : 76);
    if (base + 8 > tkhd.payloadEnd) return { w: 0, h: 0 };
    return { w: Math.round(u32(b, base) / 65536), h: Math.round(u32(b, base + 4) / 65536) };
  }

  function trackCodec(b, trak) {
    var stsd = child(child(child(trak, 'mdia'), 'minf'), 'stbl');
    stsd = child(stsd, 'stsd');
    if (!stsd || stsd.payloadStart + 16 > stsd.payloadEnd) return '';
    return fourcc(b, stsd.payloadStart + 12);
  }

  /* كل شرائح (chunks) المسار: مكانها وحجمها في الملف الأصلي */
  function chunks(b, trak) {
    var stbl = child(child(child(trak, 'mdia'), 'minf'), 'stbl');
    if (!stbl) return null;
    var stsz = child(stbl, 'stsz'), stz2 = child(stbl, 'stz2');
    var stsc = child(stbl, 'stsc');
    var stco = child(stbl, 'stco'), co64 = child(stbl, 'co64');
    if (!stsc || (!stco && !co64)) return null;

    var sizes = [], i, n;
    if (stsz) {
      var fixed = u32(b, stsz.payloadStart + 4);
      n = u32(b, stsz.payloadStart + 8);
      if (n > 50000000) return null;
      for (i = 0; i < n; i++) sizes.push(fixed || u32(b, stsz.payloadStart + 12 + i * 4));
    } else if (stz2) {
      var field = b[stz2.payloadStart + 7];
      n = u32(b, stz2.payloadStart + 8);
      var p = stz2.payloadStart + 12;
      for (i = 0; i < n; i++) {
        if (field === 16) { sizes.push(u16(b, p + i * 2)); }
        else if (field === 8) { sizes.push(b[p + i]); }
        else { sizes.push((b[p + (i >> 1)] >> ((i % 2) ? 0 : 4)) & 15); }
      }
    } else {
      return null;
    }

    var stscCount = u32(b, stsc.payloadStart + 4);
    var map = [];
    for (i = 0; i < stscCount; i++) {
      var q = stsc.payloadStart + 8 + i * 12;
      map.push({ first: u32(b, q), per: u32(b, q + 4) });
    }
    if (!map.length) return null;

    var chunkCount = stco ? u32(b, stco.payloadStart + 4) : u32(b, co64.payloadStart + 4);
    var out = [], s = 0, k = 0;
    for (var c = 1; c <= chunkCount; c++) {
      while (k + 1 < map.length && map[k + 1].first <= c) k++;
      var per = map[k].per;
      var off = stco ? u32(b, stco.payloadStart + 8 + (c - 1) * 4) : u64(b, co64.payloadStart + 8 + (c - 1) * 8);
      var len = 0;
      for (var j = 0; j < per && s < sizes.length; j++, s++) len += sizes[s];
      if (!len) continue;
      if (off + len > b.length) return null;
      out.push({ off: off, len: len });
    }
    if (s !== sizes.length) {
      /* عدد الشرائح مش مطابق لجدول المقاسات — بنكمّل بالباقي في شريحة أخيرة */
      if (s < sizes.length) return null;
    }
    return { chunks: out, stco: stco, co64: co64, stscBox: stsc, totalSamples: sizes.length };
  }

  function analyze(buf) {
    var b = new Uint8Array(buf);
    var top = parseBoxes(b, 0, b.length);
    var moov = null, hasMoof = false, hasMdat = false, ftyp = null;
    for (var i = 0; i < top.length; i++) {
      if (top[i].type === 'moov') moov = top[i];
      else if (top[i].type === 'moof') hasMoof = true;
      else if (top[i].type === 'mdat') hasMdat = true;
      else if (top[i].type === 'ftyp') ftyp = top[i];
    }
    var info = {
      ok: false, container: ftyp ? fourcc(b, ftyp.payloadStart) : '', brand: '',
      video: [], audio: [], durationSec: 0, width: 0, height: 0, codec: '',
      hasMoof: hasMoof, hasMdat: hasMdat, audioBytes: 0
    };
    if (!ftyp || !moov) return info;
    info.brand = fourcc(b, ftyp.payloadStart);
    var traks = children(moov, 'trak');
    for (var t = 0; t < traks.length; t++) {
      var kind = handlerType(b, traks[t]);
      var ts = trackTimescale(b, traks[t]);
      var dur = trackDuration(b, traks[t]);
      if (kind === 'vide') {
        var sz = trackSize(b, traks[t]);
        info.video.push({ track: traks[t], timescale: ts, duration: dur, width: sz.w, height: sz.h, codec: trackCodec(b, traks[t]) });
        if (!info.width) { info.width = sz.w; info.height = sz.h; info.codec = trackCodec(b, traks[t]); info.durationSec = ts ? dur / ts : 0; }
      } else if (kind === 'soun') {
        info.audio.push({ track: traks[t], timescale: ts, duration: dur, codec: trackCodec(b, traks[t]) });
      }
    }
    info.ok = info.video.length > 0;
    return info;
  }

  /* بيرجّع { buffer, stats } أو بيرمي Error برسالة عربية */
  function mute(buf) {
    var b = new Uint8Array(buf);
    var top = parseBoxes(b, 0, b.length);
    var moov = null, ftyp = null, others = [];
    for (var i = 0; i < top.length; i++) {
      var bx = top[i];
      if (bx.type === 'moov') moov = bx;
      else if (bx.type === 'mdat' || bx.type === 'moof' || bx.type === 'mfra' || bx.type === 'free' || bx.type === 'skip') { /* هنعيد بناء الـmdat */ }
      else others.push(bx);
      if (bx.type === 'ftyp') ftyp = bx;
    }
    if (!moov) throw new Error('الملف مش MP4 سليم (مفيش moov).');
    if (!ftyp) throw new Error('الملف مش MP4 سليم (مفيش ftyp).');
    for (var q = 0; q < top.length; q++) if (top[q].type === 'moof') throw new Error('الملف مقسّم لقطاعات (fragmented MP4) — مش مدعوم دلوقتي.');

    var traks = children(moov, 'trak');
    var videoTraks = [], audioTraks = [], keepTraks = [];
    for (var t = 0; t < traks.length; t++) {
      var kind = handlerType(b, traks[t]);
      if (kind === 'vide') { videoTraks.push(traks[t]); keepTraks.push(traks[t]); }
      else if (kind === 'soun') { audioTraks.push(traks[t]); }
      else keepTraks.push(traks[t]);
    }
    if (!videoTraks.length) throw new Error('مفيش مسار فيديو في الملف ده.');
    if (!audioTraks.length) throw new Error('الفيديو ده أصلاً مفيهوش صوت.');

    /* اجمع شرائح الفيديو */
    var plans = [], videoBytes = 0;
    for (var v = 0; v < videoTraks.length; v++) {
      var ck = chunks(b, videoTraks[v]);
      if (!ck) throw new Error('مش قادر أقرا جدول شرائح الفيديو — يمكن الملف تالف أو بصيغة مختلفة.');
      var total = 0;
      for (var c = 0; c < ck.chunks.length; c++) total += ck.chunks[c].len;
      plans.push({ trak: videoTraks[v], info: ck, bytes: total });
      videoBytes += total;
    }

    /* moov جديد بدون مسارات الصوت */
    var newMoov = { type: 'moov', children: keepTraks.concat(children(moov, 'mvhd')).concat(children(moov, 'udta')).concat(children(moov, 'iods')) };
    /* ترتيب: mvhd الأول زي الأصل */
    newMoov.children = children(moov, 'mvhd').concat(keepTraks).concat(children(moov, 'udta')).concat(children(moov, 'iods'));

    var repl = new Map();
    /* استبدال stco/co64 بأماكن مبدئية (هنتحسب بعد ما نعرف مقاس moov) */
    var offsetSlots = [];
    for (var p = 0; p < plans.length; p++) {
      var inf = plans[p].info;
      if (inf.stco) {
        var pl = new Uint8Array(b.subarray(inf.stco.payloadStart, inf.stco.payloadEnd)).slice();
        offsetSlots.push({ box: inf.stco, payload: pl, count: inf.chunks.length, wide: false, base: 8 });
        repl.set(inf.stco, pl);
      } else {
        var pl2 = new Uint8Array(b.subarray(inf.co64.payloadStart, inf.co64.payloadEnd)).slice();
        offsetSlots.push({ box: inf.co64, payload: pl2, count: inf.chunks.length, wide: true, base: 8 });
        repl.set(inf.co64, pl2);
      }
    }

    /* moov مبدئي بأصفار عشان نعرف مقاسه بالظبط */
    var moovBytes = build(b, newMoov, repl);
    var ftypBytes = b.subarray(ftyp.start, ftyp.payloadEnd);
    var otherBytes = [];
    for (var o = 0; o < others.length; o++) otherBytes.push(b.subarray(others[o].start, others[o].payloadEnd));
    var preSize = ftypBytes.length;
    for (var oo = 0; oo < otherBytes.length; oo++) preSize += otherBytes[oo].length;
    var mdatStart = preSize + moovBytes.length;      /* أول بايت في الملف بعد الـmdat header */
    var dataStart = mdatStart + 8;

    /* اكتب أماكن الشرائح الجديدة */
    var cursor = dataStart, big = false;
    for (var s = 0; s < offsetSlots.length; s++) {
      var slot = offsetSlots[s], pl3 = slot.payload, chunksOf = plans[s].info.chunks;
      for (var ci = 0; ci < slot.count; ci++) {
        var val = cursor;
        if (slot.wide) {
          put32(pl3, slot.base + ci * 8, Math.floor(val / 4294967296));
          put32(pl3, slot.base + ci * 8 + 4, val % 4294967296);
        } else {
          if (val > 0xFFFFFFFF) { big = true; }
          put32(pl3, slot.base + ci * 4, val);
        }
        cursor += chunksOf[ci].len;
      }
    }
    if (big) throw new Error('الفيديو كبير أوي (أكبر من 4 جيجا) — مش هقدر أعدّله في المتصفح.');

    moovBytes = build(b, newMoov, repl);

    /* mdat جديد = بايتات الفيديو بس */
    var mdat = new Uint8Array(videoBytes + 8);
    mdat.set(boxHeader('mdat', videoBytes + 8), 0);
    var at = 8;
    for (var s2 = 0; s2 < plans.length; s2++) {
      var ch = plans[s2].info.chunks;
      for (var c2 = 0; c2 < ch.length; c2++) {
        mdat.set(b.subarray(ch[c2].off, ch[c2].off + ch[c2].len), at);
        at += ch[c2].len;
      }
    }

    var total = preSize + moovBytes.length + mdat.length;
    var outBuf = new Uint8Array(total);
    var w = 0;
    outBuf.set(ftypBytes, w); w += ftypBytes.length;
    for (var o2 = 0; o2 < otherBytes.length; o2++) { outBuf.set(otherBytes[o2], w); w += otherBytes[o2].length; }
    outBuf.set(moovBytes, w); w += moovBytes.length;
    outBuf.set(mdat, w);

    return {
      buffer: outBuf.buffer,
      stats: {
        before: b.length,
        after: total,
        saved: b.length - total,
        videoBytes: videoBytes,
        audioTracks: audioTraks.length
      }
    };
  }

  var API = { analyze: analyze, mute: mute };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.MP4Mute = API;
})(typeof window !== 'undefined' ? window : this);
