# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


# ١) صانع إنفوجرافيك بسيط
add(slug='infographic', name='صانع إنفوجرافيك بسيط', icon='📊',
    desc='إنفوجرافيك جاهز للنشر: تكتب عنوان وأرقام، والأداة ترسم صورة ١٠٨٠×١٣٥٠ بأعمدة ولون تختاره وتنزّلها PNG.',
    tile='إنفوجرافيك ١٠٨٠×١٣٥٠ من أرقامك، تنزيل PNG.',
    sub='اكتب العنوان والبنود (اسم = رقم في كل سطر)، واختار اللون.',
    act='اعمل الإنفوجرافيك',
    how='إزاي بيتعمل',
    fields=['<label>العنوان<input id="ttl" type="text" value="حصيلة الشهر"></label>',
            '<label>سطر تحت العنوان<input id="sub" type="text" value="أرقام مختصرة في صورة واحدة"></label>',
            '<label>البنود — اسم = رقم في كل سطر<textarea id="rows" rows="5">مبيعات=120\nعملاء جدد=48\nطلبات=310\nمتوسط الفاتورة=650</textarea></label>',
            '<label>اللون<input id="col" type="color" value="#5b8cff"></label>'],
    tips=['الأعمدة بتتدرّج على أكبر رقم في القايمة، والأرقام بتظهر جنب كل عمود.',
          'المقاس ١٠٨٠×١٣٥٠ مناسب للستوري والمنشورات المربعة.',
          'الصورة بتترسم جوّه متصفحك، مفيش أي رفع لأي سيرفر.'],
    js=u'''var NO_LIVE=true;
function parseRows(){
  return ($('rows').value||'').split('\\n').map(function(l){
    var m=l.split('='); if(m.length<2)return null;
    var k=m[0].trim(), v=parseFloat(m[1].replace(/[^0-9.\\-]/g,''));
    if(!k||!isFinite(v))return null; return {k:k,v:v};
  }).filter(Boolean);
}
function drawInfo(){
  var rows=parseRows(); if(!rows.length){say('اكتب بند واحد على الأقل بالشكل: اسم = رقم');return null}
  var W=1080,H=1350,c=canvasOf(W,H),x=c.getContext('2d');
  x.fillStyle='#14101f';x.fillRect(0,0,W,H);
  var g=x.createLinearGradient(0,0,W,H); g.addColorStop(0,'rgba(91,140,255,0.18)'); g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#ffffff'; x.textAlign='right'; x.direction='rtl';
  x.font='700 64px Cairo,Tahoma,sans-serif'; x.fillText($('ttl').value||'',W-70,140);
  x.fillStyle='rgba(255,255,255,0.66)'; x.font='400 32px Cairo,Tahoma,sans-serif';
  x.fillText($('sub').value||'',W-70,200);
  var max=Math.max.apply(null,rows.map(function(r){return r.v}));
  var labelW=330, x0=70, x1=W-70-labelW, trackW=x1-x0;
  var top=300, gap=30, avail=H-top-150;
  var bh=Math.max(70, Math.min(180, Math.floor(avail/rows.length)-gap));
  for(var i=0;i<rows.length;i++){
    var r=rows[i], y=top+i*(bh+gap);
    x.textAlign='left';
    x.fillStyle='rgba(255,255,255,0.08)'; x.fillRect(x0,y,trackW,bh);
    var w=Math.max(6, trackW*(r.v/(max||1)));
    x.fillStyle=$('col').value; x.fillRect(x0,y,w,bh);
    x.font='700 36px Cairo,Tahoma,sans-serif';
    var vt=r.v.toLocaleString('en-US'), tw=x.measureText(vt).width;
    if(x0+w+18+tw<=x1){ x.textAlign='left'; x.fillStyle='#ffffff'; x.fillText(vt, x0+w+18, y+bh/2+13); }
    else { x.textAlign='right'; x.fillStyle='#14101f'; x.fillText(vt, x0+w-18, y+bh/2+13); }
    x.textAlign='right'; x.font='700 36px Cairo,Tahoma,sans-serif';
    x.fillText(r.k, W-70, y+bh/2+13);
  }
  x.fillStyle='rgba(255,255,255,0.45)'; x.font='400 26px Cairo,Tahoma,sans-serif';
  x.fillText('اتعمل بأدوات الذكاء الاصطناعي العربية',W-70,H-60);
  return c;
}
function run(){
  var c=drawInfo(); if(!c)return;
  var holder=$('extra');
  holder.innerHTML='<div id="prevbox" style="margin:14px 0"></div><div class="tp-acts"><button type="button" id="sv">نزّل PNG</button></div>';
  c.style.width='100%'; c.style.maxWidth='520px'; c.style.borderRadius='14px'; c.style.border='1px solid var(--line-strong)';
  $('prevbox').appendChild(c);
  $('sv').onclick=function(){ c.toBlob(function(b){dl(b,'infographic.png');say('اتنزّلت.')},'image/png') };
  res(card('البنود', String(parseRows().length))+card('المقاس','1080×1350'));
  say('ده شكل الإنفوجرافيك — نزّله أو عدّل الأرقام.');
}
function resetExtra(){}''')


