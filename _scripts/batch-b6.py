# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


# ١) منبّه متصفح
add(slug='alarm', name='منبّه متصفح', icon='⏰',
    desc='منبّه بسيط بيشتغل جوّه الصفحة: تختار الوقت والنغمة، والصفحة ترنّ في الميعاد.',
    tile='منبّه بوقت ونغمة، بيشتغل من غير أي تطبيق.',
    sub='اختار الوقت واضغط «شغّل المنبّه»، وسيب الصفحة مفتوحة.',
    act='شغّل المنبّه',
    fields=['<label>وقت المنبّه<input id="at" type="time" value="07:00"></label>',
            '<label>النغمة<select id="tone"><option value="1">رنّة واحدة</option><option value="2">ثلاث رنّات</option><option value="5">خمس رنّات</option></select></label>'],
    tips=['المنبّه بيشتغل والصفحة مفتوحة بس — لو قفلت التاب مش هيرن.',
          'الصوت بيطلع من المتصفح نفسه، مفيش أي تطبيق ولا إشعار خارجي.',
          'لو الوقت اللي اختارته عدّى، المنبّه هيرن نفس الوقت بكرة.'],
    js=u'''var NO_LIVE=true;
var TM=null, IV=null, TARGET=null;
function beep(times){
  var C=window.AudioContext||window.webkitAudioContext; if(!C){say('المتصفح مش سامح بالصوت.');return}
  var ac=new C();
  for(var i=0;i<times;i++){
    var o=ac.createOscillator(), g=ac.createGain();
    o.type='sine'; o.frequency.value=880;
    var t0=ac.currentTime+i*0.5;
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.35,t0+0.03);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+0.38);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0+0.42);
  }
  setTimeout(function(){try{ac.close()}catch(e){}}, times*520+900);
}
function fire(){
  say('المنبّه رنّ!'); beep(+$('tone').value||1);
  var i=0; var iv=setInterval(function(){document.title=(i%2?'⏰ ':'')+'منبّه'; i++; if(i>9){clearInterval(iv);document.title='منبّه'}},500);
}
function tick(){
  if(!TARGET)return;
  var ms=TARGET-new Date(); if(ms<0)ms=0;
  var h=Math.floor(ms/3600000), m=Math.floor(ms%3600000/60000), s=Math.floor(ms%60000/1000);
  res(card('فاضل', h+' س '+m+' د '+s+' ث')+card('الوقت', $('at').value));
}
function run(){
  var v=$('at').value; if(!v){say('اختار الوقت الأول.');return}
  var p=v.split(':'), now=new Date();
  TARGET=new Date(now.getFullYear(),now.getMonth(),now.getDate(),+p[0],+p[1],0,0);
  if(TARGET<=now)TARGET.setDate(TARGET.getDate()+1);
  if(TM)clearTimeout(TM);
  TM=setTimeout(fire, TARGET-now);
  if(IV)clearInterval(IV); IV=setInterval(tick,1000); tick();
  say('المنبّه متظبّط. سيب الصفحة مفتوحة.');
}
function resetExtra(){ if(TM)clearTimeout(TM); if(IV)clearInterval(IV); TARGET=null; document.title='منبّه'; }''')


