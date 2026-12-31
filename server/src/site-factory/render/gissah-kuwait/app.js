'use strict';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hero = $('.hero'), dialog = $('dialog'), panel = $('#panel');
const catalog = [
  {
    id:'imperial', still:'blue', tint:'#adceda', name:['إمبريال فالي','Imperial Valley'],
    line:['انتعاش البرغموت يلتقي بدفء العود والجلد.','Bright bergamot meets the warmth of oud and leather.'],
    desc:['برغموت، عود، جلد','Bergamot, oud, leather'],
    notes:[
      ['دافانا، برغموت إيطالي، فلفل وردي','Davana, Italian bergamot, pink pepper'],
      ['عنبر أبيض، إكليل الجبل الأفريقي، عود','White amber, African rosemary, oud'],
      ['مسك، جلد، نجيل الهند الهايتي','Musk, leather, Haitian vetiver']
    ],
    xy:[[23,22],[44,48],[69,78]]
  },
  {
    id:'hudson', still:'gold', tint:'#efcf9b', name:['هدسون فالي','Hudson Valley'],
    line:['ورد وياسمين على قاعدة من العنبر وخشب الأرز.','Rose and jasmine settle into amber and cedarwood.'],
    desc:['ورد، ياسمين، عنبر','Rose, jasmine, amber'],
    notes:[
      ['عنب أسود، برغموت، ورد','Black grapes, bergamot, rose'],
      ['خشب الغاياك، ياسمين، باتشولي','Guaiac wood, jasmine, patchouli'],
      ['عنبر، خشب الأرز، مسك','Amber, cedarwood, musk']
    ],
    xy:[[23,20],[47,41],[70,75]]
  },
  {
    id:'luna', still:'red', tint:'#e6b4ab', name:['لا لونا','La Luna'],
    line:['خيوط البخور تمرّ بين حلاوة التوت ودفء الصندل.','Incense winds through ripe berries and warm sandalwood.'],
    desc:['بخور، توت، صندل','Incense, berries, sandalwood'],
    notes:[
      ['بخور، توت، مشمش','Incense, berries, apricot'],
      ['غزل البنات، خشب الصندل، خشب الغاياك','Cotton candy, sandalwood, guaiac wood'],
      ['باتشولي، حبوب التونكا، عنبر','Patchouli, tonka bean, amber']
    ],
    xy:[[22,19],[46,44],[66,74]]
  }
];