# ٢) إخفاء نص داخل صورة
add(slug='hide-text', name='إخفاء نص داخل صورة', icon='🕵️',
    desc='تخفي رسالة سرية جوّه صورة PNG من غير ما شكلها يتغيّر، والنص بيتقرا بأداة «كشف النص المخفي».',
    tile='إخفاء رسالة جوّه صورة PNG بالبِكسلات.',
    sub='ارفع صورة PNG (أو سيبها فاضية وتتولّد صورة)، واكتب النص اللي عايز تخفيه.',
    act='اخفي النص',
    how='إزاي بيشتغل',
    fields=['<label>صورة PNG (اختياري)<input id="file" type="file" accept="image/png,image/jpeg"></label>',
            '<label>النص السري<textarea id="msg" rows="3">الاجتماع يوم الخميس الساعة ٧</textarea></label>'],
    tips=['النص بيتخزّن في أقل بِت من كل بكسل (LSB)، فالصورة شكلها زي ما هو.',
          'نزّل الناتج PNG — لو حوّلته JPEG النص بيضيع.',
          'عشان تقرا الرسالة، افتح أداة «كشف نص مخفي في صورة» وارفع نفس الـPNG.'],
    js=u'''var NO_LIVE=true;
function enc(){
  var txt=$('msg').value||'';
  var bytes=new TextEncoder().encode(txt);
  return {bytes:bytes, txt:txt};
}
function build(img){
  var W=img?img.width:800, H=img?img.height:600;
  var c=canvasOf(W,H), x=c.getContext('2d');
  if(img){x.drawImage(img,0,0)}
  else{var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a2140');g.addColorStop(1,'#5b8cff');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#fff';x.textAlign='center';x.font='700 40px Cairo,Tahoma,sans-serif';x.fillText('صورة تجريبية',W/2,H/2)}
  var d=x.getImageData(0,0,W,H), p=d.data;
  var e=enc(), bytes=e.bytes, cap=Math.floor(p.length/4/8)-4;
  if(bytes.length>cap) throw new Error('النص أطول من اللي الصورة تشيله ('+cap+' بايت) — صغّر النص أو كبّر الصورة.');
  var bits=[], len=bytes.length, i, b;
  for(i=0;i<4;i++)for(b=7;b>=0;b--)bits.push((len>>(i*8+b))&1);
  for(i=0;i<bytes.length;i++)for(b=7;b>=0;b--)bits.push((bytes[i]>>b)&1);
  for(i=0;i<bits.length;i++){p[i*4]=(p[i*4]&254)|bits[i]}
  x.putImageData(d,0,0);
  return {c:c, cap:cap, len:bytes.length};
}
function run(){
  var f=$('file').files&&$('file').files[0];
  var go=function(img){
    var out;
    try{ out=build(img) }catch(err){ say(err.message); return }
    $('extra').innerHTML='<div id="prevbox" style="margin:14px 0"></div><div class="tp-acts"><button type="button" id="sv">نزّل الصورة</button></div>';
    var c=out.c; c.style.width='100%'; c.style.maxWidth='420px'; c.style.borderRadius='12px'; c.style.border='1px solid var(--line-strong)';
    $('prevbox').appendChild(c);
    $('sv').onclick=function(){ c.toBlob(function(b){dl(b,'hidden.png');say('اتنزّلت — الرسالة جوّاها.')},'image/png') };
    res(card('حجم النص', out.len+' بايت')+card('أقصى حجم', out.cap+' بايت')+card('المقاس', c.width+'×'+c.height));
    say('الرسالة اتخبّت. نزّل الصورة PNG واحتفظ بيها.');
  };
  if(f){ loadImg(f,go) } else { go(null) }
}
function resetExtra(){}''')


