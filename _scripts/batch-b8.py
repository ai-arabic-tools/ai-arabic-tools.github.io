# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


# ١) قارئ QR من صورة
add(slug='qr-reader', name='قارئ QR من صورة', icon='📷',
    desc='تقرا كود QR من صورة أو من الكاميرا: ارفع صورة فيها QR، والأداة تطلّع النص أو اللينك جوّاها.',
    tile='قراءة كود QR من صورة أو كاميرا.',
    sub='ارفع صورة فيها QR، أو شغّل الكاميرا ووجّهها للكود.',
    act='اقرا الكود',
    how='إزاي بيشتغل',
    fields=['<label>صورة فيها QR<input id="file" type="file" accept="image/*"></label>',
            '<label style="flex-direction:row;align-items:center;gap:8px">أو استخدم الكاميرا<input id="cam" type="checkbox"></label>'],
    tips=['بيشتغل مع صور PNG وJPG، وبيقرا الكود حتى لو مايل شوية أو صغير.',
          'لو النص اللي جوّه الكود لينك، بيظهرلك زرار تفتحه.',
          'كل القراءة بتحصل جوّه متصفحك — الصورة مش بتترفع لأي سيرفر.'],
    scripts=['../vendor/jsqr.min.js'],
    js=u'''var NO_LIVE=true;
var STREAM=null, LOOP=null;
function decodeCanvas(c){
  var x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height);
  if(typeof jsQR!=='function'){ say('مكتبة القراءة مش محمّلة.'); return null }
  return jsQR(d.data,d.width,d.height,{inversionAttempts:'dontInvert'});
}
function show(code){
  if(!code){ say('مفيش QR واضح في الصورة دي.'); res(''); return }
  var txt=code.data||'';
  res(card('طول النص', txt.length+' حرف'));
  var isUrl=/^https?:\\/\\//i.test(txt);
  $('extra').innerHTML='<div class="tp-card" style="margin:14px 0;white-space:pre-wrap;line-height:1.9">'+
    txt.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div><div class="tp-acts">'+
    (isUrl?'<a class="tp-card" href="'+txt.replace(/"/g,'&quot;')+'" target="_blank" rel="noopener" style="padding:11px 18px;border-radius:12px;border:1px solid var(--accent);text-decoration:none">افتح اللينك</a>':'')+
    '<button type="button" id="cp">انسخ النص</button></div>';
  $('cp').onclick=function(){ if(navigator.clipboard)navigator.clipboard.writeText(txt); say('اتنسخ.') };
  say('اتقرا الكود.');
}
function stopCam(){
  if(LOOP){clearInterval(LOOP);LOOP=null}
  if(STREAM){STREAM.getTracks().forEach(function(t){t.stop()});STREAM=null}
}
function startCam(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ say('المتصفح مش سامح بالكاميرا.'); return }
  stopCam();
  navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(function(st){
    STREAM=st;
    var v=document.createElement('video'); v.autoplay=true; v.playsInline=true; v.srcObject=st;
    $('extra').innerHTML=''; $('extra').appendChild(v);
    v.style.width='100%'; v.style.maxWidth='420px'; v.style.borderRadius='12px';
    var c=canvasOf(640,480);
    LOOP=setInterval(function(){
      if(!v.videoWidth)return;
      c.width=v.videoWidth; c.height=v.videoHeight;
      c.getContext('2d').drawImage(v,0,0);
      var code=decodeCanvas(c);
      if(code){ stopCam(); show(code); }
    },400);
    say('وجّه الكاميرا ناحية الكود…');
  }).catch(function(){ say('مقدرتش أفتح الكاميرا — ارفع صورة بدل منها.') });
}
function run(){
  if($('cam').checked){ startCam(); return }
  stopCam();
  var f=$('file').files&&$('file').files[0];
  if(!f){ say('ارفع صورة فيها QR الأول.'); return }
  loadImg(f,function(img){
    var c=canvasOf(img.width,img.height);
    c.getContext('2d').drawImage(img,0,0);
    show(decodeCanvas(c));
  });
}
function resetExtra(){ stopCam() }''')


