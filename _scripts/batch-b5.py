# -*- coding: utf-8 -*-
import io, json

T = []


def add(**kw):
    T.append(kw)


# ١) سودوكو
add(slug='sudoku', name='سودوكو', icon='🔢',
    desc='سودوكو بثلاث مستويات صعوبة، بيتولّد جوّه المتصفح، مع تحقق من الحل وإظهار الحل الصح.',
    tile='سودوكو بمستويات صعوبة وتحقّق من الحل.',
    sub='اختار الصعوبة ودوس «لعبة جديدة»، واملا الخانات الفاضية.',
    fields=['<label>الصعوبة<select id="lvl"><option value="38">سهل</option><option value="46" selected>متوسط</option><option value="54">صعب</option></select></label>'],
    tips=['اللغز بيتولّد عشوائيًا في متصفحك — كل مرة غير التانية.',
          '«تحقق» بيقولك لو فيه غلط، و«الحل» بيوريك الإجابة الكاملة.',
          'القاعدة: كل صف وكل عمود وكل مربع ٣×٣ فيهم الأرقام ١–٩ مرة واحدة.'],
    js=u'''var SOL=null, PUZ=null;
function mk(){
  var g=[];for(var i=0;i<9;i++)g.push(new Array(9).fill(0));
  function ok(g,r,c,v){
    for(var i=0;i<9;i++){if(g[r][i]===v||g[i][c]===v)return false}
    var br=Math.floor(r/3)*3, bc=Math.floor(c/3)*3;
    for(var i=0;i<3;i++)for(var j=0;j<3;j++)if(g[br+i][bc+j]===v)return false;
    return true;
  }
  function fill(g){
    for(var r=0;r<9;r++)for(var c=0;c<9;c++){
      if(!g[r][c]){
        var nums=[1,2,3,4,5,6,7,8,9].sort(function(){return Math.random()-0.5});
        for(var k=0;k<9;k++){if(ok(g,r,c,nums[k])){g[r][c]=nums[k];if(fill(g))return true;g[r][c]=0}}
        return false;
      }
    }
    return true;
  }
  fill(g);return g;
}
function draw(){
  var g=PUZ, h='';
  for(var r=0;r<9;r++)for(var c=0;c<9;c++){
    var v=g[r][c];
    var style='width:100%;aspect-ratio:1;text-align:center;font:700 18px Cairo,Tahoma,sans-serif;border:1px solid var(--line);background:'+(v?'var(--surface-3,#221b36)':'var(--surface-2)')+';color:'+(v?'var(--muted)':'var(--ink)')+';border-radius:6px';
    if(c%3===0)style+=';border-inline-start:2px solid var(--accent)';
    if(r%3===0)style+=';border-top:2px solid var(--accent)';
    h+='<input id="c'+r+'_'+c+'" data-r="'+r+'" data-c="'+c+'" type="text" inputmode="numeric" maxlength="1" value="'+(v||'')+'" '+(v?'readonly':'')+' style="'+style+'">';
  }
  $('extra').innerHTML='<div style="display:grid;grid-template-columns:repeat(9,1fr);gap:3px;margin:14px 0;max-width:460px">'+h+'</div>'+
    '<div class="tp-acts"><button type="button" id="chk">تحقق</button><button type="button" class="ghost" id="sol">الحل</button><button type="button" class="ghost" id="nw">لعبة جديدة</button></div>';
  $('chk').onclick=function(){
    var bad=0, empty=0;
    Array.prototype.forEach.call(document.querySelectorAll('#extra input'),function(e){
      var r=+e.getAttribute('data-r'), c=+e.getAttribute('data-c'), v=+e.value;
      if(!v){empty++;return}
      if(v!==SOL[r][c]){e.style.borderColor='#ff5a6e';bad++}
    });
    say(bad?('فيه '+bad+' خانة غلط.'):(empty?'تمام لحد دلوقتي — فاضل '+empty+' خانة.':'مبروك، الحل صح بالكامل.'));
  };
  $('sol').onclick=function(){
    Array.prototype.forEach.call(document.querySelectorAll('#extra input'),function(e){
      var r=+e.getAttribute('data-r'), c=+e.getAttribute('data-c');e.value=SOL[r][c];e.style.borderColor='';
    });
    say('ده الحل الكامل.');
  };
  $('nw').onclick=function(){newGame()};
}
function newGame(){
  var holes=+$('lvl').value;
  SOL=mk(); PUZ=SOL.map(function(r){return r.slice()});
  var cells=[];for(var r=0;r<9;r++)for(var c=0;c<9;c++)cells.push([r,c]);
  cells.sort(function(){return Math.random()-0.5});
  for(var i=0;i<holes;i++){PUZ[cells[i][0]][cells[i][1]]=0}
  draw(); res(card('الصعوبة',$('lvl').selectedOptions[0].textContent)+card('خانات فاضية',String(holes),'tp-next')); say('');
}
function run(){ if(!PUZ)newGame(); }''')

