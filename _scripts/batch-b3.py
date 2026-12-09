# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


# ١) أيقونة من حرف
add(slug='letter-icon', name='صانع أيقونة من حرف', icon='🔤',
    desc='اعمل أيقونة أو فافيكون من أول حرف في اسمك: اختار الشكل واللون ونزّل PNG أو SVG.',
    tile='أيقونة فافيكون من حرف بلون وشكل تختارهم، PNG أو SVG.',
    sub='اكتب الحرف واختار الشكل والألوان، وهتطلعلك أيقونة تنزّلها PNG أو SVG.',
    fields=['<label>الحرف<input id="ch" type="text" maxlength="2" value="أ"></label>',
            '<label>لون الخلفية<input id="bg" type="color" value="#c6f24a"></label>',
            '<label>لون الحرف<input id="fg" type="color" value="#14101f"></label>',
            '<label>الشكل<select id="shape"><option value="round">مربع بحواف دائرية</option><option value="circle">دائرة</option><option value="square">مربع</option></select></label>',
            '<label>المقاس<select id="size"><option value="512">512</option><option value="192">192</option><option value="64">64</option><option value="32">32</option></select></label>'],
    tips=['الأيقونة بتترسم جوّه المتصفح على canvas — مفيش أي رفع.',
          'SVG بيبقى أوضح على أي مقاس، وPNG أسرع في الاستخدام كفافيكون.',
          'للفافيكون على موقعك: نزّل ٥١٢×٥١٢ واستخدمه في `<link rel="icon">`.'],
    js=u'''function svg(ch,bg,fg,shape,size){
  var r = shape==='circle' ? size/2 : (shape==='round' ? size*0.2 : 0);
  var fs = size*0.52;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">'+
    '<rect width="'+size+'" height="'+size+'" rx="'+r+'" fill="'+bg+'"/>'+
    '<text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Cairo,Tahoma,sans-serif" font-weight="800" font-size="'+fs+'" fill="'+fg+'">'+ch.replace(/[<>&]/g,'')+'</text></svg>';
}
function run(){
  var ch=($('ch').value||'أ').slice(0,2), bg=$('bg').value, fg=$('fg').value, shape=$('shape').value, size=+$('size').value;
  var s=svg(ch,bg,fg,shape,size);
  $('extra').innerHTML='<div id="prev" style="display:flex;justify-content:center;margin:14px 0"></div>'+
    '<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button><button type="button" class="ghost" id="ds">نزّل SVG</button><button type="button" class="ghost" id="cs">انسخ كود SVG</button></div>';
  $('prev').innerHTML=s;
  $('ds').onclick=function(){dl(new Blob([s],{type:'image/svg+xml'}),'icon-'+size+'.svg')};
  $('cs').onclick=function(){var t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){};t.remove();say('اتنسخ كود SVG.')};
  $('dp').onclick=function(){
    var im=new Image();
    im.onload=function(){var c=canvasOf(size,size);c.getContext('2d').drawImage(im,0,0);c.toBlob(function(b){dl(b,'icon-'+size+'.png')},'image/png')};
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  };
  res(card('الحرف',ch)+card('المقاس',size+'×'+size)+card('الصيغة','PNG أو SVG','tp-next'));
  say('');
}''')

