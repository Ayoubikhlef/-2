const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)),
  stage = $(".stage"),
  scene = $(".scene");
const wheelData = [
  [353, [54, 215, 21, 56], [278, 239, 38, 64]],
  [344, [41, 197, 19, 51], [270, 222, 38, 62]],
  [326, [42, 206, 22, 55], [281, 229, 39, 60]],
];
const actors = slides.map((slide, i) => {
  const car = slide.querySelector(".auto"),
    [height, ...rims] = wheelData[i];
  let wheels = rims.map(([x, y, a, b]) => {
    const mask = document.createElement("div"),
      rim = document.createElement("i");
    mask.className = "wheel";
    mask.style.cssText =
      "left:" +
      (x - a) / 7 +
      "%;top:" +
      ((y - b) / height) * 100 +
      "%;width:" +
      (2 * a) / 7 +
      "%;height:" +
      ((2 * b) / height) * 100 +
      "%";
    rim.style.backgroundImage = "url(assets/" + i + ".webp)";
    rim.style.backgroundSize = 35000 / a + "% " + (height * 50) / b + "%";
    rim.style.backgroundPosition =
      ((x - a) / (700 - 2 * a)) * 100 +
      "% " +
      ((y - b) / (height - 2 * b)) * 100 +
      "%";
    mask.append(rim);
    car.append(mask);
    return [rim, a / b];
  });
  return {
    car,
    wheels,
    slide,
    title: slide.querySelector(".type"),
    walls: [...slide.querySelectorAll(".floor,.wall")],
  };
});
let anchor = Math.round(scrollY / stage.offsetHeight),
  pointer = 0,
  pan = 0,
  position = scrollY / stage.offsetHeight,
  start = performance.now(),
  last = start,
  prior = -1,
  manual = false,
  station = 0;
function cancelTour() {
  manual = true;
}
for (let event of ["pointerdown", "wheel", "touchstart", "keydown"])
  addEventListener(event, cancelTour, { passive: true });
stage.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") pointer = e.clientX / innerWidth - 0.5;
});
stage.onpointerleave = () => (pointer = 0);
function render(now = performance.now()) {
  let h = stage.offsetHeight,
    target = Math.max(0, scrollY / h),
    dt = Math.max(0, Math.min(65, now - last));
  last = now;
  if (
    !manual &&
    !reduced &&
    !document.hidden &&
    now - start > 5600 + station * 5600 &&
    station < 2 &&
    Math.abs(target - station) < 0.04
  ) {
    station++;
    go(station);
  }
  position += (target - position) * (reduced ? 1 : 1 - Math.exp(-dt / 92));
  if (Math.abs(target - position) < 0.0005) position = target;
  let p = position,
    index = Math.min(2, Math.round(p)),
    section =
      scrollY >= $("#garage").offsetTop - h * 0.2
          ? 2
          : p >= 2.65
            ? 1
            : 0;
  let time = reduced ? 0 : now - start,
    entry = reduced || target > 0.05 ? 0 : (1 - clamp(time / 1550)) ** 3;
  pan += (pointer - pan) * 0.065;
  if (p < 2.76) {
    actors.forEach(({ car, title, slide, walls, wheels }, i) => {
      let delta = Math.min(p, 2) - i,
        dist = Math.abs(delta);
      slide.style.visibility = dist >= 1 ? "hidden" : "visible";
      if (dist >= 1) return;
      let turn = Math.sign(delta) * (0.32 * dist + 0.68 * smooth(dist)),
        fade = smooth(delta + 1),
        close = i === 2 ? smooth((p - 2) / 0.76) : 0;
      walls.forEach((w) => (w.style.opacity = i === 0 ? 1 : fade));
      let x =
        turn * 93 - entry * 92 + Math.sin(time * 0.00088) * 1.55 + pan * 4;
      let zoom =
        1 -
        0.19 * dist +
        0.052 * (1 - Math.cos(time * 0.0011)) +
        0.85 * close;
      if (reduced) {
        x = 0;
        zoom = 1;
        slide.style.opacity = 1 - dist;
      } else slide.style.opacity = 1;
      car.style.transform =
        "translate(-50%,-50%) translate3d(" +
        x +
        "vw," +
        (close * 6 - dist * 3) +
        "vh,0) scale(" +
        zoom +
        ")";
      title.style.transform =
        "translate(-50%,-50%) translateX(" +
        (reduced ? 0 : turn * 103 - entry * 45 - pan * 3) +
        "vw) scale(" +
        (1 - 0.14 * dist) +
        ")";
      title.style.opacity = 1 - smooth(dist * 1.7);
      for (const [rim, r] of wheels)
        rim.style.transform =
          "scaleX(" + r + ") rotate(" + x * 8.3 + "deg) scaleX(" + 1 / r + ")";
    });
  }
  if (index !== active) {
    active = index;
    $(".info h1").textContent = nameOf(index);
    $(".stage .stats").innerHTML = stats(index);
    all(".choice button").forEach((b, j) =>
      b.classList.toggle("active", j === index),
    );
    rev();
    if (!reduced)
      for (let el of [$(".info"), $(".stage .stats")])
        el.animate(
          [
            { opacity: 0.2, transform: "translateY(15px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 430 },
        );
  }
  if (section !== prior || p < 3) {
    stage.style.color = active === 2 ? "white" : "#101417";
    $("header").classList.toggle("dark", active === 2);
    all("nav button").forEach((b, j) =>
      b.classList.toggle("active", j === section),
    );
    prior = section;
  }
  scene.style.opacity = smooth((p - 2.25) / 0.48);
  let t = clamp((p - 2.65) / 2.44);
  if (p > 2.23 && p < 6.2) race(t, time);
  $(".caption").style.opacity = smooth((p - 2.35) / 0.38);
  $(".caption").style.transform =
    "translateY(" + (1 - smooth((p - 2.35) / 0.38)) * 55 + "px)";
  $(".caption button").style.pointerEvents = p > 2.7 ? "auto" : "none";
}
function frame(now) {
  if (
    !document.hidden &&
    (Math.abs(scrollY / stage.offsetHeight - position) > 0.001 ||
      now - last >= 1000 / 65)
  )
    render(now);
  requestAnimationFrame(frame);
}
addEventListener("scrollend", () => {
  const p = scrollY / stage.offsetHeight;
  if (p < 2 && Math.abs(p - Math.round(p)) > 0.07)
    go(p > anchor ? Math.ceil(p) : Math.floor(p));
  else anchor = Math.round(p);
});
labels();
requestAnimationFrame(frame);
if (!reduced) {
  const observer = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        all(".row button").forEach((b, i) =>
          b.animate(
            [
              { transform: "translateX(-45vw)", opacity: 0 },
              {
                transform: "translateX(0)",
                opacity: i === selected ? 1 : 0.55,
              },
            ],
            {
              duration: 850,
              delay: 150 * i,
              easing: "cubic-bezier(.18,.8,.2,1)",
              fill: "backwards",
            },
          ),
        );
        observer.disconnect();
      }
    },
    { threshold: 0.1 },
  );
  observer.observe($(".row"));
}
