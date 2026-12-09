# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


# ١) التأمينات الاجتماعية
add(slug='social-insurance', name='حاسبة التأمينات الاجتماعية', icon='🏛️',
    desc='احسب اشتراك التأمينات الاجتماعية الشهري: حصة العامل وحصة صاحب العمل على الأجر التأميني.',
    tile='اشتراك التأمينات: حصة العامل وحصة صاحب العمل.',
    sub='اكتب الأجر التأميني والنسب — كل النسب قابلة للتعديل لأنها بتتغير بالقانون.',
    fields=['<label>الأجر التأميني الشهري<input id="wage" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>نسبة العامل %<input id="emp" type="number" min="0" max="100" step="any" inputmode="decimal" value="11"></label>',
            '<label>نسبة صاحب العمل %<input id="cor" type="number" min="0" max="100" step="any" inputmode="decimal" value="18.75"></label>',
            '<label>الحد الأدنى للأجر التأميني<input id="min" type="number" min="0" step="any" inputmode="decimal" value="2700"></label>',
            '<label>الحد الأقصى للأجر التأميني<input id="max" type="number" min="0" step="any" inputmode="decimal" value="16700"></label>'],
    tips=['الاشتراك = الأجر التأميني × النسبة، والأجر بيتقيّد بين الحد الأدنى والأقصى.',
          'النسب والحدود الافتراضية تقديرية للسوق المصري وقابلة للتعديل — راجع قانون التأمينات الساري.',
          'الحساب تقريبي ومش بديل عن مفردات التأمينات الرسمية.'],
    js=u'''function run(){
  var w=n('wage'), e=n('emp')||0, c=n('cor')||0, mn=n('min')||0, mx=n('max')||0;
  if(!(w>0)){say('اكتب الأجر التأميني.');res('');return}
  var base=w;
  if(mn>0&&base<mn)base=mn;
  if(mx>0&&base>mx)base=mx;
  var emp=base*e/100, cor=base*c/100;
  say(base!==w?'الأجر اتقيّد على '+money(base)+' حسب الحدود.':'');
  res(card('الأجر المحتسب',money(base))+card('حصة العامل',money(emp,2))+card('حصة صاحب العمل',money(cor,2))+card('الإجمالي الشهري',money(emp+cor,2),'tp-next')+card('سنويًا',money((emp+cor)*12,2)));
}''')

# ٢) صافي المرتب
add(slug='net-salary', name='حاسبة صافي المرتب', icon='💵',
    desc='من الراتب الإجمالي لصافي اللي بيوصلك: تأمينات + ضريبة بشرائح قابلة للتعديل، بتفصيل كل شريحة.',
    tile='صافي المرتب بعد التأمينات والضريبة بشرائح قابلة للتعديل.',
    sub='اكتب الراتب الإجمالي، وظبط الإعفاء وشرائح الضريبة لو القانون اتغير.',
    fields=['<label>الراتب الإجمالي<input id="gross" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>نسبة التأمينات %<input id="ins" type="number" min="0" max="100" step="any" inputmode="decimal" value="11"></label>',
            '<label>الإعفاء السنوي<input id="ex" type="number" min="0" step="any" inputmode="decimal" value="20000"></label>',
            '<label>الشريحة ١ حتى<input id="b1" type="number" min="0" step="any" inputmode="decimal" value="40000"></label>',
            '<label>نسبة الشريحة ١ %<input id="r1" type="number" min="0" max="100" step="any" inputmode="decimal" value="0"></label>',
            '<label>الشريحة ٢ حتى<input id="b2" type="number" min="0" step="any" inputmode="decimal" value="135000"></label>',
            '<label>نسبة الشريحة ٢ %<input id="r2" type="number" min="0" max="100" step="any" inputmode="decimal" value="15"></label>',
            '<label>نسبة ما فوق الشريحة ٢ %<input id="r3" type="number" min="0" max="100" step="any" inputmode="decimal" value="20"></label>'],
    tips=['الصافي = الإجمالي − التأمينات − الضريبة.',
          'الضريبة بتتحسب سنويًا: (الإجمالي×١٢) − الإعفاء − التأمينات، وبعدها تتقسم على ١٢.',
          'الشرائح الافتراضية تقديرية وقابلة للتعديل — راجع قانون الضريبة الساري.'],
    js=u'''function run(){
  var g=n('gross'), ins=n('ins')||0, ex=n('ex')||0, b1=n('b1')||0, r1=n('r1')||0, b2=n('b2')||0, r2=n('r2')||0, r3=n('r3')||0;
  if(!(g>0)){say('اكتب الراتب الإجمالي.');res('');return}
  var insM=g*ins/100, taxable=Math.max(0,g*12-insM*12-ex);
  var t1=Math.min(taxable,b1), t2=Math.max(0,Math.min(taxable,b2)-b1), t3=Math.max(0,taxable-b2);
  var taxY=t1*r1/100+t2*r2/100+t3*r3/100, taxM=taxY/12;
  var net=g-insM-taxM;
  res(card('التأمينات',money(insM,2))+card('الضريبة الشهرية',money(taxM,2))+card('صافي المرتب',money(net,2),'tp-next')+card('سنوي صافي',money(net*12,2))+
    card('تفصيل الضريبة','١: '+money(t1*r1/100)+' · ٢: '+money(t2*r2/100)+' · ٣: '+money(t3*r3/100)));
  say('');
}''')