const labels = {
  spray:['جرّب الرشّة','Spray'],roll:['مرّر للاكتشاف','Scroll to explore'],
  title:['AOS Tech Store | مجموعة فالي','AOS Tech Store | Valley Collection'],
  nav:['التنقّل','Navigation'],menu:['القائمة','Menu'],close:['إغلاق','Close'],
  collection:['مجموعة فالي','Valley Collection'],match:['اختر عطرك','Find your scent'],
  story:['قصّتنا','Our story'],saved:['المفضّلة','Favourites'],search:['البحث','Search'],
  save:['أضف للمفضّلة','Save to favourites'],remove:['أزل من المفضّلة','Remove from favourites'],
  added:['أُضيف إلى المفضّلة','Saved to favourites'],removed:['أُزيل من المفضّلة','Removed from favourites'],
  discover:['اكتشف العطر','Discover the scent'],valley:['عطور فالي','Valley fragrances'],
  switch:['اختر مشهد العطر','Select a fragrance scene'],explore:['استكشف المكوّنات','Explore the notes'],
  play:['تشغيل الصوت','Enable sound'],mute:['كتم الصوت','Mute sound'],noAudio:['تعذّر تشغيل الصوت','Sound unavailable'],
  layers:['طبقات العطر','Scent notes'],shop:['تسوّق من AOS Tech Store','Shop at AOS Tech Store'],price:['٢٣ د.ك · ٢٠٠ مل','KWD 23 · 200 ml'],
  question:['أيّ عطر يشبهك؟','Which scent feels like you?'],
  quizLead:['اختر نفحاتك المفضّلة، وسنرشّح لك عطرًا من مجموعة فالي.','Pick your favourite notes to find a match from the Valley Collection.'],
  begin:['ابدأ الاختبار','Take the quiz'],locations:['فيسبوك','Facebook'],store:['AOS Tech Store','AOS Tech Store'],
  disclaimer:['تصوّر تصميمي مستقل من AOS Tech Store','An independent concept by AOS Tech Store'],
  searchPrompt:['اسم العطر أو أحد مكوّناته','Fragrance or ingredient'],
  noResult:['ما لقينا عطر بهالاسم أو المكوّن. جرّب «عود» أو «ورد».','No match. Try “oud” or “rose”.'],
  empty:['ما اخترت عطرك المفضّل بعد. اضغط على القلب بجانب أي عطر لحفظه هنا.','Tap the heart next to a fragrance to save it here.'],
  house:['عن AOS Tech Store','About AOS Tech Store'],
  history:['في AOS Tech Store، لكل عطر حكاية. في مجموعة فالي، قد تبدأ الحكاية بقشرة برغموت، أو بتلة ورد، أو بخور يتصاعد في المساء، لتعيدك رائحة مألوفة إلى مكان أو شخص.','At AOS Tech Store, every fragrance tells a story. In the Valley Collection, that story might begin with a twist of bergamot, a rose petal or incense on the evening air — a familiar scent that can bring back a place or a person in an instant.'],
  about:['تواصل معنا','Contact us'],back:['السابق','Back'],retry:['أعد الاختبار','Take it again'],
  recommendation:['اختيارنا لك','Your match'],show:['شاهد العطر','View fragrance'],browse:['تصفّح المجموعة','Browse collection']
};
const layerNames = [['مقدّمة العطر','Top notes'],['قلب العطر','Heart notes'],['قاعدة العطر','Base notes']];
const quiz = [
  [['أيّ بداية تفضّل؟','How should it open?'],['حمضيات وفلفل وردي','Citrus and pink pepper'],['ورد وعنب أسود','Rose and black grapes'],['توت وبخور','Berries and incense']],
  [['أيّ نفحة تفضّل في قلب العطر؟','Which heart note draws you in?'],['عود وإكليل الجبل','Oud and rosemary'],['ياسمين وباتشولي','Jasmine and patchouli'],['صندل ولمسة سكّر','Sandalwood and a touch of sugar']],
  [['أيّ أثر تحب يبقى؟','What should linger?'],['جلد ومسك','Leather and musk'],['عنبر وخشب الأرز','Amber and cedarwood'],['تونكا وباتشولي','Tonka and patchouli']]
];
let lang = 0, index = 0, activeLayer = 0, view = '', answers = [], toastTimer;
let favourites = new Set();
try {
  favourites = new Set(JSON.parse(localStorage.getItem('aos-valley') || '[]').filter(i => catalog[i]));
} catch {}
const t = key => labels[key][lang];
const img = p => 'assets/' + p.id + '.webp';
const fav = i => '<button class="icon-btn favorite" data-save="'+i+'"><svg><use href="#heart"/></svg></button>';
function toast(message) {
  $('.toast').textContent = message;
  $('.toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('.toast').classList.remove('on'), 2000);
}

function refreshHearts() {
  $$('[data-save]').forEach(button => {
    const id = Number(button.dataset.save);
    const on = favourites.has(id);
    button.setAttribute('aria-pressed', on);
    button.setAttribute('aria-label', t(on ? 'remove' : 'save') + ' · ' + catalog[id].name[lang]);
  });
  $('#count').textContent = favourites.size;
  $('#count').hidden = !favourites.size;
}
function save(i) {
  if (favourites.has(i)) favourites.delete(i);
  else favourites.add(i);
  try { localStorage.setItem('aos-valley',JSON.stringify([...favourites])); } catch {}
  if (!dialog.open) toast(t(favourites.has(i) ? 'added' : 'removed'));
  if (dialog.open && view === 'saved') {
    showResults();
    ($('#results button') || $('.dismiss')).focus();
  }
  refreshHearts();
}


const mini = i => '<span aria-hidden="true" class="mini" data-bottle="'+i+'"><span class="glass"></span></span>';
const ingredient = (row,col) => '<span class="ingredient" aria-hidden="true" style="--x:'+col*50+'%;--y:'+row*50+'%"></span>';
const essences = [['Bergamot','Oud','Vetiver'],['Grapes','Jasmine','Amber'],['Berries','Sandalwood','Patchouli']];
const screenEl = $('.screen');
const rig = $('.carrier'), actor = $('.actor'), spray = $('#spray'), scenery = $('.scenery');
const clamp = gsap.utils.clamp(0,1);
const narrow = matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px) and (orientation:portrait)');
let width, height, travel, scrollTarget = 0, progress = 0, moving = false, lastLayer, isHome = true;
let reveal, burst, ticker, timer, intro;
const flask = i => '<div class="flask" data-bottle="'+i+'"><div class="nozzle"></div><div class="phial"><div class="glass"></div></div><div class="lid"><div class="glass"></div></div></div>';