# ٢) مولّد كلمات متقاطعة
add(slug='crossword', name='مولّد كلمات متقاطعة', icon='🧩',
    desc='يعمل شبكة كلمات متقاطعة من الكلمات والتلميحات اللي تكتبها، ويرسمها ويطلّع مفاتيح الحل.',
    tile='شبكة كلمات متقاطعة من كلماتك وتلميحاتك.',
    sub='اكتب كل كلمة وتلميحها في سطر (كلمة = تلميح)، والأداة ترتّبهم في شبكة.',
    act='اعمل الشبكة',
    how='إزاي بتترتّب',
    fields=['<label>الكلمات والتلميحات<textarea id="words" rows="8">قاهرة = عاصمة مصر\nنيل = أطول أنهار العالم\nاهرامات = مقابر الفراعنة\nسفنكس = تمثال بجسم أسد\nاسكندرية = عروس البحر المتوسط\nصحراء = أرض واسعة قليلة المطر</textarea></label>'],
    tips=['الأداة بتحشر الكلمات على تقاطعات الحروف، فكل كلمة بتتقاطع مع اللي قبلها.',
          'الكلمات اللي مبتلاقيش تقاطع بتتساب بره الشبكة، وبتظهرلك في ملاحظة.',
          'الحروف العربية بتتكتب زي ما هي، والشبكة بتترسم في المتصفح.',
          '«إظهار الحل» بيملا كل الخانات.'],
    js=u'''var NO_LIVE=true;
function parse(){
  return ($('words').value||'').split('\\n').map(function(l){
    var m=l.split('='); if(m.length<2)return null;
    var w=m[0].trim().replace(/\\s+/g,''), c=m[1].trim();
    if(!w||!c)return null; return {w:w,c:c};
  }).filter(Boolean);
}
function build(list){
  var grid={}, placed=[], skipped=[];
  function has(r,c){return grid[r+','+c]!==undefined}
  function canPlace(w,r,c,dir){
    for(var i=0;i<w.length;i++){
      var rr=dir==='v'?r+i:r, cc=dir==='h'?c+i:c;
      var cell=grid[rr+','+cc];
      if(cell!==undefined&&cell!==w[i])return false;
      if(cell===undefined){
        var a=dir==='v'?grid[rr+','+(cc-1)]:grid[(rr-1)+','+cc];
        var b=dir==='v'?grid[rr+','+(cc+1)]:grid[(rr+1)+','+cc];
        if(a!==undefined||b!==undefined)return false;
      }
    }
    var beforeR=dir==='v'?r-1:r, beforeC=dir==='h'?c-1:c;
    var afterR=dir==='v'?r+w.length:r, afterC=dir==='h'?c+w.length:c;
    if(has(beforeR,beforeC)||has(afterR,afterC))return false;
    return true;
  }
  function put(w,r,c,dir){
    for(var i=0;i<w.length;i++){
      var rr=dir==='v'?r+i:r, cc=dir==='h'?c+i:c;
      grid[rr+','+cc]=w[i];
    }
    placed.push({w:w,r:r,c:c,dir:dir});
  }
  var first=list[0];
  put(first.w,0,0,'h');
  for(var k=1;k<list.length;k++){
    var it=list[k], done=false;
    for(var pi=0;pi<placed.length&&!done;pi++){
      var p=placed[pi];
      for(var i=0;i<p.w.length&&!done;i++){
        var ch=p.w[i], j=it.w.indexOf(ch);
        if(j<0)continue;
        var pr=p.dir==='v'?p.r+i:p.r, pc=p.dir==='v'?p.c:p.c+i;
        var dir=p.dir==='v'?'h':'v';
        var r=dir==='v'?pr-j:pr, c=dir==='h'?pc-j:pc;
        if(canPlace(it.w,r,c,dir)){ put(it.w,r,c,dir); done=true; }
      }
    }
    if(!done) skipped.push(it.w);
  }
  var rs=Object.keys(grid).map(function(k){return +k.split(',')[0]});
  var cs=Object.keys(grid).map(function(k){return +k.split(',')[1]});
  return {grid:grid, placed:placed, skipped:skipped,
          r0:Math.min.apply(null,rs), r1:Math.max.apply(null,rs),
          c0:Math.min.apply(null,cs), c1:Math.max.apply(null,cs)};
}
function run(){
  var list=parse();
  if(list.length<2){ say('اكتب كلمتين على الأقل بالشكل: كلمة = تلميح'); return }
  var res1=build(list);
  var rows=res1.r1-res1.r0+1, cols=res1.c1-res1.c0+1;
  if(rows>40||cols>40){ say('الشبكة كبيرة أوي — قلّل الكلمات.'); return }
  // numbering
  var starts={}, num=0;
  for(var r=res1.r0;r<=res1.r1;r++)for(var c=res1.c0;c<=res1.c1;c++){
    if(!res1.grid[r+','+c])continue;
    var left=res1.grid[r+','+(c-1)], up=res1.grid[(r-1)+','+c];
    var right=res1.grid[r+','+(c+1)], down=res1.grid[(r+1)+','+c];
    if((left===undefined&&right!==undefined)||(up===undefined&&down!==undefined)){
      num++; starts[r+','+c]=num;
    }
  }
  var h='<div style="overflow:auto;margin:14px 0;display:flex;justify-content:center"><table style="border-collapse:collapse;direction:rtl">';
  for(var r2=res1.r0;r2<=res1.r1;r2++){
    h+='<tr>';
    for(var c2=res1.c0;c2<=res1.c1;c2++){
      var ch=res1.grid[r2+','+c2];
      var n=starts[r2+','+c2];
      if(!ch){ h+='<td style="width:34px;height:34px"></td>'; continue }
      h+='<td style="width:38px;height:38px;border:1px solid #2a2140;text-align:center;position:relative;font-weight:700;color:#14101f;background:#fff">'+
         '<span class="cw-n" style="position:absolute;top:1px;right:3px;font-size:9px;color:#7b7694;font-weight:400">'+(n||'')+'</span>'+
         '<span class="cw-l" style="visibility:hidden;font-size:18px">'+ch+'</span></td>';
    }
    h+='</tr>';
  }
  h+='</table></div>';
  var clues='<div class="tp-card" style="margin:14px 0;line-height:1.9">';
  for(var i2=0;i2<res1.placed.length;i2++){
    var p=res1.placed[i2], st=starts[p.r+','+p.c];
    clues+='<div><b>'+(st||'')+'.</b> '+(p.dir==='h'?'أفقي':'رأسي')+' — '+p.w.length+' حروف: '+
      (list.filter(function(x){return x.w===p.w})[0]||{}).c+'</div>';
  }
  if(res1.skipped.length) clues+='<div style="margin-top:8px;color:var(--muted)">مش لاقيين تقاطع لـ: '+res1.skipped.join('، ')+'</div>';
  clues+='</div>';
  $('extra').innerHTML=h+clues+'<div class="tp-acts"><button type="button" id="sol">إظهار الحل</button><button type="button" class="ghost" id="pr">اطبع</button></div>';
  $('sol').onclick=function(){
    Array.prototype.forEach.call(document.querySelectorAll('.cw-l'),function(e){e.style.visibility='visible'});
    say('ده الحل.');
  };
  $('pr').onclick=function(){ window.print() };
  res(card('الكلمات', String(res1.placed.length))+card('المقاس', cols+'×'+rows));
  say('الشبكة جاهزة — '+(res1.skipped.length?res1.skipped.length+' كلمة بره الشبكة.':'كل الكلمات دخلت.'));
}
function resetExtra(){}''')