# ٣) فاتورة المياه
add(slug='water-bill', name='فاتورة المياه', icon='🚰',
    desc='احسب فاتورة المياه بالشرائح: اكتب الاستهلاك بالمتر المكعب وظبط سعر كل شريحة والرسوم الثابتة.',
    tile='فاتورة المياه بالشرائح مع رسوم ثابتة قابلة للتعديل.',
    sub='اكتب الاستهلاك، وظبط حدود الشرائح وأسعارها حسب تعريفة شركتك.',
    fields=['<label>الاستهلاك (م³)<input id="use" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>نهاية الشريحة ١ (م³)<input id="t1" type="number" min="0" step="any" inputmode="decimal" value="10"></label>',
            '<label>سعر الشريحة ١<input id="p1" type="number" min="0" step="any" inputmode="decimal" value="2.5"></label>',
            '<label>نهاية الشريحة ٢ (م³)<input id="t2" type="number" min="0" step="any" inputmode="decimal" value="20"></label>',
            '<label>سعر الشريحة ٢<input id="p2" type="number" min="0" step="any" inputmode="decimal" value="4"></label>',
            '<label>سعر ما فوق الشريحة ٢<input id="p3" type="number" min="0" step="any" inputmode="decimal" value="6"></label>',
            '<label>رسوم ثابتة / صرف صحي<input id="fix" type="number" min="0" step="any" inputmode="decimal" value="0"></label>'],
    tips=['الشرائح تراكمية: أول ١٠ متر بسعر، واللي بعدها بسعر أعلى، وهكذا.',
          'الأسعار الافتراضية للتوضيح — غيّرها لتعريفة شركتك الفعلية.',
          'الرسوم الثابتة والصرف الصحي بتتضاف مرة واحدة.'],
    js=u'''function run(){
  var u=n('use'), t1=n('t1')||0, p1=n('p1')||0, t2=n('t2')||0, p2=n('p2')||0, p3=n('p3')||0, fix=n('fix')||0;
  if(!(u>0)){say('اكتب الاستهلاك بالمتر المكعب.');res('');return}
  var a=Math.min(u,t1), b=Math.max(0,Math.min(u,t2)-t1), c=Math.max(0,u-t2);
  var total=a*p1+b*p2+c*p3+fix;
  res(card('الشريحة ١',a+' م³ × '+p1+' = '+money(a*p1,2))+card('الشريحة ٢',b+' م³ × '+p2+' = '+money(b*p2,2))+card('ما فوق الشريحة ٢',c+' م³ × '+p3+' = '+money(c*p3,2))+card('الإجمالي',money(total,2),'tp-next'));
  say('');
}''')

# ٤) الغاز الطبيعي
add(slug='gas-bill', name='حاسبة استهلاك الغاز الطبيعي', icon='🔥',
    desc='احسب قيمة فاتورة الغاز من عدد الأمتار المكعبة بسعر الشريحة والرسوم الثابتة.',
    tile='قيمة فاتورة الغاز من الاستهلاك وسعر المتر.',
    sub='اكتب الاستهلاك وسعر المتر ورسوم الخدمة، والأداة تجمع الفاتورة.',
    fields=['<label>الاستهلاك (م³)<input id="use" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>سعر المتر المكعب<input id="price" type="number" min="0" step="any" inputmode="decimal" value="3.5"></label>',
            '<label>رسوم خدمة ثابتة<input id="fix" type="number" min="0" step="any" inputmode="decimal" value="0"></label>',
            '<label>ضريبة/دمغة %<input id="tax" type="number" min="0" step="any" inputmode="decimal" value="0"></label>'],
    tips=['القيمة = الاستهلاك × سعر المتر + الرسوم الثابتة، وبعدها الضريبة لو موجودة.',
          'الأسعار الافتراضية للتوضيح — استخدم سعر شركتك.',
          'الاستهلاك الصفري غالبًا عليه رسوم خدمة بس.'],
    js=u'''function run(){
  var u=n('use'), p=n('price')||0, f=n('fix')||0, t=n('tax')||0;
  if(!(u>=0)){say('اكتب الاستهلاك.');res('');return}
  var cons=u*p, sub=cons+f, tax=sub*t/100;
  res(card('قيمة الاستهلاك',money(cons,2))+card('بعد الرسوم',money(sub,2))+card('الإجمالي',money(sub+tax,2),'tp-next'));
  say('');
}''')