# ٢) متاهات
add(slug='maze', name='مولّد متاهات', icon='🌀',
    desc='ولّد متاهة عشوائية بمقاس تختاره، مع المسار الصحيح، ونزّلها SVG أو اطبعها.',
    tile='متاهة عشوائية بمقاس، مع الحل، وتنزيل SVG.',
    sub='اختار المقاس ودوس «متاهة جديدة»، و«إظهار الحل» بيرسم المسار.',
    fields=['<label>المقاس<select id="n"><option value="10">١٠×١٠</option><option value="15" selected>١٥×١٥</option><option value="20">٢٠×٢٠</option><option value="30">٣٠×٣٠</option></select></label>',
            '<label>لون الجدران<input id="ac" type="color" value="#c6f24a"></label>'],
    tips=['التوليد بخوارزمية الحفر العشوائي (recursive backtracker) — مخرج واحد ومسار واحد.',
          'المسار بيتحسب بـBFS من البداية للنهاية.',
          'نزّل SVG للطباعة أو للاستخدام في تصميم.'],
    js=u'''var GRID=null, N=15, PATH=[];
function gen(){
  N=+$('n').value;
  var w=[], v=[];
  for(var i=0;i<N;i++){w.push(new Array(N).fill(1));v.push(new Array(N).fill(1))}
  var stack=[[0,0]]; w[0][0]=0;
  while(stack.length){
    var cur=stack[stack.length-1], r=cur[0], c=cur[1];
    var nb=[[r-2,c],[r+2,c],[r,c-2],[r,c+2]].filter(function(p){return p[0]>=0&&p[0]<N&&p[1]>=0&&p[1]<N&&w[p[0]][p[1]]===1});
    if(!nb.length){stack.pop();continue}
    var pick=nb[Math.floor(Math.random()*nb.length)];
    w[(r+pick[0])/2][(c+pick[1])/2]=0; w[pick[0]][pick[1]]=0;
    stack.push(pick);
  }
  GRID=w; PATH=bfs(w);
  draw();
}
function bfs(w){
  var q=[[0,0]], prev={}, seen={'0,0':1};
  while(q.length){
    var cur=q.shift(); if(cur[0]===N-1&&cur[1]===N-1)break;
    [[cur[0]+1,cur[1]],[cur[0]-1,cur[1]],[cur[0],cur[1]+1],[cur[0],cur[1]-1]].forEach(function(p){
      var k=p[0]+','+p[1];
      if(p[0]>=0&&p[0]<N&&p[1]>=0&&p[1]<N&&w[p[0]][p[1]]===0&&!seen[k]){seen[k]=1;prev[k]=cur;q.push(p)}
    });
  }
  var path=[], cur=[N-1,N-1];
  while(cur){path.push(cur);cur=prev[cur[0]+','+cur[1]]}
  return path.reverse();
}
function svg(showPath){
  var cell=Math.round(600/N), S=cell*N+2, ac=$('ac').value;
  var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'">';
  s+='<rect width="'+S+'" height="'+S+'" fill="#14101f"/>';
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){
    if(GRID[r][c])s+='<rect x="'+(c*cell+1)+'" y="'+(r*cell+1)+'" width="'+cell+'" height="'+cell+'" fill="'+ac+'" rx="1"/>';
  }
  if(showPath&&PATH.length>1){
    var d=PATH.map(function(p,i){return (i?'L':'M')+(p[1]*cell+cell/2+1)+' '+(p[0]*cell+cell/2+1)}).join(' ');
    s+='<path d="'+d+'" fill="none" stroke="#ff5a9e" stroke-width="'+Math.max(2,cell/4)+'" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>';
  }
  s+='</svg>';
  return s;
}
function draw(showPath){
  var s=svg(!!showPath);
  $('extra').innerHTML='<div style="margin:14px 0;max-width:520px">'+s+'</div><div class="tp-acts"><button type="button" id="sh">إظهار الحل</button><button type="button" id="ds">نزّل SVG</button><button type="button" class="ghost" id="nw">متاهة جديدة</button></div>';
  $('sh').onclick=function(){draw(true);say('المسار من فوق شمال لتحت يمين.')};
  $('ds').onclick=function(){dl(new Blob([svg(true)],{type:'image/svg+xml'}),'maze-'+N+'.svg')};
  $('nw').onclick=function(){gen();say('')};
  res(card('المقاس',N+'×'+N)+card('طول المسار',PATH.length+' خطوة','tp-next'));
}
function run(){ if(!GRID)gen(); }''')

# ٣) أسئلة من نص
add(slug='questions-from-text', name='مولّد أسئلة من نص', icon='❓',
    desc='حوّل أي نص لأول سؤال-وجواب: الأداة تختار الجمل المهمة وتخفي الكلمات المفتاحية.',
    tile='أسئلة مراجعة من نص: الجملة بتبقى سؤال والكلمة بتبقى الإجابة.',
    sub='الصق النص اللي عايز تراجعه، والأداة تعمل منه أسئلة بإجاباتها.',
    fields=['<label style="grid-column:1/-1">النص<textarea id="txt" class="tp-in" rows="8"></textarea></label>',
            '<label>عدد الأسئلة<input id="cnt" type="number" min="3" max="30" step="1" value="8"></label>'],
    tips=['بتختار الجمل اللي فيها أرقام أو تواريخ أو كلمات طويلة (أسماء ومصطلحات).',
          'الكلمة المفتاحية بتتشال من الجملة وتبقى الإجابة.',
          'الأسئلة آلية — راجعها وصيغها بأسلوبك قبل الاستخدام في امتحان.'],
    js=u'''function pick(t){
  var sents=t.split(/[.!؟?\\n]+/).map(function(s){return s.trim()}).filter(function(s){return s.length>25});
  var out=[];
  sents.forEach(function(s){
    var words=s.split(/\\s+/), best=null;
    for(var i=0;i<words.length;i++){
      var w=words[i].replace(/[،,.:;()"]/g,'');
      if(/^\\d{2,}$/.test(w)||/^\\d{4}$/.test(w)){best={w:words[i],i:i};break}
      if(w.length>=6&&(!best||w.length>best.w.length))best={w:words[i],i:i};
    }
    if(best&&best.w)out.push({q:s.replace(best.w,'____'),a:best.w.replace(/[،,.:;()"]/g,''),src:s});
  });
  return out;
}
function run(){
  var t=($('txt').value||'').trim();
  if(t.length<60){say('الصق نص أطول (٦٠ حرف على الأقل).');res('');$('extra').innerHTML='';return}
  var n=Math.max(3,+$('cnt').value||8), all=pick(t).slice(0,n);
  if(!all.length){say('مش لاقي جمل تصلح لأسئلة.');res('');$('extra').innerHTML='';return}
  var html=all.map(function(x,i){return '<div class="tp-card" style="flex:1 1 100%"><b>سؤال '+(i+1)+'</b><span style="font-size:15px;font-weight:600;line-height:1.9">'+x.q+'</span><span style="font-size:13px;color:var(--accent);margin-top:6px">الإجابة: '+x.a+'</span></div>'}).join('');
  $('extra').innerHTML='<div style="margin:14px 0">'+html+'</div><div class="tp-acts"><button type="button" id="cp">انسخ الأسئلة</button></div>';
  $('cp').onclick=function(){
    var txt=all.map(function(x,i){return (i+1)+'. '+x.q+'\\n   الإجابة: '+x.a}).join('\\n\\n');
    var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){};ta.remove();say('اتنسخت الأسئلة.');
  };
  res(card('عدد الأسئلة',String(all.length))+'',('')+'');
  res(card('عدد الأسئلة',String(all.length),'tp-next'));
  say('');
}''')

