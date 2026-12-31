'use strict';
const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scents=[
 {en:'Guidance',ar:'غايدنس',id:'100ml-guidance',price:395,tone:'#732533',glint:'#efaf98',pic:'10.jpg',box:'135 220 330 330',path:'M188 339Q189 326 202 325L250 322V307L241 304Q241 246 290 239L299 232L308 239Q356 244 358 303L350 306V321L392 324Q408 327 411 340Q416 435 408 531Q408 540 396 540H200Q191 540 190 533Q182 434 188 339Z',
 desc:'تفتح الكمثرى دربًا للورد واللّبان، وتترك الفانيلا دفئها على البشرة.',notes:['الكمثرى، اللّبان، البندق','الزعفران، الورد، الفلّ، الأوسمانثوس','القُرّيضة، خشب الصندل، أكيغالا وود، العنبر، الفانيلا']},
 {en:'Outlands',ar:'أوتلاندز',id:'new-outlands',price:475,tone:'#173d49',glint:'#9fc4ba',pic:'11.jpg',box:'111 160 390 390',path:'M265 178Q302 170 344 177L345 257L340 258V268L344 275Q383 301 383 341V531Q384 538 373 538H235Q231 538 231 532V343Q232 300 271 274L274 268V258L267 257Z',
 desc:'نفحة هيل وليمون، ثمّ باتشولي وزهر برتقال يهدآن على أثر العود.',notes:['الهيل، البرغموت، الليمون، فلفل سيتشوان، الإليمي، اللّبان','الباتشولي، الورد، زهر البرتقال، الكمون، إبرة الراعي، الدافانا، الزعفران، اليانسون، الكزبرة','الجاوي، اللابدانوم، الكهرمان، العنبر، اللّبان، الأوبوبوناكس، الفانيلا، البتولا، المسك، العود']},
 {en:'Reflection Man',ar:'ريفلكشن',id:'reflection-man-100ml',price:395,tone:'#563827',glint:'#eac77d',pic:'32.jpg',box:'88 128 424 424',path:'M225 158Q297 122 373 158L368 180C334 185 338 210 338 235L333 237V248L385 253Q398 254 398 265V531Q398 540 387 540H211Q201 540 201 531V264Q201 254 211 253L266 248V236H262Q264 181 232 180Z',
 desc:'إكليل الجبل وورق النارنج يتحوّلان إلى قلب من الياسمين وزهر البرتقال.',notes:['إكليل الجبل، حبّ الفلفل الأحمر، ورق النارنج','النيرولي، جذور السوسن، الياسمين، الإيلنغ','نجيل الهند، الباتشولي، خشب الصندل، خشب الأرز']},
 {en:'Purpose 50',ar:'بيربس ٥٠',id:'new-purpose-50',price:550,tone:'#163e31',glint:'#b3bb89',pic:'38.webp',box:'88 128 424 424',path:'M226 164Q299 124 375 163L369 185Q336 189 340 236L336 237V248L387 253Q399 254 399 267V532Q399 540 391 540H208Q200 540 200 531V265Q201 254 212 253L266 248V237H262Q265 189 233 185Z',
 desc:'لُبان يلتقي بخشب الصندل والبردي، في مستخلص بتركيز عطري يبلغ ٥٠٪.',notes:['البرغموت، الفلفل الوردي، اللّبان، الفلفل الإفرنجي','الورد، نجيل الهند الرملي، خشب الصندل، البردي','الزعفران، الشامواه، ميستيكال، أكيغالا وود، الفانيلا']}
];
const url=s=>'https://aos-tech.store';
const num=n=>n.toLocaleString('ar-EG');
const image=(s,tag)=>'<svg class="product" viewBox="'+s.box+'" aria-hidden="true"><defs><clipPath id="shape'+tag+'"><path d="'+s.path+'"/></clipPath></defs><image width="600" height="800" preserveAspectRatio="none" href="aos'+s.pic+'" clip-path="url(#shape'+tag+')"/></svg>';
let selected=0,spin=0,saved=[];
try{saved=JSON.parse(localStorage.getItem('aos-perfume-diary'))?.filter(n=>Number.isInteger(n)&&scents[n])||[]}catch{}
const mandala='<svg viewBox="0 0 500 500">'+Array.from({length:48},(_,i)=>'<path transform="rotate('+i*7.5+' 250 250)" stroke-width=".85" d="M250 250Q167 118 250 3Q333 118 250 250Z"/>').join('')+'</svg>';
$('.lace').innerHTML=$('.sun').innerHTML=mandala;
$('.scentband').innerHTML=$('.ribbon').innerHTML='<span>اللّبان　✧　الورد　✧　العنبر　✧　نجيل الهند　✧　الزعفران　✧　خشب الصندل　✧　</span>'.repeat(4);
scents.forEach((s,i)=>{
  [$('#choices'),$('.minis')].forEach((container,n)=>{
    let b=document.createElement('button');
    b.innerHTML=n?image(s,'mini'+i):'<i>'+image(s,'thumb'+i)+'</i>'+s.ar;
    b.setAttribute('aria-label',s.ar);
    b.onclick=()=>change(i);
    container.append(b);
  });
});
function renderDiary(){
  
  $('#count').textContent=num(saved.length);
  $('#flag').textContent=(saved.includes(selected)?'في مفكّرتي ✓':'احفظ العطر')+' · '+num(scents[selected].price)+' $';
  $('#flag').setAttribute('aria-pressed',saved.includes(selected));
  $('#compare').hidden=!saved.length;
  $('#compare').textContent='عرض المفكّرة ('+num(saved.length)+')';
  $('#save').textContent=saved.includes(selected)?'محفوظ في المفكّرة ✓':'احفظ للمقارنة';
  $('#save').setAttribute('aria-pressed',saved.includes(selected));
  $('#saved').innerHTML=saved.length?saved.map(i=>{
    const s=scents[i];
    return '<article class="entry">'+image(s,'s'+i)+'<div><h3>'+s.ar+'</h3><div>'+num(s.price)+' دولارًا</div><p>القلب العطري — '+s.notes[1]+'</p><a target="_blank" rel="noopener" href="'+url(s)+'">صفحة العطر</a><button data-del="'+i+'">إزالة</button></div></article>';
  }).join(''):'احفظ عطرًا من قسم الطبقات لمقارنة قلبه العطري وسعره مع بقية العطور.';
}
function toggle(i){
  saved=saved.includes(i)?saved.filter(n=>n!==i):[...saved,i];
  try{localStorage.setItem('aos-perfume-diary',JSON.stringify(saved))}catch{}
  renderDiary();
}
$('#save').onclick=()=>toggle(selected);
$('#saved').onclick=e=>{if(e.target.hasAttribute('data-del'))toggle(+e.target.dataset.del)};
$('#compare').onclick=$('.diary').onclick=()=>{
  $('#drawer').showModal();
  if(!reduced)gsap.fromTo('#drawer',{xPercent:100},{xPercent:0,duration:.58,ease:'power3.out'});
};

