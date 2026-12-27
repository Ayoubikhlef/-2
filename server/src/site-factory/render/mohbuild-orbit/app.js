'use strict';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const categories=[
 ['all','الكل'],
 ['trade','التجارة والأزياء'],
 ['food','المطاعم والحلويات'],
 ['health','الصحة'],
 ['business','الأعمال'],
 ['auto','السيارات'],
 ['property','سياحة وعقارية'],
 ['education','التعليم والرياضة'],
 ['creative','الإبداع والتسويق'],
 ['3d','مواقع 3D'],
 ['services','الخدمات والعناية']
];
const categoryLabel=Object.fromEntries(categories);
const threeD=new Set([
 'ascend','nova','mercury','voltrix','aeris','prism','portale','slhtte','oat-ember','vestra',
 'harlow-barbershop','copperline-gym','krung-travel','jack-3d-portfolio','aero-drift-sneaker',
 'lumen-wick-candle','maison-verrel-rail','perle-dress-rail','virtualfit-tryon','velia-creative-ai',
 'rovin-chrome-footer','harborlux-summit','cave-ostara-cheese','maison-levain-bakery','halden-peaks-alpine',
 'ember-bun-burger','seoul-street-menu','ember-wick-scents','haven-smart-home','kerbside-streetwear',
 'aperture-row-camera','orvel-fragrance-store','bloom-ai-hero','nexova-404-planet','atelia-spatial-closet',
 'n07-parka-3d-dashboard','volta-haus','aos-devices-orbit','aos-circuit-city','aos-delivery-globe',
 'aos-neural','aos-paper-to-pixels','aos-workshop-diorama'
]);
const bySlug={
 'vibrant-commerce':'trade','premium-lifestyle':'trade','ecommerce-dz':'trade','fashion-boutique':'trade',
 'jewelry-showroom':'trade',handcrafts:'trade','digital-products':'trade','gradient-corporate':'business',
 'translation-company':'business','lawyer-corporate':'business','accounting-office':'business',
 'financial-advisor':'business','insurance-company':'auto','automotive-service':'auto','auto-tuning':'auto',
 'car-wash':'auto','tire-service':'auto','online-courses':'education','language-school':'education',
 'tutoring-service':'education','personal-trainer':'education','dance-studio':'education','yoga-studio':'education',
 'hotel-resort':'property','travel-tourism':'property','airbnb-property':'property','bakery-patisserie':'food',
 pizzeria:'food','coffee-cafe':'food','restaurant-mediterranean':'food','delivery-service':'food',
 'private-clinic':'health','dental-center':'health','mental-health':'health',hospital:'health',
 'web-development':'creative','digital-marketing':'creative','seo-services':'creative','graphic-design':'creative',
 'content-writer':'creative','video-production':'creative','photography-studio':'creative','dark-gallery':'creative',
 'minimalist-portfolio':'creative','bold-branding':'creative',neumorphic:'creative','elegant-portfolio':'creative',
 'tech-dashboard':'creative',storyteller:'creative','bold-portfolio':'creative','cleaning-service':'services',
 'plumbing-service':'services','electrician-service':'services','pest-control':'services','moving-service':'services',
 landscaping:'services'
};
const byCategory={
 store:'trade',boutique:'trade',fashion:'trade',electronics:'trade',digital:'trade',agriculture:'trade',
 restaurant:'food',food:'food',bakery:'food',bistro:'food',
 medical:'health',pharmacy:'health',clinic:'health',
 company:'business',card:'business',lawyer:'business',construction:'business',saas:'business',
 nonprofit:'business',showroom:'auto',automotive:'auto',carrental:'auto',
 realestate:'property',travel:'property',hotel:'property',
 education:'education',fitness:'education',gym:'education',
 portfolio:'creative',landing:'creative',visual:'creative',agency:'creative',photography:'creative',
 beauty:'services',wedding:'services',cleaning:'services',service:'services',events:'services'
};
const bucketOf=template=>threeD.has(template.slug)?'3d':bySlug[template.slug]||byCategory[template.category]||'services';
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
// The 16 projects above drive the 3D orbit wall. Kept untouched.
const projects=data.map(([slug,name,kind,category],id)=>{
 const img=new Image();
 img.width=1440;img.height=810;
 img.src='screens/'+slug+'.webp?v=5';
 return {slug,name,kind,category,id,img};
});
const wallBySlug=new Map(projects.map(p=>[p.slug,p]));
const wallBuckets=['','trade','business','services','creative'];
const dialog=$('dialog'),large=$('#large'),grid=$('#grid'),filterBox=$('.filters');
let list=projects,active=0,nextGalleryId=0;
let gallery=[],selection=[],activeCategory='all';
function makeTile(item){
 const tile=document.createElement('button');
 tile.type='button';
 tile.className='tile';
 tile.innerHTML='<span class="thumb"><img alt="" width="800" height="500" loading="lazy" decoding="async"></span><span class="meta"><strong></strong><small></small></span>';
 const img=tile.querySelector('img');
 img.src=item.thumb;
 img.alt=item.name;
 const strong=tile.querySelector('strong');strong.textContent=item.name;strong.title=item.name;
 const small=tile.querySelector('small');small.textContent=item.kind;small.title=item.kind;
 if(item.accent)tile.querySelector('.thumb').style.backgroundColor=item.accent;
 tile.onclick=()=>show(item.id);
 item.tile=tile;
 return tile;
}
function applyFilter(key){
 activeCategory=key;
 for(const b of filterBox.children)b.setAttribute('aria-pressed',b.dataset.category===key);
 selection=key==='all'?gallery:gallery.filter(p=>p.category===key);
 for(const p of gallery)p.tile.hidden=!selection.includes(p);
}
function setGallery(items){
 gallery=items;
 grid.replaceChildren(...gallery.map(makeTile));
 activeCategory='all';
 selection=gallery;
 for(const b of filterBox.children)b.setAttribute('aria-pressed',b.dataset.category==='all');
 for(const p of gallery)p.tile.hidden=false;
}
function wallItem(p){
 return {
  id:nextGalleryId++,
  slug:p.slug,
  name:p.name,
  kind:p.kind,
  category:wallBuckets[p.category]||'services',
  accent:'',
  thumb:p.img.src,
  large:p.img.src,
  fallback:''
 };
}
function catalogItem(t){
 const wall=wallBySlug.get(t.slug);
 const slug=String(t.slug);
 const name=String(t.nameAr||t.nameFr||t.nameEn||slug);
 const bucket=bucketOf(t);
 const thumb=wall?wall.img.src:'/thumbs/'+encodeURIComponent(slug)+'.webp?v=6';
 const poster=wall?wall.img.src:'/previews/'+encodeURIComponent(slug)+'/poster.webp?v=6';
 return {
  id:nextGalleryId++,
  slug,
  name,
  kind:categoryLabel[bucket],
  category:bucket,
  accent:t.accent?String(t.accent):'',
  thumb,
  large:poster,
  fallback:thumb
 };
}
async function loadCatalog(){
 try{
  const res=await fetch('/api/site-factory/public/config',{headers:{Accept:'application/json'}});
  if(!res.ok)return;
  const payload=await res.json();
  const templates=Array.isArray(payload&&payload.templates)?payload.templates.filter(t=>t&&t.slug):[];
  if(!templates.length)return;
  templates.sort((a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0));
  // The 16 wall projects are already shown in the rotating circle, so they
  // are excluded here to avoid repeating any template.
  const list=templates.filter(t=>!wallBySlug.has(String(t.slug)));
  if(list.length)setGallery(list.map(catalogItem));
 }catch{/* keep the 16 wall projects as the fallback list */}
}
categories.forEach(([key,label])=>{
 const b=document.createElement('button');
 b.type='button';
 b.dataset.category=key;
 b.textContent=label;
 b.setAttribute('aria-pressed',key==='all');
 b.onclick=()=>applyFilter(key);
 filterBox.append(b);
});
setGallery(projects.map(wallItem));
loadCatalog();
function show(idOrItem,fromWall=false){
 if(!dialog.open)list=fromWall?projects:selection;
 const id=typeof idOrItem==='object'?idOrItem.id:idOrItem;
 const item=list.find(p=>p.id===id);
 if(!item)return;
 active=list.indexOf(item);
 const largeSrc=item.large||(item.img&&item.img.src)||item.thumb;
 const fallback=item.fallback||'';
 let triedFallback=false;
 large.onerror=()=>{
  if(!triedFallback&&fallback&&largeSrc!==fallback){triedFallback=true;large.src=fallback;}
  else large.onerror=null;
 };
 large.classList.remove('zoom');
 large.src=largeSrc;
 large.alt='معاينة مشروع '+item.name;
 $('#project-name').textContent=item.name;
 $('#kind').textContent=item.kind;
 $('#counter').textContent=(active+1)+' / '+list.length;
 if(!dialog.open)dialog.showModal();
}
function step(delta){
 const next=list[(active+delta+list.length)%list.length];
 if(next)show(next.id);
}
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