function fitWords() {
  $$('.line').forEach(line => {
    const box = line.parentElement;
    const sx = Math.min(1.65,box.offsetWidth / line.offsetWidth);
    const sy = narrow.matches ? 1.7 : Math.min(1.53,1.27 * height / (width * .55));
    gsap.set(line,{scaleX:sx, scaleY:sy});
  });
}
function composeTitle(i) {
  const split = [['IMPERIAL','VALLEY'],['HUDSON','VALLEY'],['LA','LUNA']][i];
  $$('.word').forEach((box,n) => {
    box.innerHTML = '<div class="line">'+[...split[n]].map(char=>'<i>'+char+'</i>').join('')+'</div>';
  });
  fitWords();
}

function pulse() {
  if (burst?.isActive() || !isHome) return;
  intro?.progress(1);
  reveal?.progress(1);
  rig.classList.add('active');
  const lid = $('.actor .lid'), pump = $('.actor .nozzle');
  if (!lid) return;
  if (reduced.matches) {
    lid.hidden = !lid.hidden;
    spray.setAttribute('aria-pressed',lid.hidden);
    return;
  }
  spray.setAttribute('aria-pressed','true');
  burst = gsap.timeline({onComplete:()=>{spray.setAttribute('aria-pressed','false');rig.classList.remove('active')}})
    .to('.press',{autoAlpha:0,duration:.16},0)
    .to(lid,{xPercent:-58,yPercent:-8,rotation:-26,duration:.5,ease:'power3.out'},0)
    .to(lid,{xPercent:-98,yPercent:0,rotation:-38,duration:1.12,ease:'sine.inOut'},.48)
    .to(pump,{yPercent:19,duration:.11,repeat:1,yoyo:true},.44)
    .call(()=>{
      const r = pump.getBoundingClientRect();
      window.puff(r.x+r.width*.79,r.y+r.height*.39,index);
    },[],.5)
    .to(lid,{xPercent:0,yPercent:-12,rotation:0,duration:.6,ease:'power3.inOut'},1.64)
    .to(lid,{yPercent:0,duration:.3,ease:'back.out(1.9)'},2.24)
    .to('.press',{autoAlpha:1,duration:.36},2.4);
}
function stopPulse() {
  burst?.kill();
  rig.classList.remove('active');
  spray.setAttribute('aria-pressed','false');
  gsap.set('.press',{clearProps:'visibility,opacity'});
  if ($('.actor .lid')) {
    $('.actor .lid').hidden = false;
    gsap.set('.actor .lid,.actor .nozzle',{clearProps:'transform'});
  }
}