# ٥) مقطع السلك
add(slug='wire-size', name='حاسبة مقطع السلك الكهربائي', icon='🔌',
    desc='اختار شدة التيار وطول السلك لتعرف المقطع المناسب بالسنتيمتر المربع ونسبة الهبوط في الجهد.',
    tile='مقطع السلك المناسب للتيار والطول وهبوط الجهد.',
    sub='اكتب الحمل والتيار والطول، والأداة تقترح المقطع وتحسب هبوط الجهد.',
    fields=['<label>القدرة (واط)<input id="p" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>الجهد (فولت)<input id="v" type="number" min="0" step="any" inputmode="decimal" value="220"></label>',
            '<label>طول السلك (متر)<input id="l" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>نوع الموصل<select id="cu"><option value="0.0175">نحاس</option><option value="0.028">ألومنيوم</option></select></label>',
            '<label>أقصى هبوط جهد %<input id="drop" type="number" min="0.5" max="10" step="any" inputmode="decimal" value="3"></label>'],
    tips=['التيار = القدرة ÷ الجهد (لحمل أحادي الوجه).',
          'هبوط الجهد % = (٢ × الطول × التيار × المقاومية) ÷ المقطع ÷ الجهد × ١٠٠.',
          'المقاطع القياسية: 1.5، 2.5، 4، 6، 10، 16، 25، 35، 50 مم². الاختيار النهائي لازم ياخد الكابل والتركيب في الحسبان — راجع كهربائي.'],
    js=u'''function run(){
  var p=n('p'), v=n('v')||220, L=n('l'), rho=n('cu'), lim=n('drop')||3;
  if(!(p>0&&L>0)){say('اكتب القدرة والطول.');res('');return}
  var I=p/v, sizes=[1.5,2.5,4,6,10,16,25,35,50,70,95], pick=null, drop=0;
  for(var i=0;i<sizes.length;i++){
    var d=(2*L*I*rho/sizes[i])/v*100;
    if(d<=lim){pick=sizes[i];drop=d;break}
  }
  if(!pick){pick=sizes[sizes.length-1];drop=(2*L*I*rho/pick)/v*100}
  res(card('التيار',I.toFixed(2)+' أمبير')+card('المقطع المقترح',pick+' مم²','tp-next')+card('هبوط الجهد',drop.toFixed(2)+'%')+card('القدرة',money(p)+' واط'));
  say('الاقتراح على أساس هبوط الجهد بس — لازم تراجع سعة تحمّل الكابل وطريقة التركيب مع كهربائي.');
}''')

# ٦) سجل ضغط وسكر
add(slug='bp-sugar-log', name='سجل قياسات الضغط والسكر', icon='🩺',
    desc='سجّل قراءات الضغط والسكر بالتاريخ، وشوف متوسطاتك وآخر قراءة — كله محفوظ على جهازك.',
    tile='سجل قراءات الضغط والسكر مع متوسطات وآخر قراءة.',
    sub='ضيف القراءة ووقتها، والسجل بيتحفظ في المتصفح على جهازك بس.',
    fields=['<label>الانقباضي (العالي)<input id="sys" type="number" min="0" step="1" inputmode="numeric"></label>',
            '<label>الانبساطي (الواطي)<input id="dia" type="number" min="0" step="1" inputmode="numeric"></label>',
            '<label>السكر (mg/dL)<input id="sug" type="number" min="0" step="1" inputmode="numeric"></label>',
            '<label>التاريخ والوقت<input id="when" type="datetime-local"></label>',
            '<label>ملاحظة<input id="note" type="text" placeholder="قبل الفطار، بعد مجهود..."></label>'],
    tips=['البيانات بتتخزن في متصفحك بس (localStorage) — مفيش أي رفع لأي سيرفر.',
          'متوسطات آخر ٧ قراءات بتظهر فوق.',
          'القراءات للتنظيم بس، مش تشخيص — راجع دكتورك.'],
    js=u'''var KEY='bp_sugar_log_v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function table(a){
  if(!a.length)return '<p class="tp-note">مفيش قراءات لسه.</p>';
  var rows=a.slice().reverse().map(function(r,i){
    return '<tr><td>'+r.t+'</td><td>'+(r.s||'—')+'/'+(r.d||'—')+'</td><td>'+(r.g||'—')+'</td><td>'+(r.n||'')+'</td><td><button type="button" class="ghost" data-del="'+(a.length-1-i)+'" style="padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer">حذف</button></td></tr>';
  }).join('');
  return '<table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="color:var(--muted)"><th>الوقت</th><th>الضغط</th><th>السكر</th><th>ملاحظة</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function draw(){
  var a=load();
  $('extra').innerHTML='<div class="tp-acts"><button type="button" id="add">ضيف القراءة</button><button type="button" class="ghost" id="clr">امسح الكل</button></div><div style="overflow:auto;margin-top:10px">'+table(a)+'</div>';
  $('add').onclick=function(){
    var r={t:($('when').value||new Date().toISOString().slice(0,16)).replace('T',' '),s:$('sys').value,d:$('dia').value,g:$('sug').value,n:$('note').value};
    if(!r.s&&!r.g){say('اكتب قراءة ضغط أو سكر الأول.');return}
    var a=load();a.push(r);save(a);draw();run();
  };
  $('clr').onclick=function(){if(confirm('تمسح كل القراءات؟')){save([]);draw();run()}};
  Array.prototype.forEach.call(document.querySelectorAll('[data-del]'),function(b){
    b.onclick=function(){var a=load();a.splice(+b.getAttribute('data-del'),1);save(a);draw();run()};
  });
}
function run(){
  if(!$('extra').querySelector('#add'))draw();
  var a=load();
  var last=a[a.length-1], sys=[],sug=[];
  a.slice(-7).forEach(function(r){if(r.s)sys.push(+r.s);if(r.g)sug.push(+r.g)});
  function avg(x){return x.length?(x.reduce(function(p,c){return p+c},0)/x.length).toFixed(0):'—'}
  res(card('عدد القراءات',String(a.length))+card('آخر قراءة',last?((last.s||'—')+'/'+(last.d||'—')+(last.g?' · سكر '+last.g:'')):'—')+card('متوسط الضغط (٧)',avg(sys),'tp-next')+card('متوسط السكر (٧)',avg(sug)));
  say('');
}''')

