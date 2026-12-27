(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const icon = key => `<svg aria-hidden="true"><use href="#${key}"/></svg>`;
  const asset = key => `assets/${key}.webp`;
  const money = value => `<bdi>${value} د.أ</bdi>`;
  const groups = { shoes: 'الأحذية', gear: 'الملابس', extras: 'الإكسسوارات' };
  const sizes = { shoes: [39,40,41,42,43,44,45], gear: ['S','M','L','XL','XXL'] };
  const products = [
    {id:'pace', title:'AOS Tech Store R1', kind:'حذاء سباق', price:119, group:'shoes', style:'speed',
      detail:'للسباق وتمارين السرعة. نسيج مفتوح للتهوية ونعل مقوّس يسهّل الانتقال من الكعب لمقدمة القدم.',
      colors:[['أبيض وبرتقالي','#fff','pace'],['كحلي وبرتقالي','#13213c','night']]},
    {id:'shell', title:'جاكيت ريح', kind:'جاكيت جري خفيف', price:69, group:'gear', style:'clothing',
      detail:'طبقة خفيفة لجَرْية الفجر. بقبعة مدمجة وجيبين بسحّاب للمفاتيح والهاتف.', colors:[['حجري وكحلي','#bfc3cb','shell']]},
    {id:'daily', title:'AOS Tech Store مدى', kind:'حذاء تدريب يومي', price:89, group:'shoes',
      detail:'لطلعات المدينة والمسافات الطويلة. نعل مرن يخفف وقع الخطوات على الإسفلت.', colors:[['فضّي وأزرق','#c1c9d9','daily']]},
    {id:'shade', title:'نظّارة وهج', kind:'نظّارة جري', price:39, group:'extras', style:'accessory',
      detail:'عدسة عريضة تحيط بالعينين وإطار خفيف يثبت خلف الأذن أثناء الجري.', colors:[['برتقالي عاكس','#ff601e','shade']]},
    {id:'singlet', title:'قميص نَفَس', kind:'قميص جري بلا أكمام', price:29, group:'gear', style:'clothing',
      detail:'قميص شبكي بلا أكمام، بقصّة واسعة عند الكتفين لحرية الحركة في التمرين.', colors:[['كحلي','#13213c','singlet']]},
    {id:'trail', title:'AOS Tech Store صخر', kind:'حذاء للمسارات الجبلية', price:109, group:'shoes',
      detail:'للمسارات الترابية والحصوية. نعل عميق النقشة ومقدّمة مدعّمة على الدروب الوعرة.', colors:[['رملي','#cbb29a','trail']]},
    {id:'shorts', title:'شورت خُطوة', kind:'شورت تدريب', price:32, group:'gear', style:'clothing',
      detail:'قصّة تنتهي فوق الركبة مع فتحات جانبية وحزام خصر مرن لخطوات أطول.', colors:[['كحلي داكن','#191d25','shorts']]},
    {id:'cap', title:'قبعة ظِلّ', kind:'قبعة جري', price:19, group:'extras', style:'accessory cap',
      detail:'قبعة خفيفة بحواف منحنية وفتحات تهوية جانبية. اضبط محيطها من الخلف.', colors:[['كحلي','#13213c','cap']]}
  ];
  const find = id => products.find(item => item.id === id);
  const panel = $('.side-panel');
  const modal = $('.product-modal');
  const favoritesKey = 'sabq.favorites.v1';
  let saved = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(favoritesKey));
    if (Array.isArray(stored)) saved = new Set(stored.filter(find));
  } catch { /* Favorites remain available in memory. */ }

  function refreshSaved() {
    $('#saved-indicator').hidden = !saved.size;
    $$('[data-save]').forEach(btn => {
      const selected = saved.has(btn.dataset.save);
      btn.setAttribute('aria-pressed', selected);
      btn.setAttribute('aria-label', (selected ? 'إزالة من المفضلة، ' : 'حفظ في المفضلة، ') + find(btn.dataset.save).title);
    });
  }
  function refreshBag() {
    const total = window.bag.count();
    $('#count').textContent = total > 99 ? '+99' : total;
    $('.utilities [data-open=cart]').setAttribute('aria-label', 'سلة التسوق، ' + total);
  }
  const saveButton = id => `<button class="circle" data-save="${id}">${icon('heart')}</button>`;
  function filterGroup(group) {
    $$('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.filter === group));
    const cards = products.filter(p => group === 'all' || p.group === group);
    $('#catalog').innerHTML = cards.map(p => `
      <article class="card">
        <button class="card-main" data-product="${p.id}" aria-label="عرض ${p.title}، ${p.price} دينار">
          <span class="card-photo">
            <img class="${p.style || ''}" loading="lazy" src="${asset(p.id)}" alt="${p.title}">
            <span class="quick-plus">${icon('plus')}</span>
          </span>
          <span class="card-caption"><span>${p.title}</span>${money(p.price)}</span>
          <small>${p.kind}</small>
        </button>
        ${saveButton(p.id)}
      </article>`).join('');
    refreshSaved();
  }

  // Shared controls for the inline feature and quick shop.
  function purchase(p, color = 0) {
    const picker = sizes[p.group];
    return `<div class="picker" data-id="${p.id}">
      <div class="price">${money(p.price)}</div>
      <div class="variant-row">
        <div class="chips" role="group" aria-label="اختيار اللون">
          ${p.colors.map(([label,tone], i) => `<button class="color-chip" style="--tone:${tone}" data-color="${i}" aria-label="${label}" aria-pressed="${i === color}"></button>`).join('')}
        </div>
        <b class="variant-name">${p.colors[color][0]}</b>
      </div>
      ${picker ? `<div class="size-title"><span>اختر المقاس ${p.group === 'shoes' ? '(EU)' : ''}</span>
          <button data-guide="${p.id}">${icon('ruler')} دليل المقاسات</button>
        </div>
        <div class="sizes" role="group" aria-label="المقاس">
          ${picker.map(s => `<button aria-pressed="false" data-size="${s}">${s}</button>`).join('')}
        </div>
        <p class="size-warning" hidden role="alert">اختر المقاس أولًا لإضافة القطعة.</p>`
        : '<p class="single-size">مقاس موحّد</p>'}
      <div class="purchase">
        <button class="cta" data-buy>${icon('bag')} أضف إلى السلة</button>
        ${saveButton(p.id)}
      </div>
      <p class="shipping">${icon('truck')} ${p.price >= 100 ? 'توصيل مجاني داخل الأردن' : 'توصيل مجاني للطلبات من 100 د.أ'}</p>
    </div>`;
  }
  const activeColor = picker => Number($('[data-color][aria-pressed=true]', picker).dataset.color);
  function chooseColor(picker, index) {
    const p = find(picker.dataset.id);
    const [label, , image] = p.colors[index];
    $$('[data-color]', picker).forEach((btn,i) => btn.setAttribute('aria-pressed',i === index));
    $('.variant-name',picker).textContent = label;
    const featured = picker.closest('#release');
    const target = featured ? $('.featured-shoe') : $('.modal-photo img');
    target.src = asset(image);
    target.alt = p.title + '، ' + label;
    if (featured) {
      $('.shoe-stage').classList.toggle('night', index === 1);
      showTech(null);
    } else {
      target.classList.toggle('speed', image === 'pace');
    }
  }
  function openProduct(id) {
    const p = find(id);
    const index = id === 'pace' ? activeColor($('#featured-buy')) : 0;
    const image = p.colors[index][2];
    $('.modal-inner').innerHTML = `
      <div class="modal-photo"><img src="${asset(image)}" class="${image === 'night' ? '' : (p.style || '')}" alt="${p.title}، ${p.colors[index][0]}"></div>
      <div class="modal-form">
        <p class="eyeline">${icon('mark')}${p.kind}</p>
        <h2 id="product-title">${p.title}</h2>
        <p class="buy-description">${p.detail}</p>
        ${purchase(p,index)}
      </div>`;
    refreshSaved();
    modal.showModal();
    modal.scrollTop = 0;
  }
  function buy(picker) {
    const p = find(picker.dataset.id);
    const selected = $('[data-size][aria-pressed=true]',picker);
    if (sizes[p.group] && !selected) {
      $('.size-warning',picker).hidden = false;
      $('[data-size]',picker).focus();
      return;
    }
    const [variant,,key] = p.colors[activeColor(picker)];
    if (modal.open) modal.close();
    if (panel.open) panel.close();
    window.bag.add({id:p.id,title:p.title,variant,size:selected?.dataset.size || '',image:asset(key),price:p.price});
  }
  function openGuide(type) {
    const shoes = type === 'shoes' || find(type)?.group === 'shoes';
    const guide = $('.size-guide');
    const data = shoes ? ['المقاس الأوروبي','طول القدم (سم)',sizes.shoes,[24.5,25,26,26.5,27.5,28,29]]
      : ['المقاس',type === 'shorts' ? 'محيط الخصر (سم)' : 'محيط الصدر (سم)',sizes.gear,
        type === 'shorts' ? ['73–79','80–86','87–93','94–100','101–108'] : ['89–94','95–100','101–106','107–113','114–120']];
    $('.guide-table').innerHTML = `
      <p>${shoes ? 'قِس القدم من الكعب لأطول إصبع وأنت واقف. إذا كان طول قدمك بين مقاسين اختَر الأكبر.' : 'استخدم شريط قياس مرن من دون شدّه، واختَر المقاس الأكبر إذا كنت بين مقاسين.'}</p>
      <table><thead><tr><th>${data[0]}</th><th>${data[1]}</th></tr></thead><tbody>
      ${data[2].map((size,i) => `<tr><td>${size}</td><td dir="ltr">${data[3][i]}</td></tr>`).join('')}
      </tbody></table>`;
    guide.showModal();
  }

  function normalize(value) {
    return value.toLowerCase().replace(/[\u064b-\u065f\u0640]/g,'').replace(/[آإأ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  }
  function renderList(query = '') {
    const viewingSaved = panel.dataset.mode === 'saved';
    const terms = normalize(query).trim().split(/\s+/);
    const matches = products.filter(p => {
      if (viewingSaved) return saved.has(p.id);
      const label = normalize([p.title,p.kind,groups[p.group],p.detail,...p.colors.map(c=>c[0])].join(' '));
      return terms.every(word => label.includes(word));
    });
    $('.results',panel).innerHTML = matches.length ? matches.map(p => `
      <div class="mini-product">
        <button data-product="${p.id}">
          <span class="mini-img"><img src="${asset(p.id)}" alt=""></span>
          <span>${p.title}<small>${money(p.price)}</small></span>
        </button>
        ${saveButton(p.id)}
      </div>`).join('') : `
        <div class="empty">${icon(viewingSaved ? 'heart' : 'search')}
          <p>${viewingSaved ? 'ما عندك قطع محفوظة بعد.' : 'ما لقينا منتجات مطابقة. جرّب اسمًا آخر.'}</p>
          <a class="cta" href="#collection" data-group="all">تسوّق المجموعة ${icon('left')}</a>
        </div>`;
    refreshSaved();
  }
  function openPanel(mode) {
    if (mode === 'cart') return window.bag.open();
    panel.dataset.mode = mode;
    $('#panel-title').textContent = {nav:'القائمة',search:'ابحث في AOS Tech Store',saved:'المفضلة'}[mode];
    const content = $('.panel-content',panel);
    if (mode === 'nav') {
      content.innerHTML = `<nav class="mobile-links">
        ${$('.main-nav').innerHTML}
        <a href="#pace-calc">حاسبة الوتيرة</a>
        <a href="#help">المساعدة</a>
      </nav>`;
    } else {
      content.innerHTML = (mode === 'search' ? `<label class="query">${icon('search')}<input type="search" aria-label="البحث عن منتج" placeholder="ابحث عن حذاء، جاكيت، قبعة..." autocomplete="off"></label>` : '') +
        '<div class="results" aria-live="polite"></div>';
      renderList();
      $('input',panel)?.addEventListener('input', e => renderList(e.target.value));
    }
    panel.showModal();
    panel.scrollTop = 0;
    $('input',panel)?.focus();
  }

  const pins = {
    upper:['نسيج شبكي','فتحات دقيقة عند الأصابع تسمح بمرور الهواء أثناء الجري.'],
    base:['نعل مقوّس','رغوة خفيفة وانحناء عند المقدّمة لحركة سلسة بين الخطوات.'],
    heel:['دعامة الكعب','حواف مبطّنة تلتف حول الكعب لتثبيته من دون ضغط.']
  };
  function showTech(key) {
    $$('[data-tech]').forEach(btn => btn.setAttribute('aria-expanded',btn.dataset.tech === key));
    const note = $('.tech-note');
    note.hidden = !key;
    if (key) note.innerHTML = `<b>${pins[key][0]}</b><p>${pins[key][1]}</p>`;
  }

  const slides = [
    ['مجموعة الجري 2026','اسبق نفسك','أحذية وملابس جري مصمّمة لتتحرّك بخفّة، من أول تمرين حتى خطّ النهاية.','تسوّق الآن','all','pace','حذاء الجري'],
    ['حذاء السباق الجديد','حطّم رقمك','AOS Tech Store R1 بنعل مقوّس وطبقة شبكية خفيفة، لتمارين السرعة ويوم السباق.','اكتشف الحذاء',null,'pace','حذاء السباق'],
    ['ملابس الجري','واجه الريح','طبقات خفيفة وأقمشة مرنة، لجولات الصبح الباكر على الطرق المفتوحة.','تسوّق الملابس','gear','shell','جاكيت جري']
  ];
  let slide = 0;
  function slideBy(step) {
    slide = (slide + step + slides.length) % slides.length;
    const [tag,title,description,action,group,id,kind] = slides[slide];
    $$('.hero-art img').forEach((img,i) => {
      img.classList.toggle('active',i === slide);
      img.setAttribute('aria-hidden',String(i !== slide));
    });
    const copy = $('.hero-copy');
    $('.kicker',copy).textContent = tag;
    $('h1',copy).innerHTML = title+'<span>.</span>';
    $('.intro',copy).textContent = description;
    const link = $('.cta',copy);
    link.innerHTML = action+icon('left');
    link.href = group ? '#collection' : '#release';
    if (group) link.dataset.group = group;
    else delete link.dataset.group;
    copy.classList.remove('switching');
    void copy.offsetWidth;
    copy.classList.add('switching');
    const item = $('.hero-item');
    item.dataset.product = id;
    item.setAttribute('aria-label','تسوّق '+find(id).title);
    $('img',item).src = asset(id);
    $('strong',item).textContent = find(id).title;
    $('small',item).textContent = kind;
    $('.numbers b').textContent = '0'+(slide+1);
    $('.numbers span').style.setProperty('--offset',slide*100+'%');
  }
  const hero = $('.hero');
  let touch;
  hero.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  hero.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)*1.6) slideBy(dx > 0 ? 1 : -1);
    touch = null;
  },{passive:true});
  hero.addEventListener('keydown',e=>{
    if (['ArrowRight','ArrowLeft'].includes(e.key)) slideBy(e.key === 'ArrowLeft' ? 1 : -1);
  });

  const routes = {
    trail:['dusk','عدّاء في وادي رم','للحصى والطلعات، اختَر نعلًا عميق النقشة يعطيك ثباتًا على الأرض غير المستوية.'],
    daily:['sprint','عدّاء في المدينة','للجري على الإسفلت، اختَر توسيدًا مريحًا يخفّف وقع الخطوات على امتداد المسافة.'],
    pace:['track','حذاء سباق على المضمار','لتمارين السرعة والسباقات القصيرة، اختَر حذاءً خفيفًا بانحناء عند مقدّمة القدم.']
  };
  function suggest(id) {
    const [picture,alt,text] = routes[id];
    const p = find(id);
    const art = $('.finder-art img');
    art.src = asset(picture);
    art.alt = alt;
    $$('[data-run]').forEach(btn => btn.setAttribute('aria-pressed',btn.dataset.run === id));
    $('#suggestion').innerHTML = `<p>${text}</p>
      <button class="recommend" data-product="${id}">
        <span class="mini-img"><img src="${asset(id)}" alt=""></span>
        <span>${p.title}<small>${money(p.price)}</small></span><span class="out">${icon('angle')}</span>
      </button>`;
  }

  const pad = n => String(n).padStart(2,'0');
  const fields = $$('.time-fields input');
  const distance = () => Number($('[data-km][aria-pressed=true]').dataset.km);
  function updatePace() {
    const [hours,minutes,seconds] = fields.map(input => Number(input.value));
    const duration = hours * 3600 + minutes * 60 + seconds;
    const result = $('.readout output');
    const speed = $('.readout p');
    const pace = Math.round(duration / distance());
    if (!duration || minutes >= 60 || seconds >= 60 || !pace) {
      result.textContent = '--:--';
      speed.textContent = minutes >= 60 || seconds >= 60 ? 'أدخل الدقائق والثواني من 00 إلى 59.' : 'أدخل وقتًا أطول لحساب الوتيرة.';
      return;
    }
    result.textContent = pad(Math.floor(pace/60)) + ':' + pad(pace%60);
    const average = Math.round(distance()*36000/duration)/10;
    speed.innerHTML = 'السرعة المتوسّطة <bdi>' + average + ' كم/س</bdi>';
  }
  let customTime = false;
  fields.forEach(input => {
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      customTime = true;
      input.value = input.value.replace(/[٠-٩۰-۹]/g, d=>d.charCodeAt(0)%16).replace(/\D/g,'');
      updatePace();
    });
    input.addEventListener('blur', () => {input.value = pad(Number(input.value))});
  });
  $$('[data-km]').forEach(button => button.addEventListener('click', () => {
    $$('[data-km]').forEach(item => item.setAttribute('aria-pressed',item === button));
    if (!customTime) {
      const presets = {5:[0,25,0],10:[0,55,0],21.0975:[2,0,0],42.195:[4,30,0]};
      fields.forEach((input,i) => {input.value = pad(presets[distance()][i])});
    }
    updatePace();
  }));

  document.addEventListener('click', e => {
    const btn = e.target.closest('button,a');
    if (!e.target.closest('.pin,.tech-note') && !$('.tech-note').hidden) showTech(null);
    if (!btn) return;
    const data = btn.dataset;
    const picker = btn.closest('.picker');
    if (btn.matches('[data-close]')) btn.closest('dialog').close();
    if (data.open) openPanel(data.open);
    if (data.step) slideBy(Number(data.step));
    if (data.group || data.filter) filterGroup(data.group || data.filter);
    if (btn.closest('.side-panel') && btn.matches('a')) panel.close();
    if (data.run) suggest(data.run);
    if (data.product) openProduct(data.product);
    if (data.save) {
      if (saved.has(data.save)) saved.delete(data.save);
      else saved.add(data.save);
      try { localStorage.setItem(favoritesKey,JSON.stringify([...saved])); } catch {}
      if (panel.open && panel.dataset.mode === 'saved') renderList();
      else refreshSaved();
    }
    if (data.guide) openGuide(data.guide);
    if (data.color !== undefined) chooseColor(picker,Number(data.color));
    if (data.size) {
      $$('[data-size]',picker).forEach(item => item.setAttribute('aria-pressed',item === btn));
      $('.size-warning',picker).hidden = true;
    }
    if (btn.hasAttribute('data-buy')) buy(picker);
    if (data.tech) showTech(btn.getAttribute('aria-expanded') === 'true' ? null : data.tech);
    if (btn.matches('.zoom')) {
      const img = $('.image-modal img');
      img.src = $('.featured-shoe').src;
      img.alt = $('.featured-shoe').alt;
      $('.image-modal').showModal();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) showTech(null);
  });
  $$('dialog:not(.sabq-bag)').forEach(dialog => dialog.addEventListener('click',e=>{
    if (e.target !== dialog) return;
    const {top,right,bottom,left} = dialog.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close();
  }));
  document.addEventListener('bagchange', refreshBag);
  $('#featured-buy').innerHTML = purchase(find('pace'));
  filterGroup('all');
  refreshBag();
  suggest('trail');
})();
