(() => {
  const storageKey = 'sabq.bag.v1';
  const freeDelivery = 100;
  const panel = document.createElement('dialog');
  panel.className = 'sabq-bag';
  panel.dir = 'rtl';
  panel.setAttribute('aria-labelledby', 'bag-title');
  document.body.append(panel);

  const icons = {
    close: 'M6 6l12 12M18 6 6 18',
    back: 'M4 12h16m-7-7 7 7-7 7',
    next: 'M20 12H4m7-7-7 7 7 7',
    bag: 'M4 7h16l1 14H3L4 7Zm5 3V6a3 3 0 0 1 6 0v4',
    truck: 'M3 17H1V5h13v12H7m7 0h3m4 0h2v-5l-4-4h-5M7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    remove: 'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
    check: 'm4 12 5 5L20 6'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
  const escape = text => String(text).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const money = n => `<bdi>${n} د.أ</bdi>`;
  const key = item => JSON.stringify([item.id, item.variant, item.size]);
  const valid = item => item && item.id != null && typeof item.title === 'string' &&
    typeof item.image === 'string' && /^(?:\.\/)?[\w-]/.test(item.image) && !item.image.includes(':') &&
    Number.isFinite(item.price) && item.price >= 0 && Number.isSafeInteger(item.qty) && item.qty > 0;

  let lines = [];
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored)) lines = stored.filter(valid);
  } catch { /* Storage may be unavailable in private browsing. */ }

  const count = () => lines.reduce((sum, row) => sum + row.qty, 0);
  const subtotal = () => lines.reduce((sum, row) => sum + row.qty * row.price, 0);
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(lines)); } catch {}
    document.dispatchEvent(new Event('bagchange'));
  }

  function header(title, goBack = false) {
    return `<div class="bag-head">
      ${goBack ? `<button type="button" data-bag="back" aria-label="الرجوع إلى السلة">${icon('back')}</button>` : ''}
      <h2 id="bag-title" tabindex="-1" autofocus>${title}</h2>
      <button type="button" data-bag="close" aria-label="إغلاق">${icon('close')}</button>
    </div>`;
  }

  function totals() {
    const sum = subtotal();
    const fee = sum >= freeDelivery ? 0 : 3;
    return `<div class="bag-totals">
      <p>قيمة المنتجات <span>${money(sum)}</span></p>
      <p>التوصيل <span>${fee ? money(fee) : 'مجاني'}</span></p>
      <p>الإجمالي <strong>${money(sum + fee)}</strong></p>
    </div>`;
  }

  function message(symbol, title, description, summary = '') {
    return `<div class="bag-content bag-message">
      ${icon(symbol)}<h3>${title}</h3><p>${description}</p>${summary}
      <a href="#collection" data-bag="close" class="bag-cta">تسوّق المجموعة ${icon('next')}</a>
    </div>`;
  }

  function line(item, index) {
    const label = escape(item.title);
    const controls = (action, title, symbol) => `<button type="button" data-bag="${action}"
      aria-label="${title} ${label}">${icon(symbol)}</button>`;
    return `<div class="bag-line" data-line="${index}">
      <img src="${escape(item.image)}" alt="">
      <div>
        <h3>${label}</h3>
        <p>${[item.variant, item.size && 'مقاس ' + item.size].filter(Boolean).map(escape).join(' · ')}</p>
        <div class="bag-stepper">
          ${controls('increase', 'زيادة كمية', 'plus')}
          <output>${item.qty}</output>
          ${controls('decrease', item.qty === 1 ? 'إزالة' : 'تقليل كمية', 'minus')}
        </div>
      </div>
      <div class="bag-end">
        ${money(item.price * item.qty)}
        ${controls('remove', 'حذف', 'remove')}
      </div>
    </div>`;
  }

  function showCart() {
    const head = header(`سلة التسوّق <small>(${count()})</small>`);
    if (!lines.length) {
      panel.innerHTML = head + message('bag', 'سلّتك فارغة', 'اختر من المجموعة ما يناسب تمرينك القادم.');
      return;
    }
    const remaining = freeDelivery - subtotal();
    panel.innerHTML = head + `
      <div class="bag-content">
        <div class="bag-shipping">
          <p>${icon('truck')}<span>${remaining > 0 ?
            `باقي ${money(remaining)} للتوصيل المجاني` : 'حصلت على توصيل مجاني'}</span></p>
          <progress value="${Math.min(subtotal(), freeDelivery)}" max="${freeDelivery}" aria-label="التقدّم نحو التوصيل المجاني"></progress>
        </div>
        ${lines.map(line).join('')}
      </div>
      <div class="bag-foot">
        ${totals()}
        <button type="button" data-bag="checkout" class="bag-cta">إتمام الطلب ${icon('next')}</button>
        <button type="button" data-bag="close" class="bag-more">متابعة التسوّق</button>
      </div>`;
  }

  function checkout() {
    panel.innerHTML = header('تفاصيل التوصيل', true) + `
      <form class="bag-content bag-form" autocomplete="off" novalidate>
        <p class="bag-notice">هذه تجربة للطلب. استخدم بيانات تجريبية، فلن تُرسل البيانات أو يُخصم أي مبلغ.</p>
        <label>الاسم الكامل<input name="customer" type="text" required maxlength="80" autocomplete="off"></label>
        <label>رقم الهاتف<input name="mobile" type="tel" dir="ltr" placeholder="07X XXX XXXX" required maxlength="22" autocomplete="off"></label>
        <label>المدينة والمنطقة<input name="city" type="text" placeholder="عمّان، الجبيهة" required maxlength="80" autocomplete="off"></label>
        <label>عنوان التوصيل<textarea name="address" placeholder="اسم الشارع ورقم المبنى والطابق" required maxlength="250" rows="3"></textarea></label>
        <p class="bag-error" role="alert"></p>
        ${totals()}
        <button type="submit" class="bag-cta">تأكيد الطلب التجريبي ${icon('next')}</button>
      </form>`;
    panel.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const fields = event.currentTarget.elements;
      const phone = fields.mobile.value.replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) % 16).replace(/[\s()-]/g, '');
      const errors = [
        [fields.customer, fields.customer.value.trim().length < 2, 'أدخل الاسم الكامل.'],
        [fields.mobile, !/^(?:0|(?:\+|00)?962)7[0-9]{8}$/.test(phone), 'أدخل رقم هاتف أردني من 10 أرقام يبدأ بـ 07.'],
        [fields.city, fields.city.value.trim().length < 2, 'أدخل المدينة والمنطقة.'],
        [fields.address, fields.address.value.trim().length < 5, 'أدخل عنوان توصيل مفصّلًا.']
      ];
      const first = errors.find(([, invalid]) => invalid);
      if (first) {
        const [field, , text] = first;
        for (const [input] of errors) input.removeAttribute('aria-invalid');
        field.setAttribute('aria-invalid', 'true');
        panel.querySelector('.bag-error').textContent = text;
        field.focus();
        return;
      }
      const receipt = totals();
      lines = [];
      save();
      panel.innerHTML = header('ملخّص الطلب') + message('check', 'اكتملت تجربة الطلب', 'لم يُرسل طلب فعلي ولم يُخصم أي مبلغ.', receipt);
      panel.querySelector('h2').focus();
    });
  }

  panel.addEventListener('click', event => {
    if (event.target === panel && event.clientX > panel.getBoundingClientRect().right) {
      panel.close();
      return;
    }
    const button = event.target.closest('[data-bag]');
    if (!button) return;
    const action = button.dataset.bag;
    if (action === 'close') return panel.close();
    if (action === 'checkout' || action === 'back') {
      if (action === 'checkout') checkout();
      else showCart();
      panel.querySelector('h2').focus();
      return;
    }
    const index = Number(button.closest('[data-line]').dataset.line);
    const prevScroll = panel.querySelector('.bag-content').scrollTop;
    const row = lines[index];
    row.qty += action === 'increase' ? 1 : -1;
    if (action === 'remove' || !row.qty) lines.splice(index, 1);
    save();
    showCart();
    panel.querySelector('.bag-content').scrollTop = prevScroll;
    const target = panel.querySelector(`[data-line="${Math.min(index, lines.length - 1)}"] [data-bag="${action}"]`);
    (target || panel.querySelector('h2')).focus({ preventScroll: true });
  });
  panel.addEventListener('close', () => {
    if (!panel.open) panel.replaceChildren();
  });

  function open() {
    showCart();
    if (!panel.open) panel.showModal();
    panel.querySelector('h2').focus();
  }
  function add({ id, title, variant, size, image, price }) {
    const item = { id, title, variant, size, image, price, qty: 1 };
    if (!valid(item)) throw new Error('Invalid bag item');
    const existing = lines.find(line => key(line) === key(item));
    if (existing) existing.qty++;
    else lines.unshift(item);
    save();
    open();
  }
  window.bag = { open, add, count };
})();
