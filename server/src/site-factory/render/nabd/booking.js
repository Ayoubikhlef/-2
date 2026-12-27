(() => {
  const modal = document.createElement('dialog');
  modal.id = 'nabd-booking';
  modal.setAttribute('aria-labelledby', 'nb-title');
  modal.setAttribute('aria-describedby', 'nb-disclaimer');
  document.body.append(modal);

  const icons = {
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    remove: '<path d="M3 6h18M10 3h4M6 6l1 13q0 2 2 2h6q2 0 2-2l1-13M10 10v7m4-7v7"/>',
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  const key = 'nabd.demo-slot.v1';
  const times = ['10:00', '11:30', '12:30', '14:00', '15:30', '16:30'];
  let saved, draft, step, days, ar;
  try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
  const t = (arabic, english) => ar ? arabic : english;
  const dateLabel = (date, options) => new Intl.DateTimeFormat(ar ? 'ar-JO-u-nu-latn' : 'en-GB', options).format(date);
  const timeLabel = time => {
    const [hours, minutes] = time.split(':').map(Number);
    return dateLabel(new Date(2026, 0, 1, hours, minutes), { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  function nextDays() {
    const dates = [];
    const day = new Date();
    day.setHours(12, 0, 0, 0);
    while (dates.length < 6) {
      day.setDate(day.getDate() + 1);
      if (day.getDay() !== 5) dates.push(+day);
    }
    return dates;
  }

  // If session storage is unavailable, the preview lasts until the next reload.
  function store(value) {
    saved = value;
    try {
      if (saved) sessionStorage.setItem(key, JSON.stringify(saved));
      else sessionStorage.removeItem(key);
    } catch {}
    updateActions();
  }

  function updateActions() {
    document.querySelectorAll('[data-book] span').forEach(label => {
      label.textContent = saved ? t('موعدي', 'My visit') : t('احجز موعدك', 'Book a visit');
    });
  }

  function list(field, items) {
    const doctor = field === 'doctor';
    return `<div class="nb-${field}">${items.map((item, index) => `
      <label class="nb-choice">
        <input type="radio" name="${field}" value="${index}" ${draft[field] === index ? 'checked' : ''}>
        ${doctor ? `<img src="${item.image}" alt="">` : ''}
        <span>${t(...item.name)}${doctor ? `<small>${t(...item.specialty)}</small>` : ''}</span>
        <i>${icon('check')}</i>
      </label>`).join('')}</div>`;
  }

  function slots() {
    return `<fieldset><legend>${icon('calendar')}${t('اليوم', 'Day')}</legend>
      <div class="nb-days">${days.map(date => `
        <label class="nb-choice">
          <input type="radio" name="date" value="${date}" ${date === draft.date ? 'checked' : ''}>
          <small>${dateLabel(date, { weekday: 'short' })}</small>
          ${dateLabel(date, { day: 'numeric', month: 'short' })}
        </label>`).join('')}
      </div></fieldset>
      <fieldset><legend>${icon('clock')}${t('الوقت', 'Time')}</legend>
      <div class="nb-times">${times.map(time => `
        <label class="nb-choice">
          <input type="radio" name="time" value="${time}" ${time === draft.time ? 'checked' : ''}>
          ${timeLabel(time)}
        </label>`).join('')}
      </div></fieldset>`;
  }

  function summary() {
    const { services, doctors } = window.nabd;
    const { service, doctor, date, time } = draft;
    const rows = [
      [t('الخدمة', 'Service'), t(...services[service].name)],
      [t('الطبيب', 'Doctor'), t(...doctors[doctor].name)],
      [t('اليوم', 'Day'), dateLabel(date, { weekday: 'long', day: 'numeric', month: 'long' })],
      [t('الوقت', 'Time'), timeLabel(time)],
    ];
    return `<dl>${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  }

  function ready() {
    if (step === 0) return draft.service != null;
    if (step === 1) return draft.doctor != null;
    return draft.date && draft.time;
  }

  function render(next) {
    step = next;
    const { services, doctors } = window.nabd;
    const titles = [
      t('اختر الخدمة', 'Choose a service'), t('اختر الطبيب', 'Choose a doctor'),
      t('اختر الموعد', 'Pick a date and time'), t('راجع موعدك', 'Review your appointment'),
      t('موعدك التجريبي', 'Your demo appointment'), t('إلغاء الموعد؟', 'Cancel appointment?'),
    ];
    const actions = [
      t('التالي', 'Next'), t('التالي', 'Next'), t('مراجعة الموعد', 'Review'),
      saved ? t('حفظ التعديل', 'Save changes') : t('حفظ الموعد', 'Save appointment'),
      t('تعديل الموعد', 'Edit appointment'), t('نعم، ألغِ الموعد', 'Yes, cancel'),
    ];
    const back = step === 4 ? t('إلغاء الموعد', 'Cancel appointment')
      : step === 5 ? t('إبقاء الموعد', 'Keep it') : t('السابق', 'Back');
    const disclaimer = step === 4
      ? t('حُفظ الموعد لهذه الجلسة فقط. لم يُرسل حجز إلى المركز.', 'Saved for this session only. No booking was sent to the clinic.')
      : t('للتجربة فقط. لن يُرسل أي حجز إلى المركز.', 'Preview only. No booking will be sent to the clinic.');
    const page = step === 0 ? list('service', services) : step === 1 ? list('doctor', doctors)
      : step === 2 ? slots() : summary();
    modal.innerHTML = `
      <form>
        <div class="nb-top">
          <div class="nb-heading">
            <span>${icon(step === 4 ? 'check' : step === 5 ? 'remove' : 'calendar')}</span>
            <h2 id="nb-title" tabindex="-1" autofocus>${titles[step]}</h2>
            <button type="button" class="nb-close" aria-label="${t('إغلاق', 'Close')}">${icon('close')}</button>
          </div>
          ${step < 4 ? `<div class="nb-progress" role="progressbar" aria-label="${t('خطوات الحجز', 'Booking steps')}" aria-valuenow="${step+1}" aria-valuemin="1" aria-valuemax="4">
            ${[0,1,2,3].map(i => `<span class="${i <= step ? 'nb-fill' : ''}"></span>`).join('')}
          </div>` : ''}
        </div>
        <div class="nb-body">${page}</div>
        <div class="nb-bottom">
          <p id="nb-disclaimer">${disclaimer}</p>
          <div class="nb-actions">
            ${step ? `<button type="button" class="nb-back">${back}</button>` : ''}
            <button type="submit" class="nb-primary ${step === 5 ? 'nb-remove' : step < 3 ? 'nb-next' : ''}" ${ready() ? '' : 'disabled'}>
              ${actions[step]} ${step < 3 ? icon('arrow') : step === 3 ? icon('check') : ''}
            </button>
          </div>
        </div>
      </form>`;
    if (modal.open) modal.querySelector('h2').focus();
  }

  modal.addEventListener('click', event => {
    if (event.target === modal || event.target.closest('.nb-close')) modal.close();
    if (event.target.closest('.nb-back')) render(step === 4 ? 5 : step - 1);
  });
  modal.addEventListener('change', ({ target }) => {
    draft[target.name] = target.name === 'time' ? target.value : +target.value;
    modal.querySelector('.nb-primary').disabled = !ready();
  });
  modal.addEventListener('submit', event => {
    event.preventDefault();
    if (!ready()) return;
    if (step === 5) {
      store(null);
      modal.close();
    } else if (step === 4) {
      render(0);
    } else {
      if (step === 3) store({ ...draft });
      render(step + 1);
    }
  });

  const validService = id => Number.isInteger(id) && window.nabd.services[id];
  const validDoctor = id => Number.isInteger(id) && window.nabd.doctors[id];

  function refresh() {
    ar = document.documentElement.lang.startsWith('ar');
    days = nextDays();
    if (saved && (!days.includes(saved.date) || !times.includes(saved.time) ||
        !validService(saved.service) || !validDoctor(saved.doctor))) store(null);
    else updateActions();
  }
  document.addEventListener('nabd:language', refresh);

  window.openBooking = ({ service, doctor } = {}) => {
    refresh();
    draft = { ...saved };
    const hasService = validService(service);
    const hasDoctor = validDoctor(doctor);
    if (hasService) draft.service = service;
    if (hasDoctor) draft.doctor = doctor;
    const showSaved = saved && !hasService && !hasDoctor;
    render(showSaved ? 4 : !hasService ? 0 : !hasDoctor ? 1 : 2);
    modal.showModal();
  };
})();