$('#flag').onclick=()=>{
 if(saved.includes(selected)){$('.diary').click();return}
 toggle(selected);
 if(!reduced){
  const a=$('.float').getBoundingClientRect(),b=$('.diary').getBoundingClientRect(),node=document.createElement('div');
  node.style.cssText='position:fixed;z-index:20;pointer-events:none;top:'+a.top+'px;left:'+a.left+'px;width:'+a.width+'px;height:'+a.height+'px';
  node.innerHTML=image(scents[selected],'gift');document.body.append(node);
  gsap.to(node,{x:b.left-a.left+(b.width-a.width)/2,y:b.top-a.top+(b.height-a.height)/2,scale:.095,duration:.75,rotation:28,ease:'power3.inOut',onComplete:()=>{node.remove();gsap.fromTo('.diary',{scale:1.12},{scale:1,duration:.45})}});
 }
};
const ingredients=[['اللّبان','الزعفران','الصندل'],['الليمون','الباتشولي','الكهرمان'],['إكليل الجبل','الياسمين','الباتشولي'],['اللّبان','نجيل الهند','الفانيلا']];
function stamp(i,k){
  const name=ingredients[i][k];
  $('.extract img').src='note'+(3*i+k)+'.jpg';$('.extract img').alt=name;
  $('.extract span').textContent=name;
  if(!reduced)gsap.fromTo('.extract img',{scale:.46,opacity:0,rotation:28},{scale:1,opacity:1,rotation:0,duration:.9,ease:'expo.out',overwrite:true});
}
function change(i,first=false){
  if(!first&&i===selected)return;
  const sign=i>selected?1:-1;
  selected=i;
  const s=scents[i];
  const root=document.documentElement.style;
  root.setProperty('--tone',s.tone);
  root.setProperty('--glint',s.glint);
  if(!first)spin+=sign*64;
  root.setProperty('--spin',spin+'deg');
  
  $('#bottle').style.setProperty('--cap',[26.7,25.2,25.4,25.7][i]+'%');
  $('#bottle').innerHTML='<div>'+image(s,'main')+'</div><div>'+image(s,'body')+'</div>'+Array.from({length:13},(_,index)=>'<i class="essence" style="margin-left:'+(index%5-2)*3+'px"></i>').join('');
  $('#botanical').innerHTML=ingredients[i].map((n,j)=>'<button class="engraving" aria-label="اكتشف '+n+' في العطر"><img src="note'+(3*i+j)+'.jpg" alt=""><span>'+n+'</span></button>').join('');
  stamp(i,0);
  $('#latin').textContent=s.en;
  $('h1').textContent=s.ar;
  $('#blurb').textContent=s.desc;
  $('#name').textContent=s.ar;
  $('.spec').textContent='١٠٠ مل · '+num(s.price)+' دولارًا أمريكيًا';
  $('#notes').innerHTML=['المقدّمة','قلب العطر','الأثر'].map((n,k)=>'<details name="notes" '+(!k?'open':'')+'><summary>'+n+'</summary><p>'+s.notes[k]+'</p></details>').join('');
  
  $$('#notes details').forEach((e,k)=>e.ontoggle=()=>{if(e.open)stamp(i,k)});
  $$('.engraving').forEach((btn,k)=>btn.onclick=()=>{
    $$('#notes details')[k].open=true;
    $('#layers').scrollIntoView();
  });
  $('#shop').href=url(s);
  $$('#choices button,.minis button').forEach((b,k)=>b.setAttribute('aria-pressed',k%4===i));
  renderDiary();schedule();
  if(!reduced){
    gsap.fromTo('#bottle',{scale:first?.7:.54,rotation:sign*24,yPercent:-11,opacity:0},{scale:1,yPercent:0,rotation:0,opacity:1,ease:'expo.out',duration:1.08,overwrite:true});
    gsap.fromTo('.engraving',{rotation:sign*22,xPercent:sign*27,opacity:0,scale:.3},{rotation:0,xPercent:0,opacity:1,scale:1,stagger:.08,ease:'expo.out',duration:1.1,overwrite:true});
    gsap.fromTo('.latin,h1,#blurb,#name,.spec,#notes',{y:19,opacity:0},{y:0,opacity:1,duration:.62,ease:'power3.out',stagger:.037,overwrite:true});
  }
}
let startX;
$('.wheel').onpointerdown=e=>{if(e.target.closest('button'))return;startX=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)};
$('.wheel').onpointerup=e=>{if(startX==null)return;const d=e.clientX-startX;if(Math.abs(d)>40)change((selected+(d>0?1:3))%4);startX=null};
$('.wheel').onpointercancel=()=>startX=null;
if(!reduced){
  $('.hero').onpointermove=e=>{
    if(e.pointerType==='mouse')gsap.to('#stage',{rotationY:20*(e.clientX/innerWidth-.5),rotationX:17*(.5-e.clientY/innerHeight),x:14*(e.clientX/innerWidth-.5),duration:.6,overwrite:'auto'});
  };
  $('.hero').onpointerleave=()=>gsap.to('#stage',{rotationY:0,rotationX:0,x:0,duration:.5});
}