# ٢) أنماط SVG
add(slug='svg-patterns', name='مولّد أنماط SVG', icon='🌀',
    desc='ولّد نمط خلفية SVG (نقط، شبكة، خطوط، موجات) بلون ومقاس تختارهم، وانسخ الكود أو نزّله.',
    tile='خلفية SVG بنمط نقط أو شبكة أو خطوط أو موجات.',
    sub='اختار النمط والألوان والمقاس، وخد كود SVG جاهز تحطه في أي خلفية.',
    fields=['<label>النمط<select id="kind"><option value="dots">نقط</option><option value="grid">شبكة</option><option value="diag">خطوط مايلة</option><option value="waves">موجات</option><option value="cross">تقاطعات</option></select></label>',
            '<label>لون الخلفية<input id="bg" type="color" value="#14101f"></label>',
            '<label>لون النمط<input id="fg" type="color" value="#c6f24a"></label>',
            '<label>مقاس الوحدة (px)<input id="cell" type="number" min="6" max="120" step="1" value="24"></label>',
            '<label>سماكة الخط<input id="sw" type="number" min="1" max="12" step="0.5" value="2"></label>'],
    tips=['النمط بيتكرر تلقائيًا، فالملف صغير جدًا مهما كبرت المساحة.',
          'ينفع خلفية سكشن، أو هيئة بطاقة، أو خلفية صورة مشاركة.',
          'الكود اللي بتنسخه SVG صافي من غير أي مكتبة.'],
    js=u'''function pat(kind,bg,fg,cell,sw){
  var h='';
  if(kind==='dots') h='<circle cx="'+cell/2+'" cy="'+cell/2+'" r="'+Math.max(1,sw)+'" fill="'+fg+'"/>';
  else if(kind==='grid') h='<path d="M'+cell+' 0V'+cell+'M0 '+cell+'H'+cell+'" fill="none" stroke="'+fg+'" stroke-width="'+sw+'"/>';
  else if(kind==='diag') h='<path d="M0 '+cell+'L'+cell+' 0" stroke="'+fg+'" stroke-width="'+sw+'" fill="none"/>';
  else if(kind==='cross') h='<path d="M'+cell/2+' '+(cell/2-cell/5)+'v'+(cell*0.4)+'M'+(cell/2-cell/5)+' '+cell/2+'h'+(cell*0.4)+'" stroke="'+fg+'" stroke-width="'+sw+'" fill="none"/>';
  else h='<path d="M0 '+cell*0.7+' Q'+cell*0.25+' '+cell*0.35+' '+cell*0.5+' '+cell*0.7+' T'+cell+' '+cell*0.7+'" fill="none" stroke="'+fg+'" stroke-width="'+sw+'"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+cell*6+'" height="'+cell*4+'" viewBox="0 0 '+(cell*6)+' '+(cell*4)+'">'+
    '<defs><pattern id="p" width="'+cell+'" height="'+cell+'" patternUnits="userSpaceOnUse">'+h+'</pattern></defs>'+
    '<rect width="100%" height="100%" fill="'+bg+'"/><rect width="100%" height="100%" fill="url(#p)"/></svg>';
}
function run(){
  var s=pat($('kind').value,$('bg').value,$('fg').value,+$('cell').value||24,+$('sw').value||2);
  $('extra').innerHTML='<div id="prev" style="border-radius:16px;overflow:hidden;margin:12px 0;border:1px solid var(--line)"></div>'+
    '<div class="tp-acts"><button type="button" id="dl2">نزّل SVG</button><button type="button" class="ghost" id="cp">انسخ الكود</button></div>';
  $('prev').innerHTML=s;
  $('dl2').onclick=function(){dl(new Blob([s],{type:'image/svg+xml'}),'pattern.svg')};
  $('cp').onclick=function(){var t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){};t.remove();say('اتنسخ.')};
  res(card('النمط',$('kind').selectedOptions[0].textContent)+card('مقاس الوحدة',($('cell').value||24)+' px','tp-next'));
  say('');
}''')

# ٣) SVG لـPNG
add(slug='svg-to-png', name='محوّل SVG لـPNG', icon='🖼️',
    desc='حوّل كود SVG أو ملف SVG لصورة PNG بمقاس تختاره، كله جوّه المتصفح.',
    tile='من كود أو ملف SVG لصورة PNG بمقاس تختاره.',
    sub='الصق كود SVG أو ارفع الملف، واختار عرض الصورة الناتجة.',
    fields=['<label style="grid-column:1/-1">كود SVG<textarea id="code" class="tp-in" rows="6" placeholder="&lt;svg ...&gt; ... &lt;/svg&gt;"></textarea></label>',
            '<label>أو ارفع ملف SVG<input id="file" type="file" accept=".svg,image/svg+xml"></label>',
            '<label>العرض الناتج (px)<input id="wpx" type="number" min="16" max="4096" step="1" value="1024"></label>',
            '<label>خلفية<select id="bgk"><option value="none">شفافة</option><option value="#ffffff">أبيض</option><option value="#000000">أسود</option></select></label>'],
    tips=['بيتحوّل على canvas جوّه المتصفح — الملف مش بيطلع من جهازك.',
          'لو الـSVG فيه صور أو خطوط خارجية، لازم تبقى مدمجة جوّاه عشان تظهر.',
          'العرض بيتحسب من نسبة الـSVG الأصلي، فالصورة مش بتتمط.'],
    js=u'''function run(){
  var s=($('code').value||'').trim(), px=+$('wpx').value||1024, bgk=$('bgk').value;
  if(!s){say('الصق كود SVG أو ارفع ملف.');res('');return}
  if(s.indexOf('<svg')<0){say('الكود ده مش SVG — لازم يبدأ بـ<svg>.');res('');return}
  var im=new Image();
  im.onload=function(){
    var w=px, h=Math.round(px*im.height/im.width)||px;
    var c=canvasOf(w,h), x=c.getContext('2d');
    if(bgk!=='none'){x.fillStyle=bgk;x.fillRect(0,0,w,h)}
    x.drawImage(im,0,0,w,h);
    $('extra').innerHTML='<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button></div><p class="tp-note">المقاس الناتج: '+w+'×'+h+'</p>';
    $('dp').onclick=function(){c.toBlob(function(b){dl(b,'image.png')},'image/png')};
    res(card('المقاس الناتج',w+'×'+h)+card('الخلفية',bgk==='none'?'شفافة':bgk,'tp-next'));
  };
  im.onerror=function(){say('مش قادر أقرا الـSVG ده — اتأكد إنه SVG صحيح.');res('')};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  var r=new FileReader();r.onload=function(){$('code').value=r.result;run()};r.readAsText(f);
});
say('الصق كود SVG أو ارفع ملف.');''')