# ٤) أسئلة مقابلة عمل
add(slug='interview-questions', name='مولّد أسئلة مقابلة عمل', icon='💼',
    desc='بنك أسئلة مقابلة عمل بالعربي حسب المجال والمستوى، مع أسئلة سلوكية وتقنية، وانسخهم PDF أو نص.',
    tile='أسئلة مقابلة عمل حسب المجال والمستوى مع نصائح الإجابة.',
    sub='اختار المجال والمستوى، وهتطلعلك قائمة أسئلة جاهزة للتحضير.',
    fields=['<label>المجال<select id="f"><option value="dev">برمجة وتطوير</option><option value="design">تصميم</option><option value="sales">مبيعات</option><option value="support">خدمة عملاء</option><option value="general">عام</option></select></label>',
            '<label>المستوى<select id="lvl"><option value="jr">مبتدئ</option><option value="mid">متوسط</option><option value="sr">خبير</option></select></label>',
            '<label>عدد الأسئلة<input id="n" type="number" min="5" max="25" step="1" value="12"></label>'],
    tips=['الأسئلة مقسمة: تقنية، سلوكية، وسؤال «ليه انت؟».',
          'جهّز مثال STAR لكل سؤال سلوكي (موقف، مهمة، تصرف، نتيجة).',
          'القائمة للتحضير — اختار منها اللي يناسب الوظيفة المعلنة.'],
    js=u'''var BANK={
 dev:{jr:['إيه الفرق بين let وconst؟','إيه الـGit وإزاي بتحل تعارض (conflict)؟','اكتب دالة بترجع أكبر رقم في مصفوفة.','إيه الفرق بين == و===؟','إزاي بتتعامل مع خطأ في الكود مش عارف مصدره؟','إيه هو الـAPI وإزاي بتستهلكه؟'],
      mid:['إزاي بتحسّن أداء صفحة بطيئة؟','إيه الفرق بين SQL وNoSQL وإمتى تختار كل واحد؟','اشرح إزاي بتعمل اختبار (test) لكودك.','إيه هو الـCORS وإزاي بيتحل؟','إزاي بتصمم API مقاوم للأخطاء؟','إزاي بتعمل مراجعة كود لزميل؟'],
      sr:['إزاي بتصمم نظام بيستحمل حمل كبير؟','إزاي بتختار بين monolith وmicroservices؟','إزاي بتقيس نجاح قرار تقني بعد سنة؟','إزاي بتقود فريق في مشروع متأخر؟','إيه استراتيجيتك للديْن التقني؟','إزاي بتتعامل مع انقطاع خدمة في الإنتاج؟']},
 design:{jr:['إيه الفرق بين UI وUX؟','إزاي بتختار الألوان والخطوط؟','إيه هو الـwireframe؟','إزاي بتستقبل نقد التصميم؟','إيه أدواتك المفضلة وليه؟','إزاي بتصمم لموبايل الأول؟'],
      mid:['إزاي بتعمل اختبار قابلية استخدام؟','إزاي بتبني نظام تصميم (design system)؟','إزاي بتوازن بين طلب العميل ورأيك؟','إزاي بتقيس نجاح تصميم؟','إزاي بتصمم لذوي الاحتياجات الخاصة؟','إزاي بتسلّم ملفات للمطورين؟'],
      sr:['إزاي بتبني فريق تصميم من الصفر؟','إزاي بتاخد قرار تصميم بأدلة مش ذوق؟','إزاي بتتعامل مع عميل بيرفض كل حاجة؟','إزاي بتربط التصميم بأرقام البيزنس؟','إزاي بتقود إعادة تصميم منتج قائم؟','إيه أكبر فشل تصميمي عندك واتعلمت منه إيه؟']},
 sales:{jr:['إزاي بتفتح مكالمة مع عميل جديد؟','إيه الفرق بين العرض والسعر؟','إزاي بتتعامل مع «غالي»؟','إزاي بتسجل متابعاتك؟','إيه أهم صفة في مندوب ناجح؟','إزاي بتجهز لعرض منتج؟'],
      mid:['إزاي بتتعامل مع عميل بيرفض بعد ٣ متابعات؟','إزاي بتبني خط أنابيب (pipeline) صحي؟','إزاي بتحدد العميل المناسب؟','إزاي بتتفاوض على الخصم؟','إزاي بتقيس نجاح شهر؟','إزاي بتشتغل مع فريق التسويق؟'],
      sr:['إزاي بتبني فريق مبيعات وتقيس أداءه؟','إزاي بتتوقع الأرقام الشهرية؟','إزاي بتفتح سوق جديد؟','إزاي بتتعامل مع خسارة صفقة كبيرة؟','إزاي بتصمم خطة عمولات؟','إزاي بترفع متوسط قيمة الصفقة؟']},
 support:{jr:['إزاي بتتعامل مع عميل غاضب؟','إيه أول حاجة بتعملها لما مشكلة تتكرر؟','إزاي بتوثّق المشكلة؟','إزاي بتقول «لأ» للعميل؟','إيه مؤشرات نجاح الدعم؟','إزاي بتتعامل مع ضغط التذاكر؟'],
      mid:['إزاي بتحوّل شكوى لمنتج أفضل؟','إزاي بتقيس رضا العملاء؟','إزاي بتدرّب زميل جديد؟','إزاي بتتعامل مع SLA ضيق؟','إزاي بتفرز الأولويات؟','إزاي بتشتغل مع فريق المنتج؟'],
      sr:['إزاي بتبني عملية دعم قابلة للتوسع؟','إزاي بتختار أدوات الدعم؟','إزاي بتقلل تكرار المشاكل؟','إزاي بتقيس جودة الفريق؟','إزاي بتتعامل مع أزمة خدمة كبيرة؟','إزاي بتربط الدعم بالإيراد؟']},
 general:{jr:['احكي عن نفسك في دقيقة.','ليه اخترت المجال ده؟','إيه أصعب حاجة واجهتك وحلّتها إزاي؟','إزاي بتنظم وقتك؟','إيه اللي بتتعلمه دلوقتي؟','إيه توقعاتك من المدير؟'],
      mid:['إيه أكبر إنجاز في آخر سنتين؟','إزاي بتتعامل مع زميل صعب؟','إزاي بتاخد قرار بسرعة من غير معلومات كاملة؟','إزاي بتستقبل التقييم السلبي؟','إيه اللي بيميزك عن غيرك؟','إزاي بتفضل تشتغل: فردي ولا فريق؟'],
      sr:['إزاي بتقود تغيير في مؤسسة؟','إزاي بتتعامل مع فشل فريقك؟','إزاي بتوازن بين السرعة والجودة؟','إزاي بتطور الناس حواليك؟','إزاي بتقول رأيك لمستوى أعلى؟','إيه خطة أول ٩٠ يوم ليك؟']}
};
function run(){
  var f=$('f').value, lvl=$('lvl').value, n=+$('n').value||12;
  var base=BANK[f][lvl].concat(BANK.general[lvl]);
  var list=base.slice(0,n);
  var html=list.map(function(q,i){return '<div class="tp-card" style="flex:1 1 100%"><b>سؤال '+(i+1)+'</b><span style="font-size:15px;font-weight:600;line-height:1.9">'+q+'</span></div>'}).join('');
  $('extra').innerHTML='<div style="margin:14px 0">'+html+'</div><div class="tp-acts"><button type="button" id="cp">انسخ القائمة</button></div>';
  $('cp').onclick=function(){
    var ta=document.createElement('textarea');ta.value=list.map(function(q,i){return (i+1)+'. '+q}).join('\\n');
    document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){};ta.remove();say('اتنسخت القائمة.');
  };
  res(card('المجال',$('f').selectedOptions[0].textContent)+card('المستوى',$('lvl').selectedOptions[0].textContent)+card('عدد الأسئلة',String(list.length),'tp-next'));
  say('');
}''')

