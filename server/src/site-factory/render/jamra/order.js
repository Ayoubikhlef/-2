(() => {
  const { products, money, icon, branches, getBranch, setBranch, openMenu, toast } = window.AOS;
  const byId = new Map(products.map(item => [item.id, item]));
  const key = 'aos.cart.v1';
  const deliveryFee = 1500;
  const maxQty = 99;
  const drawer = document.createElement('dialog');
  drawer.className = 'ord-drawer';
  drawer.setAttribute('aria-labelledby', 'ord-title');
  drawer.dir = 'rtl';
  document.body.append(drawer);
  const find = selector => drawer.querySelector(selector);
  const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const price = fils => `<bdi class="ord-money">${money(fils)}</bdi>`;
  let cart = readCart();
  let undo;

  function readCart() {
    try {
      const rows = JSON.parse(localStorage.getItem(key) || '[]');
      return rows.filter(row => byId.has(row?.id) && Number.isInteger(row.qty)
        && row.qty > 0 && row.qty <= maxQty && typeof row.note === 'string');
    } catch {
      return [];
    }
  }

  function sync(save = true) {
    if (save) {
      try {
        if (cart.length) localStorage.setItem(key, JSON.stringify(cart));
        else localStorage.removeItem(key);
      } catch { /* The in-memory cart also works when storage is disabled. */ }
    }
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-count]').forEach(badge => {
      badge.textContent = count;
      if (save && badge.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        badge.animate([{ scale: '1' }, { scale: '1.3' }, { scale: '1' }], { duration: 280 });
      }
    });
  }

  function addMany(ids, quantity = 1, note = '') {
    if (!Number.isInteger(quantity) || quantity < 1) return false;
    note = String(note).trim().slice(0, 500);
    const next = cart.map(row => ({...row}));
    for (const id of ids) {
      if (!byId.has(id)) return false;
      const row = next.find(item => item.id === id && item.note === note);
      if ((row?.qty || 0) + quantity > maxQty) {
        toast(`الحد الأعلى لكل صنف ${maxQty} قطعة`);
        return false;
      }
      if (row) row.qty += quantity;
      else next.push({ id, qty: quantity, note });
    }
    cart = next;
    sync();
    return true;
  }

  function add(id, quantity, note) {
    if (addMany([id], quantity, note)) toast(`أضفنا ${byId.get(id).name} للسلّة`);
  }

  function total() {
    return cart.reduce((sum, row) => sum + byId.get(row.id).price * row.qty, 0);
  }

  function totals(delivery) {
    return `<div class="ord-totals" aria-live="polite">
      ${delivery ? `<div>قيمة الطلب ${price(total())}</div><div>التوصيل ${price(deliveryFee)}</div>` : ''}
      <div class="ord-sum">${delivery === undefined ? 'مجموع السلّة' : 'المجموع النهائي'}
        ${price(total() + (delivery ? deliveryFee : 0))}</div></div>`;
  }

  function layout(title, body, footer = '', back = '') {
    drawer.innerHTML = `
      <header class="ord-head">
        ${back ? `<button type="button" class="ord-circle" data-ord="${back}" aria-label="رجوع">${icon('back')}</button>` : icon('bag')}
        <h2 id="ord-title" tabindex="-1">${title}</h2>
        <button type="button" class="ord-circle" data-ord="close" aria-label="إغلاق">${icon('close')}</button>
      </header>
      <div class="ord-body">${body}</div>
      ${footer ? `<footer class="ord-foot">${footer}</footer>` : ''}`;
    if (!drawer.open) drawer.showModal();
    find('#ord-title').focus({ preventScroll: true });
  }

  function showCart() {
    if (!cart.length) {
      layout('سلّتي', `<div class="ord-status">
        <span class="ord-seal">${icon('bag')}</span>
        <h3>سلّتك فاضية</h3>
        <p>اختار اللي بتشتهيه من منيو AOS Tech Store.</p>
        <button class="ord-cta" data-ord="menu">تصفّح المنيو ${icon('arrow')}</button>
        ${undo ? '<button class="ord-link" data-ord="undo">تراجع عن الحذف</button>' : ''}
      </div>`);
      return;
    }
    const rows = cart.map(({ id, qty, note }, index) => {
      const item = byId.get(id);
      const title = escape(item.name);
      return `<article class="ord-line" data-idx="${index}">
        <img src="${escape(item.image)}" alt="">
        <div class="ord-details">
          <h3>${title}</h3>
          ${note ? `<p>${escape(note)}</p>` : ''}
          <div class="ord-controls">
            <div class="ord-qty">
              <button data-ord="minus" aria-label="تقليل كمية ${title}" ${qty === 1 ? 'disabled' : ''}>${icon('minus')}</button>
              <output>${qty}</output>
              <button data-ord="plus" aria-label="زيادة كمية ${title}" ${qty >= maxQty ? 'disabled' : ''}>${icon('plus')}</button>
            </div>
            ${price(item.price * qty)}
          </div>
        </div>
        <button class="ord-delete" data-ord="remove" aria-label="حذف ${title}">${icon('trash')}</button>
      </article>`;
    }).join('');
    layout('سلّتي', `<div class="ord-lines">${rows}</div>
      <div class="ord-links"><button class="ord-link" data-ord="menu">${icon('plus')} أضف من المنيو</button>
      <button class="ord-link" data-ord="clear">إفراغ السلّة</button></div>`,
      `${totals()}<button class="ord-cta" data-ord="checkout">متابعة الطلب ${icon('arrow')}</button>`);
  }

  function showCheckout() {
    const chosen = getBranch();
    layout('تفاصيل الطلب', `
      <form id="ord-form" autocomplete="off">
        <p class="ord-hint">هاي تجربة للطلب فقط. استخدم بيانات وهمية، ما رح نحفظها أو نرسلها.</p>
        <fieldset class="ord-modes">
          <legend>كيف بتحب تستلم طلبك؟</legend>
          <label><input type="radio" name="mode" value="pickup" checked>${icon('shop')} من الفرع</label>
          <label><input type="radio" name="mode" value="delivery">${icon('bike')} توصيل</label>
        </fieldset>
        <label class="ord-field" id="ord-pickup">فرع الاستلام
          <select id="ord-branch">${branches.map(name => `<option ${name === chosen ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select>
        </label>
        <label class="ord-field" id="ord-delivery" hidden>عنوان التوصيل في عمّان
          <input id="ord-address" type="text" placeholder="المنطقة، الشارع، رقم البناية" minlength="6" maxlength="140" disabled required>
        </label>
        <label class="ord-field">الاسم
          <input id="ord-name" type="text" placeholder="اسمك" maxlength="60" required>
        </label>
        <label class="ord-field">رقم الموبايل
          <input id="ord-phone" type="tel" dir="ltr" placeholder="07X XXX XXXX" maxlength="24" required>
        </label>
      </form>`,
      `<div id="ord-cost">${totals(false)}</div>
      <button class="ord-cta" type="submit" form="ord-form">مراجعة الطلب ${icon('arrow')}</button>`, 'cart');

    const form = find('#ord-form');
    const isDelivery = () => form.elements.mode.value === 'delivery';
    form.addEventListener('change', event => {
      if (event.target.name !== 'mode') return;
      find('#ord-pickup').hidden = find('#ord-branch').disabled = isDelivery();
      find('#ord-delivery').hidden = find('#ord-address').disabled = !isDelivery();
      find('#ord-cost').innerHTML = totals(isDelivery());
    });
    form.addEventListener('input', event => event.target.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = find('#ord-name');
      const phone = find('#ord-phone');
      const address = find('#ord-address');
      const number = phone.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s()-]/g, '');
      if (!name.value.trim()) name.setCustomValidity('اكتب اسمك');
      if (isDelivery() && address.value.trim().length < 6) address.setCustomValidity('أدخل عنوان التوصيل بالتفصيل');
      if (!/^(?:0|(?:\+|00)?962)7[789]\d{7}$/.test(number)) phone.setCustomValidity('أدخل رقم موبايل أردني يبدأ بـ 077 أو 078 أو 079');
      if (!form.reportValidity()) return;
      if (!isDelivery()) setBranch(find('#ord-branch').value);
      showReview(isDelivery());
    });
  }

  function showReview(delivery) {
    const form = find('#ord-form');
    form.remove();
    const location = form.querySelector(delivery ? '#ord-address' : '#ord-branch').value;
    layout('مراجعة الطلب', `
      <div class="ord-review">
        <h3>${delivery ? 'توصيل' : 'استلام من الفرع'}</h3>
        <p>${escape(location)}</p>
        <p>${escape(form.querySelector('#ord-name').value)} · <bdi dir="ltr">${escape(form.querySelector('#ord-phone').value)}</bdi></p>
      </div>
      ${cart.map(row => {
        const item = byId.get(row.id);
        return `<div class="ord-summary">
          <span>${row.qty} × ${escape(item.name)} ${row.note ? `<small>${escape(row.note)}</small>` : ''}</span>
          ${price(item.price * row.qty)}</div>`;
      }).join('')}
      <button class="ord-link" data-ord="cart">تعديل السلّة</button>`,
      `${totals(delivery)}<button class="ord-cta" data-ord="confirm">تأكيد الطلب التجريبي ${icon('check')}</button>`, 'edit');
    find('[data-ord="edit"]').onclick = () => {
      showCheckout();
      find('#ord-form').replaceWith(form);
      find('#ord-cost').innerHTML = totals(delivery);
    };
  }

  function confirmDemo() {
    cart = [];
    undo = null;
    sync();
    layout('تجربة الطلب', `<div class="ord-status">
      <span class="ord-seal">${icon('check')}</span>
      <h3>اكتملت التجربة!</h3>
      <p>ما انبعت أي طلب للمطعم وما تم خصم أي مبلغ.</p>
      <button class="ord-cta" data-ord="close">رجوع للموقع</button>
    </div>`);
  }

  drawer.addEventListener('click', event => {
    if (event.target === drawer && event.clientX > drawer.getBoundingClientRect().right) drawer.close();
    const action = event.target.closest('[data-ord]')?.dataset.ord;
    if (!action) return;
    switch (action) {
      case 'close': drawer.close(); return;
      case 'menu': drawer.close(); openMenu(); return;
      case 'cart': showCart(); return;
      case 'checkout': showCheckout(); return;
      case 'confirm': confirmDemo(); return;
      case 'clear': undo = cart; cart = []; break;
      case 'undo': cart = undo; undo = null; break;
      case 'remove': {
        undo = cart.slice();
        cart.splice(Number(event.target.closest('[data-idx]').dataset.idx), 1);
        break;
      }
      case 'plus':
      case 'minus': {
        const article = event.target.closest('[data-idx]');
        const row = cart[article.dataset.idx];
        row.qty += action === 'plus' ? 1 : -1;
        article.querySelector('output').textContent = row.qty;
        article.querySelector('.ord-money').textContent = money(byId.get(row.id).price * row.qty);
        article.querySelector('[data-ord="minus"]').disabled = row.qty <= 1;
        article.querySelector('[data-ord="plus"]').disabled = row.qty >= maxQty;
        find('.ord-sum .ord-money').textContent = money(total());
        sync();
        return;
      }
      default: return;
    }
    sync();
    showCart();
  });

  drawer.addEventListener('close', () => {
    if (drawer.open) return;
    drawer.replaceChildren();
    undo = null;
  });
  sync(false);
  window.order = { add, addMany, open: showCart };
})();