# ٢) مولّد جداول مذاكرة
add(slug='study-plan', name='مولّد جداول مذاكرة', icon='📅',
    desc='جدول مذاكرة تلقائي: تدخل عدد المواد والأيام والساعات، ويطلعلك توزيع يوم بيوم مع يوم مراجعة.',
    tile='جدول مذاكرة يوم بيوم على قد وقتك.',
    sub='اكتب عدد المواد والأيام المتاحة والساعات في اليوم.',
    act='اعمل الجدول',
    how='إزاي بيتوزّع',
    fields=['<label>عدد المواد<input id="subj" type="number" min="1" max="12" value="5"></label>',
            '<label>أيام متاحة<input id="days" type="number" min="1" max="120" value="14"></label>',
            '<label>ساعات في اليوم<input id="hrs" type="number" min="1" max="12" step="0.5" value="3"></label>',
            '<label>أسماء المواد (اختياري، كل مادة في سطر)<textarea id="names" rows="3" placeholder="رياضيات&#10;فيزياء"></textarea></label>'],
    tips=['الجدول بيدوّر المواد بالترتيب، وكل يوم بياخد نصيب من كل مادة على قد ساعاتك.',
          'آخر يومين بيتحجزوا للمراجعة الشاملة لو الأيام تكفي.',
          'الجدول بيتحسب جوّه متصفحك، ومفيش أي بيانات بتطلع من جهازك.'],
    js=u'''var NO_LIVE=true;
function run(){
  var ns=Math.max(1,Math.min(12,+$('subj').value||1));
  var nd=Math.max(1,Math.min(120,+$('days').value||1));
  var ph=Math.max(1,Math.min(12,+$('hrs').value||1));
  var nm=($('names').value||'').split('\\n').map(function(s){return s.trim()}).filter(Boolean);
  var subs=[]; for(var i=0;i<ns;i++) subs.push(nm[i]||('مادة '+(i+1)));
  var rev=nd>=4?2:0, study=nd-rev;
  var h='<table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th style="text-align:start;padding:8px;border-bottom:1px solid var(--line)">اليوم</th><th style="text-align:start;padding:8px;border-bottom:1px solid var(--line)">الخطة</th></tr></thead><tbody>';
  var k=0;
  for(var d=1;d<=nd;d++){
    var cell='';
    if(d>study){
      cell='<b>مراجعة شاملة</b> — راجع ملخصات كل المواد وحل نموذج امتحان.';
    } else {
      var per=ph/subs.length, parts=[];
      for(var j=0;j<subs.length;j++){
        var s=subs[(k+j)%subs.length];
        parts.push(s+' ('+money(per,1)+' س)');
      }
      k++; cell=parts.join(' · ');
    }
    h+='<tr><td style="padding:8px;border-bottom:1px solid var(--line);white-space:nowrap">يوم '+d+'</td><td style="padding:8px;border-bottom:1px solid var(--line)">'+cell+'</td></tr>';
  }
  h+='</tbody></table>';
  $('extra').innerHTML=h+'<div class="tp-acts"><button type="button" id="cp">انسخ الجدول</button></div>';
  $('cp').onclick=function(){
    var lines=['اليوم\\tالخطة'];
    Array.prototype.forEach.call(document.querySelectorAll('#extra tbody tr'),function(tr){
      lines.push(tr.children[0].textContent+'\\t'+tr.children[1].textContent);
    });
    if(navigator.clipboard)navigator.clipboard.writeText(lines.join('\\n'));
    say('اتنسخ.');
  };
  res(card('أيام الدراسة', String(study))+card('أيام مراجعة', String(rev))+card('ساعات كل يوم', money(ph,1)));
  say('الجدول جاهز — عدّل الأرقام لو عايز توزيع تاني.');
}
function resetExtra(){}''')