# ٥) منشئ سيرة ذاتية
add(slug='cv-builder', name='منشئ سيرة ذاتية', icon='📄',
    desc='اكتب بياناتك وخبراتك، وهتطلعلك سيرة ذاتية منسّقة جاهزة للطباعة أو الحفظ PDF — كلها على جهازك.',
    tile='سيرة ذاتية منسّقة جاهزة للطباعة أو حفظ PDF.',
    sub='املا البيانات، والمعاينة بتتحدّث فورًا، وبعدها اطبع أو احفظ PDF.',
    fields=['<label>الاسم<input id="name" type="text"></label>',
            '<label>المسمى الوظيفي<input id="title" type="text"></label>',
            '<label>الجوال<input id="phone" type="text"></label>',
            '<label>الإيميل<input id="mail" type="text"></label>',
            '<label>المدينة<input id="city" type="text"></label>',
            '<label style="grid-column:1/-1">الملخص المهني<textarea id="sum" class="tp-in" rows="3"></textarea></label>',
            '<label style="grid-column:1/-1">الخبرات (سطر لكل خبرة: الوظيفة | الشركة | الفترة)<textarea id="exp" class="tp-in" rows="5"></textarea></label>',
            '<label style="grid-column:1/-1">التعليم (سطر لكل مؤهل)<textarea id="edu" class="tp-in" rows="3"></textarea></label>',
            '<label style="grid-column:1/-1">المهارات (مفصولة بفاصلة)<textarea id="skills" class="tp-in" rows="2"></textarea></label>'],
    tips=['كل خبرة في سطر: الوظيفة | الشركة | من – إلى.',
          'الطباعة بتطلع صفحة A4 نضيفة من غير هوامش زايدة.',
          'السيرة بتتحفظ في متصفحك عشان ترجع تعدّلها.'],
    js=u'''var KEY='cv_draft_v1';
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function build(){
  var skills=($('skills').value||'').split(/[،,]/).map(function(s){return s.trim()}).filter(Boolean);
  var exp=($('exp').value||'').split('\\n').filter(function(s){return s.trim()});
  var edu=($('edu').value||'').split('\\n').filter(function(s){return s.trim()});
  var h='<div style="background:#fff;color:#111;padding:34px;border-radius:12px;font-family:Cairo,Tahoma,sans-serif;line-height:1.8">';
  h+='<h2 style="margin:0;font-size:26px">'+esc($('name').value||'الاسم')+'</h2>';
  if($('title').value)h+='<p style="margin:2px 0 6px;color:#555">'+esc($('title').value)+'</p>';
  h+='<p style="margin:0 0 14px;font-size:13px;color:#666">'+[ $('phone').value,$('mail').value,$('city').value ].filter(Boolean).map(esc).join(' · ')+'</p>';
  if($('sum').value)h+='<h3 style="margin:14px 0 6px;font-size:16px;border-bottom:1px solid #ddd;padding-bottom:4px">الملخص</h3><p style="margin:0;font-size:14px">'+esc($('sum').value)+'</p>';
  if(exp.length){h+='<h3 style="margin:14px 0 6px;font-size:16px;border-bottom:1px solid #ddd;padding-bottom:4px">الخبرة</h3>';
    exp.forEach(function(l){var p=l.split('|').map(function(x){return x.trim()});h+='<div style="margin-bottom:8px"><b style="font-size:14px">'+esc(p[0]||'')+'</b>'+(p[1]?' — <span style="color:#555;font-size:13px">'+esc(p[1])+'</span>':'')+(p[2]?' <span style="color:#888;font-size:12px">('+esc(p[2])+')</span>':'')+'</div>'})}
  if(edu.length){h+='<h3 style="margin:14px 0 6px;font-size:16px;border-bottom:1px solid #ddd;padding-bottom:4px">التعليم</h3>';
    edu.forEach(function(l){h+='<div style="font-size:14px">'+esc(l)+'</div>'})}
  if(skills.length){h+='<h3 style="margin:14px 0 6px;font-size:16px;border-bottom:1px solid #ddd;padding-bottom:4px">المهارات</h3><p style="margin:0;font-size:14px">'+skills.map(esc).join(' · ')+'</p>'}
  h+='</div>';
  return h;
}
function run(){
  var d={};
  ['name','title','phone','mail','city','sum','exp','edu','skills'].forEach(function(k){d[k]=($(k).value||'')});
  try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}
  $('extra').innerHTML='<div style="margin:14px 0">'+build()+'</div><div class="tp-acts"><button type="button" id="pr">اطبع / احفظ PDF</button></div>';
  $('pr').onclick=function(){
    var w=window.open('','_blank');
    w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>CV</title><link rel="stylesheet" href="/fonts/cairo.css"><style>@page{margin:14mm}body{font-family:Cairo,Tahoma,sans-serif}</style></head><body>'+build()+'</body></html>');
    w.document.close();setTimeout(function(){w.print()},600);
  };
  res(card('حالة السيرة',($('name').value?'جاهزة':'املا الاسم الأول'),'tp-next')+card('الخبرات',String(($('exp').value||'').split('\\n').filter(function(s){return s.trim()}).length))+'');
  res(card('حالة السيرة',($('name').value?'جاهزة':'املا الاسم الأول'),'tp-next')+card('عدد الخبرات',String(($('exp').value||'').split('\\n').filter(function(s){return s.trim()}).length)));
  say('');
}
(function(){try{var d=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in d){if($(k))$(k).value=d[k]}}catch(e){}})();''')