# ٤) منتقي لون من صورة
add(slug='color-picker-image', name='منتقي لون من صورة', icon='🎨',
    desc='ارفع صورة ودوس على أي نقطة فيها عشان تاخد كود اللون HEX وRGB، مع لوحة ألوان من الصورة.',
    tile='كود اللون من أي نقطة في صورة، مع لوحة ألوان.',
    sub='ارفع صورة، دوس على المكان اللي عايز لونه، وهتلاقي HEX وRGB جاهزين للنسخ.',
    fields=['<label style="grid-column:1/-1">الصورة<input id="file" type="file" accept="image/*"></label>'],
    tips=['اللون بيتقرا من بكسل الصورة بالظبط، مش تقدير بالعين.',
          'دوس على أي حتة في الصورة — اللون بيتحدّث فورًا.',
          'اللوحة تحت بتجمع ٦ ألوان من الصورة نفسها.'],
    js=u'''var IMG=null;
function draw(){
  if(!IMG)return;
  var max=900, sc=Math.min(1,max/IMG.width);
  var c=canvasOf(Math.round(IMG.width*sc),Math.round(IMG.height*sc));
  c.getContext('2d').drawImage(IMG,0,0,c.width,c.height);
  $('extra').innerHTML='<div id="wrap" style="position:relative;margin:12px 0"><canvas id="cv" style="max-width:100%;border-radius:14px;border:1px solid var(--line);cursor:crosshair"></canvas></div>'+
    '<div class="tp-acts"><button type="button" id="cp">انسخ الكود</button></div><div id="pal" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"></div>';
  var cv=$('cv');cv.width=c.width;cv.height=c.height;
  cv.getContext('2d').drawImage(c,0,0);
  var LAST='#000000';
  cv.addEventListener('click',function(e){
    var r=cv.getBoundingClientRect();
    var x=Math.round((e.clientX-r.left)*cv.width/r.width), y=Math.round((e.clientY-r.top)*cv.height/r.height);
    var d=cv.getContext('2d').getImageData(x,y,1,1).data;
    LAST='#'+[d[0],d[1],d[2]].map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('');
    res(card('HEX',LAST,'tp-next')+card('RGB','rgb('+d[0]+', '+d[1]+', '+d[2]+')')+card('الموقع',x+', '+y));
    say('');
  });
  $('cp').onclick=function(){var t=document.createElement('textarea');t.value=LAST;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){};t.remove();say('اتنسخ '+LAST)};
  var ctx=cv.getContext('2d'), pal=[];
  for(var i=0;i<6;i++){
    var px=Math.floor(Math.random()*cv.width), py=Math.floor(Math.random()*cv.height);
    var d=ctx.getImageData(px,py,1,1).data;
    pal.push('#'+[d[0],d[1],d[2]].map(function(v){return ('0'+v.toString(16)).slice(-2)}).join(''));
  }
  $('pal').innerHTML=pal.map(function(h){return '<span style="width:56px;height:32px;border-radius:8px;border:1px solid var(--line);background:'+h+'" title="'+h+'"></span>'}).join('');
  res(card('دوس على الصورة','تختار اللون','tp-next'));
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  loadImg(f,function(im){IMG=im;draw()});
});
say('ارفع صورة الأول.');''')

# ٥) بكسل آرت
add(slug='pixel-art', name='بكسل آرت من صورة', icon='👾',
    desc='حوّل أي صورة لبكسل آرت بمقاس بكسل تختاره، ونزّلها PNG.',
    tile='تحويل صورة لبكسل آرت بمقاس بكسل تختاره.',
    sub='ارفع صورة واختار حجم البكسل — كل ما كبر، الشكل بقى أكتر «ريترو».',
    fields=['<label style="grid-column:1/-1">الصورة<input id="file" type="file" accept="image/*"></label>',
            '<label>حجم البكسل (px)<input id="px" type="number" min="2" max="64" step="1" value="10"></label>',
            '<label>عدد الألوان<select id="ncol"><option value="0">كل الألوان</option><option value="32">٣٢ لون</option><option value="16">١٦ لون</option><option value="8">٨ ألوان</option></select></label>'],
    tips=['الصورة بتتصغّر لمقاس البكسلات وبعدها بتتكبر بالتكرار (nearest neighbor).',
          'عدد ألوان أقل = إحساس ريترو أقوى.',
          'المقاس الناتج بيبقى بنفس مقاس الصورة الأصلية.'],
    js=u'''var IMG=null;
function render2(){
  if(!IMG)return;
  var px=Math.max(2,+$('px').value||10), ncol=+$('ncol').value||0;
  var tw=Math.max(1,Math.round(IMG.width/px)), th=Math.max(1,Math.round(IMG.height/px));
  var small=canvasOf(tw,th);small.getContext('2d').drawImage(IMG,0,0,tw,th);
  if(ncol){
    var x=small.getContext('2d'), d=x.getImageData(0,0,tw,th), a=d.data, q=255/Math.cbrt(ncol);
    for(var i=0;i<a.length;i+=4){a[i]=Math.round(a[i]/q)*q;a[i+1]=Math.round(a[i+1]/q)*q;a[i+2]=Math.round(a[i+2]/q)*q}
    x.putImageData(d,0,0);
  }
  var out=canvasOf(IMG.width,IMG.height), o=out.getContext('2d');
  o.imageSmoothingEnabled=false;o.drawImage(small,0,0,out.width,out.height);
  $('extra').innerHTML='<div style="margin:12px 0"><canvas id="cv" style="max-width:100%;border-radius:14px;border:1px solid var(--line)"></canvas></div>'+
    '<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button></div>';
  var cv=$('cv');cv.width=out.width;cv.height=out.height;cv.getContext('2d').drawImage(out,0,0);
  $('dp').onclick=function(){out.toBlob(function(b){dl(b,'pixel-art.png')},'image/png')};
  res(card('مقاس الشبكة',tw+'×'+th+' بكسل')+card('الصورة الناتجة',out.width+'×'+out.height,'tp-next'));
  say('');
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  loadImg(f,function(im){IMG=im;render2()});
});
function run(){render2()}
say('ارفع صورة الأول.');''')

