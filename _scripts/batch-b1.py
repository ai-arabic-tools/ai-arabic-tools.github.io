# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


add(slug='annual-leave', name='حاسبة الإجازات السنوية', icon='🌴',
    desc='احسب رصيد إجازاتك السنوية المستحق لحد النهارده بالتناسب مع مدة خدمتك، وكام يوم فاضل ليك.',
    tile='رصيد الإجازات المستحق بالتناسب مع مدة الخدمة، وكام يوم فاضل.',
    sub='اكتب رصيد السنة وتاريخ التعيين، والأداة تحسب المستحق لحد تاريخ معيّن والباقي ليك.',
    fields=['<label>رصيد السنة (يوم)<input id="ent" type="number" min="0" step="1" inputmode="numeric" value="21"></label>',
            '<label>تاريخ التعيين<input id="start" type="date"></label>',
            '<label>تاريخ الحساب<input id="today" type="date"></label>',
            '<label>أيام استُخدمت<input id="used" type="number" min="0" step="0.5" inputmode="decimal" value="0"></label>'],
    tips=['المستحق = رصيد السنة × (مدة الخدمة بالسنوات)، بنسبة الأيام الفعلية (٣٦٥.٢٥ يوم للسنة).',
          'الرصيد الافتراضي ٢١ يوم — غيّره لرصيد شركتك أو قانون بلدك.',
          'لو نقلت بين شركتين، احسب كل فترة لوحدها واجمع.'],
    js=u'''function run(){
  var ent=n('ent'), used=n('used'); if(!isFinite(used))used=0;
  var t=$('today').value || new Date().toISOString().slice(0,10);
  if(!$('today').value)$('today').value=t;
  var s=$('start').value;
  if(!s){say('اكتب تاريخ التعيين الأول.');res('');return}
  var d0=new Date(s+'T00:00:00'), d1=new Date(t+'T00:00:00');
  if(!(d1>d0)){say('تاريخ الحساب لازم يكون بعد تاريخ التعيين.');res('');return}
  var years=((d1-d0)/864e5)/365.25, acc=ent*years, left=acc-used;
  say(left<0?'انت مستخدم أكتر من المستحق بـ '+Math.abs(left).toFixed(1)+' يوم.':'');
  res(card('مدة الخدمة',years.toFixed(2)+' سنة')+card('المستحق من الرصيد',acc.toFixed(1)+' يوم')+card('المتبقي ليك',Math.max(0,left).toFixed(1)+' يوم','tp-next'));
}''')

add(slug='shipping-cost', name='حاسبة تكلفة الشحن', icon='📦',
    desc='احسب تكلفة شحن الشحنة من الوزن الحجمي والوزن الفعلي وسعر الكيلو والرسوم الثابتة.',
    tile='الوزن الحجمي مقابل الفعلي، وسعر الكيلو، والرسوم الثابتة.',
    sub='شركات الشحن بتحسب على أكبر وزن (الفعلي أو الحجمي). اكتب الأبعاد والوزن وسعر الكيلو.',
    fields=['<label>الوزن الفعلي (كجم)<input id="w" type="number" min="0" step="any" inputmode="decimal" value=""></label>',
            '<label>الطول (سم)<input id="l" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>العرض (سم)<input id="ww" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>الارتفاع (سم)<input id="h" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>معامل الحجم<select id="div"><option value="5000">5000 (شائع)</option><option value="6000">6000 (بري)</option><option value="4000">4000 (جوي)</option></select></label>',
            '<label>سعر الكيلو<input id="rate" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>رسوم ثابتة<input id="fix" type="number" min="0" step="any" inputmode="decimal" value="0"></label>'],
    tips=['الوزن الحجمي = الطول × العرض × الارتفاع ÷ معامل الحجم.',
          'الوزن المحتسب = الأكبر بين الفعلي والحجمي — ده اللي بتتحسب عليه الفلوس.',
          'التكلفة = الوزن المحتسب × سعر الكيلو + الرسوم الثابتة.'],
    js=u'''function run(){
  var w=n('w'), L=n('l'), W=n('ww'), H=n('h'), div=n('div'), rate=n('rate'), fix=n('fix');
  if(!isFinite(fix))fix=0;
  var vol=(isFinite(L)&&isFinite(W)&&isFinite(H))?(L*W*H/div):0;
  var ch=Math.max(isFinite(w)?w:0, vol);
  if(!(ch>0)){say('اكتب الوزن الفعلي أو الأبعاد.');res('');return}
  if(!isFinite(rate)){say('اكتب سعر الكيلو.');res(card('الوزن المحتسب',ch.toFixed(2)+' كجم','tp-next'));return}
  var cost=ch*rate+fix;
  say('');
  res(card('الوزن الحجمي',vol.toFixed(2)+' كجم')+card('الوزن المحتسب',ch.toFixed(2)+' كجم')+card('التكلفة',money(cost,2),'tp-next'));
}''')

