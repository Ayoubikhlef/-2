'use strict';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const categories=['الكل','تجارة','تقنية','خدمات','إبداع'];
const data=[
 ['aos-circuit-city','AOS Circuit City','مدينة الدوائر — تجربة تفاعلية',2],
 ['aos-delivery-globe','AOS Delivery Globe','كرة التوصيل — تجربة تفاعلية',2],
 ['aos-neural','AOS Neural','الشبكة الذكية — واجهة ذكاء اصطناعي',2],
 ['nova','Nova AI','مساعد ذكاء اصطناعي',2],
 ['prism','Prism','منصة مالية B2B',2],
 ['store','AOS Store','متجر إلكتروني',1],
 ['n07-parka-3d-dashboard','N07 Parka','متجر ملابس ثلاثي الأبعاد',1],
 ['aos-devices-orbit','AOS Devices Orbit','مدار الأجهزة — عرض منتجات',1],
 ['aeris','Aeris','منتجع وسفر',3],
 ['restaurant','AOS Restaurant','مطعم ومقهى',3],
 ['voltrix','Voltrix','مهرجان ومسابقة ألعاب',3],
 ['portale','Portale','بطاقة الانتقال — خدمة رقمية',3],
 ['mercury','Mercury Studio','استوديو إبداعي',4],
 ['fivefold','Fivefold','وكالة إبداعية',4],
 ['aos-paper-to-pixels','AOS Paper to Pixels','من الورق إلى الرقمي',4],
 ['aos-workshop-diorama','AOS Workshop','ورشة تقنية ثلاثية الأبعاد',4]
];
const projects=data.map(([slug,name,kind,category],id)=>{
 const tile=document.createElement('button');
 tile.className='tile';
 tile.innerHTML='<span class="thumb"><img alt="" width="1440" height="810" style="height:auto"></span><span class="meta"><strong>'+name+'</strong><small>'+kind+'</small></span>';
 const img=tile.querySelector('img');
 img.src='screens/'+slug+'.webp?v=5';
 tile.onclick=()=>show(id);
 $('#grid').append(tile);
 return {img,name,kind,category,id,tile};
});
let selection=projects, active=0;
categories.forEach((name,idx)=>{
 const b=document.createElement('button');
 b.textContent=name;
 b.setAttribute('aria-pressed',idx===0);
 b.onclick=()=>{
  for(const el of b.parentNode.children)el.setAttribute('aria-pressed',el===b);
  selection=projects.filter(p=>!idx||p.category===idx);
  projects.forEach(p=>p.tile.hidden=!selection.includes(p));
 };
 $('.filters').append(b);
});
const dialog=$('dialog'), large=$('#large');
let list=projects;
function show(id,fromWall=false){
 if(!dialog.open) list=fromWall?projects:selection;
 active=list.findIndex(p=>p.id===id);
 const {name,kind,img}=projects[id];
 large.classList.remove('zoom');
 large.src=img.src;
 large.alt='معاينة مشروع '+name;
 $('#project-name').textContent=name;
 $('#kind').textContent=kind;
 $('#counter').textContent=(active+1)+' / '+list.length;
 if(!dialog.open)dialog.showModal();
}
function step(delta){show(list[(active+delta+list.length)%list.length].id)}
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?1:-1)}
};
large.onclick=e=>{
 const x=e.offsetX/large.width,y=e.offsetY/large.height;
 if(large.classList.toggle('zoom')){
  const box=large.parentNode;
  box.scrollLeft=large.width*(x-1)+box.clientWidth/2;
  box.scrollTop=large.height*y-box.clientHeight/2;
 }
};
const stage=$('#stage'), orbit=$('#orbit'), jump=$('.jump');
function travel(y){window.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'})}
for(const a of document.links) a.onclick=e=>{
 e.preventDefault();
 const end=a===jump&&!document.body.classList.contains('archive');
 if(end)$('#gallery-title').focus({preventScroll:true});
 else $('.brand').focus({preventScroll:true});
 travel(end?$('#projects').offsetTop:0);
};
$('#begin').onclick=()=>travel(reduced.matches?$('#projects').offsetTop:Math.min(scrollY+innerHeight*.95,orbit.offsetHeight));
function updateHeader(){
 const past=scrollY>=$('#projects').offsetTop-innerHeight*.48;
 if(past!==document.body.classList.contains('archive')){
  document.body.classList.toggle('archive',past);
  jump.querySelector('span').textContent=past?'العودة للمدار':'جميع المشاريع';
  jump.href=past?'#orbit':'#projects';
 }
}
addEventListener('scroll',updateHeader,{passive:true});
addEventListener('resize',updateHeader);
updateHeader();
const expand=$('#expand');
if(!document.fullscreenEnabled)expand.hidden=true;
expand.onclick=async()=>{
 try {if(document.fullscreenElement)await document.exitFullscreen();
 else await document.documentElement.requestFullscreen()}
 catch{expand.hidden=true}
};
document.onfullscreenchange=()=>{
 expand.title=document.fullscreenElement?'الخروج من ملء الشاشة':'ملء الشاشة';
 expand.setAttribute('aria-label',expand.title);
 expand.querySelector('path').setAttribute('d',document.fullscreenElement?'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');
};
const sound=$('#audio');
let audio,volume,playing=false;
if(!window.AudioContext)sound.hidden=true;
sound.onclick=async()=>{
 if(!audio){
  audio=new AudioContext();
  volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
  [110,164.81,220.3,277.18,329.63].forEach((freq,i)=>{
   const note=audio.createOscillator(), envelope=audio.createGain();
   const pulse=audio.createOscillator(), amount=audio.createGain();
   note.frequency.value=freq;
   pulse.frequency.value=.06+.033*i;
   envelope.gain.value=.13/(i+1);amount.gain.value=envelope.gain.value*.8;
   pulse.connect(amount).connect(envelope.gain);note.connect(envelope).connect(volume);
   note.start();pulse.start();
  });
 }
 if(!playing)await audio.resume();playing=!playing;
 sound.setAttribute('aria-pressed',playing);
 sound.title=playing?'كتم الصوت':'تشغيل الصوت';
 sound.setAttribute('aria-label',sound.title);
 volume.gain.setTargetAtTime(playing?.42:0,audio.currentTime,.18);
};
addEventListener('scroll',()=>{
 if(playing && scrollY>=$('#projects').offsetTop-innerHeight) sound.click();
},{passive:true});
document.addEventListener('visibilitychange',()=>{
 if(audio&&playing){if(document.hidden)audio.suspend();else audio.resume()}
});