# ٦) رسمة قلم
add(slug='pencil-sketch', name='تحويل صورة لرسمة قلم', icon='✏️',
    desc='حوّل صورة فوتوغرافية لرسمة قلم رصاص بالأسود والأبيض، وحدد قوة التأثير، ونزّلها.',
    tile='صورة لرسمة قلم رصاص بقوة تأثير تختارها.',
    sub='ارفع صورة وحدد قوة الخطوط، والأداة تعملها رسمة قلم.',
    fields=['<label style="grid-column:1/-1">الصورة<input id="file" type="file" accept="image/*"></label>',
            '<label>قوة التأثير<input id="str" type="number" min="1" max="10" step="1" value="5"></label>',
            '<label>تمويه الخلفية<input id="blur" type="number" min="1" max="8" step="1" value="3"></label>'],
    tips=['الطريقة: رمادي ← عكس ← تمويه ← دمج «color dodge» مع الأصل.',
          'قوة التأثير بتحدد قد إيه الخطوط تبقى غامقة.',
          'كل الحساب على جهازك، الصورة مش بتترفع.'],
    js=u'''var IMG=null;
function render3(){
  if(!IMG)return;
  var str=Math.max(1,+$('str').value||5), br=Math.max(1,+$('blur').value||3);
  var maxw=1000, sc=Math.min(1,maxw/IMG.width);
  var w=Math.round(IMG.width*sc), h=Math.round(IMG.height*sc);
  var src=canvasOf(w,h), sx=src.getContext('2d');sx.drawImage(IMG,0,0,w,h);
  var d=sx.getImageData(0,0,w,h), a=d.data;
  var gray=new Uint8ClampedArray(a.length);
  for(var i=0;i<a.length;i+=4){
    var g=0.299*a[i]+0.587*a[i+1]+0.114*a[i+2];
    var inv=255-g;
    gray[i]=gray[i+1]=gray[i+2]=inv;gray[i+3]=255;
  }
  var inv=canvasOf(w,h);inv.getContext('2d').putImageData(new ImageData(gray,w,h),0,0);
  var blur=canvasOf(w,h), bx=blur.getContext('2d');
  bx.filter='blur('+br+'px)';bx.drawImage(inv,0,0);bx.filter='none';
  var bd=bx.getImageData(0,0,w,h).data;
  var out=canvasOf(w,h), ox=out.getContext('2d'), od=ox.createImageData(w,h), o=od.data;
  for(var j=0;j<a.length;j+=4){
    for(var k=0;k<3;k++){
      var base=a[j+k], b=bd[j+k];
      var v = b>=255 ? 255 : Math.min(255, base*255/(255-b));
      o[j+k]=Math.max(0,Math.min(255,(v-128)*str/5+128));
    }
    o[j+3]=255;
  }
  ox.putImageData(od,0,0);
  $('extra').innerHTML='<div style="margin:12px 0"><canvas id="cv" style="max-width:100%;border-radius:14px;border:1px solid var(--line)"></canvas></div>'+
    '<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button></div>';
  var cv=$('cv');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(out,0,0);
  $('dp').onclick=function(){out.toBlob(function(b){dl(b,'sketch.png')},'image/png')};
  res(card('المقاس',w+'×'+h)+card('قوة التأثير',String(str),'tp-next'));
  say('');
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  loadImg(f,function(im){IMG=im;render3()});
});
function run(){render3()}
say('ارفع صورة الأول.');''')

