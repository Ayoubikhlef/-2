(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20;display:none';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const colors = [[170, 222, 249], [255, 191, 98], [255, 151, 131]];
  const textures = [];
  const sprays = [];
  const random = Math.random;
  const signed = () => random() + random() - 1;
  const ease = x => x * x * (3 - 2 * x);
  let frame, w, h;

  // A feathered patch of vapour. Layered, smoothly interpolated noise gives
  // the cloud a broken edge and fine internal detail as the patches overlap.
  function vapour(tint) {
    const n = 96;
    const patch = document.createElement('canvas');
    patch.width = patch.height = n;
    const brush = patch.getContext('2d');
    const pixels = brush.createImageData(n, n);
    const noise = new Float32Array(n * n);
    for (let cells = 4, gain = .58; cells <= 64; cells *= 2, gain *= .66) {
      const stride = cells + 1;
      const grid = Float32Array.from({ length: stride * stride }, random);
      for (let row = 0; row < n; row++) {
        const y = row * cells / n, v = ease(y % 1);
        for (let col = 0; col < n; col++) {
          const x = col * cells / n, u = ease(x % 1);
          const i = Math.floor(y) * stride + Math.floor(x);
          const a = (1 - u) * grid[i] + u * grid[i + 1];
          const b = (1 - u) * grid[i + stride] + u * grid[i + stride + 1];
          noise[row * n + col] += gain * ((1 - v) * a + v * b - .5);
        }
      }
    }
    for (let i = 0; i < noise.length; i++) {
      const x = (i % n) * 2 / n - 1, y = Math.floor(i / n) * 2 / n - 1;
      const edge = Math.max(0, 1 - x * x - y * y);
      const density = Math.max(0, .57 + noise[i] * 1.6 + signed() * .11);
      const light = Math.min(.9, .16 + density * .48);
      const k = i * 4;
      pixels.data[k] = tint[0] * (1 - light) + 255 * light;
      pixels.data[k + 1] = tint[1] * (1 - light) + 243 * light;
      pixels.data[k + 2] = tint[2] * (1 - light) + 216 * light;
      pixels.data[k + 3] = 255 * edge * edge * density * density;
    }
    brush.putImageData(pixels, 0, 0);
    return patch;
  }

  function emit(reach, tint) {
    const cloud = [], drops = [];
    const count = Math.min(920, Math.ceil(reach * 2.5));
    const scale = Math.min(1.2, Math.max(.8, reach / 370));
    for (let i = 0; i < count + 62; i++) {
      const fine = i >= 62;
      const delay = random() * .23;
      const p = {
        delay,
        life: (fine ? .57 : 1.12) + random() * .62,
        speed: .79 - delay * 1.15 + signed() * (fine ? .48 : .38),
        angle: signed() * (fine ? .38 : .32),
        phase: random() * 6.283,
        size: fine ? (.45 + random() ** 3 * 1.22) * scale : .18 + random() * .28,
        alpha: fine ? .38 + .59 * random() : .16 + .19 * random()
      };
      if (fine) drops.push(p);
      else {
        p.image = tint[i % tint.length];
        p.turn = signed() * 1.45;
        cloud.push(p);
      }
    }
    return { cloud, drops };
  }

  function draw(spray, time) {
    const { start, x, y, reach, cloud, drops } = spray;
    const age = (time - start) / 1000;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.21);
    for (const group of [cloud, drops]) {
      const fine = group === drops;
      for (const p of group) {
        const t = age - p.delay;
        if (t <= 0 || t >= p.life) continue;
        const fraction = t / p.life;
        // High nozzle velocity decays rapidly, then the mist rolls and lifts.
        const jet = 1 - Math.exp(-5.25 * t);
        const drift = Math.min(t, 1.5) * jet;
        const curl = 5.2 * t + p.phase;
        const travel = p.speed * jet + drift * (.13 + .039 * Math.sin(curl));
        const dx = reach * travel;
        const dy = reach * (p.angle * travel + drift * (.064 * Math.cos(curl) - .07 * t));
        const opacity = p.alpha * (1 - ease(fraction));
        if (fine) {
          const length = p.size + reach * .014 * (1 - jet);
          ctx.globalAlpha = opacity * (.72 + .28 * Math.sin(17 * t + p.phase));
          ctx.fillRect(dx, dy, length, p.size);
        } else {
          const radius = reach * p.size * (.58 * travel + .14 * drift);
          ctx.globalAlpha = opacity;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(p.angle + p.turn * t);
          ctx.drawImage(p.image, -radius, -.6 * radius, radius * 2, radius * 1.2);
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    sprays.length = 0;
    canvas.style.display = 'none';
    canvas.width = canvas.height = 1;
  }

  function tick(now) {
    ctx.clearRect(0, 0, w, h);
    for (let i = sprays.length - 1; i >= 0; i--) {
      if (now - sprays[i].start >= 1980) sprays.splice(i, 1);
      else draw(sprays[i], now);
    }
    if (sprays.length) frame = requestAnimationFrame(tick);
    else stop();
  }

  window.puff = (clientX, clientY, themeIndex = 0) => {
    if (!ctx || reduce.matches || document.hidden || !Number.isFinite(clientX) ||
        !Number.isFinite(clientY)) return;
    if (!frame) {
      w = innerWidth;
      h = innerHeight;
      const scale = Math.min(devicePixelRatio, 2, 2160 / Math.max(w, h));
      canvas.width = Math.ceil(w * scale);
      canvas.height = Math.ceil(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#fff3d9';
      canvas.style.display = 'block';
    }
    const index = colors[themeIndex] ? themeIndex : 0;
    const tint = textures[index] ||= Array.from({ length: 3 }, () => vapour(colors[index]));
    const reach = Math.max(94, Math.min(570, w * .48, h * .73, (w - clientX) * .94));
    if (sprays.length >= 2) sprays.shift();
    sprays.push({ x: clientX, y: clientY, reach, ...emit(reach, tint), start: performance.now() });
    if (!frame) frame = requestAnimationFrame(tick);
  };

  document.addEventListener('visibilitychange', () => { if (frame && document.hidden) stop(); });
  reduce.addEventListener('change', () => { if (frame && reduce.matches) stop(); });
  window.addEventListener('resize', () => {
    if (frame && (w !== innerWidth || h !== innerHeight)) stop();
  });
})();