# ٧) مذكّر أدوية
add(slug='med-reminder', name='مذكّر أدوية', icon='💊',
    desc='سجّل أدويتك بمواعيدها، وشوف اللي جاي في اليوم، مع تنبيه في المتصفح لو الصفحة مفتوحة.',
    tile='جدول أدوية بمواعيد يومية وتنبيه في المتصفح.',
    sub='ضيف اسم الدواء والمواعيد (مفصولة بفاصلة)، والسجل بيتحفظ على جهازك.',
    fields=['<label>اسم الدواء<input id="name" type="text" placeholder="مثال: أموكسيسيلين"></label>',
            '<label>المواعيد (24 ساعة)<input id="times" type="text" placeholder="08:00, 20:00"></label>',
            '<label>الجرعة<input id="dose" type="text" placeholder="قرص بعد الأكل"></label>'],
    tips=['المواعيد بنظام ٢٤ ساعة ومفصولة بفاصلة.',
          'التنبيه بيشتغل والصفحة مفتوحة بس — مفيش إشعارات في الخلفية من غير إذن.',
          'البيانات على جهازك بس، مفيش أي رفع.'],
    js=u'''var KEY='med_reminders_v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function now(){var d=new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function draw(){
  var a=load();
  var rows=a.map(function(m,i){
    return '<tr><td>'+m.n+'</td><td>'+m.t.join(' · ')+'</td><td>'+(m.d||'')+'</td><td><button type="button" data-del="'+i+'" style="padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer">حذف</button></td></tr>';
  }).join('');
  $('extra').innerHTML='<div class="tp-acts"><button type="button" id="add">ضيف الدواء</button></div>'+
    (a.length?'<div style="overflow:auto;margin-top:10px"><table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="color:var(--muted)"><th>الدواء</th><th>المواعيد</th><th>الجرعة</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="tp-note">مفيش أدوية مسجّلة.</p>');
  $('add').onclick=function(){
    var n1=($('name').value||'').trim(), t=($('times').value||'').split(/[،,]/).map(function(s){return s.trim()}).filter(Boolean);
    if(!n1||!t.length){say('اكتب اسم الدواء وموعد واحد على الأقل.');return}
    var a=load();a.push({n:n1,t:t,d:$('dose').value});save(a);draw();run();
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-del]'),function(b){
    b.onclick=function(){var a=load();a.splice(+b.getAttribute('data-del'),1);save(a);draw();run()};
  });
}
function run(){
  if(!$('extra').querySelector('#add'))draw();
  var a=load(), all=[];
  a.forEach(function(m){m.t.forEach(function(t){all.push({t:t,n:m.n,d:m.d})})});
  all.sort(function(x,y){return x.t<y.t?-1:1});
  var cur=now(), next=all.filter(function(x){return x.t>=cur})[0]||all[0];
  res(card('عدد الأدوية',String(a.length))+card('مواعيد اليوم',String(all.length))+card('الجاي',next?(next.t+' — '+next.n):'—','tp-next'));
  say('');
}''')