# ٣) مؤقّت بومودورو
add(slug='pomodoro', name='مؤقّت بومودورو', icon='🍅',
    desc='مؤقّت بومودورو: شغل مركّز ثم راحة قصيرة، بعدد جلسات تحدده، مع تنبيه صوتي في آخر كل مرحلة.',
    tile='بومودورو بجلسات وراحة وتنبيه صوتي.',
    sub='اضبط مدة الشغل والراحة وعدد الجلسات، واضغط «ابدأ».',
    act='ابدأ / وقّف',
    how='إزاي بيشتغل',
    fields=['<label>دقايق الشغل<input id="w" type="number" min="1" max="120" value="25"></label>',
            '<label>دقايق الراحة<input id="b" type="number" min="1" max="60" value="5"></label>',
            '<label>عدد الجلسات<input id="r" type="number" min="1" max="12" value="4"></label>'],
    tips=['كل جلسة شغل وراها راحة قصيرة، وبعد آخر جلسة راحة طويلة.',
          'التنبيه صوت قصير من المتصفح، مفيش إشعارات ولا تطبيقات.',
          'المؤقّت بيمشي والصفحة مفتوحة، ولو قفلتها بيرجع من الأول.'],
    js=u'''var NO_LIVE=true;
var IV=null, LEFT=0, PHASE='idle', DONE=0;
function beep(hi){
  var C=window.AudioContext||window.webkitAudioContext; if(!C)return;
  var ac=new C(), o=ac.createOscillator(), g=ac.createGain();
  o.type='sine'; o.frequency.value=hi?1040:660;
  g.gain.setValueAtTime(0.0001,ac.currentTime); g.gain.exponentialRampToValueAtTime(0.3,ac.currentTime+0.03);
  g.gain.exponentialRampToValueAtTime(0.0001,ac.currentTime+0.5);
  o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+0.55);
  setTimeout(function(){try{ac.close()}catch(e){}},900);
}
function paint(){
  var m=Math.floor(LEFT/60), s=LEFT%60;
  var lab=PHASE==='work'?'وقت الشغل':(PHASE==='break'?'راحة':'متوقّف');
  res(card(lab, m+':'+(s<10?'0':'')+s, PHASE==='work'?'tp-next':'')+card('خلصت', DONE+' / '+(+$('r').value||1)));
}
function tick(){
  LEFT--; if(LEFT<=0){ next(); return; }
  paint();
}
function next(){
  var total=+$('r').value||1;
  if(PHASE==='work'){ DONE++; if(DONE>=total){ PHASE='idle'; stop(); beep(true); say('خلصت كل الجلسات — خد راحة طويلة.'); paint(); return } PHASE='break'; LEFT=(+$('b').value||5)*60; beep(false); }
  else { PHASE='work'; LEFT=(+$('w').value||25)*60; beep(true); }
  paint();
}
function stop(){ if(IV){clearInterval(IV);IV=null} }
function run(){
  if(IV){ stop(); say('اتوقّف مؤقتًا. اضغط تاني لتكمل من الأول.'); return }
  if(PHASE==='idle'){ PHASE='work'; LEFT=(+$('w').value||25)*60; DONE=0 }
  IV=setInterval(tick,1000); paint(); say('شغّال… سيب الصفحة مفتوحة.');
}
function resetExtra(){ stop(); PHASE='idle'; LEFT=0; DONE=0; }''')


# ٤) مدوزن جيتار
add(slug='guitar-tuner', name='مدوزن جيتار', icon='🎸',
    desc='مدوزن جيتار بيشغّل نغمة كل وتر بترددها الصح، عشان تظبط الجيتار بالأذن من غير مايك.',
    tile='نغمات الأوتار الستة بتوليد صوت في المتصفح.',
    sub='اختار الدوزان واضغط على الوتر اللي عايز تظبطه.',
    act='جهّز الأوتار',
    how='إزاي تظبط',
    fields=['<label>الدوزان<select id="tun"><option value="0">قياسي E A D G B E</option><option value="1">دروب D  D A D G B E</option><option value="2">نص درجة تحت</option></select></label>',
            '<label>مدة النغمة (ثانية)<input id="dur" type="number" min="1" max="10" value="3"></label>'],
    tips=['اضغط على الوتر وسمّع النغمة، وظبّط المفتاح لحد ما الصوتين يتطابقوا.',
          'الأوتار من التخين للرفيع: E2 · A2 · D3 · G3 · B3 · E4.',
          'الصوت بيتولّد في المتصفح (Web Audio)، مفيش أي ملف صوتي بيتحمّل.'],
    js=u'''var NO_LIVE=true;
var AC=null;
var BASE=[82.41,110.00,146.83,196.00,246.94,329.63];
var NAMES=['E2','A2','D3','G3','B3','E4'];
function freqs(){
  var t=+$('tun').value||0, f=BASE.slice();
  if(t===1)f[0]=73.42;
  if(t===2)f=f.map(function(x){return x*Math.pow(2,-1/12)});
  return f;
}
function play(hz){
  var C=window.AudioContext||window.webkitAudioContext; if(!C){say('المتصفح مش سامح بالصوت.');return}
  if(!AC)AC=new C();
  if(AC.state==='suspended')AC.resume();
  var dur=Math.max(1,Math.min(10,+$('dur').value||3));
  var o=AC.createOscillator(), g=AC.createGain();
  o.type='triangle'; o.frequency.value=hz;
  var t0=AC.currentTime;
  g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.28,t0+0.05);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+dur+0.05);
  say('بيدوّن '+Math.round(hz*100)/100+' هرتز…');
}
function run(){
  var f=freqs();
  if(!$('strings')){
    var h='<div class="tp-acts" style="flex-wrap:wrap">';
    for(var i=0;i<6;i++)h+='<button type="button" data-f="'+i+'">وتر '+(i+1)+' · '+NAMES[i]+'</button>';
    h+='</div>';
    $('extra').innerHTML=h;
    Array.prototype.forEach.call($('extra').querySelectorAll('button'),function(b){
      b.onclick=function(){ play(freqs()[+b.getAttribute('data-f')]) };
    });
  }
  res(card('الوتر الأول', money(f[0],2)+' Hz')+card('الوتر السادس', money(f[5],2)+' Hz'));
}
function resetExtra(){}''')