# ٦) خطاب تقديم
add(slug='cover-letter', name='مولّد خطاب تقديم', icon='✍️',
    desc='اعمل خطاب تقديم مخصص للوظيفة: اكتب بياناتك والوظيفة والشركة، واختار النبرة، وانسخ الخطاب.',
    tile='خطاب تقديم مخصص للوظيفة بنبرة تختارها.',
    sub='املا الوظيفة والشركة وأهم مهاراتك، وهتطلعلك رسالة جاهزة للتعديل والإرسال.',
    fields=['<label>اسمك<input id="me" type="text"></label>',
            '<label>الوظيفة<input id="job" type="text"></label>',
            '<label>الشركة<input id="co" type="text"></label>',
            '<label>سنين الخبرة<input id="yrs" type="number" min="0" step="1" value="2"></label>',
            '<label style="grid-column:1/-1">أهم ٣ مهارات (مفصولة بفاصلة)<textarea id="sk" class="tp-in" rows="2"></textarea></label>',
            '<label style="grid-column:1/-1">إنجاز تحب تذكره<textarea id="win" class="tp-in" rows="2"></textarea></label>',
            '<label>النبرة<select id="tone"><option value="formal">رسمية</option><option value="warm">ودّية</option></select></label>'],
    tips=['الخطاب قصير: ٣ فقرات وخلاص — التقديم، اللي بتقدمه، والدعوة للمقابلة.',
          'اذكر إنجاز برقم لو تقدر — أقوى من الكلام العام.',
          'راجع اسم الشركة والوظيفة قبل الإرسال.'],
    js=u'''function build(){
  var me=$('me').value||'اسمك', job=$('job').value||'الوظيفة', co=$('co').value||'الشركة';
  var yrs=$('yrs').value||'0';
  var sk=($('sk').value||'').split(/[،,]/).map(function(s){return s.trim()}).filter(Boolean);
  var win=$('win').value||'', formal=$('tone').value==='formal';
  var hi=formal?'تحية طيبة،':'أهلاً بيكم،';
  var l1=formal?('أكتب لكم للتقدم لوظيفة '+job+' المعلنة في '+co+'.'):('شدني إعلان وظيفة '+job+' في '+co+' وحبيت أقدم.');
  var l2='عندي '+(+yrs>0?yrs+' سنين خبرة':'خبرة عملية')+(sk.length?' في '+sk.join(' و '):'')+'.';
  var l3=win?('من أهم اللي عملته: '+win+'.'):'';
  var l4=formal?'يسعدني مناقشة التفاصيل في مقابلة. شكرًا لوقتكم.':'أتمنى نتكلم ونشوف إزاي أقدر أساعد الفريق. شكرًا!';
  return [hi,'',l1+' '+l2,l3,'',l4,'',me].filter(function(x){return x!==null&&x!==undefined}).join('\\n').replace(/\\n{3,}/g,'\\n\\n');
}
function run(){
  var out=build();
  $('extra').innerHTML='<textarea class="tp-in" id="out" rows="9" readonly></textarea><div class="tp-acts"><button type="button" id="cp">انسخ الخطاب</button></div>';
  $('out').value=out;
  $('cp').onclick=function(){var t=$('out');t.select();try{document.execCommand('copy')}catch(e){};say('اتنسخ الخطاب.')};
  res(card('عدد الكلمات',String(out.split(/\\s+/).length))+'',('')+'');
  res(card('عدد الكلمات',String(out.split(/\\s+/).length),'tp-next'));
  say('');
}''')

# ٧) مسجّل صوت
add(slug='voice-recorder', name='مسجّل صوت متصفح', icon='🎙️',
    desc='سجّل صوتك من المايك جوّه المتصفح، وشوف المدة والحجم، ونزّل التسجيل — من غير رفع لأي سيرفر.',
    tile='تسجيل صوت من المايك وتنزيله بدون رفع.',
    sub='دوس «ابدأ التسجيل»، واسمح بالمايك، وبعدها نزّل الملف.',
    fields=[],
    tips=['التسجيل بيتعمل على جهازك بالكامل، مفيش أي رفع.',
          'المتصفحات بتسجّل بصيغة webm — تقدر تحولها MP3 بأداة تحويل.',
          'محتاج إذن المايك من المتصفح، ولو رفضته مش هيشتغل.'],
    js=u'''var REC=null, CHUNKS=[], BLOB=null, T0=0, TIMER=null;
function ui(){
  $('extra').innerHTML='<div class="tp-acts"><button type="button" id="st">ابدأ التسجيل</button><button type="button" class="ghost" id="stop" disabled>وقف</button></div>'+
    '<div id="prev"></div>';
  $('st').onclick=start; $('stop').onclick=stop;
}
function start(){
  if(!navigator.mediaDevices||!window.MediaRecorder){say('المتصفح ده مش بيدعم التسجيل.');return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    CHUNKS=[];REC=new MediaRecorder(stream);
    REC.ondataavailable=function(e){if(e.data&&e.data.size)CHUNKS.push(e.data)};
    REC.onstop=function(){
      stream.getTracks().forEach(function(t){t.stop()});
      BLOB=new Blob(CHUNKS,{type:'audio/webm'});
      var url=URL.createObjectURL(BLOB), dur=((Date.now()-T0)/1000).toFixed(1);
      $('prev').innerHTML='<audio controls src="'+url+'" style="width:100%;margin:12px 0"></audio><div class="tp-acts"><button type="button" id="dl">نزّل التسجيل</button></div>';
      $('dl').onclick=function(){dl(BLOB,'recording-'+Date.now()+'.webm')};
      res(card('المدة',dur+' ثانية')+card('الحجم',Math.round(BLOB.size/1024)+' ك.ب','tp-next'));
      say('التسجيل جاهز — اسمعه أو نزّله.');
    };
    REC.start(); T0=Date.now();
    $('st').disabled=true; $('stop').disabled=false;
    say('بيتسجل...');
    TIMER=setInterval(function(){res(card('المدة',((Date.now()-T0)/1000).toFixed(0)+' ثانية')+card('الحالة','بيتسجل','tp-next'))},500);
  }).catch(function(){say('مش قادر أوصل للمايك — اتأكد من إذن المتصفح.')});
}
function stop(){
  if(REC&&REC.state!=='inactive'){REC.stop();clearInterval(TIMER);$('st').disabled=false;$('stop').disabled=true}
}
function run(){ if(!$('extra').querySelector('#st'))ui(); }''')

