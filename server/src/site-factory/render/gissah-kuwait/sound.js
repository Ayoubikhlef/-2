(() => {
  'use strict';

  // Each scene has a low wash, a finer layer of air and a sparse pitched echo.
  // Band parameters are centre frequency, gain, swell rate and modulation depth.
  const scenes = [
    { bands: [[340, .38, .14, .63], [1350, .07, .26, .81]],
      notes: [[.65, 587], [1.9, 880], [9, 440], [15, 659]], decay: 1.7 },
    { bands: [[210, .36, .073, .55], [820, .09, .119, .71]],
      notes: [[1, 220], [6, 330], [14, 294]], decay: 2.4 },
    { bands: [[160, .25, .056, .34], [1750, .021, .185, .69]],
      notes: [[.5, 294], [4, 440], [11, 349], [13.5, 220]], decay: 2.1 }
  ];
  let context, master, buses, sleepTimer;
  let current = 0;
  let enabled = false;

  function gain(output, level) {
    const node = context.createGain();
    node.gain.value = level;
    node.connect(output);
    return node;
  }

  function loop(buffer, output) {
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.loop = true;
    node.connect(output);
    node.start();
  }

  // Bake the soft attacks and tails into a looping buffer. All tails wrap at
  // the loop boundary, so scene changes need no timers or new audio nodes.
  function echoes({ notes, decay }, sine) {
    const rate = sine.length;
    const buffer = context.createBuffer(1, rate * 23, rate);
    const data = buffer.getChannelData(0);
    const release = Math.exp(-1 / (rate * decay));
    const attack = release ** 7;
    for (const [start, hz] of notes) {
      let tail = .017;
      let onset = 1;
      for (let i = 0; i < rate * decay * 6; i++) {
        const phase = hz * i;
        const tone = sine[phase % rate] + .35 * sine[(phase + i) % rate]
          + .14 * sine[(2 * phase + 3 * i) % rate];
        data[(start * rate + i) % data.length] += tail * (1 - onset) * tone;
        tail *= release;
        onset *= attack;
      }
    }
    return buffer;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    context = new Audio();
    master = gain(context.destination, 0);
    const noise = context.createBuffer(2, 24000 * 9, 24000);
    for (let channel = 0; channel < 2; channel++) {
      const data = noise.getChannelData(channel);
      for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
    }
    const sine = new Float32Array(12000);
    for (let i = 0; i < sine.length; i++) sine[i] = Math.sin(2 * Math.PI * i / sine.length);
    buses = scenes.map(scene => {
      const bus = gain(master, 0);
      for (const [hz, volume, speed, depth] of scene.bands) {
        const wash = gain(bus, volume);
        const swell = context.createOscillator();
        swell.frequency.value = speed;
        swell.connect(gain(wash.gain, volume * depth));
        swell.start();
        const filter = context.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.35;
        filter.frequency.value = hz;
        filter.connect(wash);
        loop(noise, filter);
      }
      loop(echoes(scene, sine), bus);
      return bus;
    });
  }

  function select(index) {
    if (!Number.isInteger(index) || !scenes[index]) return;
    current = index;
    if (!enabled) return;
    buses.forEach((bus, i) => {
      bus.gain.setTargetAtTime(i === current ? 1 : 0, context.currentTime, .32);
    });
  }

  function pause() {
    if (context && context.state === 'running') context.suspend().catch(() => {});
  }

  async function toggle(index = current) {
    clearTimeout(sleepTimer);
    if (enabled) {
      enabled = false;
      master.gain.setTargetAtTime(0, context.currentTime, .042);
      sleepTimer = setTimeout(pause, 320);
      return false;
    }
    try {
      if (!context) init();
      enabled = true;
      select(index);
      master.gain.setTargetAtTime(.68, context.currentTime, .16);
      if (!document.hidden) await context.resume();
      return enabled;
    } catch {
      enabled = false;
      if (context) context.close().catch(() => {});
      context = master = buses = null;
      return false;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (enabled) context.resume().catch(() => {});
  });
  window.atmosphere = { toggle, select };
})();