# ٣) كشف نص مخفي في صورة
add(slug='reveal-text', name='كشف نص مخفي في صورة', icon='🔎',
    desc='تقرا الرسالة المخفية جوّه صورة PNG اللي اتخبّت بأداة «إخفاء نص داخل صورة» — كل ده جوّه المتصفح.',
    tile='استخراج رسالة مخفية من بِكسلات صورة PNG.',
    sub='ارفع نفس صورة PNG اللي فيها النص المخفي.',
    act='اقرا النص',
    how='إزاي بيشتغل',
    fields=['<label>صورة PNG<input id="file" type="file" accept="image/png"></label>'],
    tips=['الأداة بتقرا آخر بِت في كل بكسل، ولو مفيش نص مخفي بتقولك.',
          'لازم تكون PNG أصلية — أي ضغط أو تحويل JPEG بيمسح الرسالة.',
          'كل الحساب جوّه المتصفح، الصورة مش بتترفع لأي سيرفر.'],
    js=u'''var NO_LIVE=true;
function dec(img){
  var c=canvasOf(img.width,img.height), x=c.getContext('2d');
  x.drawImage(img,0,0);
  var d=x.getImageData(0,0,c.width,c.height), p=d.data;
  var bits=[], i;
  for(i=0;i<32;i++)bits.push(p[i*4]&1);
  var len=0;
  for(i=0;i<4;i++){var b=0;for(var j=0;j<8;j++)b=(b<<1)|bits[i*8+j];len|=(b<<(i*8))}
  if(!len||len<1||len>200000) throw new Error('مفيش نص مخفي واضح في الصورة دي.');
  var total=32+len*8;
  if(total/8*4>p.length) throw new Error('الصورة أصغر من إنها تشيل النص المكتوب فيها.');
  var out=new Uint8Array(len);
  for(i=0;i<len;i++){var v=0;for(var j2=0;j2<8;j2++)v=(v<<1)|(p[(32+i*8+j2)*4]&1);out[i]=v}
  return new TextDecoder().decode(out);
}
function run(){
  var f=$('file').files&&$('file').files[0];
  if(!f){ say('ارفع صورة PNG الأول.'); return }
  loadImg(f,function(img){
    try{
      var txt=dec(img);
      res(card('طول النص', txt.length+' حرف'));
      $('extra').innerHTML='<div class="tp-card" style="margin:14px 0;white-space:pre-wrap;line-height:1.9">'+txt.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div><div class="tp-acts"><button type="button" id="cp">انسخ النص</button></div>';
      $('cp').onclick=function(){ if(navigator.clipboard)navigator.clipboard.writeText(txt); say('اتنسخ.') };
      say('لقيت رسالة مخفية.');
    }catch(err){ say(err.message); res(''); $('extra').innerHTML=''; }
  });
}
function resetExtra(){}''')