# ٥) صانع توقيع يدوي
add(slug='signature-maker', name='صانع توقيع يدوي', icon='✍️',
    desc='ارسم توقيعك بالماوس أو بالإصبع على شاشة، ونزّله PNG بخلفية شفافة تستخدمه في المستندات.',
    tile='توقيع مرسوم بالإيد وتنزيل PNG شفاف.',
    sub='ارسم في المربّع، وبعدين نزّل الصورة.',
    acts=False,
    how='نصايح للتوقيع',
    fields=['<label>اللون<input id="col" type="color" value="#14101f"></label>',
            '<label>سُمك الخط<input id="wid" type="range" min="1" max="8" value="3"></label>',
            '<label style="flex-direction:row;align-items:center;gap:8px">خلفية شفافة<input id="tr" type="checkbox" checked></label>'],
    tips=['التوقيع بيتنزّل PNG بخلفية شفافة، جاهز تحطه في Word أو PDF.',
          'استخدم الماوس أو صباعك على الموبايل، والخط بيتنعّم تلقائيًا.',
          'الصورة بتتولّد جوّه متصفحك، مفيش أي رفع لأي سيرفر.'],
    js=u'''var PAD=null, CTX=null, DOWN=false, STACK=[];
function pos(e){
  var r=PAD.getBoundingClientRect();
  var x=(e.clientX-r.left)*(PAD.width/r.width), y=(e.clientY-r.top)*(PAD.height/r.height);
  return {x:x,y:y};
}
function push(){ try{STACK.push(CTX.getImageData(0,0,PAD.width,PAD.height)); if(STACK.length>15)STACK.shift()}catch(e){} }
function clearPad(){
  CTX.clearRect(0,0,PAD.width,PAD.height);
  if(!$('tr').checked){CTX.fillStyle='#fff';CTX.fillRect(0,0,PAD.width,PAD.height)}
  STACK=[];
}
function run(){
  if(PAD)return;
  $('extra').innerHTML='<canvas id="pad" width="1000" height="400" style="width:100%;max-width:1000px;border:1px solid var(--line-strong);border-radius:14px;background:'+($('tr').checked?'transparent':'#fff')+';touch-action:none;cursor:crosshair"></canvas>'+
    '<div class="tp-acts"><button type="button" class="ghost" id="un">تراجع</button><button type="button" class="ghost" id="cl">امسح</button><button type="button" id="sv">نزّل PNG</button></div>';
  PAD=$('pad'); CTX=PAD.getContext('2d');
  CTX.lineCap='round'; CTX.lineJoin='round';
  clearPad();
  function down(e){ DOWN=true; push(); var p=pos(e); CTX.beginPath(); CTX.moveTo(p.x,p.y); CTX.lineWidth=+$('wid').value; CTX.strokeStyle=$('col').value; e.preventDefault() }
  function move(e){ if(!DOWN)return; var p=pos(e); CTX.lineTo(p.x,p.y); CTX.stroke(); e.preventDefault() }
  function up(){ DOWN=false }
  PAD.addEventListener('pointerdown',down); PAD.addEventListener('pointermove',move);
  window.addEventListener('pointerup',up);
  $('un').onclick=function(){ var d=STACK.pop(); if(d){CTX.putImageData(d,0,0)} };
  $('cl').onclick=function(){ clearPad(); say('اتمسح.') };
  $('sv').onclick=function(){
    PAD.toBlob(function(b){ dl(b,'signature.png'); say('التوقيع اتنزّل.'); },'image/png');
  };
  $('tr').onchange=function(){ clearPad(); PAD.style.background=$('tr').checked?'transparent':'#fff' };
  res(card('المقاس', PAD.width+'×'+PAD.height)+card('الخلفية', $('tr').checked?'شفافة':'بيضا'));
  say('ارسم توقيعك في المربّع.');
}
function resetExtra(){}''')


