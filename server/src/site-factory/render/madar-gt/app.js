const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  cars = [
    [
      "PORSCHE",
      "911 GT3 RS",
      "بورشه",
      "525",
      "3.2",
      "296",
      "4.0 L · Flat 6 · PDK",
      "#e3e7e9",
      "#09171e",
    ],
    [
      "FERRARI",
      "296 GTB",
      "فيراري",
      "830",
      "2.9",
      "330+",
      "3.0 L · V6 Hybrid · DCT",
      "#f4e4d7",
      "#950713",
    ],
    [
      "BUGATTI",
      "CHIRON",
      "بوغاتي",
      "1500",
      "2.3",
      "350",
      "8.0 L · W16 · DSG",
      "#151515",
      "#cf6126",
    ],
  ];
let en = false,
  active = -1,
  selected = 0,
  sound = false,
  ctx,
  osc,
  volume;
const tr = (a, b) => (en ? b : a),
  model = (i) => cars[i][1] + (i === 2 ? " Pur Sport" : ""),
  nameOf = (i) =>
    (en ? cars[i][0] : cars[i][2]) + " " + "\u2066" + model(i) + "\u2069",
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
cars.forEach(([make, title, ar, h, t, s, m, bg, ink], i) => {
  $("#slides").insertAdjacentHTML(
    "beforeend",
    `<div class="slide ${i == 2 ? "night" : ""}" style="--bg:${bg}"><div class="wall"></div><div class="floor"></div><div class="type"><div class="make">${make}</div><svg viewBox="0 0 1000 180" preserveAspectRatio="none"><defs><linearGradient id="g${i}" x2="0%" y2="100%"><stop stop-color="${i == 0 ? "#586770" : i == 1 ? "#ed5341" : "#fff1cf"}"/><stop offset=".55" stop-color="${ink}"/><stop offset="1" stop-color="${i == 0 ? "#030709" : i == 1 ? "#480407" : "#682300"}"/></linearGradient></defs><text x="500" text-anchor="middle" y="164" font-family="Arial,sans-serif" font-weight="1000" font-size="213" textLength="979" lengthAdjust="spacingAndGlyphs" fill="url(#g${i})" stroke="url(#g${i})" stroke-width="7" stroke-linejoin="round">${title}</text></svg></div><div class="auto"><img alt="${make} ${title}" src="assets/${i}.webp"><img alt="" src="assets/${i}.webp"></div></div>`,
  );
  $(".choice").innerHTML +=
    '<button aria-label="' + make + '" onclick="go(' + i + ')"></button>';
  $(".row").innerHTML +=
    '<button onclick="selected=' +
    i +
    ';details()"><img src="assets/' +
    i +
    '.webp" alt=""><b dir="ltr">' +
    make +
    " " +
    model(i) +
    "</b></button>";
});
function stats(i) {
  return [
    tr("حصان", "PS"),
    tr("ثانية (0–100)", "0–100 km/h (s)"),
    tr("كم/ساعة", "km/h"),
  ]
    .map(
      (s, j) =>
        "<div><b>" +
        cars[i][j + 3] +
        '</b><span dir="auto">' +
        s +
        "</span></div>",
    )
    .join("");
}
function details() {
  all(".row button").forEach((b, i) => {
    b.classList.toggle("active", i === selected);
    b.setAttribute("aria-pressed", i === selected);
  });
  $(".detail").innerHTML =
    '<div><h3 dir="auto">' +
    nameOf(selected) +
    '</h3><p dir="ltr">' +
    cars[selected][6] +
    '</p></div><div class="stats">' +
    stats(selected) +
    '</div><button onclick="go(selected)">' +
    tr("عرض السيارة", "Show car") +
    "</button>";
}
function hall() {
  jump("garage");
}
function jump(id) {
  document
    .getElementById(id)
    .scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
}
function inspect() {
  selected = active;
  details();
  jump("garage");
}
function go(i) {
  scrollTo({
    top: ((i + 3) % 3) * $(".stage").offsetHeight,
    behavior: reduced ? "instant" : "smooth",
  });
}
$("#prev").onclick = () => go(active - 1);
$("#next").onclick = () => go(active + 1);
let tx, ty;
$(".stage").ontouchstart = (e) => {
  tx = e.touches[0].clientX;
  ty = e.touches[0].clientY;
};
$(".stage").ontouchend = (e) => {
  let dx = e.changedTouches[0].clientX - tx;
  if (
    Math.abs(dx) > 48 &&
    Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - ty) * 1.5
  )
    go(active - Math.sign(dx));
};
onkeydown = (e) => {
  if (
    scrollY < $("#tunnel").offsetTop &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    go(active + (e.key === "ArrowLeft" ? -1 : 1));
};
const slides = all(".slide"),
  clamp = (x) => Math.max(0, Math.min(1, x));
function rev() {
  if (!sound) return;
  let now = ctx.currentTime;
  osc.frequency.cancelScheduledValues(now);
  osc.frequency.setValueAtTime(39, now);
  osc.frequency.exponentialRampToValueAtTime(98 + active * 18, now + 0.52);
  osc.frequency.exponentialRampToValueAtTime(37, now + 1.35);
  volume.gain.cancelScheduledValues(now);
  volume.gain.setTargetAtTime(0.13, now, 0.08);
  volume.gain.setTargetAtTime(0.012, now + 0.55, 0.29);
}
$(".audio").onclick = () => {
  if (!ctx) {
    ctx = new AudioContext();
    osc = ctx.createOscillator();
    osc.type = "sawtooth";
    let filter = ctx.createBiquadFilter();
    filter.frequency.value = 330;
    volume = ctx.createGain();
    volume.gain.value = 0;
    osc.connect(filter).connect(volume).connect(ctx.destination);
    osc.start();
  }
  sound = !sound;
  if (sound) {
    ctx.resume();
    rev();
  } else ctx.suspend();
  $(".audio").classList.toggle("playing", sound);
  $(".audio").setAttribute("aria-pressed", sound);
};
function labels() {
  document.documentElement.lang = en ? "en" : "ar";
  document.documentElement.dir = en ? "ltr" : "rtl";
  $("#lang").textContent = tr("EN", "عربي");
  $(".audio span").textContent = tr("الصوت", "Sound");
  all("nav button").forEach(
    (b, i) =>
      (b.textContent = tr(
        ["السيارات", "النفق", "صالة العرض"],
        ["Cars", "Tunnel", "Showroom"],
      )[i]),
  );
  $("#prev").ariaLabel = tr("السابقة", "Previous");
  $("#next").ariaLabel = tr("التالية", "Next");
  $(".info button").textContent = tr("عرض المواصفات", "Specifications");
  $(".switch span").textContent = tr("مرّر للاستكشاف", "Scroll to explore");
  $(".caption h2").textContent = tr(
    "بوغاتي شيرون بور سبورت",
    "Chiron Pur Sport",
  );
  $(".caption p").textContent = tr(
    "من الثبات إلى ١٠٠ كم/ساعة في ٢٫٣ ثانية.",
    "From 0 to 100 km/h in 2.3 seconds.",
  );
  $(".caption button").textContent = tr("ادخل صالة العرض", "Enter showroom");
  $("#garage h2").textContent = tr("صالة العرض", "Showroom");
  $("footer").textContent = tr(
    "AOS Tech Store © ٢٠٢٦  —  معرض افتراضي مستقل. الصور تخيلية.",
    "AOS Tech Store © 2026  —  Independent virtual showroom. Illustrative imagery.",
  );
  active = -1;
  details();
  render();
}
$("#lang").onclick = () => {
  en = !en;
  labels();
};
