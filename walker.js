// A little traveller on the quay. Each frame is drawn on a 40 × 44 pixel grid.
(() => {
  'use strict';
  const street = document.getElementById('shops');
  if (!street || window.MoonWalker) return;
  const sprite = document.createElement('canvas');
  sprite.width = 40;
  sprite.height = 44;
  sprite.setAttribute('aria-hidden', 'true');
  sprite.style.cssText = [
    'position:absolute', 'pointer-events:none', 'user-select:none', 'z-index:3',
    'top:79%', 'height:9.8%', 'width:auto', 'max-width:none', 'image-rendering:pixelated',
    'transform:translate(-50%,-91%)'
  ].join(';');
  street.append(sprite);
  const ctx = sprite.getContext('2d');
  if (!ctx) return;

  const paint = {
    k: '#16182c', h: '#39223a', r: '#6c3942', u: '#a85842',
    a: '#d77c50', f: '#ffbc80', s: '#ffdc9b', i: '#fff4cd',
    y: '#ffca4c', m: '#ef8e32', o: '#b65b31', b: '#783544',
    w: '#fff19c', l: '#ffd36a', t: '#ffc1a3', p: '#ed805d',
    e: '#8d3142', d: '#da4042', c: '#ff6751', v: '#ffab69',
    n: '#213350', j: '#355272', g: '#13505c', z: '#11757a',
    q: '#28a294', x: '#86dbc0', B: '#855034', L: '#c68045',
    A: '#ffb865', R: '#573244', S: '#42344b'
  };
  function box(x, y, width, height, colour) {
    ctx.fillStyle = paint[colour] || colour;
    ctx.fillRect(x, y, width, height);
  }
  function stamp(x, y, lines) {
    lines.forEach((line, dy) => {
      for (let col = 0; col < line.length;) {
        const tag = line[col];
        let end = col + 1;
        while (line[end] === tag) end++;
        if (tag !== '.') box(x + col, y + dy, end - col, 1, tag);
        col = end;
      }
    });
  }
  // The hat rolls over the hairline. Highlights come from the shop windows.
  const hat = [
    '.......kkkk..........',
    '......kwiwylk........',
    '......klyymmk........',
    '.......kommk.........',
    '.....kkkyyykkkk......',
    '...kkoyllwwwwylkk....',
    '..kboyyymyyyllwlyk...',
    '..koymymmyylyyylyk...',
    '.kbomymyymyylyymmok..',
    '.koymmyyymyyyymmmmk..',
    'kbbkkkkkkkkkkkkkkkko.',
    'koyyyllyyyyllllwwwwyk',
    'koymyyymyymyymyylllyk',
    '.kkbooommmyyyymmmook.',
    '...kkkkkkkkkkkkkkkk..'
  ];
  const profile = [
    '..khrrhhhhhrhhhrhhk..',
    '.khhrhhrhhkhrrhkhsk..',
    '.khhhhhhhkskhhksfssk.',
    '.khhhhkkhsfskksssssk.',
    '..khhkfahfsssssssssk.',
    '..khhkpfafsssssssssik',
    '.khhhhkafsfsssssffsk.',
    '.khhkhkkafsfssssssk..',
    '..kk.khkraaffsssssk..',
    '.....kkhkkaaffffkk...',
    '.......khhkkkkkk.....'
  ];
  const front = [
    '..khrrhhhhrhhhrrhhk..',
    '.khhhrhrhhkhhrhhhrk..',
    '.khhkhhkhkskhhkhhhk..',
    '.khkskkskssskkskkhk..',
    '.khfssssssssssssfahk.',
    '.kkfssssssssssssfskk.',
    '.khfffssssssssfffsk..',
    '..khffssssssssssskk..',
    '...khfaffssssssskk...',
    '....kkkafssfffkkk....',
    '.......kkkkkkk.......'
  ];
  const jacket = [
    '..kkkkkkkkkkk..',
    '.kgxqqqqqxxqqk.',
    '.kgqzqzzzzqxqk.',
    '.kgqzzzzzzqxzk.',
    '.kgzzzgzzzqyyk.',
    '.kggzzgzzzzqzk.',
    '.kggzzzzggzqzk.',
    'kgjggzzzggzqyyk',
    'kgggggzzzzzzzzk',
    'knnggggggggggnk',
    '.kkkkkkkkkkkkk.'
  ];
  const bag = [
    '..kkkkkk..',
    '.kAALLLbk.',
    'kBBkkkkBbk',
    'kLAAALLLBk',
    'kLBBBBBLBk',
    'kBBLykBBbk',
    'kRBBkkBRbk',
    'kBkRBBRRbk',
    'kLAAALLRBk',
    'kLBByBBRBk',
    'kRBBBBBRbk',
    '.kRRRRRRk.',
    '..kkkkkk..'
  ];
  const collar = [
    '..kkkkkkkkkkk...',
    '.keedccccvvvckk.',
    'kedddccddddcccdk',
    '.kkeddddeeddddk.',
    '...kkkkkkkkkkk..'
  ];
  // Offsets of knee, ankle, and heel lift for the leg nearest the viewer.
  // The planted foot travels back while the other foot clears the pavement.
  const steps = [
    [ 2, 5, 0], [ 1, 3, 0], [ 0, 0, 0], [-2,-3, 0],
    [-3,-5, 1], [-2,-5, 3], [ 2,-1, 3], [ 3, 3, 2]
  ];
  function leg(x, pose, bob, near) {
    const [knee, ankle, lift] = pose;
    const foot = x + ankle;
    const high = 36 - lift;
    const kneeY = 34 + bob - (lift > 1 ? 1 : 0);
    for (let y = 31; y <= high; y++) {
      const dx = y <= kneeY ? knee : Math.round(knee + (ankle - knee) * (y - kneeY) / (high - kneeY));
      box(x + dx - 2, y, 5, 1, 'k');
      box(x + dx - 1, y, 3, 1, near ? 'j' : 'n');
      if (near) box(x + dx - 1, y, 1, 1, 'n');
    }
    stamp(foot - 2, high, near
      ? ['kkkkk..', 'kBLALk.', 'kBuLLLk', 'kkkkkkk']
      : ['kkkkk..', 'kRRBk..', 'kRBBBRk', 'kkkkkkk']);
  }
  function sleeve(x, y, swing, far) {
    for (let row = 0; row < 6; row++) {
      const dx = Math.round(swing * row / 5);
      box(x + dx - 2, y + row, 5, 1, 'k');
      box(x + dx - 1, y + row, 3, 1, far ? 'g' : 'z');
      if (!far) box(x + dx + 1, y + row, 1, 1, row < 2 ? 'x' : 'q');
    }
    stamp(x + swing - 2, y + 5, ['kgggk', 'kllmk', 'kfssk', '.kkk.']);
  }
  function scarf(bob, wave) {
    for (let x = 2; x < 17; x++) {
      const dy = Math.round(1.55 * Math.sin(x * 0.42 + wave) * (17 - x) / 15);
      const y = 21 + dy + bob + (x < 6 ? 1 : 0);
      box(x, y, 1, 5, 'k');
      box(x, y + 1, 1, 3, x === 5 || x === 6 ? 'v' : 'd');
      box(x, y + 1, 1, 1, x === 5 || x === 6 ? 'w' : 'c');
      if (x < 4) box(x, y + 2, 1, 1, 'k');
    }
    stamp(14, 20 + bob, collar);
  }
  function head(bob, looking, blink) {
    const x = looking ? 10 : 11, y = 12 + bob;
    stamp(x, y, looking ? front : profile);
    stamp(x, bob, hat);
    // Tiny stitched patch on the beanie.
    box(x + 4, 11 + bob, 3, 3, 'o');
    box(x + 4, 11 + bob, 2, 2, 'i');
    if (looking) {
      for (const dx of [7, 14]) {
        box(x + dx, y + (blink ? 6 : 4), 2, blink ? 1 : 3, 'k');
        if (!blink) box(x + dx, y + 4, 1, 1, 'i');
      }
      box(x + 4, y + 6, 2, 1, 'p');
      box(x + 15, y + 6, 2, 1, 'p');
      box(x + 10, y + 7, 2, 1, 'r');
    } else {
      box(x + 15, y + (blink ? 6 : 4), 2, blink ? 1 : 3, 'k');
      if (!blink) box(x + 15, y + 4, 1, 1, 'i');
      box(x + 12, y + 6, 3, 1, 'p');
      box(x + 17, y + 7, 1, 1, 'h');
    }
  }
  let x = 0.42, target = 0.54, facing = 1, step = 0;
  let visible = !('IntersectionObserver' in window), timer = 0;
  let idle = 0, requested = false, nextStop = 0;
  const stops = [0.76, 0.92, 0.55, 0.36, 0.18, 0.45, 0.64, 0.82, 0.30];
  function draw() {
    const moving = idle === 0;
    const bob = moving ? [0, 1, 0, 0][step % 4] : Number(idle % 16 > 11);
    const swing = moving ? [-3, -2, 0, 2, 3, 2, 0, -2][step] : 0;
    const glance = !moving && idle > 4 && idle < 22;
    ctx.clearRect(0, 0, 40, 44);
    ctx.save();
    if (facing < 0) {
      ctx.translate(40, 0);
      ctx.scale(-1, 1);
    }
    box(8, 39, 26, 2, '#1114294d');
    box(12, 38, 18, 4, '#13142b40');
    box(14, 39, 14, 2, '#10122e73');
    leg(20, moving ? steps[(step + 4) % 8] : [2, 2, 0], bob, false);
    leg(20, moving ? steps[step] : [-2, -2, 0], bob, true);
    sleeve(25, 24 + bob, -swing, true);
    stamp(14, 23 + bob, jacket);
    stamp(8, 21 + bob, bag);
    stamp(17, 23 + bob, ['kLAk', 'kBLk', 'kBBk', 'kBBk']);
    sleeve(19, 24 + bob, swing, false);
    scarf(bob, moving ? step * Math.PI / 4 : idle * Math.PI / 8);
    head(bob, glance, idle === 10 || idle === 27);
    ctx.restore();
    sprite.style.left = (100 * x).toFixed(3) + '%';
  }

  const blocked = () => !visible || document.hidden || document.body.dataset.paused === 'true';
  function schedule(delay = 110) {
    clearTimeout(timer);
    timer = blocked() ? 0 : setTimeout(tick, delay);
  }
  function tick() {
    timer = 0;
    if (blocked()) return;
    if (idle) {
      if (++idle > 32) {
        target = stops[nextStop++ % stops.length];
        idle = 0;
        requested = false;
      }
    } else {
      const distance = target - x;
      facing = Math.sign(distance) || facing;
      const stride = 0.098 * (941 / 1672) / 44 * 2.7;
      if (Math.abs(distance) <= stride) {
        x = target;
        idle = 1;
      } else {
        x += facing * stride;
        step = (step + 1) % 8;
      }
    }
    draw();
    schedule(idle ? 126 : requested ? 63 : 100);
  }
  function go(position) {
    if (!Number.isFinite(position)) return;
    target = Math.min(0.94, Math.max(0.06, position));
    // Key repeat can be faster than a step. Never postpone a pending step.
    if (idle || !timer) schedule(55);
    requested = true;
    idle = 0;
  }
  window.MoonWalker = {
    go,
    get position() { return x; },
    get target() { return target; }
  };
  function visit(event) {
    if (blocked()) return;
    const bounds = street.getBoundingClientRect();
    if (bounds.width) go((event.clientX - bounds.left) / bounds.width);
  }
  // Observe the gesture even when the scroll viewport captures the pointer.
  // Once it has crossed the threshold, returning to the start is still a drag.
  let press = null, lastDrag = -Infinity;
  const moved = event => Math.hypot(event.clientX - press.x, event.clientY - press.y) >= 8;
  street.addEventListener('pointerdown', event => {
    press = event.isPrimary && !event.button && !blocked()
      ? { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
      : null;
  }, { passive: true, capture: true });
  window.addEventListener('pointermove', event => {
    if (press && event.pointerId === press.id && moved(event)) press.dragged = true;
  }, { passive: true, capture: true });
  window.addEventListener('pointerup', event => {
    if (!press || event.pointerId !== press.id) return;
    if (press.dragged || moved(event)) lastDrag = event.timeStamp;
    else visit(event);
    press = null;
  }, { passive: true, capture: true });
  window.addEventListener('pointercancel', () => { press = null; }, { passive: true, capture: true });
  street.addEventListener('pointerover', event => {
    if (event.pointerType === 'mouse' && !event.buttons && !press &&
        event.timeStamp - lastDrag > 100 && event.target.closest('.door')) visit(event);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => schedule());
  new MutationObserver(() => schedule()).observe(document.body, {
    attributes: true,
    attributeFilter: ['data-paused']
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }).observe(street);
  }
  draw();
  schedule();
})();
