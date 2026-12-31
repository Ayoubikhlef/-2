(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const money = fils => (fils / 1000).toFixed(2) + ' د.أ';
  const icon = name => `<svg class="i" aria-hidden="true"><use href="#${name}"/></svg>`;
  const categories = [
    ['الشاورما', 'saj'], ['البرغر', 'smash'], ['المشاوي', 'mix'], ['الوجبات', 'chicken'],
    ['المقبلات', 'fries'], ['السلطات', 'fattoush'], ['المشروبات', 'mint'], ['الحلويات', 'knafeh']
  ];
  // Prices are integer fils throughout the menu and checkout.
  const products = [
    ['saj', 0, 'شاورما عَ الفحم', 2500, 'دجاج متبّل على طريقتنا، ثوميّة ومخلّل، بلفّة صاج مقرمشة طالعة من عَ الفحم.'],
    ['smash', 1, 'برغر AOS Tech Store', 4250, 'طبقتين من لحم العجل مع شيدر سايح، خس، بندورة وصوص AOS Tech Store بخبز البريوش.'],
    ['mix', 2, 'مشاوي مشكّلة', 7950, 'شقف لحم، كباب وشيش طاووق عَ الجمر، مع بصل وبندورة مشوية وخبز.'],
    ['arabi', 3, 'شاورما عربي', 3750, 'ست قطع شاورما دجاج محمّصة مع بطاطا مقلية وثوميّة.'],
    ['chicken', 3, 'نص دجاجة عَ الفحم', 4900, 'نص دجاجة بتتبيلة الليمون والثوم، مع رز مبهر وشريحة ليمون.'],
    ['crunch', 1, 'برغر دجاج مقرمش', 3500, 'فيليه دجاج مقرمش، سلطة ملفوف وصوص مخلّل بخبز البريوش.'],
    ['arayes', 2, 'عرايس لحمة', 3950, 'خبز عربي محشي بلحمة مبهّرة وبقدونس، محمّص عَ الفحم.'],
    ['fries', 4, 'بطاطا AOS Tech Store', 1250, 'بطاطا مقلية مقرمشة بملح البحر وبهارات AOS Tech Store.'],
    ['hummus', 4, 'حمّص بالطحينة', 1500, 'حمّص ناعم بالطحينة وعصير الليمون وزيت الزيتون.'],
    ['fattoush', 5, 'فتّوش', 2250, 'خضرة الموسم مع دبس الرمّان والسمّاق وخبز محمّص.'],
    ['tabbouleh', 5, 'تبّولة', 2250, 'بقدونس مفروم ناعم مع برغل، بندورة، زيت زيتون وليمون.'],
    ['mint', 6, 'ليمون ونعنع', 1500, 'عصير ليمون طازج مع نعنع أخضر وثلج.'],
    ['red', 6, 'عصير رمّان', 2000, 'رمّان معصور على الطلب، مع ثلج وورق نعنع.'],
    ['knafeh', 7, 'كنافة خشنة', 2250, 'قطعة كنافة ساخنة بالجبنة والقطر ورشّة فستق حلبي.'],
    ['baklava', 7, 'بقلاوة بالفستق', 2750, 'أربع حبات بقلاوة برقائق العجين الهشّ والفستق الحلبي.'],
    ['offer', 3, 'عرض أنا وإنت', 7500, 'لفّتين شاورما دجاج، بطاطا كبيرة وثوميّة، وكاستين ليمون ونعنع.']
  ].map(([id, cat, name, price, desc]) => ({id, cat: categories[cat][0], name, price, desc, image: 'assets/' + id + '.webp'}));
  const item = id => products.find(product => product.id === id);
  const branches = ['الصويفيّة', 'الجبيهة', 'عبدون'];
  const streets = ['شارع الوكالات', 'شارع الجامعة', 'قرب دوّار عبدون'];
  let currentBranch = branches[0];
  const popup = $('#popup');
  let noticeTimer;
  function toast(text) {
    $('#notice').textContent = text;
    $('#notice').classList.add('visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('#notice').classList.remove('visible'), 2600);
  }
  function setBranch(name) {
    currentBranch = name;
    $('#branchOptions').innerHTML = branches.map((branch, i) =>
      `<button aria-pressed="${branch === name}" data-branch="${i}">${icon('pin')}<span>${branch}
        <small>${streets[i]}، يوميًا من ١٢ ظهرًا إلى ١ ليلًا</small></span>${icon('check')}</button>`
    ).join('');
  }
  setBranch(currentBranch);
  window.AOS = { products, money, icon, branches, getBranch: () => currentBranch, setBranch, openMenu: () => showMenu('all'), toast };

  const slides = [['saj', 'شاورما', 'عَ الفحم'], ['smash', 'برغر', 'بالجمر'], ['mix', 'مشاوي', 'عَ الفحم']];
  let slide = 0;
  function changeSlide(index) {
    const next = (index + slides.length) % slides.length;
    if (next === slide) return;
    slide = next;
    const [id, title, tagline] = slides[slide];
    const product = item(id);
    $$('.slide').forEach((image, i) => {
      image.classList.toggle('active', i === slide);
      image.setAttribute('aria-hidden', i !== slide);
      $$('[data-slide]')[i].setAttribute('aria-pressed', slide === i);
    });
    $('#first').textContent = title;
    $('#second').textContent = tagline;
    $('#summary').textContent = product.desc;
    $('#heroPrice').textContent = (product.price / 1000).toFixed(2);
    $('#heroOrder').dataset.product = id;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('#heroText').animate([{opacity: 0, transform: 'translateX(16px)'}, {opacity: 1, transform: 'none'}], {duration: 370, easing: 'ease-out'});
    }
  }
  let touch;
  $('.hero').addEventListener('touchstart', e => {touch = e.touches[0];}, {passive: true});
  $('.hero').addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) changeSlide(slide + Math.sign(dx));
    touch = null;
  }, {passive: true});

  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem('aos.saved') || '[]')); } catch {}
  function syncLikes() {
    $$('.saved').forEach(btn => btn.classList.toggle('has-saved', saved.size > 0));
    $$('[data-like]').forEach(btn => {
      const id = btn.dataset.like;
      btn.setAttribute('aria-pressed', saved.has(id));
      btn.setAttribute('aria-label', (saved.has(id) ? 'إزالة من المفضلة، ' : 'حفظ في المفضلة، ') + item(id).name);
    });
  }
  function like(id) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try { localStorage.setItem('aos.saved', JSON.stringify([...saved])); } catch {}
    syncLikes();
  }
  const rail = $('#categories');
  rail.innerHTML = categories.map(([label, id], i) => `
    <button class="category" data-category="${i}" aria-pressed="false">
      <img src="${item(id).image}" alt="" width="116" height="116">
      <span>${label}</span>
    </button>`).join('');
  function updateSteps() {
    const max = rail.scrollWidth - rail.clientWidth;
    $('[data-step="-1"]').disabled = Math.abs(rail.scrollLeft) < 2;
    $('[data-step="1"]').disabled = Math.abs(rail.scrollLeft) >= max - 2;
  }
  rail.addEventListener('scroll', updateSteps, {passive: true});
  new ResizeObserver(updateSteps).observe(rail);
  function renderMenu(filter) {
    let list = products;
    let heading = 'المنيو';
    if (filter === 'popular') {
      list = products.slice(0, 4);
      heading = 'الأكثر طلبًا';
    } else if (filter !== 'all') {
      heading = categories[filter][0];
      list = products.filter(p => p.cat === heading);
    }
    $$('.category').forEach((btn, i) => btn.setAttribute('aria-pressed', filter === i));
    $('#dishesTitle').textContent = heading;
    $('#expand').dataset.do = filter === 'all' ? 'popular' : 'all';
    $('#expand').innerHTML = (filter === 'all' ? 'الأكثر طلبًا ' : 'كل المنيو ') + icon('arrow');
    $('#products').innerHTML = list.map(p => `
      <article class="dish">
        <button class="like circle" data-like="${p.id}">${icon('heart')}</button>
        <button class="open-item" data-product="${p.id}">
          <img src="${p.image}" width="270" height="270" alt="" loading="lazy">
          <strong>${p.name}</strong>
        </button>
        <div class="dish-foot"><bdi>${money(p.price)}</bdi>
          <button class="add circle" data-add="${p.id}" aria-label="أضف ${p.name} للسلّة">${icon('plus')}</button>
        </div>
      </article>`).join('');
    syncLikes();
  }
  function showMenu(filter) {
    if (popup.open) popup.close();
    renderMenu(filter);
    $('#menu').scrollIntoView();
  }
  renderMenu('popular');

  function showPopup(title, content, type) {
    popup.className = type;
    popup.innerHTML = `<div class="popup-head"><h2 id="popupTitle">${title}</h2><button class="circle" data-do="close" aria-label="إغلاق">${icon('close')}</button></div>` + content;
    if (!popup.open) popup.showModal();
    popup.scrollTop = 0;
    syncLikes();
  }
  popup.addEventListener('click', e => {
    if (e.target !== popup) return;
    const rect = popup.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) popup.close();
  });
  function showProduct(id) {
    const p = item(id);
    let qty = 1;
    showPopup(p.name, `
      <div class="detail-photo"><img src="${p.image}" alt="${p.name}">
        <button class="like circle" data-like="${p.id}">${icon('heart')}</button>
      </div>
      <p>${p.desc}</p>
      <label for="note">ملاحظات <small>(اختياري)</small></label>
      <input id="note" maxlength="120" placeholder="أي تعديلات على طلبك؟">
      <div class="detail-actions">
        <div class="quantity"><button aria-label="تقليل الكمية" id="decrease" disabled>${icon('minus')}</button>
          <output>1</output><button aria-label="زيادة الكمية" id="increase">${icon('plus')}</button>
        </div>
        <button class="btn hot" id="buy">أضف للسلّة <bdi>${money(p.price)}</bdi></button>
      </div>`, 'detail');
    function setQty(n) {
      qty = n;
      $('.quantity output').textContent = qty;
      $('#decrease').disabled = qty <= 1;
      $('#increase').disabled = qty >= 99;
      $('#buy bdi').textContent = money(p.price * qty);
    }
    $('#increase').onclick = () => setQty(qty + 1);
    $('#decrease').onclick = () => setQty(qty - 1);
    $('#buy').onclick = () => {
      window.order.add(id, qty, $('#note').value);
      popup.close();
    };
  }
  function showList(onlySaved) {
    const list = products.filter(p => !onlySaved || saved.has(p.id));
    const normalize = s => s.replace(/[ً-ٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim();
    showPopup(onlySaved ? 'المفضلة' : 'ابحث في المنيو',
      (onlySaved ? '' : `<input type="search" id="query" aria-label="البحث" placeholder="شو عبالك اليوم؟" autofocus>`) +
      '<div id="results"></div>', 'lookup');
    function results(query) {
      const matches = list.filter(p => normalize(p.name + ' ' + p.cat + ' ' + p.desc).includes(normalize(query)));
      $('#results').innerHTML = matches.map(p => `<button data-product="${p.id}"><img src="${p.image}" alt="">
        <strong>${p.name}</strong><bdi>${money(p.price)}</bdi>${icon('arrow')}</button>`).join('') ||
        `<div class="empty"><p>${onlySaved ? 'اضغط على القلب جنب أي طبق لتحفظه هون.' : 'ما لقينا هالصنف. جرّب كلمة ثانية.'}</p><button class="btn hot" data-do="all">تصفّح المنيو</button></div>`;
    }
    results('');
    if (!onlySaved) {
      $('#query').focus();
      $('#query').oninput = e => results(e.target.value);
    }
  }

  const choices = [
    ['الساندويش', ['saj', 'smash', 'crunch']],
    ['الجانبي', ['fries', 'hummus', 'fattoush', '']],
    ['المشروب', ['mint', 'red', '']]
  ];
  const combo = choices.map(([, options]) => options[0]);
  $('#choices').innerHTML = choices.map(([title, options], i) =>
    `<fieldset><legend>${title}</legend>${options.map((id, j) => `
      <label><input type="radio" name="option${i}" value="${id}" ${j === 0 ? 'checked' : ''}>
        <span>${id ? item(id).name : 'بدون'}</span></label>`).join('')}</fieldset>`).join('');
  function refreshCombo() {
    let total = 0;
    $('#tray').innerHTML = combo.map((id, i) => {
      if (!id) return '';
      total += item(id).price;
      return `<img class="part${i}" src="${item(id).image}" alt="" loading="lazy">`;
    }).join('');
    $('#comboPrice').textContent = money(total);
  }
  refreshCombo();
  $('#builder').onchange = e => {
    combo[Number(e.target.name.slice(-1))] = e.target.value;
    refreshCombo();
  };
  $('#builder').onsubmit = e => {
    e.preventDefault();
    const entries = combo.filter(Boolean);
    if (window.order.addMany(entries)) toast('أضفنا وجبتك للسلّة');
  };

  document.addEventListener('click', e => {
    const button = e.target.closest('a,button');
    if (!button) return;
    const d = button.dataset;
    if (button.matches('#popup a')) popup.close();
    if (d.product) showProduct(d.product);
    if (d.add) window.order.add(d.add);
    if (d.like) like(d.like);
    if (d.shift) changeSlide(slide + Number(d.shift));
    if (d.slide) changeSlide(Number(d.slide));
    if (d.category) showMenu(Number(d.category));
    if (d.step) rail.scrollBy({left: -Number(d.step) * $('.category').offsetWidth * 2});
    if (d.branch) {
      setBranch(branches[d.branch]);
      toast('فرع الاستلام، ' + currentBranch);
    }
    switch (d.do) {
      case 'all':
      case 'popular': e.preventDefault(); showMenu(d.do); break;
      case 'bag': window.order.open(); break;
      case 'saved': if (popup.open) popup.close(); showList(true); break;
      case 'search': showList(false); break;
      case 'close': popup.close(); break;
      case 'navigation':
        showPopup('AOS Tech Store', '<nav>' + $('#links').innerHTML + '<a href="#build">جهّز وجبتك</a><button data-do="saved">المفضلة ' + icon('heart') + '</button></nav>', 'mobile-nav');
        break;
    }
  });

  const syncHeader = () => {
    $('#header').classList.toggle('solid', window.scrollY > 32);
    let id = 'home';
    for (const section of ['menu', 'offer', 'build', 'about', 'branches']) {
      if ($('#' + section).getBoundingClientRect().top < innerHeight * .37) id = section;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) id = 'branches';
    $$('#links a').forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, {passive: true});
})();