# ٨) رسم بياني من CSV
add(slug='csv-chart', name='رسم بياني من CSV', icon='📊',
    desc='الصق بيانات CSV أو ارفع الملف، واختار العمودين، وهتطلعلك رسمة أعمدة أو خط جاهزة للتنزيل.',
    tile='رسم أعمدة أو خط من أي CSV باختيار العمودين.',
    sub='الصق بياناتك (عمود أول تسميات، وعمود تاني أرقام) واختار نوع الرسم.',
    fields=['<label style="grid-column:1/-1">بيانات CSV<textarea id="csv" class="tp-in" rows="6" placeholder="الشهر,المبيعات&#10;يناير,120&#10;فبراير,180"></textarea></label>',
            '<label>نوع الرسم<select id="kind"><option value="bar">أعمدة</option><option value="line">خط</option></select></label>',
            '<label>لون الرسم<input id="ac" type="color" value="#c6f24a"></label>',
            '<label>العنوان<input id="title" type="text" value=""></label>'],
    tips=['العمود الأول تسميات، والتاني أرقام — سيب صف العناوين لو موجود.',
          'الأرقام بتتقري بنقطة عشرية، والفاصلة أو الفاصلة المنقوطة الاتنين شغالين.',
          'الرسم SVG — تقدر تنزّله أو تحطه في مستند.'],
    js=u'''function parse(){
  var raw=($('csv').value||'').trim(); if(!raw)return [];
  var lines=raw.split(/\\r?\\n/).filter(function(l){return l.trim()});
  var out=[];
  lines.forEach(function(l,i){
    var p=l.split(/[;,\\t]/);
    var label=(p[0]||'').trim(), v=parseFloat((p[1]||'').replace(/[^\\d.-]/g,''));
    if(i===0&&!isFinite(v))return;
    if(isFinite(v))out.push({l:label,v:v});
  });
  return out;
}
function draw(data){
  var W=760,H=380,pad=50,kind=$('kind').value,ac=$('ac').value;
  var max=Math.max.apply(null,data.map(function(d){return d.v}))||1;
  var bw=(W-pad*2)/data.length;
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" font-family="Cairo,Tahoma,sans-serif">';
  s+='<rect width="'+W+'" height="'+H+'" fill="#14101f"/>';
  if($('title').value)s+='<text x="'+(W/2)+'" y="26" fill="#fff" font-size="18" text-anchor="middle">'+$('title').value.replace(/[<>&]/g,'')+'</text>';
  s+='<line x1="'+pad+'" y1="'+(H-pad)+'" x2="'+(W-pad)+'" y2="'+(H-pad)+'" stroke="#3a3350"/>';
  var pts=[];
  data.forEach(function(d,i){
    var h=(H-pad*1.6)*d.v/max, x=pad+i*bw+bw*0.2, y=H-pad-h;
    if(kind==='bar')s+='<rect x="'+x+'" y="'+y+'" width="'+(bw*0.6)+'" height="'+h+'" rx="4" fill="'+ac+'"/>';
    pts.push([pad+i*bw+bw/2,y]);
    s+='<text x="'+(pad+i*bw+bw/2)+'" y="'+(H-pad+18)+'" fill="#9b93b5" font-size="11" text-anchor="middle">'+String(d.l).slice(0,10).replace(/[<>&]/g,'')+'</text>';
  });
  if(kind==='line'&&pts.length>1)s+='<polyline fill="none" stroke="'+ac+'" stroke-width="3" points="'+pts.map(function(p){return p[0]+','+p[1]}).join(' ')+'"/>';
  s+='</svg>';
  return s;
}
function run(){
  var data=parse();
  if(!data.length){say('الصق بيانات فيها عمود تسميات وعمود أرقام.');res('');$('extra').innerHTML='';return}
  var s=draw(data);
  $('extra').innerHTML='<div style="margin:12px 0;overflow:auto">'+s+'</div><div class="tp-acts"><button type="button" id="ds">نزّل SVG</button><button type="button" class="ghost" id="dp">نزّل PNG</button></div>';
  $('ds').onclick=function(){dl(new Blob([s],{type:'image/svg+xml'}),'chart.svg')};
  $('dp').onclick=function(){var im=new Image();im.onload=function(){var c=canvasOf(1520,760),x=c.getContext('2d');x.drawImage(im,0,0,1520,760);c.toBlob(function(b){dl(b,'chart.png')},'image/png')};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)};
  res(card('عدد الصفوف',String(data.length))+card('أعلى قيمة',money(Math.max.apply(null,data.map(function(d){return d.v}))),'tp-next'));
  say('');
}''')