add(slug='loans-compare', name='مقارنة قرضين', icon='🏦',
    desc='قارن قرضين جنب بعض: القسط الشهري وإجمالي الفوايد والإجمالي اللي هتدفعه، وشوف الأوفر.',
    tile='قسط شهري وإجمالي فوايد لكل قرض، والفرق بينهم.',
    sub='اكتب مبلغ ومعدل ومدة كل قرض، وشوف مين أرخص على المدى الطويل.',
    fields=['<label>مبلغ القرض الأول<input id="p1" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>معدله السنوي %<input id="r1" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>مدته (شهور)<input id="n1" type="number" min="1" step="1" inputmode="numeric"></label>',
            '<label>مبلغ القرض التاني<input id="p2" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>معدله السنوي %<input id="r2" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>مدته (شهور)<input id="n2" type="number" min="1" step="1" inputmode="numeric"></label>'],
    tips=['القسط بيتحسب بمعادلة الأقساط المتساوية (فايدة على الرصيد المتبقي).',
          'إجمالي الفوايد = (القسط × عدد الشهور) − مبلغ القرض.',
          'قارن دايماً الإجمالي مش القسط — مدة أطول بتقلل القسط وتزود الفوايد.'],
    js=u'''function pay(P,rp,nn){ if(!(P>0&&nn>0))return NaN; var r=rp/100/12; return r>0?P*r/(1-Math.pow(1+r,-nn)):P/nn; }
function run(){
  var P1=n('p1'), P2=n('p2'), a=pay(P1,n('r1'),n('n1')), b=pay(P2,n('r2'),n('n2'));
  if(!isFinite(a)&&!isFinite(b)){say('كمّل بيانات قرض واحد على الأقل.');res('');return}
  var h='', ta=isFinite(a)?a*n('n1'):NaN, tb=isFinite(b)?b*n('n2'):NaN;
  if(isFinite(a))h+=card('الأول: القسط',money(a,2))+card('الأول: الفوايد',money(ta-P1,2))+card('الأول: الإجمالي',money(ta,2));
  if(isFinite(b))h+=card('التاني: القسط',money(b,2))+card('التاني: الفوايد',money(tb-P2,2))+card('التاني: الإجمالي',money(tb,2));
  if(isFinite(a)&&isFinite(b)){var d=ta-tb;h+=card(d>0?'الأول أغلى':'التاني أغلى',money(Math.abs(d),2),'tp-next')}
  say('');res(h);
}''')