# ٧) شبكة إنستغرام
add(slug='ig-grid', name='تقسيم صورة لشبكة إنستغرام', icon='🧩',
    desc='قسّم صورة مربعة لشبكة ٢×٢ أو ٣×٣ أو ٤×٤ عشان تنشرها كاروسيل على إنستغرام، ونزّل كل جزء.',
    tile='تقسيم صورة لشبكة ٢×٢ أو ٣×٣ أو ٤×٤ للكاروسيل.',
    sub='ارفع صورة، اختار عدد الأقسام، ونزّل كل مربع لوحده بترتيب النشر.',
    fields=['<label style="grid-column:1/-1">الصورة<input id="file" type="file" accept="image/*"></label>',
            '<label>عدد الأقسام<select id="n"><option value="2">٢×٢</option><option value="3" selected>٣×٣</option><option value="4">٤×٤</option></select></label>',
            '<label>مقاس المربع (px)<input id="sz" type="number" min="200" max="2000" step="1" value="1080"></label>'],
    tips=['الصورة بتتقصّ لمربع من النص الأول، وبعدها بتتقسم.',
          'نزّل الأجزاء بترتيب الأرقام اللي بتظهر — ده ترتيب النشر الصح.',
          '١٠٨٠ بكسل هو المقاس اللي إنستغرام بيعرضه أحسن حاجة.'],
    js=u'''var IMG=null;
function render4(){
  if(!IMG)return;
  var n=+$('n').value, sz=Math.max(200,+$('sz').value||1080);
  var side=Math.min(IMG.width,IMG.height);
  var sx0=(IMG.width-side)/2, sy0=(IMG.height-side)/2;
  var one=side/n;
  var parts=[];
  for(var r=0;r<n;r++)for(var c=0;c<n;c++){
    var cv=canvasOf(sz,sz);
    cv.getContext('2d').drawImage(IMG,sx0+c*one,sy0+r*one,one,one,0,0,sz,sz);
    parts.push(cv);
  }
  $('extra').innerHTML='<div id="grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0"></div>'+
    '<div class="tp-acts"><button type="button" id="dall">نزّل كل الأجزاء</button></div>';
  var g=$('grid');g.style.gridTemplateColumns='repeat('+n+',1fr)';
  parts.forEach(function(cv,i){
    cv.style.cssText='width:100%;border-radius:10px;border:1px solid var(--line);cursor:pointer';
    cv.title='دوس لتنزيل الجزء '+(i+1);
    cv.onclick=function(){cv.toBlob(function(b){dl(b,'part-'+(i+1)+'.png')},'image/png')};
    g.appendChild(cv);
  });
  $('dall').onclick=function(){parts.forEach(function(cv,i){setTimeout(function(){cv.toBlob(function(b){dl(b,'part-'+(i+1)+'.png')},'image/png')},i*400)})};
  res(card('عدد الأجزاء',String(parts.length))+card('مقاس كل جزء',sz+'×'+sz,'tp-next'));
  say('');
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  loadImg(f,function(im){IMG=im;render4()});
});
function run(){render4()}
say('ارفع صورة الأول.');''')

# ٨) محاكي عمى الألوان
add(slug='color-blind', name='محاكي عمى الألوان', icon='👓',
    desc='شوف الصورة أو اللون بيبان إزاي لأصحاب عمى الألوان: بروتانوبيا، ديوتيرانوبيا، تريتانوبيا، أو بلا ألوان.',
    tile='معاينة الصورة أو اللون زي ما بيشوفها أصحاب عمى الألوان.',
    sub='ارفع صورة أو اكتب كود لون، واختار نوع عمى الألوان.',
    fields=['<label style="grid-column:1/-1">الصورة (اختياري)<input id="file" type="file" accept="image/*"></label>',
            '<label>كود اللون<input id="hex" type="color" value="#c6f24a"></label>',
            '<label>النوع<select id="kind"><option value="prot">بروتانوبيا (أحمر)</option><option value="deut">ديوتيرانوبيا (أخضر)</option><option value="trit">تريتانوبيا (أزرق)</option><option value="mono">بلا ألوان</option></select></label>'],
    tips=['المحاكاة بمصفوفات تحويل قياسية بتقرّب رؤية الأنواع دي.',
          'استخدمها قبل ما تعتمد على اللون لوحده في تصميم أو رسم بياني.',
          'النسب تقديرية للتوضيح، مش بديل عن فحص طبي.'],
    js=u'''var IMG=null;
var M={prot:[0.567,0.433,0,0.558,0.442,0,0,0.242,0.758],deut:[0.625,0.375,0,0.7,0.3,0,0,0.3,0.7],trit:[0.95,0.05,0,0,0.433,0.567,0,0.475,0.525],mono:[0.299,0.587,0.114,0.299,0.587,0.114,0.299,0.587,0.114]};
function sim(a,m){for(var i=0;i<a.length;i+=4){var r=a[i],g=a[i+1],b=a[i+2];
  a[i]=Math.min(255,r*m[0]+g*m[1]+b*m[2]);
  a[i+1]=Math.min(255,r*m[3]+g*m[4]+b*m[5]);
  a[i+2]=Math.min(255,r*m[6]+g*m[7]+b*m[8]);}}
function render5(){
  var m=M[$('kind').value], hex=$('hex').value;
  var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  var c=[r,g,b];
  var out=[Math.min(255,c[0]*m[0]+c[1]*m[1]+c[2]*m[2]),Math.min(255,c[0]*m[3]+c[1]*m[4]+c[2]*m[5]),Math.min(255,c[0]*m[6]+c[1]*m[7]+c[2]*m[8])].map(Math.round);
  var hx='#'+out.map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('');
  var html='<div style="display:flex;gap:10px;margin:12px 0"><div style="flex:1;height:70px;border-radius:12px;background:'+hex+'"></div><div style="flex:1;height:70px;border-radius:12px;background:'+hx+'"></div></div>';
  if(IMG){
    var maxw=800, sc=Math.min(1,maxw/IMG.width), w=Math.round(IMG.width*sc), h=Math.round(IMG.height*sc);
    var cv=canvasOf(w,h), x=cv.getContext('2d');x.drawImage(IMG,0,0,w,h);
    var d=x.getImageData(0,0,w,h);sim(d.data,m);x.putImageData(d,0,0);
    html='<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><img src="'+cv.toDataURL()+'" alt="محاكاة" style="max-width:100%;border-radius:12px;border:1px solid var(--line)"></div>'+html;
  }
  $('extra').innerHTML=html;
  res(card('اللون الأصلي',hex)+card('بعد المحاكاة',hx,'tp-next'));
  say('');
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  loadImg(f,function(im){IMG=im;render5()});
});
function run(){render5()}
say('اختار لون أو ارفع صورة.');''')

