(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => document.querySelectorAll(selector);
  const root = document.documentElement;
  const language = $('.language');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const services = [
    {
      name: ['استشارة قلبية', 'Cardiology consultation'],
      photo: 'consultation',
      summary: ['لقاء مع طبيب القلب لمناقشة حالتك وفحوصاتك السابقة.', 'Discuss your concerns and previous tests with a cardiologist.'],
      detail: ['خصصنا هذه الزيارة للحديث عن أسئلتك ومراجعة تقاريرك مع الطبيب. في نهاية اللقاء تتفقان على الخطوة التالية وموعد المتابعة.', 'Bring your questions and previous reports to a one-on-one visit. You and your doctor will agree on next steps and a follow-up date.']
    },
    {
      name: ['تخطيط القلب', 'Electrocardiogram'],
      photo: 'ecg',
      summary: ['تسجيل النشاط الكهربائي للقلب أثناء الراحة.', 'A recording of the heart’s electrical activity at rest.'],
      detail: ['يستقبلك فريق التخطيط في غرفة الفحص، ثم يراجع الطبيب معك تسجيل نبض القلب ويجيب عن أسئلتك حوله.', 'Our team will welcome you to the ECG suite. After the recording, your cardiologist will go over the trace with you and answer your questions.']
    },
    {
      name: ['تصوير القلب بالإيكو', 'Echocardiogram'],
      photo: 'echo',
      summary: ['تصوير حركة القلب وصماماته بالموجات فوق الصوتية.', 'An ultrasound view of your heart and valves in motion.'],
      detail: ['تشمل الزيارة تصوير القلب بالموجات فوق الصوتية ومراجعة الصور مع الطبيب. يمكنك طلب نسخة من التقرير قبل مغادرتك.', 'This visit includes an ultrasound and a review of the images with your doctor. You can request a copy of the report before you leave.']
    },
    {
      name: ['اختبار الجهد', 'Exercise stress test'],
      photo: 'stress',
      summary: ['متابعة نبض القلب أثناء المشي على جهاز السير.', 'Heart rhythm monitoring while walking on a treadmill.'],
      detail: ['يقام الفحص في غرفة الجهد بإشراف الفريق الطبي. يشرح لك الطبيب مراحل الاختبار قبل البدء، ثم يناقش معك التسجيل بعد انتهائه.', 'Your care team will explain each stage of the treadmill test in our exercise suite and review the recording with you afterwards.']
    },
    {
      name: ['جهاز هولتر', 'Holter monitor'],
      photo: 'holter',
      summary: ['جهاز محمول يسجّل نبض القلب خلال يومك.', 'A portable recorder that tracks heartbeats throughout the day.'],
      detail: ['يخصّص الموعد لتركيب الجهاز وشرح طريقة استخدامه. يحدّد الفريق معك وقت إرجاع الجهاز وموعد مراجعة التسجيل مع طبيبك.', 'This appointment covers fitting the monitor, explaining how to use it, and arranging a time to return the device and review the recording.']
    },
    {
      name: ['زيارة متابعة', 'Follow-up visit'],
      photo: 'followup',
      summary: ['مراجعة نتائج الفحوصات مع طبيبك بعد الزيارة الأولى.', 'Review your latest results with your doctor after a first visit.'],
      detail: ['في موعد المتابعة تراجع مع طبيبك ما تغيّر منذ لقائكما السابق، وتناقشان نتائج الفحوصات وأي أسئلة جديدة لديك.', 'Review changes since your last visit, discuss results together and ask your doctor any new questions.']
    }
  ];
  const doctors = [
    {
      name: ['د. عمر الخطيب', 'Dr. Omar Al-Khatib'],
      image: 'assets/doctor-1.webp',
      specialty: ['أخصائي القلب والأوعية الدموية', 'Cardiovascular medicine'],
      detail: ['يستقبل عمر المراجعين في عيادة القلب العامة. يخصّص جزءًا من الزيارة الأولى للاستماع إلى أسئلتك وترتيب مواعيد الفحوصات والمتابعة معك.', 'Omar sees patients in the general cardiology clinic. At your first visit, he sets aside time for your questions and plans any testing and follow-up appointments with you.']
    },
    {
      name: ['د. ليث منصور', 'Dr. Laith Mansour'],
      image: 'assets/doctor-2.webp',
      specialty: ['أخصائي تصوير القلب', 'Cardiac imaging'],
      detail: ['يهتم ليث بتصوير القلب بالموجات فوق الصوتية. يراجع معك صور الإيكو ويشرح ما ورد في التقرير بلغة واضحة.', 'Laith focuses on cardiac ultrasound. He walks you through the images and explains your echocardiogram report in plain language.']
    },
    {
      name: ['د. يزن العلي', 'Dr. Yazan Al-Ali'],
      image: 'assets/doctor-3.webp',
      specialty: ['أخصائي كهرباء القلب', 'Cardiac electrophysiology'],
      detail: ['يهتم يزن بمتابعة نظم القلب. يراجع معك تخطيط القلب وتسجيلات جهاز هولتر ويجيب عن أسئلتك حول النتائج.', 'Yazan focuses on heart rhythms. He reviews ECGs and Holter recordings with patients and answers questions about their results.']
    }
  ];
  window.nabd = { services, doctors };
  const questions = [
    [
      ['كيف أختار موعدي؟', 'How do I choose a time?'],
      ['اضغط على «احجز موعدك»، واختر الخدمة والطبيب ثم اليوم والساعة. راجع التفاصيل قبل الحفظ. الحجز هنا تجريبي ولا يُرسل إلى عيادة فعلية.', 'Select “Book a visit”, choose your service, doctor, day and time, then review your selections. This is a demo and no appointment is sent to a real clinic.']
    ],
    [
      ['هل أستطيع اختيار طبيب معيّن؟', 'Can I choose a specific doctor?'],
      ['نعم، افتح ملف الطبيب من قسم «أطباؤنا» واضغط على «احجز موعدك». سيبقى اسمه محددًا عند اختيار الخدمة.', 'Yes. Open a profile in the doctors section and select “Book a visit”. Your doctor will already be selected when you choose a service.']
    ],
    [
      ['ماذا أحضر معي في الزيارة الأولى؟', 'What should I bring to my first visit?'],
      ['يمكنك إحضار تقاريرك السابقة وصور الفحوصات وقائمة الأدوية التي تستخدمها لمراجعتها مع الطبيب. لا حاجة لرفع أي ملفات هنا.', 'Bring previous reports, images and a list of your medications to review with your doctor. You do not need to upload any files here.']
    ],
    [
      ['كيف أعدّل موعدي أو ألغيه؟', 'How do I change or cancel a visit?'],
      ['من علامة التبويب نفسها، اضغط على «موعدي» في أعلى الصفحة لعرض موعدك المحفوظ. اختر «تعديل الموعد» أو «إلغاء الموعد». تنتهي جلسة الحجز بإغلاق علامة التبويب.', 'In the same tab, use “My visit” at the top of this page to review your saved time. Choose “Edit appointment” or “Cancel appointment”. Closing the tab ends the demo session.']
    ]
  ];

  let lang = 0;
  const tr = pair => pair[lang];
  const rail = $('.rail');
  const prev = $('.previous');
  const next = $('.next');
  const arrow = '<span class="circle"><svg class="forward" aria-hidden="true"><use href="#arrow"/></svg></span>';
  const imageOf = item => item.image || 'assets/' + item.photo + '.webp';

  function renderSections() {
    rail.innerHTML = services.map((service, index) => `
      <button class="service" data-service="${index}" aria-haspopup="dialog">
        <img src="${imageOf(service)}" alt="" width="130" height="130">
        ${arrow}
        <span class="item-title">${tr(service.name)}</span>
        <span class="desc">${tr(service.summary)}</span>
      </button>`).join('');
    $('.team').innerHTML = doctors.map((doctor, index) => `
      <button class="doctor" data-doctor="${index}" aria-haspopup="dialog">
        <span class="photo"><img src="${doctor.image}" alt="" width="654" height="792" loading="lazy"></span>
        <span class="bio">
          <span class="item-title">${tr(doctor.name)}</span>
          <span class="desc">${tr(doctor.specialty)}</span>
        </span>
        ${arrow}
      </button>`).join('');
    $('#questions').innerHTML = questions.map(([question, answer]) => `
      <details name="nabd-faq">
        <summary>${tr(question)}<svg aria-hidden="true"><use href="#plus"/></svg></summary>
        <p>${tr(answer)}</p>
      </details>`).join('');
    rail.scrollLeft = 0;
    updateArrows();
    document.dispatchEvent(new Event('nabd:language'));
  }

  function updateArrows() {
    const offset = Math.abs(rail.scrollLeft);
    prev.disabled = offset < 2;
    next.disabled = rail.scrollWidth - rail.clientWidth - offset < 2;
  }
  function shiftRail(step) {
    const stride = Math.abs(rail.children[1].offsetLeft - rail.children[0].offsetLeft);
    rail.scrollBy({ left: (lang ? 1 : -1) * stride * step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  next.addEventListener('click', () => shiftRail(1));
  prev.addEventListener('click', () => shiftRail(-1));
  rail.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(rail);

  const detail = $('#detail');
  function openDetail(item, choice) {
    detail.querySelector('.detail-body').innerHTML = `
      <img src="${imageOf(item)}" alt="" width="144" height="144">
      <h2 id="detail-title">${tr(item.name)}</h2>
      ${item.specialty ? '<strong>' + tr(item.specialty) + '</strong>' : ''}
      <p>${tr(item.detail)}</p>`;
    $('.detail-book').onclick = () => {
      detail.close();
      window.openBooking(choice);
    };
    detail.showModal();
  }
  rail.addEventListener('click', event => {
    const button = event.target.closest('[data-service]');
    if (button) openDetail(services[button.dataset.service], { service: +button.dataset.service });
  });
  $('.team').addEventListener('click', event => {
    const button = event.target.closest('[data-doctor]');
    if (button) openDetail(doctors[button.dataset.doctor], { doctor: +button.dataset.doctor });
  });
  detail.addEventListener('click', event => {
    if (event.target === detail || event.target.closest('.close')) detail.close();
  });
  $$('[data-book]').forEach(btn => btn.addEventListener('click', () => window.openBooking()));

  const menu = $('.menu-btn');
  const nav = $('#nav');
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.querySelector('use').setAttribute('href', open ? '#cross' : '#menu');
  }
  menu.addEventListener('click', () => {
    toggleMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.firstElementChild.focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  $('.site-head').addEventListener('focusout', event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
  });
  matchMedia('(max-width:970px)').addEventListener('change', () => toggleMenu(false));

  // The static HTML is the Arabic source. Keep the original strings for the return trip.
  const translations = [];
  for (const [attribute, data] of [['textContent', 'en'], ['aria-label', 'label'], ['alt', 'alt']]) {
    $$('[data-' + data + ']').forEach(node => {
      const original = attribute === 'textContent' ? node.textContent : node.getAttribute(attribute);
      translations.push({ node, attribute, values: [original, node.dataset[data]] });
    });
  }
  const titles = [document.title, 'AOS Tech Store | Heart & Vascular Center'];
  language.addEventListener('click', () => {
    lang = 1 - lang;
    root.lang = tr(['ar', 'en']);
    root.dir = tr(['rtl', 'ltr']);
    document.title = tr(titles);
    language.lang = tr(['en', 'ar']);
    language.setAttribute('aria-label', tr(['English', 'العربية']));
    language.querySelector('span').textContent = tr(['EN', 'عربي']);
    for (const { node, attribute, values } of translations) {
      if (attribute === 'textContent') node.textContent = tr(values);
      else node.setAttribute(attribute, tr(values));
    }
    renderSections();
    updateAudio();
  });

  // A pair of soft low tones every 5/6 of a second. Start only on request.
  const listen = $('.listen');
  const heart = $('.heart');
  let sound;
  let playing = false;
  function heartbeat() {
    const context = new AudioContext();
    const buffer = context.createBuffer(1, Math.round(context.sampleRate * 60 / 72), context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (const [offset, hz, level] of [[0, 81, .38], [.178, 102, .22]]) {
      for (let i = 0; i < context.sampleRate * .21; i++) {
        const t = i / context.sampleRate;
        const phase = 2 * Math.PI * hz * t * (1 - 1.1 * t);
        const envelope = (1 - Math.exp(-260 * t)) * Math.exp(-32 * t);
        channel[Math.round(offset * context.sampleRate) + i] += level * envelope * (Math.sin(phase) + .26 * Math.sin(phase * 2));
      }
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(context.destination);
    source.start();
    return context;
  }
  function updateAudio() {
    const label = playing ? tr(['أوقف صوت النبض', 'Mute heartbeat']) : tr(['استمع إلى محاكاة النبض', 'Play simulated heartbeat']);
    listen.querySelector('use').setAttribute('href', playing ? '#sound' : '#muted');
    listen.setAttribute('aria-pressed', playing);
    listen.setAttribute('aria-label', label);
    listen.title = label;
  }
  function setAudio(active) {
    if (active) {
      sound = heartbeat();
      sound.resume();
      heart.getAnimations().forEach(animation => { animation.currentTime = 0; });
    } else {
      sound?.close();
      sound = null;
    }
    playing = active;
    updateAudio();
  }
  if (window.AudioContext) {
    listen.addEventListener('click', () => setAudio(!playing));
    document.addEventListener('visibilitychange', () => {
      if (playing && document.hidden) setAudio(false);
    });
    new IntersectionObserver(([entry]) => {
      if (playing && !entry.isIntersecting) setAudio(false);
    }).observe(listen);
    updateAudio();
  } else {
    listen.remove();
  }
  renderSections();
})();
