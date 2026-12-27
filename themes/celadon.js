// Celadon: a close view of crazed glaze, edge to edge.
(() => {
  // A small run of kiln firings; the day of the year picks one. [cell size in px, seed]
  const FIRINGS = [[108, 1187], [88, 2903], [128, 4211], [96, 5623], [116, 7349]];
  const SPOT = 320;

  function random(seed) {
    let s = seed;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  }

  function measure(points) {
    let area = 0, x = 0, y = 0;
    for (let i = 0; i < points.length; i++) {
      const [ax, ay] = points[i], [bx, by] = points[(i + 1) % points.length];
      const cross = ax * by - bx * ay;
      area += cross;
      x += (ax + bx) * cross;
      y += (ay + by) * cross;
    }
    return { points, area: Math.abs(area / 2), x: x / (3 * area), y: y / (3 * area) };
  }

  // Cuts a cell roughly across its longest side with a wandering crack that ends exactly on the old ones.
  function split(cell, rnd, wobble) {
    const { points } = cell;
    let long = 0, reach = -1;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 8;
      const along = points.map(([x, y]) => x * Math.cos(a) + y * Math.sin(a));
      const size = Math.max(...along) - Math.min(...along);
      if (size > reach) { reach = size; long = a; }
    }
    for (let attempt = 0; attempt < 5; attempt++) {
      const slide = (rnd() - .5) * reach * .28;
      const cx = cell.x + Math.cos(long) * slide, cy = cell.y + Math.sin(long) * slide;
      const angle = long + Math.PI / 2 + (rnd() - .5) * .9;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      let from = null, to = null;
      for (let i = 0; i < points.length; i++) {
        const [px, py] = points[i], [qx, qy] = points[(i + 1) % points.length];
        const sp = (py - cy) * dx - (px - cx) * dy, sq = (qy - cy) * dx - (qx - cx) * dy;
        if ((sp < 0) === (sq < 0)) continue;
        const t = sp / (sp - sq), x = px + (qx - px) * t, y = py + (qy - py) * t;
        const u = (x - cx) * dx + (y - cy) * dy;
        const hit = { i, u, point: [x, y] };
        if (u < 0 && (!from || u > from.u)) from = hit;
        if (u > 0 && (!to || u < to.u)) to = hit;
      }
      if (!from || !to || from.i === to.i) continue;
      const length = to.u - from.u, steps = Math.max(2, Math.round(length / 20));
      const inner = [];
      let drift = 0;
      for (let s = 1; s < steps; s++) {
        drift = drift * .55 + (rnd() - .5) * wobble;
        const u = from.u + length * s / steps;
        inner.push([cx + dx * u - dy * drift, cy + dy * u + dx * drift]);
      }
      const walk = (start, end) => {
        const out = [];
        for (let i = (start + 1) % points.length; ; i = (i + 1) % points.length) {
          out.push(points[i]);
          if (i === end) return out;
        }
      };
      const one = measure([from.point, ...walk(from.i, to.i), to.point, ...[...inner].reverse()]);
      const two = measure([to.point, ...walk(to.i, from.i), from.point, ...inner]);
      if (Math.min(one.area, two.area) < cell.area * .2) continue;
      const line = [from.point, ...inner, to.point];
      return {
        cells: [one, two],
        d: 'M' + line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'),
        x: cx + dx * (from.u + to.u) / 2, y: cy + dy * (from.u + to.u) / 2
      };
    }
    return null;
  }

  // Keeps cutting the largest cell that is still over its own size limit.
  function craze(cells, rnd, limit, wobble) {
    const cracks = [];
    const limits = new Map();
    for (;;) {
      let target = null;
      for (const cell of cells) {
        if (!limits.has(cell)) limits.set(cell, limit());
        if (cell.area > limits.get(cell) && (!target || cell.area > target.area)) target = cell;
      }
      if (!target) return cracks;
      const cut = split(target, rnd, wobble);
      if (!cut) { limits.set(target, Infinity); continue; }
      cells.splice(cells.indexOf(target), 1, ...cut.cells);
      cracks.push(cut);
    }
  }

  const rectangle = (x, y, w, h) => measure([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const path = (d, stroke, width, opacity, shift = 0) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"${shift ? ` transform="translate(${shift} ${shift})"` : ''}/>`;
  // A crack in glaze is a dim line with a bright lip where light catches the far side of it.
  const crack = (d, width, dark, light) => path(d, '#f4faef', width * 1.1, light, 1.3) + path(d, '#35574a', width, dark);
  const join = cracks => cracks.map(c => c.d).join('');

  // How far in from the nearest edge: 0 at the rim, 1 at the middle.
  const depth = (p, w, h) => Math.max(0, Math.min(p.x, w - p.x, p.y * w / h, (h - p.y) * w / h)) / (w / 2);
  const inside = (p, r, pad) => p.x > r.left - pad && p.x < r.right + pad && p.y > r.top - pad && p.y < r.bottom + pad;

  // Rectangles that must stay quiet: words and buttons.
  function quietAreas() {
    return ['#clock', '#date', '.orb', '#status', '#timer', '#stats', '.controls', '#pebble']
      .map(selector => document.querySelector(selector).getBoundingClientRect())
      .filter(r => r.width && r.height);
  }

  function draw(firing, w, h) {
    const [size, seed] = FIRINGS[firing];
    const rnd = random(seed);
    const cell = size * Math.min(1.15, Math.max(.7, Math.min(w, h) / 800));
    const cells = [rectangle(-30, -30, w + 60, h + 60)];
    const oldest = craze(cells, rnd, () => cell * cell * (5 + rnd() * 5), 9);
    const younger = craze(cells, rnd, () => cell * cell * (.6 + rnd() * rnd() * 2.6), 6);
    const quiet = quietAreas();
    const clock = quiet.slice(0, 2);

    // Finer branches: five bands of cells and of secondary cracks, ordered from the edges inward.
    const bands = items => {
      const sorted = [...items].sort((a, b) => depth(a, w, h) - depth(b, w, h));
      return [0, 1, 2, 3, 4].map(k => sorted.slice(Math.round(sorted.length * k / 5), Math.round(sorted.length * (k + 1) / 5)));
    };
    const visible = cells.filter(c => c.x > 0 && c.x < w && c.y > 0 && c.y < h && !clock.some(r => inside(c, r, 30)));
    const fine = bands(visible).map(band => join(craze([...band], rnd, () => cell * cell * (.2 + rnd() * .3), 4)));
    const gold = bands(younger.filter(c => !clock.some(r => inside(c, r, 24)))).map(join);

    const spots = [];
    const spotCount = w < 600 ? [3, 2, 3] : [4, 4, 5];
    spotCount.forEach((count, stage) => {
      let placed = 0;
      for (let tries = 0; placed < count && tries < 600; tries++) {
        const p = { x: 14 + rnd() * (w - 28), y: 14 + rnd() * (h - 28) };
        // Each arrival sits a little further in than the one before.
        if (depth(p, w, h) > [.35, .55, .8][stage] || quiet.some(r => inside(p, r, 28)) ||
          spots.some(s => Math.hypot(s.x - p.x, s.y - p.y) < 90)) continue;
        spots.push({ ...p, stage: stage + 3, r: 3 + rnd() * rnd() * 4.5, turn: rnd() * 180, flat: .68 + rnd() * .28 });
        placed++;
      }
    });

    const svg = body => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
    const old = join(oldest), young = join(younger);
    const spot = s => `<g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.turn.toFixed(0)})">
      <ellipse rx="${(s.r * 2.7).toFixed(1)}" ry="${(s.r * 2.7 * s.flat).toFixed(1)}" fill="url(#cd-bloom)"/>
      <ellipse rx="${(s.r * 1.5).toFixed(1)}" ry="${(s.r * 1.5 * s.flat).toFixed(1)}" fill="url(#cd-iron)"/></g>`;
    // Soft all the way out, so the iron reads as part of the glaze rather than something on it.
    const bloom = `<defs>
      <radialGradient id="cd-bloom"><stop offset="0" stop-color="#8a6a2c" stop-opacity=".32"/><stop offset=".55" stop-color="#8f7c40" stop-opacity=".14"/><stop offset="1" stop-color="#8f7c40" stop-opacity="0"/></radialGradient>
      <radialGradient id="cd-iron"><stop offset="0" stop-color="#5b3714" stop-opacity=".76"/><stop offset=".45" stop-color="#7a5020" stop-opacity=".58"/><stop offset="1" stop-color="#8a6a2c" stop-opacity="0"/></radialGradient></defs>`;

    return {
      rest: svg(crack(old, 1.3, .2, .2) + crack(young, .8, .11, .12)),
      cool: svg(crack(old, 1.6, .42, .5) + crack(young, 1, .36, .4)),
      stain: svg(path(old, '#a9772f', 7, .13) + path(old, '#6b4017', 1.5, .62)),
      growth: [0, 1, 2, 3, 4].map(k => svg(
        (k === 2 ? bloom : '') +
        crack(fine[k], .7, .4, .3) +
        path(gold[k], '#8d6524', 1.1, .5) +
        // The oldest cracks take on more tea as the hours pass.
        (k === 1 || k === 3 ? path(old, '#8a5a1e', k === 1 ? 4 : 2, .14) : '') +
        (k === 4 ? path(old, '#4a2a10', 1.1, .4) : '') +
        spots.filter(s => s.stage === k + 1).map(spot).join('')
      ))
    };
  }

  // The hidden net that shows where the glaze is warmed.
  function warmNet() {
    const rnd = random(389);
    const cells = [rectangle(0, 0, SPOT, SPOT)];
    const d = join(craze(cells, rnd, () => 1700 + rnd() * 2600, 5));
    return `<svg viewBox="0 0 ${SPOT} ${SPOT}">${path(d, '#fffdf2', 1, .55, 1.1)}${path(d, '#4f5a3c', .8, .36)}</svg>`;
  }

  let scene = null, built = null, layers = null, spots = [], turn = 0, rest = 0, cooling = 0, last = null;

  function firingOf(date) {
    const day = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 864e5);
    return day % FIRINGS.length;
  }

  function ensure(firing) {
    const w = innerWidth, h = innerHeight;
    // A phone's address bar changes the height a little; that is not worth a new firing.
    if (!w || !h || (built && built.firing === firing && built.w === w && Math.abs(built.h - h) < 160)) return;
    const art = draw(firing, w, h);
    layers.rest.innerHTML = art.rest;
    layers.cool.innerHTML = art.cool;
    layers.stain.innerHTML = art.stain;
    art.growth.forEach((svg, k) => { layers.growth[k].innerHTML = svg; });
    built = { firing, w, h };
  }

  function cool() {
    clearTimeout(rest);
    clearTimeout(cooling);
    last = null;
    spots.forEach(spot => spot.classList.remove('on'));
  }

  function warm(x, y) {
    cool();
    turn = 1 - turn;
    const spot = spots[turn];
    spot.style.left = `${x - SPOT / 2}px`;
    spot.style.top = `${y - SPOT / 2}px`;
    spot.firstElementChild.style.transform = `rotate(${Math.round(x * 7 + y * 3) % 360}deg)`;
    spot.classList.add('on');
    last = { x, y };
    cooling = setTimeout(cool, 7000);
  }

  function touch(event) {
    const state = Stillwake.state('celadon');
    return state.active && state.scenery && !state.hidden && Stillwake.isEmptySpace(event.target);
  }

  Stillwake.theme('celadon', {
    catalog: { group: 'Quiet rituals', brief: 'Pale grey-green glaze seen close, its fine crackle slowly showing as it cools.', colors: ['#b7c9b6', '#7f9f8c', '#8a6232'] },
    copy: {
      line: 'The glaze is still cooling. Still awake at $(Get-Date -Format T)',
      ok: 'A fine crackle is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The glaze slipped. Copy it by hand:',
      label: 'A piece of glaze: open settings'
    },
    markup: {
      scene: `<div id="celadon-scene" class="scene" aria-hidden="true">
        <div class="cd-layer cd-glaze"></div>
        <div class="cd-layer cd-rest"></div>
        <div class="cd-layer cd-cool"></div>
        <div class="cd-layer cd-stain"></div>
        ${[1, 2, 3, 4, 5].map(k => `<div class="cd-layer cd-grow cd-g${k}"></div>`).join('')}
        <div class="cd-spot"><div></div></div><div class="cd-spot"><div></div></div>
        <div class="cd-clear cd-clear-head"></div>
        <div class="cd-sheen"></div>
        <div class="cd-light"></div>
      </div>`,
      art: `<svg class="art art-celadon" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M9 23C8 11 19 4 34 5s23 8 22 19-12 16-27 15S10 34 9 23Z" fill="#b7cbb8" stroke="#2c4a3c" stroke-width="1.6"/>
        <path d="M11 17l14 6 7-17M25 23l-4 15M25 23l17 3 13-7M42 26l-3 13M32 14l14 1" fill="none" stroke="#2c4a3c" stroke-width="1" stroke-linejoin="round"/>
        <path d="M17 12q7-5 15-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      </svg>`
    },
    setup() {
      scene = document.getElementById('celadon-scene');
      const pick = name => scene.querySelector(`.cd-${name}`);
      layers = { rest: pick('rest'), cool: pick('cool'), stain: pick('stain'), growth: [...scene.querySelectorAll('.cd-grow')] };
      spots = [...scene.querySelectorAll('.cd-spot')];
      const net = warmNet();
      spots.forEach(spot => { spot.firstElementChild.innerHTML = net; });

      document.addEventListener('pointerdown', event => {
        if (event.button === 0 && touch(event)) warm(event.clientX, event.clientY);
      }, { passive: true });
      // A mouse has to linger before the spot warms.
      document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(rest);
        const x = event.clientX, y = event.clientY;
        if (!touch(event) || (last && Math.hypot(x - last.x, y - last.y) < 90)) return;
        rest = setTimeout(() => warm(x, y), 600);
      }, { passive: true });
    },
    // The date picks the firing and the time awake sets the growth; neither is stored.
    sync(state) {
      if (!state.active || !state.scenery || !scene) return;
      const firing = firingOf(state.now);
      if (document.documentElement.dataset.cdFiring !== String(firing)) document.documentElement.dataset.cdFiring = firing;
      ensure(firing);
      const minutes = Stillwake.sessionMs() / 6e4;
      const stage = [5, 15, 30, 60, 120].filter(m => minutes >= m).length;
      if (scene.dataset.stage !== String(stage)) {
        scene.dataset.stage = stage;
        for (let k = 1; k <= 5; k++) scene.classList.toggle(`cd-s${k}`, stage >= k);
      }
    },
    settle() { if (scene) cool(); }
  });
})();