# ٨) كلام لنص
add(slug='speech-to-text', name='تحويل كلام لنص', icon='🗣️',
    desc='اتكلم والمتصفح يكتب: تحويل كلام عربي لنص مباشرة، مع نسخ النص أو تنزيله.',
    tile='تحويل كلام عربي لنص مباشرة من المايك.',
    sub='دوس «ابدأ الاستماع» واتكلم — النص بيظهر وهو بيتقال.',
    fields=['<label>اللغة<select id="lang"><option value="ar-EG">عربي (مصر)</option><option value="ar-SA">عربي (سعودي)</option><option value="en-US">إنجليزي</option></select></label>'],
    tips=['بيدعم متصفحات Chromium (كروم/إيدج) — مش هيشتغل على فايرفوكس.',
          'الصوت بيتحول لنص عن طريق خدمة المتصفح نفسه، مش عن طريق الموقع.',
          'تقدر توقف وتكمل، والنص بيتجمع.'],
    js=u'''var REC=null, FINAL='';
function ui(){
  $('extra').innerHTML='<div class="tp-acts"><button type="button" id="st">ابدأ الاستماع</button><button type="button" class="ghost" id="stop">وقف</button><button type="button" class="ghost" id="cp">انسخ النص</button></div>'+
    '<textarea class="tp-in" id="out" rows="8" style="margin-top:12px"></textarea>';
  $('cp').onclick=function(){var t=$('out');t.select();try{document.execCommand('copy')}catch(e){};say('اتنسخ النص.')};
  $('st').onclick=start; $('stop').onclick=stop;
}
function start(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){say('المتصفح ده مش بيدعم تحويل الكلام لنص — جرّب كروم أو إيدج.');return}
  REC=new SR(); REC.lang=$('lang').value; REC.continuous=true; REC.interimResults=true;
  REC.onresult=function(e){
    var interim='';
    for(var i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal)FINAL+=e.results[i][0].transcript+' ';
      else interim+=e.results[i][0].transcript;
    }
    $('out').value=(FINAL+interim).trim();
    res(card('الكلمات',String($('out').value.split(/\\s+/).filter(Boolean).length))+'',('')+'');
    res(card('عدد الكلمات',String($('out').value.split(/\\s+/).filter(Boolean).length),'tp-next'));
  };
  REC.onerror=function(e){say('خطأ: '+(e.error||'')+' — اتأكد من إذن المايك.')};
  REC.start(); say('بيستمع... اتكلم.');
}
function stop(){ if(REC){REC.stop();say('اتوقف. النص محفوظ فوق.')} }
function run(){ if(!$('extra').querySelector('#st'))ui(); }''')

# ٩) مولّد موجات
add(slug='tone-generator', name='مولّد موجات صوتية', icon='🔊',
    desc='ولّد نغمة بتردد وموجة ووقت تختارهم — للاختبار أو التدريب على السمع أو ضبط السماعات.',
    tile='نغمة بتردد ونوع موجة ومدة، جوّه المتصفح.',
    sub='اختار التردد ونوع الموجة والمدة، ودوس «شغّل».',
    fields=['<label>التردد (هرتز)<input id="freq" type="number" min="20" max="20000" step="1" value="440"></label>',
            '<label>نوع الموجة<select id="wave"><option value="sine">جيبية (sine)</option><option value="square">مربعة</option><option value="triangle">مثلثة</option><option value="sawtooth">منشارية</option></select></label>',
            '<label>المدة (ثانية)<input id="dur" type="number" min="0.2" max="60" step="0.1" value="3"></label>',
            '<label>الصوت %<input id="vol" type="number" min="0" max="100" step="1" value="30"></label>'],
    tips=['التردد ٤٤٠ هرتز هو «لا» القياسي — بيستخدم لضبط الآلات.',
          'ابدأ بصوت واطي عشان أذنك، خصوصًا في الترددات العالية.',
          'الصوت بيتولّد بـWeb Audio في المتصفح، مفيش ملفات صوت.'],
    js=u'''var AC=null, OSC=null, GAIN=null;
function play(){
  var f=n('freq')||440, w=$('wave').value, d=n('dur')||3, v=(n('vol')||30)/100;
  if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
  stop();
  OSC=AC.createOscillator(); GAIN=AC.createGain();
  OSC.type=w; OSC.frequency.value=f; GAIN.gain.value=v;
  OSC.connect(GAIN); GAIN.connect(AC.destination);
  OSC.start();
  GAIN.gain.setValueAtTime(v,AC.currentTime);
  GAIN.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+d);
  OSC.stop(AC.currentTime+d+0.05);
  say('بيشتغل '+d+' ثانية...');
  res(card('التردد',f+' Hz')+card('الموجة',$('wave').selectedOptions[0].textContent)+card('المدة',d+' ثانية','tp-next'));
}
function stop(){ if(OSC){try{OSC.stop()}catch(e){};OSC=null} }
function run(){ if($('extra')&&!$('extra').querySelector('#pl')){
  $('extra').innerHTML='<div class="tp-acts"><button type="button" id="pl">شغّل</button><button type="button" class="ghost" id="sp">وقف</button></div>';
  $('pl').onclick=play; $('sp').onclick=function(){stop();say('اتوقف.')};
} }''')