function updateLayer(number, force=false) {
  if (activeLayer===number && !force) return;
  activeLayer=number;
  $$('.layer button').forEach((button,i) => {
    button.setAttribute('aria-expanded',i === number);
    $('#note'+i).setAttribute('aria-hidden',i !== number);
    $('#pin'+i).setAttribute('aria-pressed',i === number);
  });
  $('.giant').textContent = essences[index][number];
  if(!reduced.matches && !force) {
    gsap.fromTo('.giant',{xPercent:-9,opacity:0},{xPercent:0,opacity:.085,duration:.65,ease:'power3.out',overwrite:true});
  }
}
function setProduct(number, animate = true) {
  const old = index;
  index = (number + 3) % 3;
  const sign = index === (old+1)%3 ? 1 : -1;
  const product = catalog[index];
  const motion = animate && !reduced.matches && old !== index;
  reveal?.progress(1).kill();
  intro?.progress(1).kill();
  stopPulse();
  document.body.dataset.perfume = index;
  $('.hero .favorite').dataset.save = index;
  $('#counter').textContent = '0'+(index+1);
  $('.page-line').style.setProperty('--shift',index*100+'%');
  $$('[data-slide]').forEach((btn,i) => {
    btn.setAttribute('aria-pressed',i === index);
    btn.setAttribute('aria-label',catalog[i].name[lang]);
    btn.title = catalog[i].name[lang];
  });
  $('h1').textContent = $('#currentName').textContent = product.name[lang];
  $('#tagline').textContent = product.line[lang];
  composeTitle(index);
  const prev = actor.firstElementChild;
  actor.insertAdjacentHTML('beforeend',flask(index));
  const next = actor.lastElementChild;
  const landscapes=$$('.landscape');
  landscapes.forEach((img,i)=>img.classList.toggle('current',i===index));
  if(motion) {
    const incoming = landscapes[index], outgoing = landscapes[old];
    const edge = sign > 0 ? 100 : 0;
    reveal = gsap.timeline({defaults:{ease:'power3.inOut'},onComplete:()=>{
      prev.remove();
      gsap.set(landscapes,{clearProps:'transform,clipPath,opacity,zIndex'});
    }});
    reveal.set(outgoing,{opacity:1,zIndex:1},0)
      .set(incoming,{zIndex:2},0)
      .fromTo(incoming,{clipPath:'circle(0% at '+edge+'% 78%)',scale:1.18},
        {clipPath:'circle(150% at '+edge+'% 78%)',scale:1,duration:1.2},0)
      .to(outgoing,{scale:1.1,duration:.9},0)
      .to(prev,{xPercent:-180*sign,yPercent:18,rotation:-36*sign,scale:.54,opacity:0,duration:.57},0)
      .fromTo(next,{xPercent:157*sign,yPercent:-28,scale:.72,rotation:37*sign,opacity:0},
        {xPercent:0,yPercent:0,scale:1,rotation:0,opacity:1,duration:.88,ease:'power3.out'},.28)
      .fromTo('.line i',{yPercent:72*sign,rotation:6*sign,opacity:0},
        {yPercent:0,rotation:0,opacity:1,duration:.7,ease:'power3.out',stagger:{amount:.38,from:sign===1?'end':'start'}},.17)
      .fromTo('.changing',{y:24,opacity:0},{y:0,opacity:1,duration:.63,ease:'power3.out'},.36);
  } else prev?.remove();
  $('#shop').href = 'https://aos-tech.store';
  $('#material').src='assets/'+product.still+'-scene.webp';
  $('#layersList').innerHTML=product.notes.map((note,i) =>
    '<div class="layer"><button data-layer="'+i+'" aria-controls="note'+i+'">'+layerNames[i][lang]+'</button>'+
    '<div id="note'+i+'"><p>'+note[lang]+'</p></div></div>').join('');
  $('#spots').innerHTML=product.notes.map((_,i)=>
    '<button class="spot" id="pin'+i+'" data-layer="'+i+'" aria-label="'+layerNames[i][lang]+'" aria-controls="note'+i+'">'+ingredient(index,i)+'</button>').join('');
  updateLayer(activeLayer,true);
  refreshHearts();
  window.atmosphere.select(index);
  if(width) draw(progress);
}