# ٩) فاحص عنوان ووصف SEO
add(slug='seo-checker', name='فاحص عنوان ووصف SEO', icon='🔎',
    desc='اكتب عنوان صفحتك ووصفها والكلمة المستهدفة، واعرف الطول والنقاط اللي ناقصة قبل النشر.',
    tile='فحص طول العنوان والوصف وتغطية الكلمة المستهدفة.',
    sub='الصق العنوان والوصف، واكتب الكلمة اللي عايز تترتب عليها.',
    fields=['<label style="grid-column:1/-1">عنوان الصفحة (title)<input id="t" type="text"></label>',
            '<label style="grid-column:1/-1">الوصف (description)<textarea id="d" class="tp-in" rows="3"></textarea></label>',
            '<label>الكلمة المستهدفة<input id="kw" type="text"></label>',
            '<label>الرابط (slug)<input id="slug" type="text" placeholder="my-page"></label>'],
    tips=['العنوان المثالي ٥٠–٦٠ حرف، والوصف ١٢٠–١٦٠ حرف.',
          'الكلمة المستهدفة تظهر في الأول أفضل، وفي الوصف كمان.',
          'الرابط القصير بكلمات مفصولة بشرطة بيقرا أوضح.'],
    js=u'''function run(){
  var t=($('t').value||'').trim(), d=($('d').value||'').trim(), kw=($('kw').value||'').trim(), sl=($('slug').value||'').trim();
  var tl=t.length, dl=d.length, score=0, notes=[];
  if(tl>=50&&tl<=60){score+=30;notes.push('طول العنوان مثالي.')}else{notes.push(tl<50?'العنوان قصير ('+tl+') — ٥٠–٦٠ حرف أفضل.':'العنوان طويل ('+tl+') — جوجل بيقصّه.')}
  if(dl>=120&&dl<=160){score+=30;notes.push('طول الوصف مثالي.')}else{notes.push(dl<120?'الوصف قصير ('+dl+') — ١٢٠–١٦٠ حرف أفضل.':'الوصف طويل ('+dl+') — هيتقص.')}
  if(kw){
    if(t.toLowerCase().indexOf(kw.toLowerCase())>-1){score+=20;notes.push('الكلمة موجودة في العنوان.')}else notes.push('الكلمة مش في العنوان.');
    if(d.toLowerCase().indexOf(kw.toLowerCase())>-1){score+=10;notes.push('الكلمة موجودة في الوصف.')}else notes.push('الكلمة مش في الوصف.');
    if(sl&&sl.toLowerCase().indexOf(kw.toLowerCase().split(/\\s+/)[0])>-1){score+=10;notes.push('الكلمة في الرابط.')}
  }
  res(card('طول العنوان',tl+' حرف')+card('طول الوصف',dl+' حرف')+card('التقييم',score+'/100','tp-next')+
    '<div class="tp-card" style="flex:1 1 100%"><b>ملاحظات</b><ul class="tips" style="margin:6px 0 0">'+notes.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>');
  say('');
}''')

# ١٠) وصف منتج بقوالب
add(slug='product-desc', name='مولّد وصف منتج بقوالب', icon='🏷️',
    desc='اكتب اسم المنتج ومميزاته واختار القالب، وهتطلعلك وصف جاهز للنشر أو للمتجر.',
    tile='وصف منتج جاهز من قوالب مع مميزاتك ومواصفاتك.',
    sub='اكتب اسم المنتج وأهم مميزاته، واختار نبرة القالب.',
    fields=['<label>اسم المنتج<input id="n1" type="text"></label>',
            '<label>الفئة/الاستخدام<input id="cat" type="text" placeholder="سماعات بلوتوث"></label>',
            '<label style="grid-column:1/-1">المميزات (سطر لكل ميزة)<textarea id="feat" class="tp-in" rows="4" placeholder="بطارية ٣٠ ساعة&#10;عزل ضجيج&#10;مقاومة للماء"></textarea></label>',
            '<label>القالب<select id="tpl"><option value="short">قصير للمتجر</option><option value="long">طويل للتفاصيل</option><option value="social">بوست سوشيال</option></select></label>',
            '<label>السعر (اختياري)<input id="price" type="text"></label>'],
    tips=['المميزات كل واحدة في سطر — كل ميزة بتتحول لنقطة.',
          'الوصف بيتبني من كلامك، مفيش أي توليد خارجي ولا اتصال بسيرفر.',
          'راجع الوصف قبل النشر وضيف تفاصيل الضمان والشحن.'],
    js=u'''function build(){
  var n=($('n1').value||'').trim()||'المنتج', cat=($('cat').value||'').trim(), price=($('price').value||'').trim();
  var feats=($('feat').value||'').split(/\\n/).map(function(s){return s.trim()}).filter(Boolean);
  var tpl=$('tpl').value;
  if(tpl==='short')return n+(cat?' — '+cat:'')+': '+(feats.slice(0,3).join('، '))+(price?' — بسعر '+price+'.':'.');
  if(tpl==='long')return n+'\\n\\n'+(cat?'من فئة '+cat+'.\\n\\n':'')+'ليه هتحبه:\\n'+feats.map(function(f){return '• '+f}).join('\\n')+'\\n\\n'+(price?'السعر: '+price+'\\n':'')+'اطلبه دلوقتي والتوصيل لباب البيت.';
  return 'جديد عندنا: '+n+' ✨\\n'+feats.map(function(f){return '✔️ '+f}).join('\\n')+'\\n'+(price?'السعر: '+price+'\\n':'')+'اطلبه دلوقتي 👇';
}
function run(){
  var out=build();
  $('extra').innerHTML='<textarea class="tp-in" id="out" rows="8" readonly></textarea><div class="tp-acts"><button type="button" id="cp">انسخ الوصف</button></div>';
  $('out').value=out;
  $('cp').onclick=function(){var t=$('out');t.select();try{document.execCommand('copy')}catch(e){};say('اتنسخ الوصف.')};
  res(card('طول الوصف',String(out.length)+' حرف')+card('عدد المميزات',String(($('feat').value||'').split('\\n').filter(function(s){return s.trim()}).length),'tp-next'));
  say('');
}''')