# ١٠) شهادة تقدير
add(slug='certificate', name='مولّد شهادات تقدير', icon='🏅',
    desc='اعمل شهادة تقدير باسم الشخص والدورة والتاريخ، ونزّلها PNG أو اطبعها.',
    tile='شهادة تقدير جاهزة للطباعة أو التنزيل PNG.',
    sub='اكتب الاسم والمناسبة والتاريخ، والمعاينة بتتحدّث فورًا.',
    fields=['<label>اسم الشخص<input id="nm" type="text" value=""></label>',
            '<label>عنوان الشهادة<input id="ttl" type="text" value="شهادة تقدير"></label>',
            '<label style="grid-column:1/-1">السطر التوضيحي<textarea id="sub" class="tp-in" rows="2">تقديرًا لجهده وإتمامه البرنامج التدريبي</textarea></label>',
            '<label>التاريخ<input id="dt" type="text" value=""></label>',
            '<label>التوقيع<input id="sig" type="text" value=""></label>',
            '<label>اللون<input id="ac" type="color" value="#c6f24a"></label>'],
    tips=['المقاس ١٢٠٠×٨٥٠ — مناسب للطباعة A4 أفقي.',
          'الصورة بتتولّد على canvas، مفيش أي رفع.',
          'اكتب التاريخ يدوي بالعربي أو الإنجليزي زي ما تحب.'],
    js=u'''function draw(){
  var W=1200,H=850,c=canvasOf(W,H),x=c.getContext('2d'),ac=$('ac').value;
  x.fillStyle='#14101f';x.fillRect(0,0,W,H);
  x.strokeStyle=ac;x.lineWidth=8;x.strokeRect(28,28,W-56,H-56);
  x.strokeStyle='rgba(255,255,255,.15)';x.lineWidth=2;x.strokeRect(48,48,W-96,H-96);
  x.fillStyle=ac;x.font='700 34px Cairo,Tahoma,sans-serif';x.textAlign='center';
  x.fillText($('ttl').value||'شهادة تقدير',W/2,160);
  x.fillStyle='#fff';x.font='800 64px Cairo,Tahoma,sans-serif';
  x.fillText($('nm').value||'الاسم',W/2,330);
  x.fillStyle='rgba(255,255,255,.8)';x.font='500 26px Cairo,Tahoma,sans-serif';
  var words=($('sub').value||'').split(/\\s+/),line='',lines=[];
  for(var i=0;i<words.length;i++){var t=line?line+' '+words[i]:words[i];if(x.measureText(t).width>W-260&&line){lines.push(line);line=words[i]}else line=t}
  if(line)lines.push(line);
  var y=420;lines.slice(0,3).forEach(function(l){x.fillText(l,W/2,y);y+=44});
  x.fillStyle='rgba(255,255,255,.7)';x.font='500 22px Cairo,Tahoma,sans-serif';
  x.fillText($('dt').value||'',W/2,H-150);
  x.fillStyle='#fff';x.font='700 24px Cairo,Tahoma,sans-serif';
  x.fillText($('sig').value||'التوقيع',W/2,H-90);
  x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(W/2-150,H-120);x.lineTo(W/2+150,H-120);x.stroke();
  return c;
}
function run(){
  var c=draw();
  $('extra').innerHTML='<div style="margin:14px 0"><canvas id="cv" style="max-width:100%;border-radius:14px"></canvas></div><div class="tp-acts"><button type="button" id="dp">نزّل PNG</button></div>';
  var cv=$('cv');cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);
  $('dp').onclick=function(){c.toBlob(function(b){dl(b,'certificate.png')},'image/png')};
  res(card('المقاس','1200×850')+card('جاهزة للطباعة','A4 أفقي','tp-next'));
  say('');
}''')

# ١١) دعوات مناسبات
add(slug='invitation', name='صانع دعوات مناسبات', icon='💌',
    desc='اعمل دعوة مناسبة أو فرح أو عيد ميلاد بمقاس الستوري، ونزّلها صورة جاهزة للمشاركة.',
    tile='دعوة مناسبة بمقاس ستوري جاهزة للمشاركة.',
    sub='اكتب المناسبة والمكان والوقت، واختار الألوان.',
    fields=['<label>المناسبة<input id="t1" type="text" value="دعوة"></label>',
            '<label>التفاصيل<input id="t2" type="text" value=""></label>',
            '<label>المكان<input id="t3" type="text" value=""></label>',
            '<label>التاريخ والوقت<input id="t4" type="text" value=""></label>',
            '<label>لون الخلفية<input id="bg" type="color" value="#14101f"></label>',
            '<label>لون التمييز<input id="ac" type="color" value="#c6f24a"></label>'],
    tips=['المقاس ١٠٨٠×١٩٢٠ — مقاس الستوري على إنستغرام وواتساب.',
          'النص العربي بيترسم بخط Cairo المدمج في الموقع.',
          'نزّل الصورة وابعتہا في واتساب أو ستوري.'],
    js=u'''function run(){
  var W=1080,H=1920,c=canvasOf(W,H),x=c.getContext('2d');
  x.fillStyle=$('bg').value;x.fillRect(0,0,W,H);
  var g=x.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(0,0,0,.25)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle=$('ac').value;x.lineWidth=6;x.strokeRect(60,60,W-120,H-120);
  x.textAlign='center';x.fillStyle=$('ac').value;
  x.font='800 96px Cairo,Tahoma,sans-serif';x.fillText($('t1').value||'دعوة',W/2,560);
  x.fillStyle='#fff';x.font='600 52px Cairo,Tahoma,sans-serif';
  var y=720, lines=String($('t2').value||'').split('\\n');
  lines.slice(0,3).forEach(function(l){x.fillText(l,W/2,y);y+=80});
  x.fillStyle='rgba(255,255,255,.85)';x.font='500 46px Cairo,Tahoma,sans-serif';
  if($('t3').value)x.fillText('📍 '+$('t3').value,W/2,H-520);
  if($('t4').value)x.fillText('🕒 '+$('t4').value,W/2,H-440);
  x.fillStyle=$('ac').value;x.font='700 40px Cairo,Tahoma,sans-serif';
  x.fillText('تشرفنا بوجودكم',W/2,H-300);
  $('extra').innerHTML='<div style="margin:14px 0"><canvas id="cv" style="max-width:100%;border-radius:14px"></canvas></div><div class="tp-acts"><button type="button" id="dp">نزّل الصورة</button></div>';
  var cv=$('cv');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(c,0,0);
  $('dp').onclick=function(){c.toBlob(function(b){dl(b,'invitation.png')},'image/png')};
  res(card('المقاس','1080×1920')+card('جاهزة للستوري','PNG','tp-next'));
  say('');
}''')