# ٩) صورة مشاركة بنص
add(slug='share-image', name='مولّد صورة مشاركة بنص', icon='📣',
    desc='اعمل صورة مشاركة ١٢٠٠×٦٣٠ أو ١٠٨٠×١٠٨٠ بعنوان ووصف ولون تختاره، ونزّلها PNG.',
    tile='صورة مشاركة بعنوان ووصف ولون، مقاس تويتر أو إنستغرام.',
    sub='اكتب العنوان والوصف واختار المقاس والألوان، وهتطلعلك صورة جاهزة للنشر.',
    fields=['<label style="grid-column:1/-1">العنوان<input id="t1" type="text" value="عنوان المشاركة"></label>',
            '<label style="grid-column:1/-1">الوصف<input id="t2" type="text" value="سطر توضيحي قصير يظهر تحت العنوان"></label>',
            '<label>المقاس<select id="sz"><option value="1200x630">١٢٠٠×٦٣٠ (تويتر/فيسبوك)</option><option value="1080x1080">١٠٨٠×١٠٨٠ (مربع)</option><option value="1080x1920">١٠٨٠×١٩٢٠ (ستوري)</option></select></label>',
            '<label>لون الخلفية<input id="bg" type="color" value="#14101f"></label>',
            '<label>لون النص<input id="fg" type="color" value="#ffffff"></label>',
            '<label>لون التمييز<input id="ac" type="color" value="#c6f24a"></label>'],
    tips=['النص بيتقصّ تلقائيًا على أسطر لو طال.',
          'الألوان الغامقة مع ليموني بتدي نفس إحساس الموقع.',
          'المقاسات دي هي اللي المنصات بتعرضها من غير قص.'],
    js=u'''function wrap(x,text,maxW){
  var words=String(text||'').split(/\\s+/), line='', lines=[];
  for(var i=0;i<words.length;i++){
    var test=line?line+' '+words[i]:words[i];
    if(x.measureText(test).width>maxW && line){lines.push(line);line=words[i]}else line=test;
  }
  if(line)lines.push(line);
  return lines;
}
function render6(){
  var dims=$('sz').value.split('x'), W=+dims[0], H=+dims[1];
  var c=canvasOf(W,H), x=c.getContext('2d');
  x.fillStyle=$('bg').value;x.fillRect(0,0,W,H);
  x.fillStyle=$('ac').value;x.fillRect(0,0,W,Math.round(H*0.02));
  x.fillStyle=$('fg').value;
  var pad=Math.round(W*0.08);
  x.font='800 '+Math.round(W*0.062)+'px Cairo,Tahoma,sans-serif';
  var lines=wrap(x,$('t1').value,W-pad*2).slice(0,4);
  var y=H*0.34;
  lines.forEach(function(l){x.fillText(l,pad,y);y+=W*0.078});
  x.globalAlpha=0.8;
  x.font='500 '+Math.round(W*0.032)+'px Cairo,Tahoma,sans-serif';
  wrap(x,$('t2').value,W-pad*2).slice(0,3).forEach(function(l){x.fillText(l,pad,y+W*0.02);y+=W*0.046});
  x.globalAlpha=1;
  $('extra').innerHTML='<div style="margin:12px 0"><canvas id="cv" style="max-width:100%;border-radius:14px;border:1px solid var(--line)"></canvas></div>'+
    '<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button></div>';
  var cv=$('cv');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(c,0,0);
  $('dp').onclick=function(){c.toBlob(function(b){dl(b,'share-'+W+'x'+H+'.png')},'image/png')};
  res(card('المقاس',W+'×'+H)+card('أسطر العنوان',String(lines.length),'tp-next'));
  say('');
}
function run(){render6()}''')