add(slug='deposit-yield', name='حاسبة عائد شهادات البنوك', icon='💰',
    desc='احسب عائد شهادة أو وديعة: فايدة بسيطة أو مركبة، وصافي العائد بعد الضريبة، والإجمالي في الآخر.',
    tile='عائد بسيط أو مركب، وصافي بعد الضريبة، والإجمالي.',
    sub='اكتب المبلغ والمعدل والمدة، واختار فايدة بسيطة أو مركبة شهرية.',
    fields=['<label>المبلغ<input id="p" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>المعدل السنوي %<input id="r" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>المدة (سنين)<input id="y" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>نوع الفايدة<select id="kind"><option value="s">بسيطة</option><option value="c">مركبة (شهري)</option></select></label>',
            '<label>ضريبة %<input id="tax" type="number" min="0" step="any" inputmode="decimal" value="0"></label>'],
    tips=['البسيطة: المبلغ × المعدل × السنين.',
          'المركبة: الفايدة بتتضاف كل شهر وبتتحسب عليها فايدة الشهر اللي بعده.',
          'الضريبة على العائد بس — سيبلها صفر لو الشهادة معفاة.'],
    js=u'''function run(){
  var P=n('p'), r=n('r'), y=n('y'), tax=n('tax'); if(!isFinite(tax))tax=0;
  if(!(P>0&&r>=0&&y>0)){say('كمّل المبلغ والمعدل والمدة.');res('');return}
  var kind=$('kind').value;
  var gross = kind==='c' ? P*(Math.pow(1+r/100/12,12*y)-1) : P*(r/100)*y;
  var net=gross*(1-tax/100);
  say('');
  res(card('العائد قبل الضريبة',money(gross,2))+card('العائد الصافي',money(net,2),'tp-next')+card('الإجمالي في الآخر',money(P+net,2)));
}''')

add(slug='whr', name='نسبة الخصر للورك', icon='📏',
    desc='احسب نسبة الخصر للورك (WHR) واعرف تصنيفها حسب حدود منظمة الصحة العالمية.',
    tile='نسبة الخصر للورك وتصنيفها حسب منظمة الصحة العالمية.',
    sub='اكتب محيط الخصر ومحيط الورك بالسنتيمتر، واختار النوع.',
    fields=['<label>محيط الخصر (سم)<input id="waist" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>محيط الورك (سم)<input id="hip" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>النوع<select id="sex"><option value="m">رجل</option><option value="f">امرأة</option></select></label>'],
    tips=['النسبة = محيط الخصر ÷ محيط الورك.',
          'الحدود: الرجل أقل من ٠.٩٠ منخفض، ومن ٠.٩٠ لأقل من ١.٠٠ متوسط، و١.٠٠ أو أكتر مرتفع. الست أقل من ٠.٨٠ منخفض، ومن ٠.٨٠ لأقل من ٠.٨٥ متوسط، و٠.٨٥ أو أكتر مرتفع.',
          'ده مؤشر إحصائي مش تشخيص طبي — استشير دكتور.'],
    js=u'''function run(){
  var w=n('waist'), h=n('hip');
  if(!(w>0&&h>0)){say('اكتب الخصر والورك بالسنتيمتر.');res('');return}
  var r=w/h, sex=$('sex').value, band;
  if(sex==='m') band = r<0.9?'منخفض':(r<1?'متوسط':'مرتفع');
  else band = r<0.8?'منخفض':(r<0.85?'متوسط':'مرتفع');
  say('التصنيف حسب حدود منظمة الصحة العالمية، ومش تشخيص طبي.');
  res(card('النسبة',r.toFixed(2),'tp-next')+card('التصنيف',band));
}''')

add(slug='youtube-earnings', name='حاسبة أرباح يوتيوب', icon='▶️',
    desc='قدّر أرباح فيديو يوتيوب من عدد المشاهدات والـRPM، وشوف الأرباح لكل ألف مشاهدة.',
    tile='أرباح تقديرية من المشاهدات والـRPM، ولكل ألف مشاهدة.',
    sub='اكتب عدد المشاهدات والـRPM (الربح لكل ألف مشاهدة) اللي بيظهرلك في استوديو يوتيوب.',
    fields=['<label>عدد المشاهدات<input id="v" type="number" min="0" step="1" inputmode="numeric"></label>',
            '<label>RPM (دولار لكل ١٠٠٠)<input id="rpm" type="number" min="0" step="any" inputmode="decimal"></label>'],
    tips=['الأرباح = (المشاهدات ÷ ١٠٠٠) × RPM.',
          'الـRPM بيختلف حسب البلد والمحتوى — خده من استوديو يوتيوب بتاعك مش تقدير عام.',
          'يوتيوب بياخد نصيب من إعلانات المشاهدين قبل ما الـRPM يوصلك.'],
    js=u'''function run(){
  var v=n('v'), rpm=n('rpm');
  if(!(v>0&&rpm>=0)){say('اكتب المشاهدات والـRPM.');res('');return}
  var e=v/1000*rpm;
  say('');
  res(card('الأرباح التقديرية','$'+money(e,2),'tp-next')+card('لكل ١٠٠٠ مشاهدة','$'+money(rpm,2))+card('لو نفس العدد كل شهر','$'+money(e*12,2)+' في السنة'));
}''')