function translate() {
  const code = lang ? 'en':'ar';
  document.documentElement.lang = code;
  document.documentElement.dir = lang ? 'ltr':'rtl';
  document.title = t('title');
  $$('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $$('[data-label]').forEach(el => el.setAttribute('aria-label',t(el.dataset.label)));
  $$('[data-lang]').forEach(el => {
    el.lang = lang ? 'ar':'en';
    el.textContent = lang ? 'عربي':'EN';
    el.setAttribute('aria-label',lang ? 'العربية':'English');
  });
  $('#soundText').textContent = t($('#sound').getAttribute('aria-pressed') === 'true' ? 'mute':'play');
  $('[data-t="locations"]').href = 'https://www.facebook.com/share/1BTrNWjYPx/';
  $('[data-t="store"]').href = 'https://aos-tech.store';

  $('.products').innerHTML = catalog.map((p,i) =>
    '<article class="product"><div class="portal"><img alt="" loading="lazy" src="assets/'+p.id+'-scene.webp"></div><button data-choose="'+i+'" class="choose">'+
    '<h3>'+p.name[lang]+'</h3><span class="desc">'+p.desc[lang]+'</span><span class="action"><span><span class="cta">'+t('show')+'</span></span></span></button>'+fav(i)+'</article>').join('');
  setProduct(index,false);
  renderQuiz(false);
}

function normalize(str) {
  return str.toLowerCase().normalize('NFKD').replace(/[\u0640\u064b-\u065f\s-]/g,'').replace(/ى/g,'ي');
}
function showResults(query = '') {
  const keys = normalize(query);
  const results = catalog.map((p,i) => {
    if (view === 'saved' && !favourites.has(i)) return '';
    if (keys && ![...p.name,...p.notes.flat(),...p.desc].some(text => normalize(text).includes(keys))) return '';
    return '<div class="row"><button class="row-link" data-choose="'+i+'"><img src="'+img(p)+'" alt=""><span><strong>'+
      p.name[lang]+'</strong><small>'+p.desc[lang]+'</small></span></button>'+fav(i)+'</div>';
  }).join('');
  $('#results').innerHTML = results || (view === 'saved' ?
    '<p>'+t('empty')+'</p><a class="cta" href="#collection" data-close>'+t('browse')+'</a>' :
    '<p>'+t('noResult')+'</p>');
  refreshHearts();
}

const title = str => '<h2 id="panelTitle" tabindex="-1">'+str+'</h2>';
function renderQuiz(animate=true) {
  const step = answers.length;
  const box = $('#quiz');
  $('#marks').innerHTML = quiz.map((_,i)=>'<i class="'+(i<=step?'done':'')+'"></i>').join('');
  const heading = str => '<h2 id="quizTitle" tabindex="-1">'+str+'</h2>';
  if(step===3) {
    const winner = answers.find(i=>answers.filter(n=>n===i).length>1) ?? answers[2];
    const p = catalog[winner];
    box.innerHTML = '<div class="match">'+mini(winner)+heading(t('recommendation')+' · '+p.name[lang])+
      '<p>'+p.line[lang]+'</p><button data-choose="'+winner+'" class="cta">'+t('show')+'</button>'+
      '<button class="text-link" data-retry>'+t('retry')+'</button></div>';
  } else {
    const [question,...options] = quiz[step];
    box.innerHTML=heading(question[lang])+'<div class="choices">'+options.map((o,i)=>
      '<button class="option" data-answer="'+i+'"><span class="dish">'+ingredient(i,step)+'</span><span>'+o[lang]+'</span></button>'
    ).join('')+'</div>'+(step?'<button class="text-link" data-back>'+t('back')+'</button>':'');
  }
  if(animate){
    $('#quizTitle').focus({preventScroll:true});
    if(!reduced.matches) gsap.from('#quizTitle,.option,.match .mini',{opacity:0,y:30,rotation:2,duration:.65,ease:'power3.out',stagger:.07});
  }
}
function openPanel(name) {
  view = name;
  if (name === 'story') {
    panel.innerHTML = '<svg class="mark"><use href="#flower"/></svg>'+title(t('house'))+'<p>'+t('history')+
      '</p><a class="cta" rel="noopener" target="_blank" href="https://wa.me/213674113290">'+t('about')+'</a>';
  } else if (name === 'menu') {

    panel.innerHTML = title(t('menu'))+['layers','collection','match'].map((label,i)=>
      '<a class="menu-link" href="#'+['notes','collection','finder'][i]+'" data-close>'+t(label)+'</a>').join('')+
      ['search','saved','story'].map(v=>'<button class="menu-link" data-open="'+v+'">'+t(v)+'</button>').join('');
  } else {
    panel.innerHTML = title(t(name)) + (name === 'search' ? '<input id="query" type="search" autocomplete="off" aria-label="'+t('searchPrompt')+'" placeholder="'+t('searchPrompt')+'">' : '')+
      '<div id="results" aria-live="polite"></div>';
    showResults();
    if (name === 'search') $('#query').addEventListener('input',e => showResults(e.target.value));
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  ($('#query') || $('#panelTitle')).focus({preventScroll:true});
}


function goLayer(i) {
  const offset = [.463,.707,.964][i];
  window.scrollTo({top:Math.round(offset*travel),behavior:reduced.matches?'instant':'smooth'});
}

function enterWorld(i) {
  if(dialog.open) dialog.close();
  const swap = ()=>{
    setProduct(i,false);
    window.scrollTo({top:0,behavior:'instant'});
    scrollTarget = progress = 0;
    draw(0);
    $('.hero .cta').focus({preventScroll:true});
  };
  if(reduced.matches || scrollY < height*.1) {
    if(scrollY < height*.1) setProduct(i); else swap();
    return;
  }
  gsap.timeline({defaults:{ease:'power3.inOut'}})
    .set('.curtain',{visibility:'visible',backgroundColor:['#041822','#281607','#260d11'][i]})
    .fromTo('.curtain',{yPercent:102},{yPercent:0,duration:.6})
    .call(swap)
    .to('.curtain',{yPercent:-102,duration:.78},'+=.08')
    .set('.curtain',{visibility:'hidden'})
    .fromTo('.actor',{rotation:-22,scale:.5},{rotation:0,scale:1,duration:.96,ease:'power3.out'},.85)
    .fromTo('.line i',{yPercent:45,opacity:0},{yPercent:0,opacity:1,duration:.65,stagger:.027,ease:'power3.out'},.85);
}
document.addEventListener('click',event=>{
  const button = event.target.closest('button,a');
  if (!button) return;
  const data = button.dataset;
  if ('close' in data) dialog.close();
  if (button.getAttribute('href')==='#notes') { event.preventDefault(); goLayer(0); }
  else if ('lang' in data) {
    lang=1-lang;
    translate();
    measure();
  } else if ('open' in data) openPanel(data.open);
  else if ('save' in data) save(+data.save);
  else if ('layer' in data) goLayer(+data.layer);
  else if ('choose' in data) enterWorld(+data.choose);
  else if ('slide' in data && index !== +data.slide) setProduct(+data.slide);
  else if ('answer' in data || 'back' in data || 'retry' in data) {
    if ('retry' in data) answers=[];
    else if ('back' in data) answers.pop();
    else answers.push(+data.answer);
    renderQuiz();
  }
});
dialog.addEventListener('click',event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
});
$('#sound').addEventListener('click',async function() {
  const requested = this.getAttribute('aria-pressed') !== 'true';
  const on = await window.atmosphere.toggle(index);
  this.setAttribute('aria-pressed',on);
  $('#soundText').textContent = t(on?'mute':'play');
  if (requested && !on) toast(t('noAudio'));
});


let drag, ignoreClick = false;
screenEl.addEventListener('pointerdown',e=>{
  if(!isHome || !e.isPrimary || e.button!==0 || (e.target.closest('button,a') && !spray.contains(e.target))) return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};
  ignoreClick=false;
  if(!spray.contains(e.target)) screenEl.setPointerCapture(e.pointerId);
});
const tiltX=gsap.quickTo('.tilt','x',{duration:.75,ease:'power3.out'});
const tiltY=gsap.quickTo('.tilt','y',{duration:.75,ease:'power3.out'});
const roll=gsap.quickTo('.tilt','rotation',{duration:.8,ease:'power3.out'});
const sky=gsap.quickTo(scenery,'x',{duration:1,ease:'power2.out'});
const typeX=gsap.quickTo('.letters','x',{duration:1.1,ease:'power2.out'});
function resetPointer() {
  roll(0); tiltX(0); tiltY(0); sky(0); typeX(0);
}
screenEl.addEventListener('pointermove',e=>{
  if (reduced.matches || !isHome) return;
  if (drag && drag.id===e.pointerId) {
    const n = Math.tanh((e.clientX-drag.x)/230);
    gsap.set(actor,{x:n*width*.12,rotation:n*17});
    typeX(-n*width*.05);
    return;
  }
  if(e.pointerType==='mouse') {
    const n = e.clientX/width-.5;
    tiltX(n*width*.055); tiltY((e.clientY/height-.5)*22);
    roll(n*14); sky(-n*width*.029); typeX(-n*width*.047);
  }
},{passive:true});
function drop() {
  drag=null;
  gsap.to(actor,{x:0,rotation:0,duration:.65,ease:'power3.out',overwrite:'auto'});
  resetPointer();
}
screenEl.addEventListener('pointerup',e=>{
  if(!drag || drag.id!==e.pointerId) return;
  const x=e.clientX-drag.x, y=e.clientY-drag.y;
  ignoreClick=Math.abs(x)>16 || Math.abs(y)>16;
  if(Math.abs(x)>36 && Math.abs(x)>Math.abs(y)*1.3) setProduct(index+(x<0?1:-1));
  drop();
});
screenEl.addEventListener('pointercancel',drop);
screenEl.addEventListener('pointerleave',()=>{if(!drag)resetPointer()});
spray.addEventListener('click',e=>{if (!ignoreClick || e.detail===0) pulse()});
document.addEventListener('keydown',e=>{
  if(dialog.open || !isHome || e.altKey || e.metaKey || e.ctrlKey) return;
  if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
  e.preventDefault();
  setProduct(index + (e.key==='ArrowRight'?1:-1));
  if(e.target.closest('[data-slide]')) $$('[data-slide]')[index].focus();
});