# ١٠) صورة مصغرة يوتيوب
add(slug='yt-thumb', name='صانع صورة مصغرة يوتيوب', icon='🎬',
    desc='اعمل صورة مصغرة ١٢٨٠×٧٢٠ بعنوان كبير ولون خلفية أو صورة، ونزّلها PNG.',
    tile='صورة مصغرة ١٢٨٠×٧٢٠ بعنوان كبير وخلفية.',
    sub='اكتب عنوان الفيديو، واختار لون أو ارفع صورة خلفية، وهتطلع صورة مصغرة جاهزة.',
    fields=['<label style="grid-column:1/-1">العنوان<input id="t1" type="text" value="عنوان الفيديو"></label>',
            '<label style="grid-column:1/-1">سطر تحت العنوان<input id="t2" type="text" value=""></label>',
            '<label>خلفية<input id="bg" type="color" value="#14101f"></label>',
            '<label>لون النص<input id="fg" type="color" value="#ffffff"></label>',
            '<label>لون التمييز<input id="ac" type="color" value="#c6f24a"></label>',
            '<label style="grid-column:1/-1">صورة خلفية (اختياري)<input id="file" type="file" accept="image/*"></label>'],
    tips=['يوتيوب بيعرض الصورة المصغرة ١٢٨٠×٧٢٠، وأي مقاس تاني بيتقص.',
          'خلّي العنوان ٣-٥ كلمات كبيرة — أصغر من كده مش بيبان على الموبايل.',
          'صورة الخلفية بتتغطي المساحة كلها من غير تمطيط.'],
    js=u'''var IMG=null;
function render7(){
  var W=1280,H=720,c=canvasOf(W,H),x=c.getContext('2d');
  x.fillStyle=$('bg').value;x.fillRect(0,0,W,H);
  if(IMG){
    var sc=Math.max(W/IMG.width,H/IMG.height), w=IMG.width*sc, h=IMG.height*sc;
    x.drawImage(IMG,(W-w)/2,(H-h)/2,w,h);
    x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,W,H);
  }
  x.fillStyle=$('ac').value;x.fillRect(0,H-18,W,18);
  x.fillStyle=$('fg').value;
  x.font='800 84px Cairo,Tahoma,sans-serif';
  var words=String($('t1').value||'').split(/\\s+/),line='',lines=[];
  for(var i=0;i<words.length;i++){var t=line?line+' '+words[i]:words[i];if(x.measureText(t).width>W-140&&line){lines.push(line);line=words[i]}else line=t}
  if(line)lines.push(line);
  var y=H/2-(lines.length-1)*48;
  lines.slice(0,3).forEach(function(l){x.fillText(l,70,y);y+=100});
  var s2=$('t2').value;
  if(s2){x.font='600 40px Cairo,Tahoma,sans-serif';x.globalAlpha=.85;x.fillText(s2,70,y+10);x.globalAlpha=1}
  $('extra').innerHTML='<div style="margin:12px 0"><canvas id="cv" style="max-width:100%;border-radius:14px;border:1px solid var(--line)"></canvas></div>'+
    '<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button></div>';
  var cv=$('cv');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(c,0,0);
  $('dp').onclick=function(){c.toBlob(function(b){dl(b,'thumbnail.png')},'image/png')};
  res(card('المقاس','1280×720')+card('الأسطر',String(lines.length),'tp-next'));
  say('');
}
$('file').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  loadImg(f,function(im){IMG=im;render7()});
});
function run(){render7()}''')

# ١١) توقيع بريد HTML
add(slug='email-signature', name='مولّد توقيع بريد HTML', icon='✉️',
    desc='اعمل توقيع بريد إلكتروني بشكل جدول HTML يشتغل في جيميل وأوتلوك، وانسخه أو نزّله.',
    tile='توقيع بريد HTML جاهز للصق في إعدادات جيميل.',
    sub='اكتب بياناتك واختار اللون، وانسخ كود HTML وحطه في إعدادات التوقيع.',
    fields=['<label>الاسم<input id="n1" type="text" value="اسمك"></label>',
            '<label>المسمى الوظيفي<input id="n2" type="text" value="وظيفتك"></label>',
            '<label>الشركة<input id="n3" type="text" value=""></label>',
            '<label>الجوال<input id="n4" type="text" value=""></label>',
            '<label>الإيميل<input id="n5" type="text" value=""></label>',
            '<label>الموقع<input id="n6" type="text" value=""></label>',
            '<label>اللون<input id="ac" type="color" value="#14101f"></label>'],
    tips=['الكود جدول HTML — أضمن شكل في جيميل وأوتلوك (الـdiv بيلخبط).',
          'الصق الكود في إعدادات التوقيع، مش في نص الرسالة.',
          'متضيفش صور من النت — جيميل بيمنعها أحيانًا.'],
    js=u'''function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function build(){
  var ac=$('ac').value;
  var rows='';
  function row(label,val){ if(!val)return ''; return '<tr><td style="padding:1px 0;font:14px/1.6 Arial,sans-serif;color:#555">'+esc(label)+': <span style="color:#111">'+esc(val)+'</span></td></tr>'; }
  var contact=row('جوال',$('n4').value)+row('إيميل',$('n5').value)+row('موقع',$('n6').value);
  return '<table cellpadding="0" cellspacing="0" border="0" dir="rtl" style="font-family:Arial,sans-serif">'+
    '<tr><td style="border-inline-start:3px solid '+ac+';padding-inline-start:12px">'+
    '<div style="font:700 16px/1.4 Arial,sans-serif;color:#111">'+esc($('n1').value)+'</div>'+
    (($('n2').value||$('n3').value)?'<div style="font:13px/1.6 Arial,sans-serif;color:'+ac+'">'+esc($('n2').value)+(($('n2').value&&$('n3').value)?' — ':'')+esc($('n3').value)+'</div>':'')+
    '<table cellpadding="0" cellspacing="0" border="0" style="margin-top:6px">'+contact+'</table>'+
    '</td></tr></table>';
}
function run(){
  var code=build();
  $('extra').innerHTML='<div style="background:#fff;color:#111;padding:14px;border-radius:12px;margin:12px 0">'+code+'</div>'+
    '<div class="tp-acts"><button type="button" id="cp">انسخ الكود</button></div>'+
    '<textarea class="tp-in" id="code" rows="6" readonly></textarea>';
  $('code').value=code;
  $('cp').onclick=function(){var t=$('code');t.select();try{document.execCommand('copy')}catch(e){};say('اتنسخ الكود — الصقه في إعدادات التوقيع.')};
  res(card('جاهز للصق','في إعدادات التوقيع','tp-next'));
  say('');
}''')