add(slug='ig-engagement', name='حاسبة معدل تفاعل إنستغرام', icon='❤️',
    desc='احسب معدل تفاعل حساب إنستغرام من اللايكات والكومنتات والحفظ والشير مقسوم على المتابعين.',
    tile='معدل التفاعل من اللايكات والكومنتات والحفظ والشير.',
    sub='اكتب أرقام آخر بوست (أو متوسطهم) وعدد المتابعين.',
    fields=['<label>عدد المتابعين<input id="f" type="number" min="0" step="1" inputmode="numeric"></label>',
            '<label>لايكات<input id="l" type="number" min="0" step="1" inputmode="numeric" value="0"></label>',
            '<label>كومنتات<input id="c" type="number" min="0" step="1" inputmode="numeric" value="0"></label>',
            '<label>حفظ<input id="s" type="number" min="0" step="1" inputmode="numeric" value="0"></label>',
            '<label>شير<input id="sh" type="number" min="0" step="1" inputmode="numeric" value="0"></label>'],
    tips=['معدل التفاعل = (لايكات + كومنتات + حفظ + شير) ÷ المتابعين × ١٠٠.',
          'أقل من ١٪ ضعيف، ومن ١٪ لأقل من ٣.٥٪ متوسط، و٣.٥٪ أو أكتر قوي — ده تقريب شائع للسوق.',
          'حساب صغير بيطلع معدل عالي بسهولة، فقارن نفس الحجم مع نفس الحجم.'],
    js=u'''function run(){
  var f=n('f'), l=n('l')||0, c=n('c')||0, s=n('s')||0, sh=n('sh')||0;
  if(!(f>0)){say('اكتب عدد المتابعين.');res('');return}
  var er=(l+c+s+sh)/f*100, band = er<1?'ضعيف':(er<3.5?'متوسط':'قوي');
  say('');
  res(card('معدل التفاعل',er.toFixed(2)+'%','tp-next')+card('التقييم',band)+card('إجمالي التفاعلات',money(l+c+s+sh)));
}''')

add(slug='marketplace-fee', name='حاسبة عمولة منصات البيع', icon='🧾',
    desc='اعرف صافي ربحك بعد عمولة المنصة والرسوم الثابتة والشحن وتكلفة المنتج، وهامش الربح.',
    tile='صافي الربح بعد العمولة والرسوم والشحن وتكلفة المنتج.',
    sub='اكتب سعر البيع والعمولة وتكلفتك، وشوف الفاضي في إيدك.',
    fields=['<label>سعر البيع<input id="p" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>العمولة %<input id="cm" type="number" min="0" step="any" inputmode="decimal" value="0"></label>',
            '<label>رسوم ثابتة<input id="fx" type="number" min="0" step="any" inputmode="decimal" value="0"></label>',
            '<label>الشحن عليك<input id="sh" type="number" min="0" step="any" inputmode="decimal" value="0"></label>',
            '<label>تكلفة المنتج<input id="cost" type="number" min="0" step="any" inputmode="decimal" value="0"></label>'],
    tips=['صافي الربح = سعر البيع − العمولة − الرسوم الثابتة − الشحن − تكلفة المنتج.',
          'الهامش = صافي الربح ÷ سعر البيع × ١٠٠.',
          'ضيف كمان تكلفة الإرجاع والتغليف لو بتشحن كتير.'],
    js=u'''function run(){
  var p=n('p'), cm=n('cm')||0, fx=n('fx')||0, sh=n('sh')||0, cost=n('cost')||0;
  if(!(p>0)){say('اكتب سعر البيع.');res('');return}
  var fee=p*cm/100, net=p-fee-fx-sh-cost;
  say(net<0?'البيع بالسعر ده بيخسّرك.':'');
  res(card('العمولة',money(fee,2))+card('صافي الربح',money(net,2),'tp-next')+card('هامش الربح',(net/p*100).toFixed(1)+'%'));
}''')