# ١١) تشفير ملف بكلمة سر
add(slug='file-encrypt', name='تشفير ملف بكلمة سر', icon='🔐',
    desc='شفّر أي ملف بكلمة سر بـAES-256 جوه المتصفح، ونزّل النسخة المشفرة، وارجع افتحها بنفس الكلمة.',
    tile='تشفير وفك تشفير ملف بـAES-256 جوّه المتصفح.',
    sub='اختار ملف، اكتب كلمة سر قوية، وهتنزل نسخة مشفرة — من غير ما الملف يطلع من جهازك.',
    fields=['<label style="grid-column:1/-1">الملف<input id="file" type="file"></label>',
            '<label>كلمة السر<input id="pass" type="password" autocomplete="new-password"></label>',
            '<label>العملية<select id="mode"><option value="enc">تشفير</option><option value="dec">فك تشفير (.enc)</option></select></label>'],
    tips=['التشفير AES-GCM ٢٥٦ بت مع مفتاح مشتق من كلمة السر (PBKDF2-SHA256، ٢٠٠ ألف دورة).',
          'من غير كلمة السر مفيش طريقة ترجع الملف — احفظها في مكان آمن.',
          'كل العملية جوّه المتصفح، الملف مش بيترفع لأي سيرفر.'],
    js=u'''function b64(buf){var b=new Uint8Array(buf),s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s)}
function unb64(str){var s=atob(str),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}
function key(pass,salt){
  var enc=new TextEncoder();
  return crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']).then(function(k){
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  });
}
function run(){
  var f=$('file').files&&$('file').files[0], pass=$('pass').value||'', mode=$('mode').value;
  if(!f){say('اختار ملف الأول.');res('');$('extra').innerHTML='';return}
  if(pass.length<8){say('كلمة السر لازم ٨ حروف على الأقل.');res('');$('extra').innerHTML='';return}
  $('extra').innerHTML='<div class="tp-acts"><button type="button" id="go2">'+(mode==='enc'?'شفّر ونزّل':'افتح ونزّل')+'</button></div>';
  $('go2').onclick=function(){
    var r=new FileReader();
    r.onload=function(){
      var data=new Uint8Array(r.result);
      if(mode==='enc'){
        var salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
        key(pass,salt).then(function(k){
          return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,data).then(function(ct){
            var payload=JSON.stringify({v:1,salt:b64(salt),iv:b64(iv),name:f.name,ct:b64(ct)});
            dl(new Blob([payload],{type:'application/json'}),f.name+'.enc');
            res(card('الملف',f.name)+card('الحجم',Math.round(data.length/1024)+' ك.ب')+card('النسخة المشفرة','جاهزة','tp-next'));
            say('اتنزلت النسخة المشفرة — احفظ كلمة السر.');
          });
        });
      } else {
        var obj=JSON.parse(new TextDecoder().decode(data));
        key(pass,unb64(obj.salt)).then(function(k){
          return crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(obj.iv)},k,unb64(obj.ct)).then(function(pt){
            dl(new Blob([pt]),obj.name||'decrypted');
            res(card('الملف الأصلي',obj.name||'—')+card('الحالة','اتفك بنجاح','tp-next'));
            say('');
          }).catch(function(){say('كلمة السر غلط أو الملف مش من الأداة دي.');res('')});
        });
      }
    };
    r.readAsArrayBuffer(f);
  };
  res(card('الملف',f.name)+card('الحجم',Math.round(f.size/1024)+' ك.ب')+card('العملية',mode==='enc'?'تشفير':'فك تشفير','tp-next'));
  say('');
}''')

