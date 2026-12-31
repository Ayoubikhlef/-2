'use strict';

(() => {
  const $ = (selector, host = document) => host.querySelector(selector);
  const $$ = (selector, host = document) => [...host.querySelectorAll(selector)];
  const icon = name => '<svg aria-hidden="true" class="icon"><use href="#i-' + name + '"/></svg>';
  const price = cents => '<bdi>' + (cents / 100).toFixed(2) + '</bdi> د.أ';
  const photo = name => 'assets/' + name + '.webp';
  const drinks = [
    {
      id: 'pomegranate', name: 'رمّان وورد', word: 'رمّــــان', cents: 350,
      description: 'رمّان طازة، رَشّة ميّ ورد وفقاعات خفيفة. حموضة بتصحصحك وريحة بتردّ الروح.',
      ingredients: 'رمّان، ميّ ورد، ميّ فوّارة',
      colours: ['#5b091f', '#b00738', '#ffeded', '#ffb6c6', '#d51646'],
      art: ['pome','slice','seed','petal','leaf','rose'], tilt: -9,
    },
    {
      id: 'lime', name: 'ليمون ونعنع', word: 'ليمـــون', cents: 275,
      description: 'ليمون أخضر معصور مع ورق نعنع مدقوق وثلج مجروش. زي إبريق البيت، بس مع فقاعات.',
      ingredients: 'ليمون أخضر، نعنع، ميّ فوّارة',
      colours: ['#153e26', '#146537', '#f1f9dc', '#bcdf83', '#68b933'],
      art: ['wheel','wedge','mint-leaf','zest','mint-leaf','mint'], tilt: 8,
    },
    {
      id: 'mango', name: 'مانجا وباشن', word: 'مانــجا', cents: 375,
      description: 'لبّ مانجا حلو مع حَبّات باشن فروت حامضة شوي. أوّلها مخملي وآخرها قرمشة.',
      ingredients: 'مانجا، باشن فروت، ميّ فوّارة',
      colours: ['#652607', '#b14108', '#fff3ce', '#ffcb5c', '#f99206'],
      art: ['cheek','passion','cube','cube','leaf','passion'], tilt: -7,
    },
    {
      id: 'berry', name: 'توت وريحان', word: 'تـــــوت', cents: 325,
      description: 'توت شامي غامق بنهرسه مع ورق ريحان طازة. طعم حلو وحامض بيضلّ معك لآخر رشفة.',
      ingredients: 'توت شامي، ريحان، ميّ فوّارة',
      colours: ['#370d53', '#61248b', '#f4eaff', '#d3acf6', '#8239b5'],
      art: ['pair','mulberry','mulberry','leaf','leaf','basil'], tilt: 9,
    },
  ];
  const hero = $('.hero');
  const track = $('.journey');
  const word = $('.flavour-word');
  const glass = $('.glass');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const count = drinks.length;
  const wrap = i => (i % count + count) % count;
  function palette(el, drink) {
    ['ink','type','sky','floor','juice'].forEach((v,i) => el.style.setProperty('--' + v, drink.colours[i]));
  }
  function animate(el, frames, duration, delay = 0, easing = 'cubic-bezier(.17,.8,.25,1)') {
    if (reduced.matches || !el.animate) return;
    el.animate(frames, {duration, delay, easing, fill: 'backwards'});
  }

  // Each layer has its own two compositions and its own distance from the camera.
  // [ingredient, desktop x/y/width, phone x/y/width, rotation, depth, defocus]
  const layers = [
    [0,  86.7, 23.4, 11.8, 86, 18, 19,    20, 1.6, 0],
    [1,  23.5, 53,   9.3,  17, 60, 16,   -27, 2, 0],
    [2,  93,   45,   2.3,  95, 44, 4.7,   33, 1.6, .3],
    [2,  91,   51,   1.4,  89, 50, 2.7,  -38, 1, 0],
    [2,  31,   19,   2,    21, 16, 4.6,   45, 1, 0],
    [2,  35,   23.5, 1.2,  27, 20, 2.5,  -29, .65, 0],
    [3,  10.6, 20.2, 6.1,  10, 24, 11,    51, 2.2, 1],
    [4,  67.5, 55,   5.2,  83, 62, 12,    87, 1.8, .2],
    [4,  36.5, 68,   5.2,  24, 75, 9,     35, .9, 0],
    [5,   1,   63,   9,    -2, 82, 19,   -26, 2.7, 3.6],
    ['ice',68, 18.5, 4.1,  69, 13, 7.5,   24, .7, .65],
    ['ice',31.6,38,  5.6,  22, 42, 9,     48, 1.3, .25],
    [3,  62.6, 78,   4.1,  77, 81, 8.5, -121, 1.45, .22],
    [2,  27,   59,   1.5,  11, 67, 3,     10, 1.4, .1],
    [2,  66,   31.2, 1.6,  74, 33, 3,     39, 1.75, 0],
    [4,  97.9, 13.5, 7.6,  99,  2, 0,   -119, 2.6, 3],
  ];

  const garnishes = layers.map(([asset,x,y,w,u,v,s,a,depth,blur], i) => {
    const el = document.createElement('div');
    el.className = 'garnish';
    el.style.cssText = `--x:${x}%;--y:${y}%;--size:${w}vw;--height-limit:${w*1.92}svh;
      --u:${u}%;--v:${v}%;--small:${s}vw;--angle:${a}deg;--z:${depth > 1.3 ? 4 : 2};
      --blur:${blur}px;--period:${3.1 + (i*1.67)%3.2}s;--delay:${-i*.87}s`;
    el.innerHTML = '<i><img alt="" draggable="false"></i>';
    $('.garnishes').append(el);
    return {el, asset, img: $('img',el), depth};
  });

  drinks.forEach((drink, index) => {
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'taste';
    thumb.setAttribute('aria-label', drink.name);
    thumb.title = drink.name;
    thumb.style.setProperty('--tint', drink.colours[2]);
    thumb.innerHTML = `<img src="${photo(drink.art[0])}" alt="">`;
    thumb.onclick = () => jump(index);
    $('.tastes').append(thumb);

    const item = document.createElement('button');
    item.className = 'menu-drink';
    item.type = 'button';
    item.setAttribute('aria-haspopup','dialog');
    item.setAttribute('aria-label', 'جهّز ' + drink.name);
    palette(item,drink);
    item.innerHTML = `<span class="menu-art">
      <img loading="lazy" class="mini-garnish" src="${photo(drink.art[1])}" alt="">
      <img loading="lazy" class="mini-glass" src="${photo(drink.id)}" alt="">
      <img loading="lazy" class="mini-herb" src="${photo(drink.art[index === 2 ? 2 : 5])}" alt="">
    </span><span class="menu-label">${drink.name}</span>
    <span class="menu-foot"><span class="price">${price(drink.cents)}</span><span class="round">${icon('plus')}</span></span>`;
    item.onclick = () => configure(index);
    $('.menu-items').append(item);
  });

  // Centre the visible Arabic glyphs. Only elongate once the display font has loaded.
  const measure = document.createElement('canvas').getContext('2d');
  let current = 0;
  let requested = 0;
  let changing = false;
  function fitWord() {
    const custom = document.fonts.check('240px Lalezar', 'AOS Tech Store');
    const str = drinks[current].word;
    word.textContent = custom ? str : str.replaceAll('ـ','');
    measure.font = getComputedStyle(word).fontSize + ' ' + getComputedStyle(word).fontFamily;
    const metrics = measure.measureText(word.textContent);
    const box = word.parentElement;
    const w = metrics.actualBoundingBoxRight + metrics.actualBoundingBoxLeft || metrics.width;
    const h = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || 240;
    const shift = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent -
      metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent) / 2;
    word.style.setProperty('--sx',box.clientWidth / w);
    word.style.setProperty('--sy',box.clientHeight / h);
    word.style.marginTop = (Number.isFinite(shift) ? shift * box.clientHeight / h : 0) + 'px';
  }
  function show(index) {
    current = index;
    const drink = drinks[index];
    hero.dataset.drink = drink.id;
    palette(hero,drink);
    $('meta[name="theme-color"]').content = drink.colours[2];
    hero.style.setProperty('--tilt', drink.tilt + 'deg');
    glass.src = photo(drink.id);
    for (const {asset,img} of garnishes) {
      img.src = photo(typeof asset === 'string' ? asset : drink.art[asset]);
    }
    fitWord();
    $('h1').textContent = drink.name;
    $('.drink-info p').textContent = drink.description;
    $('.hero-price').innerHTML = price(drink.cents);
    $$('.taste').forEach((el,i) => el.setAttribute('aria-pressed',String(i === index)));
    $('.meter strong').textContent = String(index + 1).padStart(2,'0');
    $('.meter i').style.width = 100*(index + 1)/count + '%';
    $('.order-now').setAttribute('aria-label', 'جهّز كاستك، ' + drink.name);
  }
  function arrive(direction, initial = false) {
    if (reduced.matches) return;
    const start = initial ? 0 : 50;
    pour.start(drinks[current], start + 125);
    animate($('.glass-motion'),[
      {opacity:0,transform:`translate3d(${8*direction}%,27%,0) rotate(${-22*direction}deg) scale(.7)`},
      {opacity:1, transform:`translateY(-2%) rotate(${drinks[current].tilt + direction * 3}deg) scale(1.025)`,offset:.68},
      {opacity:1, transform:'rotate(var(--tilt))'},
    ],890,start);
    animate($('.word-frame'),[{opacity:0,transform:'translateY(12%) scale(.8) rotate(-5deg)'},{opacity:1,transform:'rotate(-2deg)'}],770,start+45);
    garnishes.forEach(({el},i) => {
      const dx = (50 - layers[i][1]) * .66;
      const dy = (43 - layers[i][2]) * .57;
      animate(el,[
        {opacity:0,transform:`translate(${dx}vw,${dy}vh) rotate(${direction * (i%2 ? -73 : 92)}deg) scale(.25)`},
        {opacity:1, offset:.45}, {opacity:1,transform:'none'}
      ],790 + i%5*61,start+i%4*45, 'cubic-bezier(.12,.72,.13,1.05)');
    });
    [$('h1'), $('.drink-info p'), $('.order-line')].forEach((el,i) => {
      animate(el,[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],470,start+140+i*72);
    });
  }
  const pour = new Pour($('.pour'),glass);
  const wipe = new LiquidWipe($('.splash'));
  function switchTo(index, direction = 1) {
    requested = wrap(index);
    if (changing || requested === current) return;
    if (reduced.matches || hero.getBoundingClientRect().bottom <= 0) {
      show(requested);
      return;
    }
    changing = true;
    const dest = requested;
    sound('pour');
    wipe.run(drinks[dest].colours,direction, () => {
      show(dest);
      arrive(direction);
    }, () => {
      changing = false;
      if (requested !== current) switchTo(requested, Math.sign(requested-current));
    });
  }

  const distance = () => track.offsetHeight - hero.offsetHeight;
  function jump(index, dir = Math.sign(index - requested) || 1, fromStory = false) {
    const target = wrap(index);
    if (distance() || fromStory || window.scrollY > 0) {
      window.scrollTo({top: distance()*target/(count-1), behavior:'instant'});
    }
    switchTo(target,dir);
  }
  function syncScroll() {
    const travel = distance();
    if (travel > 0 && scrollY < track.offsetHeight) {
      const idx = Math.min(count-1,Math.max(0,Math.round(scrollY/travel*(count-1))));
      if (idx !== requested) switchTo(idx,Math.sign(idx-requested));
    }
  }
  $('.next').onclick = () => jump(requested+1,1);
  $('.previous').onclick = () => jump(requested-1,-1);
  $('.surprise').onclick = () => jump(current+1+Math.floor(Math.random()*(count-1)),1,true);
  $('.order-now').onclick = () => configure(current);
  window.addEventListener('scroll',syncScroll,{passive:true});
  window.addEventListener('keydown',e => {
    if ($('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey || hero.getBoundingClientRect().bottom < innerHeight/2) return;
    const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (step) {
      e.preventDefault();
      if (!e.repeat) jump(requested+step,step);
    }
  });
  let drag;
  hero.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button, a')) return;
    drag = [e.clientX,e.clientY];
    hero.setPointerCapture(e.pointerId);
  });
  hero.addEventListener('pointerup',e => {
    if (!e.isPrimary || !drag) return;
    const dx = e.clientX - drag[0];
    const dy = e.clientY - drag[1];
    if (Math.abs(dx) > Math.max(42,Math.abs(dy)*1.25)) jump(requested+Math.sign(dx), Math.sign(dx));
    drag = null;
  });
  hero.addEventListener('pointercancel',() => drag = null);
  let tiltX = 0, tiltY = 0, px = 0, py = 0, rafId = 0;
  function drift() {
    px += (tiltX-px) * .11;
    py += (tiltY-py) * .11;
    garnishes.forEach(({el,depth}) => {
      el.style.translate = `calc(-50% + ${px*depth}px) calc(-50% + ${py*depth}px)`;
    });
    $('.glass-anchor').style.translate = `${px*.4}px ${py*.4}px`;
    word.style.translate = `${-px*.3}px ${-py*.3}px`;
    rafId = Math.abs(tiltX-px)+Math.abs(tiltY-py) > .06 ? requestAnimationFrame(drift) : 0;
  }
  hero.addEventListener('pointermove',e => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    tiltX = (e.clientX/innerWidth - .5)*18;
    tiltY = (e.clientY/innerHeight - .5)*16;
    if (!rafId) rafId = requestAnimationFrame(drift);
  });
  hero.addEventListener('pointerleave',() => { tiltX = tiltY = 0; if (!rafId) rafId = requestAnimationFrame(drift); });
  const observer = new IntersectionObserver(entries => hero.classList.toggle('paused', !entries[0].isIntersecting));
  observer.observe(hero);
  new ResizeObserver(() => { fitWord(); syncScroll(); }).observe($('.word-frame'));
  show(0);
  document.fonts.ready.then(() => { fitWord(); arrive(1,true); });
  document.fonts.addEventListener('loadingdone',fitWord);
  window.addEventListener('load',() => {
    // Decode remaining glasses before the first scroll if bandwidth allows.
    if (navigator.connection?.saveData) return;
    for (const drink of drinks.slice(1)) {
      const preload = new Image();
      preload.fetchPriority = 'low';
      preload.src = photo(drink.id);
      preload.decode().catch(() => {});
    }
  });

  let context;
  const toggle = $('.sound');
  toggle.onclick = () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true';
    if (on) {
      try {
        context ??= new AudioContext();
        context.resume();
      } catch { toggle.hidden = true; return; }
    }
    toggle.setAttribute('aria-pressed', String(on));
    toggle.title = on ? 'كتم الصوت' : 'تشغيل الصوت';
    toggle.innerHTML = icon(on ? 'sound' : 'silent');
    sound('click');
  };
  function sound(mode) {
    if (!context || toggle.getAttribute('aria-pressed') !== 'true') return;
    const n = mode === 'pour' ? 9 : 2;
    for(let j=0; j<n; j++) {
      const osc = context.createOscillator();
      const volume = context.createGain();
      const start = context.currentTime + j * .041;
      const pitch = mode === 'pour' ? 210 + Math.random() * 510 : 400+j*200;
      osc.frequency.setValueAtTime(pitch,start);
      osc.frequency.exponentialRampToValueAtTime(pitch*1.7,start+.065);
      volume.gain.setValueAtTime(0,start);
      volume.gain.linearRampToValueAtTime(.038,start+.008);
      volume.gain.exponentialRampToValueAtTime(.0001,start+.11);
      osc.connect(volume).connect(context.destination);
      osc.start(start); osc.stop(start+.12);
    }
  }
  // The sample shop stores only the options and quantities. Prices are in hundredths of a dinar.
  const basket = $('.basket');
  const custom = $('.custom');
  const nav = $('.navigation');
  const form = $('#configure');
  const note = $('.note');
  const hint = note.textContent;
  const fields = ['drink','size','sugar','ice'];
  const largeExtra = 75;
  const storageKey = 'aos-basket-v1';
  const maxQty = 99;
  let selected;
  let quantity = 1;
  const contents = readCart();
  updateCount();

  function openPanel(dialog) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $$('.panel').forEach(dialog => {
    $('.close',dialog).onclick = () => dialog.close();
    dialog.addEventListener('click',e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });
  $('.mobile-nav').onclick = () => openPanel(nav);
  $$('a',nav).forEach(a => a.onclick = () => nav.close());
  $$('.cart-pill').forEach(button => button.onclick = displayCart);
  $('.keep').onclick = () => {
    basket.close();
    $('#menu').scrollIntoView();
  };

  function configure(index) {
    form.reset();
    quantity = 1;
    selected = index;
    const drink = drinks[index];
    palette(custom,drink);
    $('.custom-preview img').src = photo(drink.id + '-sm');
    $('#custom-title').textContent = drink.name;
    $('.custom-preview p').textContent = drink.ingredients;
    updateForm();
    openPanel(custom);
  }
  function readCart() {
    try {
      const rows = JSON.parse(localStorage.getItem(storageKey));
      if (!Array.isArray(rows)) return [];
      return rows.filter(item => item && fields.every((key,i) => Number.isInteger(item[key]) &&
        item[key]>=0 && item[key]<[count,2,3,3][i]) && Number.isInteger(item.qty) && item.qty>0 && item.qty<=maxQty);
    } catch { return []; }
  }
  function updateCount() {
    const n = contents.reduce((sum,item) => sum+item.qty,0);
    $$('[data-count]').forEach(el => el.textContent = n);
    $$('[data-cart]').forEach(el => el.setAttribute('aria-label','سلّتي، عدد المشروبات ' + n));
  }
  function saveCart() {
    try { localStorage.setItem(storageKey,JSON.stringify(contents)); } catch { /* Session only if storage is disabled. */ }
    updateCount();
  }
  const config = () => ({
    drink: selected, size: Number(form.elements.size.value), sugar: Number(form.elements.sugar.value),
    ice: Number(form.elements.ice.value), qty: quantity,
  });
  const cost = row => (drinks[row.drink].cents + row.size*largeExtra) * row.qty;
  const total = () => contents.reduce((sum,row) => sum+cost(row),0);
  const findSame = item => contents.find(row => fields.every(key => item[key] === row[key]));
  const describe = row => [
    ['عادي ٣٥٠ مل','كبير ٥٠٠ مل'][row.size],
    ['بدون سكر','سكر خفيف','سكر عادي'][row.sugar],
    ['بدون ثلج','ثلج خفيف','ثلج عادي'][row.ice],
  ].join('، ');

  function updateForm() {
    const remaining = maxQty - (findSame(config())?.qty || 0);
    quantity = Math.min(quantity,remaining);
    if (remaining && !quantity) quantity = 1;
    $('#quantity').value = quantity;
    $('.more',form).disabled = quantity >= remaining;
    $('.less',form).disabled = quantity <= 1;
    $('.add',form).disabled = remaining === 0;
    $('.add .price').innerHTML = remaining ? price(cost(config())) : 'وصلت للحدّ';
  }
  form.onchange = updateForm;
  $('.more',form).onclick = () => { quantity++; updateForm(); };
  $('.less',form).onclick = () => { quantity--; updateForm(); };
  form.onsubmit = event => {
    event.preventDefault();
    if (!quantity) return;
    const item = config();
    const existing = findSame(item);
    if (existing) existing.qty += item.qty;
    else contents.push(item);
    saveCart();
    sound('click');
    custom.close();
    displayCart();
  };
  function displayCart() {
    renderCart();
    openPanel(basket);
  }
  function renderCart() {
    note.textContent = hint;
    $('.copy-manual').hidden = true;
    const list = $('.lines');
    list.replaceChildren();
    $('.basket-actions').hidden = !contents.length;
    $('.keep').textContent = contents.length ? 'كمّل تصفّح المنيو' : 'اختار أول كاسة';
    if (!contents.length) {
      list.innerHTML = `<p class="empty">${icon('bag')} لسه سلّتك فاضية</p>`;
      return;
    }
    contents.forEach((row,i) => {
      const drink = drinks[row.drink];
      const item = document.createElement('div');
      item.className = 'line-row';
      item.innerHTML = `<div class="line-art"><img alt="" src="${photo(drink.id+'-sm')}"></div>
        <div class="line-content">
          <h3>${drink.name}</h3><p>${describe(row)}</p>
          <div class="line-tools">
            <div class="qty">
              <button class="more" aria-label="زيادة كمية ${drink.name}">${icon('plus')}</button>
              <output>${row.qty}</output>
              <button class="less" aria-label="تقليل كمية ${drink.name}">${icon('minus')}</button>
            </div>
            <span class="price">${price(cost(row))}</span>
          </div>
          <button class="remove" aria-label="احذف ${drink.name}">${icon('trash')}</button>
        </div>`;
      palette($('.line-art',item),drink);
      $('.more',item).disabled = row.qty >= maxQty;
      $('.less',item).disabled = row.qty <= 1;
      for (const [button,change] of [['.more',1],['.less',-1],['.remove',0]]) {
        $(button,item).onclick = () => {
          if (!change) contents.splice(i,1);
          else row.qty += change;
          saveCart(); renderCart();
          const nextRow = $$('.line-row')[Math.min(i,contents.length-1)];
          const next = nextRow ? $(button+':enabled',nextRow) || $('.remove',nextRow) : $('.keep');
          next.focus({preventScroll:true});
        };
      }
      list.append(item);
    });
    $('.total .price').innerHTML = price(total());
  }

  $('.copy').onclick = async () => {
    const lines = contents.map(row => row.qty + ' × ' + drinks[row.drink].name +
      ' (' + describe(row) + ') — ' + (cost(row)/100).toFixed(2) + ' د.أ');
    const summary = ['طلبي من AOS Tech Store',...lines,'المجموع ' + (total()/100).toFixed(2) + ' د.أ'].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      note.textContent = 'نسخنا تفاصيل الطلب. ما تمّ إرساله.';
    } catch {
      const manual = $('.copy-manual');
      manual.hidden = false;
      manual.value = summary;
      manual.select();
      note.textContent = 'حدّد النص وانسخه من هون.';
    }
  };
})();