add(slug='discount-codes', name='مولّد أكواد خصم', icon='🎟️',
    desc='ولّد دفعة أكواد خصم عشوائية بعدد وطول وبادئة تختارها، وانسخهم أو نزّلهم ملف نصي.',
    tile='أكواد خصم عشوائية بعدد وطول وبادئة، ونسخ أو تنزيل.',
    sub='اختار العدد والطول ونوع الحروف، ودوس «احسب» لتوليد دفعة جديدة.',
    fields=['<label>عدد الأكواد<input id="cnt" type="number" min="1" max="200" step="1" inputmode="numeric" value="10"></label>',
            '<label>طول الكود<input id="len" type="number" min="4" max="32" step="1" inputmode="numeric" value="8"></label>',
            '<label>نوع الحروف<select id="set"><option value="ABCDEFGHJKLMNPQRSTUVWXYZ23456789">حروف وأرقام (بدون المتشابه)</option><option value="ABCDEFGHIJKLMNOPQRSTUVWXYZ">حروف كبيرة بس</option><option value="0123456789">أرقام بس</option></select></label>',
            '<label>بادئة (اختياري)<input id="pre" type="text" maxlength="6" placeholder="SALE-"></label>'],
    tips=['التوليد بيستخدم عشوائية المتصفح، ومفيش أي كود بيتبعت لأي سيرفر.',
          'شيلنا الحروف اللي بتتلخبط (O و0 وI و1) عشان الكود يبقى سهل يتكتب.',
          'كل ضغطة على «احسب» بتعمل دفعة جديدة — انسخ القديمة قبل ما تضغط تاني.'],
    js=u'''var NO_LIVE=true, CODES=[];
function gen(){
  var cnt=Math.min(200,Math.max(1,Math.round(n('cnt')||10)));
  var len=Math.min(32,Math.max(4,Math.round(n('len')||8)));
  var set=$('set').value;
  var pre=($('pre').value||'').toUpperCase().replace(/[^A-Z0-9-]/g,'');
  var out=[];
  for(var i=0;i<cnt;i++){
    var s='';
    for(var j=0;j<len;j++)s+=set.charAt(Math.floor(Math.random()*set.length));
    out.push(pre+s);
  }
  CODES=out;
  $('extra').innerHTML='<textarea class="tp-in" id="codes" rows="'+Math.min(12,Math.max(4,cnt))+'" readonly></textarea>'+
    '<div class="tp-acts"><button type="button" id="cp">انسخ الأكواد</button><button type="button" class="ghost" id="dl">نزّل ملف</button></div>';
  $('codes').value=out.join('\\n');
  $('cp').onclick=function(){var t=$('codes');t.select();try{document.execCommand('copy')}catch(e){};say('اتنسخوا — '+out.length+' كود.')};
  $('dl').onclick=function(){var b=new Blob([out.join('\\n')],{type:'text/plain;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='discount-codes.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)};
}
function run(){ gen(); res(card('عدد الأكواد',String(CODES.length),'tp-next')); say(''); }
function resetExtra(){}''')

add(slug='gratuity', name='حاسبة مكافأة نهاية الخدمة', icon='🤝',
    desc='احسب مكافأة نهاية الخدمة من الراتب وسنوات الخدمة وعدد أيام المستحق عن كل سنة.',
    tile='مكافأة نهاية الخدمة من الراتب وسنوات الخدمة.',
    sub='القوانين بتختلف من بلد لبلد، فالأيام هنا قابلة للتعديل — الافتراضي نصف شهر عن كل سنة.',
    fields=['<label>الراتب الأساسي<input id="sal" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>سنوات الخدمة<input id="yrs" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>أيام عن كل سنة<input id="days" type="number" min="0" step="any" inputmode="decimal" value="15"></label>'],
    tips=['المكافأة = (الراتب ÷ ٣٠) × أيام الاستحقاق × سنوات الخدمة.',
          'نصف شهر = ١٥ يوم، وشهر كامل = ٣٠ يوم — ظبطها حسب قانون بلدك أو عقدك.',
          'في قوانين بتزود الأيام بعد ٥ سنين خدمة — احسب الفترتين واجمع.'],
    js=u'''function run(){
  var s=n('sal'), y=n('yrs'), d=n('days');
  if(!(s>0&&y>0)){say('اكتب الراتب وسنوات الخدمة.');res('');return}
  if(!isFinite(d))d=15;
  var g=s/30*d*y;
  say('الحساب تقديري — راجع قانون بلدك أو عقد العمل.');
  res(card('المكافأة التقديرية',money(g,2),'tp-next')+card('عن كل سنة',money(s/30*d,2))+(y>0?card('يعني شهرياً',money(g/y,2)):''));
}''')