// One scroll coordinate controls the landscape exit, the bottle and the three notes.
const glide = gsap.parseEase('power2.inOut');
const leftWord = $('.word.left'), rightWord = $('.word.right'), notes = $('#notes');
const collection = $('#collection');
const world=$('.world'), titleCopy=$('.hero-copy'), picker=$('.picker'), scrollCue=$('.scroll');
const shadow=$('.shadow'), waves=$('.waves'), press=$('.press'), noteCopy=$('.note-copy');
const guide=$('.guide'), material=$('#material'), progressBar=$('.progress');
const spots=$('#spots').children;
const rosette = $('.rosette');
let portrait, orbitR, collectionY, panelH, finderY;
function measure(){
  width = screenEl.clientWidth;
  height = screenEl.clientHeight;
  travel = Math.max(1,$('#home').offsetHeight - height);
  portrait = narrow.matches;
  orbitR = $('.orbit').offsetWidth / 2;
  collectionY = collection.offsetTop;
  panelH = $('.products').offsetHeight;
  finderY = $('#finder').offsetTop;
  fitWords();
  scrollTarget=progress=clamp(scrollY/travel);
  draw(progress);
  below();
}
function draw(p) {
  const linear=clamp(p/.416);
  const ease=reduced.matches ? +(linear>.5) : glide(linear);
  screenEl.classList.toggle('detail',ease===1);
  screenEl.classList.toggle('cover',ease===0);
  const homeNow = linear < .5;
  if (isHome!==homeNow) {
    isHome=homeNow;
    hero.inert=!isHome;
    notes.inert=isHome;
    spray.disabled=!isHome;
    spray.style.pointerEvents=isHome?'auto':'none';
    if(!isHome){stopPulse();resetPointer()}
  }
  const middle = portrait ? -.087 : .015;
  const segment=clamp((p-.465)/.485)*2;
  const step = Math.round(segment);
  const position = reduced.matches?step : Math.floor(segment) + glide(segment%1);
  const entry = reduced.matches?ease:clamp(linear*1.25-.25);
  const turn = position*120;
  const flying = reduced.matches ? 0 : Math.sin(linear*Math.PI);
  const rollAngle = [-14,11,-8][step];
  const angle = reduced.matches ? rollAngle : -14 + 22*Math.sin(position*Math.PI/2)+3*position;
  const targetScale = portrait ? .7 : .96;
  rig.style.transform='translate3d('+(-.22*width*ease*(portrait?0:1))+'px,'+
    ((middle*ease-.052*flying)*height)+'px,0) rotate('+(angle*ease-19*flying)+'deg) scale('+
    (1 + ease*(targetScale-1)+flying*.2)+')';
  hero.style.transform='translate3d(0,'+(-100*ease)+'%,0)';
  world.style.transform='translate3d(0,'+(62*ease)+'%,0) scale('+(1+ease*.16)+')';
  const peel = reduced.matches?ease:linear;
  leftWord.style.transform='translate3d('+(-104*peel)+'%,0,0)';
  rightWord.style.transform='translate3d('+(104*peel)+'%,0,0)';
  titleCopy.style.opacity=picker.style.opacity=scrollCue.style.opacity=1-clamp(ease*2.1);
  shadow.style.opacity=1-clamp(peel*3.2);
  waves.style.opacity=index===1?0:1-clamp(peel*3.2);
  press.style.opacity=1-clamp(peel*4);
  titleCopy.style.transform='translate3d(0,'+(peel*88)+'%,0)';
  picker.style.transform='translate3d(0,'+(peel*60)+'%,0)';
  noteCopy.style.translate='0 '+((1-ease)*14)+'%';
  noteCopy.style.opacity=clamp((ease-.13)*1.55);
  guide.style.transform='scale('+(.2+.8*entry)+') rotate('+turn+'deg)';
  material.style.transform='scale(1.4) translateY('+((1-position)*12)+'%)';
  progressBar.style.transform='scaleX('+p+')';
  for(let n=0;n<3;n++){
    const a=((n*120)-turn+172+(1-entry)*72)*Math.PI/180;
    const dist=orbitR*(.28+.72*entry);
    spots[n].style.transform='translate3d('+(dist*Math.cos(a))+'px,'+(dist*Math.sin(a))+'px,0) rotate('+
      ((1-entry)*135-(position-n)*12)+'deg) scale('+entry+')';
  }
  updateLayer(step);
}
function below() {
  screenEl.classList.toggle('rest',scrollY>collectionY);
  if(reduced.matches) return;
  const top=collectionY-scrollY;
  if(top<height+50 && top>-panelH-height*.2) {
    const revealAt=clamp((height-top)/height);
    $('.ticker').style.setProperty('--offset',(-.33*width*revealAt)+'px');
    $$('.portal').forEach((item,i)=>{
      const amt=clamp(revealAt*1.7-i*.16);
      item.style.transform='translateY('+(-18*(1-amt))+'%) scale('+(1+.18*(1-amt))+')';
      item.parentElement.style.transform='translateY('+((1-amt)*(i+1)*7)+'%)';
    });
  }
  if(finderY < scrollY+height) {
    const q=clamp((scrollY+height-finderY)/height);
    rosette.style.transform='rotate('+(q*72)+'deg)';
    $('.test').style.transform='translateY('+((1-q)*13)+'%)';
  }
}
// If frames repeatedly miss their budget, drop secondary effects and keep the bottle
// tied directly to scrolling. Exclude the first tick after a pause.
let slowFrames=0, light=false, firstFrame;
function settle() {
  const delta=scrollTarget-progress;
  if(!firstFrame && !light && !document.hidden && !reduced.matches){
    slowFrames=Math.max(0,slowFrames+(gsap.ticker.deltaRatio(60)>2.45?2:-1));
    if(slowFrames>=8){
      light=true;
      screenEl.classList.add('light-motion');
    }
  }
  firstFrame=false;
  if (Math.abs(delta)<.00055 || reduced.matches || light) {
    progress=scrollTarget;
    gsap.ticker.remove(settle);
    moving=false;
  } else progress+=delta*(1-Math.pow(.77,Math.min(3,gsap.ticker.deltaRatio(60))));
  draw(progress);
}
function scrollPage(){
  scrollTarget=clamp(scrollY/travel);
  if(!moving && progress!==scrollTarget) {
    moving=true;
    firstFrame=true;
    gsap.ticker.add(settle);
  }
  below();
}
window.addEventListener('scroll',scrollPage,{passive:true});
window.addEventListener('resize',()=>{
  clearTimeout(timer);
  timer=setTimeout(measure,80);
});
reduced.addEventListener('change',measure);
document.fonts.ready.then(measure);
$('.selectors').innerHTML = catalog.map((p,i)=>'<button data-slide="'+i+'">'+mini(i)+'</button>').join('');
rosette.innerHTML = Array.from({length:17},(_,i) =>
  '<svg style="--angle:'+i*5+'deg;--scale:'+(1-i*.04)+'"><use href="#flower"/></svg>').join('');
const ornament='<svg><use href="#flower"/></svg>';
$('.ticker').innerHTML = ('<span class="ribbon">Valley Collection '+ornament+'<b lang="ar">مجموعة فالي</b>'+ornament+'</span>').repeat(5);
translate();
measure();
if(!reduced.matches && scrollY===0){
  rig.classList.add('active');
  intro=gsap.timeline({defaults:{ease:'power3.out'},onComplete:()=>rig.classList.remove('active')})
    .from(scenery,{scale:1.22,duration:2.25},0)
    .from('.line i',{opacity:0,yPercent:55,rotation:9,duration:.91,stagger:{each:.045,from:'center'}},.08)
    .from('.flask',{yPercent:56,scale:.44,rotation:-26,opacity:0,duration:1.25},.12)
    .from('.lid',{xPercent:30,yPercent:-25,rotation:22,duration:.83,ease:'power3.inOut'},.44)
    .from('.changing,.actions,.selectors button,.page-line,.scroll,.press',{opacity:0,y:21,duration:.68,stagger:.065,clearProps:'opacity,transform'},.8);
}
