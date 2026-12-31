const canvas = $(".scene canvas"),
  c = canvas.getContext("2d"),
  rear = $(".rear");
let W, H, road, ratio;
function resizeRoad() {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  ratio = Math.min(1.2, devicePixelRatio);
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  road = c.createLinearGradient(0, 0, 0, H);
  ["#131721", "#252830", "#04050a", "#10131d", "#444959", "#0a0d14"].forEach(
    (v, i) => road.addColorStop([0, 0.29, 0.46, 0.5, 0.73, 1][i], v),
  );
}
function race(t, time) {
  if (W !== canvas.clientWidth || H !== canvas.clientHeight) resizeRoad();
  let cx = W * (0.5 + 0.055 * Math.sin(t * 6.28)),
    cy = H * (0.43 + 0.055 * Math.cos(t * 6.28)),
    u = Math.max(W, H * 1.3),
    distance = 16 * t + time * 0.0011;
  c.fillStyle = road;
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(cx, cy);
  function line(points, col, size) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = col;
    c.lineWidth = size;
    c.stroke();
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      let X = u * side,
        Y = u * (-0.7 + i * 0.052);
      line(
        [
          [0, 0],
          [X, Y],
        ],
        "#ffffff10",
        1,
      );
    }
    for (let y of [0.19, 0.21, 0.25])
      line(
        [
          [0, 0],
          [side * u, u * y],
        ],
        y === 0.21 ? "#ff7639" : "#08080b",
        y === 0.21 ? 4 : 9,
      );
    for (let x of [0.58, 0.64, 1.2])
      line(
        [
          [0, 0],
          [side * x * H, H],
        ],
        "#ffffff45",
        1.5,
      );
  }
  c.lineJoin = "round";
  for (let k = 24; k >= 1; k--) {
    let z = k - (distance % 1),
      a = (0.82 * u) / (z + 0.5),
      b = a * 0.64;
    let arch = [
      [-a, b * 0.44],
      [-a, -b * 0.4],
      [-a * 0.63, -b],
      [a * 0.63, -b],
      [a, -b * 0.4],
      [a, b * 0.44],
    ];
    c.globalAlpha = Math.min(1, 8 / z);
    line(arch, "#0009", a * 0.062);
    line(arch, "#b7d7ff55", a * 0.034);
    line(arch, "#f3f9ff", a * 0.014);
    line(
      arch.map(([x, y]) => [x, b * 0.88 - y]),
      "#d1e0ff22",
      a * 0.047,
    );
    line(
      arch.map(([x, y]) => [x, b * 0.88 - y]),
      "#e8f4ff50",
      a * 0.012,
    );
    for (let s of [-1, 1]) {
      line(
        [
          [s * a, b * 0.33],
          [s * a, b * 0.42],
        ],
        "#ff7528",
        a * 0.026,
      );
      line(
        [
          [s * a * 0.31, b * 0.44],
          [s * a * 0.37, b * 0.52],
        ],
        "#fff9",
        a * 0.009,
      );
    }
  }
  c.globalAlpha = 1;
  c.restore();
  let w = Math.min(W * 0.68, H * 0.82),
    scale = 1.12 - 0.73 * t + 0.045 * Math.sin(t * 8),
    x = cx - W / 2 + Math.sin(time * 0.0015) * W * 0.012,
    y = cy + 0.23 * scale * w - H * (W <= H ? 0.54 : 0.6);
  let light = c.createRadialGradient(cx, cy, 0, cx, cy, u * 0.15);
  light.addColorStop(0, "#d8edff");
  light.addColorStop(0.2, "#a6c9ff99");
  light.addColorStop(1, "#6788ac00");
  c.fillStyle = light;
  c.fillRect(0, 0, W, H);
  rear.style.transform =
    "translate(-50%,-85%) translate(" +
    x +
    "px," +
    y +
    "px) scale(" +
    scale +
    ")";
}
