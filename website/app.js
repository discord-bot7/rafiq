const $=s=>document.querySelector(s);
const icon=name=>'<svg class="i" aria-hidden="true"><use href="assets/ui.svg#'+name+'"/></svg>';
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  $('.theme').setAttribute('aria-label',dark?'الوضع الفاتح':'الوضع الداكن');
  $('meta[name=theme-color]').content=dark?'#081c1b':'#fbfefd';
}
try{theme(localStorage.getItem('rafiq-theme')==='dark')}catch{}
$('.theme').onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark');
  theme(dark);
  try{localStorage.setItem('rafiq-theme',dark?'dark':'light')}catch{}
};
function toggleMenu(open){
  $('#nav').classList.toggle('open',open);
  $('.menu').setAttribute('aria-expanded',String(open));
}
$('.menu').onclick=()=>toggleMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const features=[
 ['FileText','التلخيص والقراءة','اربط الصفحة بالمحادثة واختر ملخصًا سريعًا أو مفصّلًا مع روابط المصادر. حوّل النص إلى أسئلة وبطاقات مراجعة.','لخّص مقال تنظيم الوقت في ثلاث نقاط','ملخص الصفحة','حدّد أهم مهمة قبل بداية اليوم.\nخصّص لها فترة عمل من دون تنبيهات.\nراجع ما أنجزته وعدّل خطة الغد.','مصدر واحد · مقال تنظيم الوقت'],
 ['PanelsTopLeft','المقارنة بين التبويبات','حدّد من تبويبين إلى خمسة في النافذة الحالية، واطلب مقارنة المعلومات في جدول مع مصادرها.','قارن باقتي التخزين','مقارنة الباقات','الباقة الأساسية · ١٠٠ جيجابايت\n١٥ ريالًا شهريًا لجهاز واحد.\n\nالباقة العائلية · ٥٠٠ جيجابايت\n٣٠ ريالًا شهريًا لخمسة أجهزة.','تبويبان · أسعار توضيحية'],
 ['Languages','الترجمة والكتابة','حدّد نصًا لترجمته أو شرحه أو تصحيحه. أعد صياغته بأسلوبك أو جهّز ردًا بالعربية أو الإنجليزية.','صغ ردًا رسميًا لتأكيد الموعد','مسودة الرد','شكرًا لدعوتكم. أؤكّد حضوري الاجتماع يوم الثلاثاء الساعة العاشرة صباحًا.\n\nأتطلّع إلى لقائكم.','صياغة رد · العربية'],
 ['ScanLine','اللقطات والملفات','التقط الشاشة كاملة أو قصّ الجزء المطلوب، وأملِ رسالتك بالصوت. أرفق صورة أو ملفًا نصيًا أو PDF حتى ٤ ميغابايت بحسب دعم النموذج.','وش يوضّح الرسم في الملف؟','قراءة الرسم البياني','زادت الزيارات من ٨٠٠ في يناير إلى ١٢٠٠ في فبراير، أي بنمو ٥٠٪.\n\nأعلى عدد للزيارات كان في الأسبوع الأخير.','تقرير الزيارات · PDF'],
 ['MousePointer2','التحكم والتعبئة الخاصة','امنح الإذن للصفحة الحالية، ثم مرّر الصفحة أو اختر زرًا أو عبّئ حقولًا محليًا. راجع النقرات قبل تنفيذها وأوقف التحكم متى شئت.','عبّئ نموذج الدخول','تعبئة خاصة','أدخل بياناتك داخل البطاقة الخاصة.\n\nبعد التعبئة، راجع الحقول في الموقع واختر زر تسجيل الدخول لتأكيد النقر.','لم يُرسَل النموذج'],
 ['NotebookPen','دفتر البحث والأوامر','احفظ ملاحظاتك واقتباساتك مع روابطها والأوامر المتكررة محليًا. أعد استخدام ما حفظته أو احذفه وامسح المحادثة عند الحاجة.','استخدم أمري المحفوظ للدراسة','بطاقات مراجعة','ما وظيفة الجذور؟\nتثبيت النبات وامتصاص الماء والمعادن.\n\nكيف ينتج النبات غذاءه؟\nعن طريق البناء الضوئي.','أمر محفوظ · بطاقات المذاكرة'],
 ['SlidersHorizontal','النماذج والاستهلاك','ابحث في النماذج المتاحة لمفتاحك، وبدّل بينها من المحادثة. يحتفظ رفيق بآخر اختيار لكل مزوّد. أدخل أسعار النموذج لتقدير تكلفة كل طلب.','اعرض استهلاك الطلب الأخير','الاستهلاك التقديري','رموز الإدخال  ١٬٢٠٠\nرموز الإخراج  ٣٠٠\n\nيعتمد تقدير التكلفة على الأسعار التي أدخلتها لكل مليون رمز.','مثال على طلب واحد']
];
const choices=$('#choices');
const rows=features.map(([symbol,title,description],i)=>{
  const btn=document.createElement('button');
  btn.className='choice';
  btn.setAttribute('aria-controls','example');
  btn.innerHTML='<b>'+icon(symbol)+'</b><strong>'+title+'</strong>'+icon('Plus')+'<p hidden>'+description+'</p>';
  btn.onclick=()=>select(i,true);
  choices.append(btn);
  return btn;
});
function select(index,clicked=false){
  rows.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(index===i));
    b.querySelector('p').hidden=index!==i;
    b.querySelector(':scope > svg use').setAttribute('href','assets/ui.svg#'+(i===index?'Minus':'Plus'));
  });
  const [symbol,,,ask,title,body,foot]=features[index];
  $('#example').innerHTML='<div class="ask">'+ask+'</div><div class="reply"><strong><img width="28" src="assets/icon.svg" alt="">'+title+'</strong><p>'+body+'</p></div><div class="mock-bottom">'+icon(symbol)+foot+icon('MessageCircle')+'</div>';
  if(clicked && matchMedia('(max-width:740px)').matches) $('#showcase').scrollIntoView({block:'nearest'});
}
select(0);
const dialog=$('#viewer');
const tour=[
 ['light','الشريط الجانبي','افتح رفيق بجانب الصفحة واختر التلخيص أو شرح لقطة أو المقارنة بين التبويبات.'],
 ['chat','المحادثة','تظهر رسالتك على اليمين بالأخضر، وردّ رفيق على اليسار بخلفية مختلفة.'],
 ['picker','تغيير النموذج','بعد ربط المفتاح، اضغط اسم النموذج فوق مربع الكتابة. ابحث في القائمة واختر ما يناسبك. الأسماء هنا توضيحية.'],
 ['private','التعبئة الخاصة','افتح «التحكم بالصفحة» ثم «بدء التحكم». اختر «تعبئة خاصة» واكتب القيم في البطاقة، ثم اضغط «تعبئة محلية». راجع الموقع قبل تأكيد الإرسال.'],
 ['dark','الوضع الداكن','اضغط رمز القمر أو الشمس للتبديل بين المظهرين. يتذكّر رفيق اختيارك على الجهاز.']
];
let slide=0;
function display(picture){
  const [name,title,description]=picture||tour[slide];
  dialog.classList.toggle('picture',Boolean(picture));
  $('.stepnav').hidden=Boolean(picture);
  $('#dlgTitle').textContent=title;
  const img=document.createElement('img');
  img.alt=title;
  img.src='assets/'+name+'.png';
  $('#display').replaceChildren(img);
  if(description){
    const caption=document.createElement('p');caption.textContent=description;$('#display').append(caption);
  }
  $('#progress').textContent=(slide+1)+' من '+tour.length;
  $('#prev').disabled=slide===0;
  $('#next').textContent=slide===tour.length-1?'إنهاء':'التالي';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
$('#watch').onclick=()=>{slide=0;display()};
$('#privacyDemo').onclick=()=>{slide=tour.findIndex(([name])=>name==='private');display()};
$('#next').onclick=()=>{if(slide===tour.length-1)return dialog.close();slide++;display()};
$('#prev').onclick=()=>{if(slide>0){slide--;display()}};
$('.close').onclick=()=>dialog.close();

dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
});
dialog.addEventListener('keydown',e=>{
  if($('.stepnav').hidden)return;
  if(e.key==='ArrowLeft')$('#next').click();
  if(e.key==='ArrowRight')$('#prev').click();
});
document.querySelectorAll('.guideimg').forEach(b=>b.onclick=()=>display([b.dataset.img,b.querySelector('img').alt]));
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText('chrome://extensions');$('#copyStatus').textContent='تم نسخ العنوان'}
  catch{const range=document.createRange();range.selectNodeContents($('#copy'));getSelection().removeAllRanges();getSelection().addRange(range);$('#copyStatus').textContent='انسخ العنوان المحدّد يدويًا'}
};