# ٦) لوحة رسم بسيطة
add(slug='drawing-board', name='لوحة رسم بسيطة', icon='🎨',
    desc='لوحة رسم في المتصفح: ألوان وسُمك خط وممحاة وتراجع، وتنزيل الرسمة PNG من غير أي تسجيل.',
    tile='لوحة رسم بالألوان والممحاة وتنزيل PNG.',
    sub='اختار اللون والسُمك وابدأ ترسم.',
    acts=False,
    how='إزاي ترسم',
    fields=['<label>اللون<input id="col" type="color" value="#5b8cff"></label>',
            '<label>سُمك الخط<input id="wid" type="range" min="1" max="40" value="6"></label>',
            '<label style="flex-direction:row;align-items:center;gap:8px">ممحاة<input id="er" type="checkbox"></label>',
            '<label>خلفية<input id="bg" type="color" value="#ffffff"></label>'],
    tips=['«تراجع» بيرجّع آخر خطوة، و«امسح» بيبدأ لوحة جديدة.',
          'الممحاة بترسم بلون الخلفية، فسهلة تصلّح أي خط.',
          'الرسمة بتتنزّل PNG من جهازك، مفيش أي رفع لأي سيرفر.'],
    js=u'''var PAD=null, CTX=null, DOWN=false, STACK=[];
function pos(e){var r=PAD.getBoundingClientRect();return {x:(e.clientX-r.left)*(PAD.width/r.width), y:(e.clientY-r.top)*(PAD.height/r.height)}}
function push(){try{STACK.push(CTX.getImageData(0,0,PAD.width,PAD.height)); if(STACK.length>15)STACK.shift()}catch(e){}}
function fillBg(){CTX.fillStyle=$('bg').value;CTX.fillRect(0,0,PAD.width,PAD.height)}
function run(){
  if(PAD)return;
  $('extra').innerHTML='<canvas id="pad" width="1000" height="560" style="width:100%;max-width:1000px;border:1px solid var(--line-strong);border-radius:14px;touch-action:none;cursor:crosshair"></canvas>'+
    '<div class="tp-acts"><button type="button" class="ghost" id="un">تراجع</button><button type="button" class="ghost" id="cl">امسح</button><button type="button" id="sv">نزّل PNG</button></div>';
  PAD=$('pad'); CTX=PAD.getContext('2d');
  CTX.lineCap='round'; CTX.lineJoin='round'; fillBg();
  function down(e){DOWN=true;push();var p=pos(e);CTX.beginPath();CTX.moveTo(p.x,p.y);CTX.lineWidth=+$('wid').value;CTX.strokeStyle=$('er').checked?$('bg').value:$('col').value;e.preventDefault()}
  function move(e){if(!DOWN)return;var p=pos(e);CTX.lineTo(p.x,p.y);CTX.stroke();e.preventDefault()}
  function up(){DOWN=false}
  PAD.addEventListener('pointerdown',down); PAD.addEventListener('pointermove',move); window.addEventListener('pointerup',up);
  $('un').onclick=function(){var d=STACK.pop(); if(d)CTX.putImageData(d,0,0)};
  $('cl').onclick=function(){fillBg();STACK=[];say('لوحة جديدة.')};
  $('sv').onclick=function(){PAD.toBlob(function(b){dl(b,'drawing.png');say('الرسمة اتنزّلت.')},'image/png')};
  $('bg').onchange=function(){fillBg()};
  res(card('المقاس', PAD.width+'×'+PAD.height)+card('اللون', $('col').value));
  say('ابدأ الرسم في المربّع.');
}
function resetExtra(){}''')


io.open('/tmp/b6.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False))
print('tools:', len(T))
