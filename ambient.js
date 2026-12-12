// Coordinates follow the painted panorama. CSS scales the whole layer with the street.
(() => {
  'use strict';
  const street = document.getElementById('shops');
  if (!street || street.querySelector('.ambient')) return;

  const canvas = document.createElement('canvas');
  canvas.width = 1672;
  canvas.height = 941;
  canvas.className = 'ambient';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  street.append(canvas);

  // Cache the soft edges once. The same small brush paints vapour and glints.
  function brush(rgb) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 64;
    const c = tile.getContext('2d');
    const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [stop, opacity] of [[0, 1], [.28, .72], [.65, .19], [1, 0]]) {
      gradient.addColorStop(stop, 'rgba(' + rgb + ',' + opacity + ')');
    }
    c.fillStyle = gradient;
    c.fillRect(0, 0, 64, 64);
    return tile;
  }
  const pearl = brush('255,252,241');
  const gold = brush('255,195,78');
  const blue = brush('158,225,255');
  const rose = brush('255,161,213');
  function dab(tile, x, y, w, h, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(tile, x - w, y - h, 2 * w, 2 * h);
  }

  function steam(t) {
    // The three wisps lift from behind the skewers, then diffuse below the shade.
    for (let i = 0; i < 3; ++i) {
      for (let j = 0; j < 11; ++j) {
        const u = (j / 11 + t / (3.1 + .47 * i) + i * .32) % 1;
        const curl = Math.sin(9 * u - 1.57 * t + 2.3 * i);
        const x = 734 + 15 * i + (4 + 6 * u) * curl + u * 5 * Math.sin(t + i);
        const y = 555 - u * (60 - 4 * i);
        const width = 6 + u * 10;
        const opacity = (.12 + .055 * Math.cos(11 * u - 2.2 * t + i)) * Math.sin(Math.PI * u);
        dab(pearl, x, y, width, width * 1.25, opacity);
      }
    }
  }

  const lamps = [[70, 400, 54], [178, 466, 33], [569, 462, 35], [749, 495, 38],
    [877, 270, 32], [960, 270, 30], [1001, 491, 24], [1207, 469, 38],
    [1363, 469, 36], [1588, 420, 51]];
  const stars = [[396, 19], [540, 20], [652, 103], [770, 54], [844, 19],
    [943, 116], [1005, 28], [1116, 52], [1135, 102], [1247, 46], [1344, 78], [1384, 44]];
  function lights(t, night) {
    lamps.forEach(([x, y, radius], i) => {
      const waver = .5 + .31 * Math.sin(t * 1.6 + i * 5) + .19 * Math.sin(t * 2.55 + i);
      dab(gold, x, y, radius, radius, night * (.035 + waver * .13));
    });
    if (!night) return;
    stars.forEach(([x, y], i) => {
      const pulse = (.5 + .5 * Math.cos(t * (1.1 + i * .073) + i * 2.4)) ** 5 * night;
      if (pulse < .025) return;
      dab(blue, x, y, 14, 14, pulse * .48);
      dab(pearl, x, y, 2, 5 + pulse * 6, pulse);
      dab(pearl, x, y, 4 + pulse * 4, 1.5, pulse);
    });
  }

  // Each group follows an existing column of reflected colour, below the stone quay.
  const columns = [[74, gold], [160, rose], [233, gold], [322, gold], [405, blue],
    [515, rose], [651, gold], [765, gold], [886, gold], [968, rose], [1042, gold],
    [1135, blue], [1210, rose], [1279, blue], [1342, gold], [1463, rose], [1539, rose], [1598, gold]];
  function water(t, night) {
    columns.forEach(([center, colour], i) => {
      for (let j = 0; j < 9; ++j) {
        const phase = i * 11 + j * 6.9;
        const y = 797 + (j * 43 + i * 37) % 140;
        const x = center + 21 * Math.sin(phase) + 7 * Math.sin(t * .82 + y);
        const crest = .5 + .5 * Math.sin(t * 1.95 + phase + y * .12);
        const alpha = crest * crest * (.44 + night * .16);
        if (alpha < .035) continue;
        const width = 5 + 11 * crest + 3 * Math.cos(i + j);
        dab(colour, x, y, width, 2.2, alpha);
        dab(pearl, x - width * .18, y, width * .64, 1.5, alpha * .85);
      }
    });
  }

  const root = document.documentElement;
  let visible = true, timer = 0, frame = 0, previous = 0, time = 0;
  function paint() {
    const period = root.dataset.time;
    const night = period === 'night' ? 1 : period === 'dusk' ? .62 : 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    steam(time);
    lights(time, night);
    water(time, night);
  }
  function tick(now) {
    if (previous) time += Math.min(.2, (now - previous) / 1000);
    previous = now;
    paint();
    // Slow motion needs only about twelve repaints a second.
    timer = setTimeout(() => { frame = requestAnimationFrame(tick); }, 75);
  }
  function sync() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    previous = 0;
    if (document.hidden || !visible) return;
    if (document.body.dataset.paused === 'true') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  const changes = new MutationObserver(sync);
  changes.observe(document.body, { attributeFilter: ['data-paused'] });
  changes.observe(root, { attributeFilter: ['data-time'] });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(street);
  }
  sync();
})();