# ٤) فاحص كلمة سر مسرّبة (بدون إنترنت)
add(slug='password-leak', name='فاحص كلمة سر مسرّبة', icon='🔓',
    desc='يفحص كلمة السر محليًا: يقارنها بأشهر كلمات السر المسرّبة المحفوظة جوّه الصفحة، ويحسب قوتها وأنماطها الضعيفة.',
    tile='فحص قوة كلمة السر ومطابقتها بقائمة أشهر المسرّبات.',
    sub='اكتب كلمة السر — الفحص كله جوّه متصفحك، ومفيش أي إرسال لأي سيرفر.',
    act='افحص',
    how='إزاي بيتحسب',
    fields=['<label>كلمة السر<input id="pw" type="password" autocomplete="off" placeholder="اكتبها هنا"></label>',
            '<label style="flex-direction:row;align-items:center;gap:8px">أظهر كلمة السر<input id="sh" type="checkbox"></label>'],
    tips=['القايمة جوّه الصفحة فيها أشهر كلمات السر اللي اتسرّبت، والمقارنة محلية ١٠٠٪.',
          'بنحسب الطول وتنوّع الحروف والأرقام والرموز، وبنتأكد إنها مش اسم أو تاريخ أو تكرار.',
          'مفيش أي طلب خارجي ولا تسجيل — كلمة السر مش بتسيب جهازك.'],
    js=u'''var NO_LIVE=true;
var COMMON=('123456 password 123456789 12345678 12345 qwerty 1234567 111111 123123 abc123 1234567890 password1 iloveyou 000000 1234 1q2w3e4r qwertyuiop 123321 654321 666666 888888 123qwe 1qaz2wsx 159753 987654321 asdfghjkl zxcvbnm 121212 7777777 555555 112233 131313 2000 2001 2002 2003 2004 2005 2006 2007 2008 2009 2010 2011 2012 2013 2014 2015 2016 2017 2018 2019 2020 2021 2022 2023 2024 2025 2026 ahmed mohamed mahmoud mustafa ali omar khaled youssef ebrahim hassan hussein said amin amr anas tareq kareem karim sara mona nour hoda heba aya mariam fatma salma nora hala reem dina yara 010 011 012 015 0100 0111 0122 0155 egypt cairo alexandria giza masr love angel superman batman football barcelona realmadrid liverpool manchester arsenal chelsea juventus milan ahly zamalek hello welcome monkey dragon sunshine princess master shadow michael jennifer jordan hunter trustno1 letmein admin root test guest user login pass passw0rd p@ssword p@ssw0rd qwerty123 1q2w3e 1qaz2wsx3edc iloveyou1 princess1 sunshine1 football1 welcome1 password123 admin123 abc12345 qwe123 asd123 zxc123 123abc 321321 147258 2580 789456 741852 963852 55555 4444 3333 2222 9999 0000 1111 7777 8888 6666 123 123 12 1 qwerty12345').split(' ');
function strength(pw){
  var s=0;
  if(pw.length>=8)s+=1; if(pw.length>=12)s+=1; if(pw.length>=16)s+=1;
  if(/[a-z]/.test(pw)&&/[A-Z]/.test(pw))s+=1;
  if(/[0-9]/.test(pw))s+=1;
  if(/[^A-Za-z0-9]/.test(pw))s+=1;
  return Math.min(s,6);
}
function run(){
  var pw=$('pw').value||'';
  if(!pw){ say('اكتب كلمة السر الأول.'); res(''); return }
  var low=pw.toLowerCase(), flags=[];
  if(COMMON.indexOf(low)>=0) flags.push('موجودة في قايمة أشهر كلمات السر المسرّبة');
  var core=low.replace(/[0-9!@#$%^&*._-]+$/,'');
  if(core.length>2&&COMMON.indexOf(core)>=0) flags.push('أصلها كلمة سر مسرّبة ومعاها أرقام أو رموز في الآخر');
  if(/^(.)\\1+$/.test(pw)) flags.push('كلها نفس الحرف');
  if(/^[0-9]+$/.test(pw)) flags.push('أرقام بس');
  if(/^(19|20)\\d{2}$/.test(pw)) flags.push('سنة بس');
  if(/(012|010|011|015)\\d{8}/.test(pw)) flags.push('شكل رقم موبايل مصري');
  if(/(qwerty|asdf|zxcv|1234|abcd)/i.test(pw)) flags.push('فيه تسلسل من لوحة المفاتيح');
  var st=strength(pw), lab=['ضعيفة جدًا','ضعيفة','متوسطة','متوسطة','قوية','قوية','قوية جدًا'][st];
  res(card('القوة', lab, st<=2?'':'tp-next')+card('الطول', String(pw.length)+' حرف')+card('النتيجة', flags.length?'مكشوفة':'مش في القايمة'));
  if(flags.length){
    say('خطر: '+flags.join(' · ')+'. غيّرها فورًا.');
  } else if(st<=2){
    say('مش في القايمة المسرّبة، بس لسه ضعيفة — طوّلها وزوّد حروف كبيرة ورموز.');
  } else {
    say('تمام: مش في القايمة المسرّبة وقوتها كويسة.');
  }
}
function resetExtra(){}''')


io.open('/tmp/b7.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False))
print('tools:', len(T))