add(slug='generator-size', name='حاسبة قدرة مولد كهربائي', icon='⚡',
    desc='اجمع أحمالك بالواط واحسب قدرة المولد المطلوبة بالكيلو فولت أمبير مع معامل بدء المحركات.',
    tile='قدرة المولد المطلوبة بالـkVA من مجموع أحمالك.',
    sub='ضيف كل حمل بالواط وعدده، وحدد معامل البدء ومعامل القدرة.',
    fields=['<div id="rows" style="grid-column:1/-1"></div>',
            '<div style="grid-column:1/-1"><button type="button" id="addrow" class="ghost" style="padding:9px 14px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:inherit;font-family:inherit;cursor:pointer">+ إضافة حمل</button></div>',
            '<label>معامل البدء<input id="fac" type="number" min="1" step="any" inputmode="decimal" value="1.3"></label>',
            '<label>معامل القدرة<input id="pf" type="number" min="0.5" max="1" step="any" inputmode="decimal" value="0.8"></label>'],
    tips=['إجمالي الواط = مجموع (واط الحمل × عدده).',
          'معامل البدء بيعوّض تيار البدء للمحركات والكمبروسرات — من ١.٣ لـ٣ حسب نوع الحمل.',
          'القدرة بالـkVA = (إجمالي الواط × معامل البدء) ÷ (معامل القدرة × ١٠٠٠).'],
    js=u'''var ROWS=[['تكييف',1500,1],['لمبات LED',12,10],['ثلاجة',200,1]];
function draw(){
  var h='';
  ROWS.forEach(function(r,i){
    h+='<div class="rowline"><input type="text" value="'+String(r[0]).replace(/"/g,'&quot;')+'" data-i="'+i+'" data-k="0" aria-label="اسم الحمل"><input type="number" min="0" step="any" value="'+r[1]+'" data-i="'+i+'" data-k="1" aria-label="واط"><input type="number" min="0" step="1" value="'+r[2]+'" data-i="'+i+'" data-k="2" aria-label="عدد"><button type="button" data-del="'+i+'" aria-label="احذف الحمل">✕</button></div>';
  });
  $('rows').innerHTML=h;
}
function readRows(){
  Array.prototype.forEach.call($('rows').querySelectorAll('input'),function(e){
    var i=+e.getAttribute('data-i'), k=+e.getAttribute('data-k');
    if(!ROWS[i])return;
    ROWS[i][k]= k===0 ? e.value : (parseFloat(e.value)||0);
  });
}
document.addEventListener('click',function(e){
  if(e.target&&e.target.id==='addrow'){readRows();ROWS.push(['حمل جديد',100,1]);draw();run();}
  var d=e.target&&e.target.getAttribute?e.target.getAttribute('data-del'):null;
  if(d!==null&&d!==undefined&&d!==''){readRows();ROWS.splice(+d,1);draw();run();}
});
function run(){
  if(!$('rows').querySelector('input'))draw();
  readRows();
  var tot=0; ROWS.forEach(function(r){tot+=(r[1]||0)*(r[2]||0)});
  var f=n('fac')||1.3, pf=n('pf')||0.8;
  var kva=tot*f/(pf*1000);
  say(tot?'':'ضيف الأحمال اللي هتشغّلها.');
  res(card('إجمالي الأحمال',money(tot)+' واط')+card('مع معامل البدء',money(tot*f)+' واط')+card('المولد المطلوب',kva.toFixed(2)+' kVA','tp-next'));
}''')