# ١٢) بطاقة أعمال QR
add(slug='vcard-qr', name='صانع بطاقة أعمال QR', icon='📇',
    desc='اعمل كود QR فيه بياناتك كـvCard — أي حد يمسحه يضيفك في جهات الاتصال على طول.',
    tile='كود QR ببياناتك كـvCard يضيفك لجهات الاتصال.',
    sub='اكتب اسمك ورقمك وإيميلك، وهتطلع QR جاهزة تتحط على كارت أو سيرة ذاتية.',
    fields=['<label>الاسم<input id="fn" type="text" value="اسمك"></label>',
            '<label>الجوال<input id="tel" type="text" value="+20"></label>',
            '<label>الإيميل<input id="em" type="text" value=""></label>',
            '<label>الشركة<input id="org" type="text" value=""></label>',
            '<label>الموقع<input id="url" type="text" value=""></label>',
            '<label>المقاس<select id="sz"><option value="260">متوسط</option><option value="180">صغير</option><option value="360">كبير</option></select></label>'],
    tips=['الكود بيحتوي vCard 3.0 — أندرويد وآيفون بيفهموه على طول.',
          'لو الكود مش بيتمسح، جرّب تقلل البيانات أو تكبر المقاس.',
          'الـQR بيتولّد جوّه المتصفح، مفيش أي بيانات بتطلع من جهازك.'],
    scripts=['../vendor/qrcode.js'],
    js=u'''function vcard(){
  var L=['BEGIN:VCARD','VERSION:3.0','FN:'+$('fn').value];
  if($('org').value)L.push('ORG:'+$('org').value);
  if($('tel').value)L.push('TEL;TYPE=CELL:'+$('tel').value);
  if($('em').value)L.push('EMAIL:'+$('em').value);
  if($('url').value)L.push('URL:'+$('url').value);
  L.push('END:VCARD');
  return L.join('\\n');
}
function run(){
  if(typeof qrcode!=='function'){say('مكتبة QR مش متحمّلة — حدّث الصفحة.');res('');return}
  var txt=vcard(), sz=+$('sz').value;
  try{
    if(qrcode.stringToBytesFuncs&&qrcode.stringToBytesFuncs['UTF-8'])qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
    var qr=qrcode(0,'M');qr.addData(txt);qr.make();
    var svg=qr.createSvgTag({cellSize:6,margin:4});
    $('extra').innerHTML='<div id="qrbox" style="background:#fff;padding:12px;border-radius:14px;width:'+sz+'px;max-width:100%;margin:12px auto;display:block"></div>'+
      '<div class="tp-acts"><button type="button" id="dp">نزّل PNG</button><button type="button" class="ghost" id="ds">نزّل SVG</button></div>';
    $('qrbox').innerHTML=svg;
    $('ds').onclick=function(){dl(new Blob([svg],{type:'image/svg+xml'}),'vcard-qr.svg')};
    $('dp').onclick=function(){
      var s=$('qrbox').querySelector('svg');
      var im=new Image();
      im.onload=function(){var c=canvasOf(600,600);c.getContext('2d').fillStyle='#fff';c.getContext('2d').fillRect(0,0,600,600);c.getContext('2d').drawImage(im,0,0,600,600);c.toBlob(function(b){dl(b,'vcard-qr.png')},'image/png')};
      im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s));
    };
    res(card('بيانات البطاقة',String(txt.split('\\n').length-2)+' حقل')+card('جاهز للمسح','vCard 3.0','tp-next'));
    say('');
  }catch(e){say('البيانات طويلة على QR — اختصر شوية.');res('')}
}''')

io.open('/tmp/b3.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False, indent=1))
print('tools:', len(T))