# ٣) مولّد جدول حصص
add(slug='class-schedule', name='مولّد جدول حصص', icon='🏫',
    desc='جدول حصص مدرسي أسبوعي: تحدد الأيام والحصص والمواد، ويطلعلك جدول بالمواعيد جاهز للطباعة أو التنزيل.',
    tile='جدول حصص أسبوعي بالمواعيد جاهز للطبع.',
    sub='حدد الأيام وعدد الحصص والمواد، واضغط «اعمل الجدول».',
    act='اعمل الجدول',
    how='إزاي بيتوزّع',
    fields=['<label>أيام الأسبوع<input id="days" type="number" min="1" max="7" value="5"></label>',
            '<label>حصص في اليوم<input id="per" type="number" min="1" max="10" value="6"></label>',
            '<label>بداية اليوم<input id="start" type="time" value="08:00"></label>',
            '<label>مدة الحصة (دقيقة)<input id="dur" type="number" min="20" max="120" value="45"></label>',
            '<label>راحة بين الحصص (دقيقة)<input id="brk" type="number" min="0" max="60" value="5"></label>',
            '<label>المواد — كل مادة في سطر<textarea id="subs" rows="6">رياضيات\nلغة عربية\nعلوم\nإنجليزي\nدراسات\nدين</textarea></label>'],
    tips=['المواد بتتوزّع على الأيام بالترتيب، ولو المواد أقل من الحصص بتتكرر.',
          'المواعيد بتتحسب من بداية اليوم ومدة الحصة والراحة.',
          '«نزّل CSV» بيفتح الملف في Excel أو Google Sheets.'],
    js=u'''var NO_LIVE=true;
var LAST=null;
function run(){
  var nd=Math.max(1,Math.min(7,+$('days').value||5));
  var per=Math.max(1,Math.min(10,+$('per').value||6));
  var dur=Math.max(20,Math.min(120,+$('dur').value||45));
  var brk=Math.max(0,Math.min(60,+$('brk').value||0));
  var st=($('start').value||'08:00').split(':');
  var t0=(+st[0])*60+(+st[1]);
  var subs=($('subs').value||'').split('\\n').map(function(s){return s.trim()}).filter(Boolean);
  if(!subs.length){ say('اكتب مادة واحدة على الأقل.'); return }
  var dayNames=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
  function hhmm(m){var h=Math.floor(m/60)%24,mi=m%60;return (h<10?'0':'')+h+':'+(mi<10?'0':'')+mi}
  var h='<div style="overflow:auto;margin:14px 0"><table style="border-collapse:collapse;font-size:13px;min-width:560px">';
  h+='<thead><tr><th style="padding:8px;border:1px solid var(--line)">الحصة</th>';
  for(var d=0;d<nd;d++)h+='<th style="padding:8px;border:1px solid var(--line)">'+dayNames[d]+'</th>';
  h+='</tr></thead><tbody>';
  var k=0;
  for(var p=0;p<per;p++){
    var s0=t0+p*(dur+brk);
    h+='<tr><td style="padding:8px;border:1px solid var(--line);white-space:nowrap">'+(p+1)+'<br><small>'+hhmm(s0)+'</small></td>';
    for(var d2=0;d2<nd;d2++){
      var sub=subs[k%subs.length]; k++;
      h+='<td style="padding:8px;border:1px solid var(--line)">'+sub+'</td>';
    }
    h+='</tr>';
  }
  h+='</tbody></table></div><div class="tp-acts"><button type="button" id="csv">نزّل CSV</button><button type="button" class="ghost" id="pr">اطبع</button></div>';
  $('extra').innerHTML=h;
  LAST={nd:nd,per:per,days:dayNames,subs:subs,dur:dur,brk:brk,t0:t0,hhmm:hhmm};
  $('csv').onclick=function(){
    var lines=['الحصة,الوقت,'+dayNames.slice(0,nd).join(',')];
    var kk=0;
    for(var p2=0;p2<per;p2++){
      var row=[String(p2+1), hhmm(t0+p2*(dur+brk))];
      for(var d3=0;d3<nd;d3++){ row.push(subs[kk%subs.length]); kk++ }
      lines.push(row.join(','));
    }
    dl(new Blob(['\\ufeff'+lines.join('\\n')],{type:'text/csv;charset=utf-8'}),'class-schedule.csv');
    say('اتنزّل.');
  };
  $('pr').onclick=function(){window.print()};
  res(card('الأيام', String(nd))+card('حصص اليوم', String(per))+card('آخر حصة', hhmm(t0+(per-1)*(dur+brk))));
  say('الجدول جاهز.');
}
function resetExtra(){}''')


io.open('/tmp/b8.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False))
print('tools:', len(T))