add(slug='ups-battery', name='حاسبة بطارية UPS', icon='🔋',
    desc='احسب سعة البطارية المطلوبة بالكيلو وات ساعة والأمبير ساعة لتشغيل حمل لفترة معينة.',
    tile='سعة البطارية المطلوبة (Ah وkWh) لحمل ووقت محددين.',
    sub='اكتب الحمل والوقت المطلوب وجهد النظام، والأداة تحسب السعة بالـAh.',
    fields=['<label>الحمل (واط)<input id="w" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>الوقت المطلوب (ساعة)<input id="h" type="number" min="0" step="any" inputmode="decimal"></label>',
            '<label>جهد البطارية<select id="v"><option value="12">12 فولت</option><option value="24">24 فولت</option><option value="48">48 فولت</option></select></label>',
            '<label>كفاءة العاكس %<input id="eff" type="number" min="1" max="100" step="any" inputmode="decimal" value="90"></label>',
            '<label>أقصى تفريغ %<input id="dod" type="number" min="1" max="100" step="any" inputmode="decimal" value="80"></label>'],
    tips=['السعة (Ah) = (واط × ساعات) ÷ (جهد البطارية × الكفاءة × نسبة التفريغ).',
          'بطاريات الرصاص مينفعش تتفضى بالكامل — سيب نسبة تفريغ ٥٠٪ لـ٨٠٪ عشان تعيش.',
          'زوّد ٢٠٪ احتياطي لو الحمل بيتغير أو الجو حر.'],
    js=u'''function run(){
  var w=n('w'), h=n('h'), v=n('v'), eff=n('eff')||90, dod=n('dod')||80;
  if(!(w>0&&h>0&&v>0)){say('كمّل الحمل والوقت والجهد.');res('');return}
  var wh=w*h, ah=wh/(v*(eff/100)*(dod/100));
  say('');
  res(card('سعة البطارية المطلوبة',ah.toFixed(1)+' Ah','tp-next')+card('الطاقة المطلوبة',money(wh)+' واط·ساعة')+card('بالكيلو وات ساعة',(wh/1000).toFixed(2)+' kWh'));
}''')

add(slug='rebar-weight', name='حاسبة حديد التسليح', icon='🏗️',
    desc='احسب وزن أسياخ الحديد من القطر والطول والعدد، وعدد الأسياخ في الطن.',
    tile='وزن أسياخ الحديد بالكيلو والطن من القطر والطول.',
    sub='اختار القطر واكتب الطول والعدد، وهتشوف الوزن بالكيلو والطن.',
    fields=['<label>القطر (مم)<select id="d"><option>6</option><option>8</option><option selected>10</option><option>12</option><option>14</option><option>16</option><option>18</option><option>20</option><option>22</option><option>25</option><option>28</option><option>32</option></select></label>',
            '<label>طول السيخ (متر)<input id="l" type="number" min="0" step="any" inputmode="decimal" value="12"></label>',
            '<label>العدد<input id="c" type="number" min="0" step="1" inputmode="numeric" value="1"></label>'],
    tips=['وزن المتر = (القطر × القطر) ÷ ١٦٢ كجم — معادلة قياسية للحديد الملتوي.',
          'وزن السيخ = وزن المتر × الطول، والإجمالي = وزن السيخ × العدد.',
          'الوزن النظري بيختلف شوية عن الوزن الفعلي حسب المصنع.'],
    js=u'''function run(){
  var d=n('d'), L=n('l'), c=n('c')||1;
  if(!(d>0&&L>0)){say('اختار القطر واكتب الطول.');res('');return}
  var kgm=d*d/162, one=kgm*L, tot=one*c;
  say('');
  res(card('وزن المتر',kgm.toFixed(3)+' كجم')+card('وزن السيخ',one.toFixed(2)+' كجم')+card('الإجمالي',tot.toFixed(1)+' كجم','tp-next')+card('بالطن',(tot/1000).toFixed(3)+' طن')+card('عدد الأسياخ في الطن',Math.floor(1000/one)+' سيخ'));
}''')

io.open('/tmp/b1.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False, indent=1))
print('tools:', len(T))