const historyText=['في المعرض تُعرَض مختاراتنا حول طاولة طويلة تتوسّط القاعة.','من أرشيف العطور، زجاجات تحكي تحوّل شكل العطر عبر الزمن.','يروي المعرض قصة العطور منذ بداياتها الأولى.','تتجاور في المعرض التجارب العطرية ومقتنياتها التاريخية.'];
$('.legend').textContent=historyText[0];
$$('.gallery button').forEach((b,k)=>{
  const reveal=()=>{$$('.gallery button').forEach(el=>el.setAttribute('aria-pressed',el===b));$('.legend').textContent=historyText[k];if(!reduced)gsap.fromTo('.legend',{y:6,opacity:0},{opacity:1,y:0,duration:.45,overwrite:true})};
  b.onclick=reveal;b.onpointerenter=e=>{if(e.pointerType==='mouse')reveal()};
});
const video=$('video'),screenEl=$('.screen'),film=$('.film'),float=$('.float'),wheel=$('.wheel'),target=$('.target'),story=$('.story'),intro=$('.intro'),choices=$('#choices');
let manual=reduced,waiting=false;
$('#play').onclick=()=>{
  manual=true;
  if(video.paused){if(video.currentTime>9.8)video.currentTime=0;video.play().catch(()=>{})}else video.pause();
};
video.onplay=()=>$('#play').textContent='إيقاف';
video.onpause=()=>$('#play').textContent='شغّل الفيلم';
const clamp=n=>Math.min(1,Math.max(0,n));
function update(){
  waiting=false;
  const r=story.getBoundingClientRect(),a=wheel.getBoundingClientRect(),b=target.getBoundingClientRect(),f=film.getBoundingClientRect();
  if(r.bottom>0){
    const t=reduced?0:clamp(-r.top/Math.max(1,$('.hero').offsetHeight));
    const p=t*t*(3-2*t);
    const size=a.width*.635;
    float.style.width=float.style.height=size+'px';
    const arc=Math.sin(p*Math.PI),phone=innerWidth<=760;
    const x=(a.left+a.width/2)*(1-p)+(b.left+b.width/2)*p-size/2-arc*(phone?innerWidth*.09:innerWidth*.043)+p*b.width*.07;
    const y=(a.top+a.height/2)*(1-p)+(b.top+b.height/2)*p-r.top-size/2;
    float.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(-11+11*p+arc*34)+'deg) scale('+(1+(b.width*.58/size-1)*p-arc*(phone?.48:.13))+')';
    
    if(!reduced){
      const lid=clamp((p-.28)/.62);
      $('#bottle>div:first-child').style.transform='translate3d('+lid*9+'%,'+(-lid*20)+'%,0) rotate('+(lid*17)+'deg)';
      $$('.essence').forEach((node,i)=>{
        const n=Math.sin(i*24.23),j=Math.cos(i*5.12);
        node.style.opacity=Math.max(0,Math.sin(lid*3.03))*.88;
        node.style.transform='translate3d('+n*size*.38*lid+'px,'+(-size*lid*(.32+j*.17))+'px,0) scale('+(1+j*.86)+')';
      });
    }
    if(reduced&&!$('.stationary')){const st=document.createElement('div');st.className='stationary';st.style.cssText='position:absolute;inset:21%';target.appendChild(st)}
    if(reduced&&$('.stationary').dataset.i!=selected){$('.stationary').dataset.i=selected;$('.stationary').innerHTML=image(scents[selected],'still')}
  }
  if(!reduced&&f.top<innerHeight&&f.bottom>0){
    const t=clamp(1-f.top/innerHeight);
    screenEl.style.clipPath='inset('+(1-t)*12+'% '+(1-t)*22+'% round '+(1-t)*32+'px)';
    $('.progressfilm').style.transform='scaleX('+clamp(-f.top/(f.height-innerHeight))+')';
    if(!manual&&video.readyState>=1&&isFinite(video.duration)){
      const sec=1.75+clamp(-f.top/(f.height-innerHeight))*(video.duration-1.9);
      if(Math.abs(video.currentTime-sec)>.05&&!video.seeking)video.currentTime=sec;
    }
  }else if(f.bottom<0||f.top>innerHeight)video.pause();
}
function schedule(){if(!waiting){waiting=true;requestAnimationFrame(update)}}
video.onseeked=schedule;video.onloadedmetadata=schedule;
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
new ResizeObserver(schedule).observe(story);
change(0,true);update();
if(!reduced)gsap.from('.orbit,.lace,.roundtext',{rotation:-36,scale:.62,opacity:0,duration:1.45,stagger:.06,ease:'expo.out',clearProps:'transform,opacity'});;
const questions=[
 ['المقدّمة','أوّل ما يلفتك','أوّل النفحات التي تظهر مع رذاذ العطر.',[[0,'لُبان دافئ',[0,3]],[3,'ليمون منعش',[1]],[6,'إكليل الجبل',[2]]]],
 ['قلب العطر','ما الذي تحبّه بعد ذلك؟','بعد أن تهدأ البداية، يظهر طابع العطر.',[[1,'زعفران',[0,1]],[7,'ياسمين',[0,2]],[10,'نجيل الهند',[3]],[4,'باتشولي',[1]]]],
 ['الأثر','ماذا تريده أن يبقى؟','النفحات الأعمق التي تستقرّ على البشرة.',[[2,'خشب الصندل',[0,2]],[5,'كهرمان',[1]],[11,'فانيلا',[0,1,3]],[8,'باتشولي',[2]]]]
];
let prefs=[];
const book=$('#leaves');
function writeLeaf(reverse=false,first=false){
 const index=prefs.length,previous=book.querySelector('.folio')?.cloneNode(true);
 let left='',right='';
 const q=questions[index];
 if(q){
   const [stage,title,text,opts]=q;
   left='<small>AOS Tech Store</small><img src="note'+opts[0][0]+'.jpg" alt=""><strong>'+stage+'</strong><p>'+text+'</p>';
   right='<h3>'+title+'</h3><div class="answers">'+opts.map(([id,n],k)=>'<button data-id="'+k+'"><img src="note'+id+'.jpg" alt="">'+n+'</button>').join('')+'</div>';
 }else{
   const scores=scents.map((s,i)=>prefs.reduce((score,c)=>score+(c[2].includes(i)?1:0),0));
   const winner=scores.indexOf(Math.max(...scores)),s=scents[winner],matches=prefs.filter(c=>c[2].includes(winner)).map(n=>n[1]);
   left='<small>'+s.en+'</small>'+image(s,'match')+'<strong>'+s.ar+'</strong>';
   right='<h3>أقرب عطر لك</h3><p>وجدنا في '+s.ar+' ما اخترته من '+matches.join(' و')+'.</p><button id="result" class="pill">اكتشف العطر</button><a target="_blank" rel="noopener" href="'+url(s)+'">اطلب من AOS Tech Store</a>';
 }
 book.innerHTML='<div class="folio">'+right+'</div><div class="folio art">'+left+'</div>';
 $$('.answers button').forEach((btn,k)=>{
   const preview=()=>{$('.art img').src='note'+q[3][k][0]+'.jpg'};
   btn.onfocus=preview;btn.onmouseenter=preview;
   btn.onclick=()=>{prefs.push(q[3][k]);writeLeaf()};
 });
 if(!q)$('#result').onclick=()=>{
   const s=$('.folio.art strong').textContent;
   change(scents.findIndex(v=>v.ar===s));
   $('#layers').scrollIntoView();
 };
 $('#back').disabled=!index;$('#clear').disabled=!index;
 $('.bookmarks span').textContent=index===3?'النتيجة':num(index+1)+' / ٣';
 if(!first&&!reduced&&previous){
   previous.classList.add('turn');previous.setAttribute('inert','');previous.setAttribute('aria-hidden','true');book.append(previous);
   gsap.to(previous,{rotationY:reverse?134:-134,duration:.78,ease:'power2.inOut',onComplete:()=>previous.remove()});
   gsap.fromTo('.folio.art',{opacity:.72},{opacity:1,duration:.55});
 }
}
$('#back').onclick=()=>{prefs.pop();writeLeaf(true)};
$('#clear').onclick=()=>{prefs=[];writeLeaf(true)};
writeLeaf(false,true);