# ١٢) عرض سعر
add(slug='quote-maker', name='صانع عرض سعر', icon='🧮',
    desc='اعمل عرض سعر ببنود وأسعار وضريبة، واطبعه أو احفظه PDF — جاهز للإرسال للعميل.',
    tile='عرض سعر ببنود وضريبة جاهز للطباعة أو PDF.',
    sub='ضيف البنود والكميات والأسعار، وحدد نسبة الضريبة.',
    fields=['<label>اسم الشركة<input id="co" type="text" value=""></label>',
            '<label>اسم العميل<input id="cl" type="text" value=""></label>',
            '<label>رقم العرض<input id="no" type="text" value=""></label>',
            '<label>نسبة الضريبة %<input id="tax" type="number" min="0" step="any" inputmode="decimal" value="14"></label>',
            '<div style="grid-column:1/-1"><div class="tp-lbl">البنود (الوصف / الكمية / سعر الوحدة)</div><div id="rows"></div><button type="button" id="addrow" style="padding:9px 14px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:inherit;font-family:inherit;cursor:pointer;margin-top:6px">+ إضافة بند</button></div>'],
    tips=['الإجمالي = مجموع (الكمية × السعر)، وبعده الضريبة.',
          'الطباعة بتطلع عرض نضيف بصفحة واحدة.',
          'راجع بيانات العميل ورقم العرض قبل الإرسال.'],
    js=u'''var ROWS=[['خدمة',1,0]];
function draw(){
  $('rows').innerHTML=ROWS.map(function(r,i){
    return '<div class="rowline" style="grid-template-columns:1fr 70px 90px 40px"><input type="text" value="'+String(r[0]).replace(/"/g,'&quot;')+'" data-i="'+i+'" data-k="0" aria-label="الوصف"><input type="number" min="0" step="any" value="'+r[1]+'" data-i="'+i+'" data-k="1" aria-label="الكمية"><input type="number" min="0" step="any" value="'+r[2]+'" data-i="'+i+'" data-k="2" aria-label="السعر"><button type="button" data-del="'+i+'" aria-label="احذف">✕</button></div>';
  }).join('');
}
function read(){
  Array.prototype.forEach.call($('rows').querySelectorAll('input'),function(e){
    var i=+e.getAttribute('data-i'), k=+e.getAttribute('data-k');
    if(!ROWS[i])return; ROWS[i][k]= k===0? e.value : (parseFloat(e.value)||0);
  });
}
document.addEventListener('click',function(e){
  if(e.target&&e.target.id==='addrow'){read();ROWS.push(['بند جديد',1,0]);draw();run()}
  var d=e.target&&e.target.getAttribute?e.target.getAttribute('data-del'):null;
  if(d!==null&&d!==undefined&&d!==''){read();ROWS.splice(+d,1);draw();run()}
});
function build(){
  var sub=0;
  var body=ROWS.map(function(r,i){var t=r[1]*r[2];sub+=t;
    return '<tr><td style="padding:6px;border-bottom:1px solid #eee">'+(i+1)+'</td><td style="padding:6px;border-bottom:1px solid #eee">'+String(r[0]).replace(/</g,'&lt;')+'</td><td style="padding:6px;border-bottom:1px solid #eee">'+r[1]+'</td><td style="padding:6px;border-bottom:1px solid #eee">'+r[2].toLocaleString('en-US')+'</td><td style="padding:6px;border-bottom:1px solid #eee">'+t.toLocaleString('en-US')+'</td></tr>';
  }).join('');
  var tax=sub*(n('tax')||0)/100, total=sub+tax;
  return '<div dir="rtl" style="background:#fff;color:#111;padding:28px;border-radius:12px;font-family:Cairo,Tahoma,sans-serif">'+
    '<h2 style="margin:0 0 4px">عرض سعر'+(($('no').value)?' رقم '+$('no').value:'')+'</h2>'+
    '<p style="margin:0 0 12px;color:#666;font-size:14px">'+($('co').value||'')+(($('cl').value)?' — للسيد/ة: '+$('cl').value:'')+'</p>'+
    '<table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="background:#f4f4f6"><th style="padding:6px">#</th><th style="padding:6px">الوصف</th><th style="padding:6px">الكمية</th><th style="padding:6px">السعر</th><th style="padding:6px">الإجمالي</th></tr></thead><tbody>'+body+'</tbody></table>'+
    '<p style="text-align:left;margin:12px 0 0">المجموع: <b>'+sub.toLocaleString('en-US')+'</b><br>الضريبة ('+(n('tax')||0)+'%): '+tax.toLocaleString('en-US')+'<br><b style="font-size:18px">الإجمالي: '+total.toLocaleString('en-US')+'</b></p></div>';
}
function run(){
  if(!$('rows').querySelector('input'))draw();
  read();
  var sub=0; ROWS.forEach(function(r){sub+=r[1]*r[2]});
  var tax=sub*(n('tax')||0)/100;
  $('extra').innerHTML='<div style="margin:14px 0">'+build()+'</div><div class="tp-acts"><button type="button" id="pr">اطبع / احفظ PDF</button></div>';
  $('pr').onclick=function(){
    var w=window.open('','_blank');
    w.document.write('<html dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="/fonts/cairo.css"></head><body>'+build()+'</body></html>');
    w.document.close();setTimeout(function(){w.print()},600);
  };
  res(card('المجموع',sub.toLocaleString('en-US'))+card('الضريبة',tax.toLocaleString('en-US'))+card('الإجمالي',(sub+tax).toLocaleString('en-US'),'tp-next'));
  say('');
}''')

io.open('/tmp/b5.json', 'w', encoding='utf-8').write(json.dumps(T, ensure_ascii=False, indent=1))
print('tools:', len(T))