# ١٢) حاسبة الميراث (حالات شائعة)
add(slug='inheritance', name='حاسبة الميراث الشرعي', icon='⚖️',
    desc='تقسيم التركة على الورثة في الحالات الشائعة: الزوج/الزوجة، الأب، الأم، والأبناء — مع تنبيه للحالات المعقدة.',
    tile='تقسيم التركة على الزوج والأب والأم والأبناء بالفرائض.',
    sub='اكتب قيمة التركة وعدد الأبناء والبنات، وحدد الأصول الموجودين.',
    fields=['<label>قيمة التركة<input id="est" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>عدد الأبناء الذكور<input id="boys" type="number" min="0" step="1" inputmode="numeric" value="0"></label>',
            '<label>عدد البنات<input id="girls" type="number" min="0" step="1" inputmode="numeric" value="0"></label>',
            '<label>الزوج/الزوجة<select id="sp"><option value="none">لا يوجد</option><option value="husband">الزوج (المتوفى زوجة)</option><option value="wife">الزوجة (المتوفى زوج)</option></select></label>',
            '<label>الأب<select id="father"><option value="1">موجود</option><option value="0">غير موجود</option></select></label>',
            '<label>الأم<select id="mother"><option value="1">موجودة</option><option value="0">غير موجودة</option></select></label>'],
    tips=['الفرائض المطبقة: نصيب الزوج/الزوجة، سدس الأب والأم مع وجود فرع وارث، والباقي للأبناء (للذكر مثل حظ الأنثيين).',
          'الحالات المعقدة (إخوة، جد، أولاد الابن، العول، الحجب، الوصية) مش محسوبة هنا — لازم تراجع عالم أو محامي مواريث.',
          'الحساب للتنظيم والتقدير، مش بديل عن الإفتاء الشرعي.'],
    js=u'''function run(){
  var E=n('est'), b=Math.max(0,Math.round(n('boys')||0)), g=Math.max(0,Math.round(n('girls')||0));
  var sp=$('sp').value, fa=$('father').value==='1', mo=$('mother').value==='1';
  if(!(E>0)){say('اكتب قيمة التركة.');res('');return}
  var hasKids=(b+g)>0, shares=[], used=0;
  function add(name,frac,why){var v=E*frac;used+=frac;shares.push([name,v,why])}
  if(sp==='husband') add('الزوج', hasKids?1/4:1/2, hasKids?'الربع لوجود الفرع الوارث':'النصف لعدم وجود فرع وارث');
  if(sp==='wife') add('الزوجة', hasKids?1/8:1/4, hasKids?'الثمن لوجود الفرع الوارث':'الربع لعدم وجود فرع وارث');
  if(fa&&hasKids) add('الأب', 1/6, 'السدس مع وجود الفرع الوارث');
  if(mo) add('الأم', hasKids?1/6:1/3, hasKids?'السدس لوجود الفرع الوارث':'الثلث لعدم وجود فرع وارث');
  var rest=1-used;
  if(hasKids&&rest>0){
    var parts=b*2+g;
    if(b>0)shares.push(['الأبناء الذكور', E*rest*b*2/parts, 'الباقي تعصيبًا للذكر مثل حظ الأنثيين']);
    if(g>0)shares.push(['البنات', E*rest*g/parts, 'الباقي تعصيبًا للذكر مثل حظ الأنثيين']);
    used=1;
  } else if(rest>0&&fa){
    shares.push(['الأب (الباقي)', E*rest, 'الباقي تعصيبًا']);
    used=1;
  }
  var html=shares.map(function(s){return card(s[0],money(s[1],2),s[0].indexOf('الأب (الباقي)')>-1?'tp-next':'')}).join('');
  var warn='';
  if(!hasKids&&!fa)warn='مفيش فرع وارث ولا أب — الحالة دي فيها تفاصيل (إخوة/عصبة) لازم مراجعة.';
  if(Math.abs(used-1)>0.001&&!warn)warn='في باقي في التركة — الحالة دي محتاجة مراجعة متخصص.';
  res(html+(warn?'<div class="tp-card" style="flex:1 1 100%;border-color:var(--accent)"><b>تنبيه</b><span style="font-size:14px;font-weight:500">'+warn+'</span></div>':''));
  say('الحساب للحالات الشائعة بس — راجع عالم مواريث قبل التوزيع الفعلي.');
}''')

io.open('/tmp/b4.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False, indent=1))
print('tools:', len(T))
