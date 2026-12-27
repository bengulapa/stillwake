// Clover: a field of white clover seen slightly from above. A tap sends a soft ripple of lighter green outward and the field remembers it for a few minutes.
(() => {
  const app = Stillwake;
  const TAU = Math.PI * 2;
  const rng = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const f = n => Math.round(n * 10) / 10;
  const STAGES = [5, 15, 30, 60, 120];

  // Where the four-leaf clover can be, as fractions of the screen: clear of the clock, the button, the footer and the edge leaves.
  const SPOTS = [[.19, .31], [.28, .55], [.10, .40], [.20, .72], [.30, .30], [.80, .36], [.69, .56], [.80, .20], [.70, .30], [.82, .62]];
  // White clover heads (arrive at 5 minutes), in two groups so the second group follows a little later.
  const FLOWERS = [[.14, .22], [.26, .40], [.12, .50], [.24, .66], [.20, .80], [.84, .28], [.73, .44], [.88, .56], [.74, .66]];
  const BEE_PATHS = [[0, 1, 2, 3], [5, 6, 8, 7]];
  const BUTTERFLY_PATH = [[.84, .28, 9], [.60, .30, 0], [.26, .40, 9], [.20, .80, 8], [.40, .88, 0], [.74, .66, 9], [.88, .56, 8]];
  const LADYBIRD_PATH = [[.19, .53, 10], [.255, .55, 10], [.225, .62, 10]];

  let scene = null, base = null, things = null, fx = null, nearL = null, nearR = null, keys = null;
  let built = '', size = { w: 0, h: 0, u: 1 }, resizeTimer = null, lastLive = null, luckyDay = '', latestNow = null;
  const ripples = new Set(), trail = [];
let sets = [], stamps = [];
  let lastTap = -1e9;

  // A leaflet is a soft heart, pointing up from the origin, in units of its own length.
  const LEAFLET = [[-.38, -.1], [-.55, -.55], [-.36, -.82], [-.24, -1], [-.07, -.98], [0, -.84], [.07, -.98], [.24, -1], [.36, -.82], [.55, -.55], [.38, -.1], [0, 0]];
  function leaf(x, y, R, rot, count, r) {
    let lf = '', vn = '';
    for (let i = 0; i < count; i++) {
      const a = rot + i * TAU / count + (r() - .5) * .26, len = R * (.9 + r() * .22), wid = .86 + r() * .3;
      const c = Math.cos(a), s = Math.sin(a);
      const ox = x + s * R * .08, oy = y - c * R * .08;
      const P = (px, py) => `${f(ox + (px * wid * len) * c - (py * len) * s)} ${f(oy + (px * wid * len) * s + (py * len) * c)}`;
      lf += `M${P(0, 0)}C${P(...LEAFLET[0])} ${P(...LEAFLET[1])} ${P(...LEAFLET[2])}C${P(...LEAFLET[3])} ${P(...LEAFLET[4])} ${P(...LEAFLET[5])}C${P(...LEAFLET[6])} ${P(...LEAFLET[7])} ${P(...LEAFLET[8])}C${P(...LEAFLET[9])} ${P(...LEAFLET[10])} ${P(...LEAFLET[11])}Z`;
      vn += `M${P(-.27, -.5)}Q${P(0, -.68)} ${P(.27, -.5)}`;
    }
    return { lf, vn };
  }
  const leafHtml = (d, k, id = '') => `<path class="cl-lf"${id ? ` id="${id}-lf"` : ''} style="--k:${k}" d="${d.lf}"/><path class="cl-vn"${id ? ` id="${id}-vn"` : ''} style="--k:${k}" d="${d.vn}"/>`;

  // Each leaf grows a little larger toward the bottom of the screen, as if the field ran away from you.
  const leafSize = y => 30 * size.u * (.5 + .95 * y / size.h);

  function fieldHtml() {
    const { w, h, u } = size, r = rng(7), list = [];
    let y = -10 * u;
    while (y < h + 40 * u) {
      const R = leafSize(Math.max(0, y));
      for (let x = -R; x < w + R; x += R * 1.5) {
        const cx = x + (r() - .5) * R * 1.3, cy = y + (r() - .5) * R * .9;
        const patch = 4 * Math.sin(cx / (190 * u) + cy / (260 * u)) * Math.cos(cy / (150 * u) - 1);
        list.push({ cx, cy, R: leafSize(Math.max(0, cy)) * (.88 + r() * .26), rot: r() * TAU, k: f(patch + (r() - .5) * 4.5 - cy / h * 2) });
      }
      y += R * .9;
    }
    list.sort((a, b) => a.cy - b.cy);
    const leaves = list.map(l => leafHtml(leaf(l.cx, l.cy, l.R, l.rot, 3, r), l.k)).join('');
    return `<rect class="cl-ground" width="${w}" height="${h}"/><g id="cl-field-g">${leaves}<g id="cl-lucky">${leafHtml({ lf: '', vn: '' }, 6, 'cl-lucky')}</g></g>`;
  }

  // One four-leaf clover, somewhere new each day. It is part of the field, so a ripple lights it like any other leaf.
  function dayNumber(now) { return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5); }
  function placeLucky(now) {
    const day = dayNumber(now);
    if (!built || luckyDay === `${built}|${day}`) return;
    luckyDay = `${built}|${day}`;
    const [fx0, fy0] = SPOTS[(day * 7) % SPOTS.length];
    const x = fx0 * size.w, y = fy0 * size.h;
    const d = leaf(x, y, leafSize(y) * 1.05, ((day * 53) % 360) * Math.PI / 180, 4, rng(day));
    base.querySelector('#cl-lucky-lf').setAttribute('d', d.lf);
    base.querySelector('#cl-lucky-vn').setAttribute('d', d.vn);
  }

  // White clover: a round head of small florets on a stem that ends under a leaf.
  function flower(cx, cy, R, seed, aged) {
    const r = rng(seed);
    const stem = `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(R)})"><ellipse cx=".3" cy=".55" rx="1.05" ry=".9" fill="#04140a" opacity=".3"/><path d="M0 0Q.6 1.5 .35 2.9" fill="none" stroke="#4f8a45" stroke-width=".17" stroke-linecap="round"/></g>`;
    // A compact ball of many small florets, shaded a little toward the lower right; older heads brown at the rim.
    let head = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(r() * 360)}) scale(${f(R)})"><circle r=".8" fill="#cdd2b0"/>`;
    [[0, 1, 0], [.34, 6, .3], [.6, 11, .1], [.78, 15, .5]].forEach(([d, n, off], ring) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n + off + (r() - .5) * .04) * 6.283, rad = d * (1 + (r() - .5) * .08);
        const shade = Math.cos(a - .8) * d, old = aged && ring === 3 && r() < .5;
        const tone = old ? '#d6c391' : shade < -.2 ? '#fbf9ef' : shade > .35 ? '#e3dfc8' : '#f4f1e2';
        head += `<ellipse cx="${f(Math.cos(a) * rad)}" cy="${f(Math.sin(a) * rad)}" rx="${ring === 3 ? .17 : .2}" ry=".13" transform="rotate(${f(a * 57.3)} ${f(Math.cos(a) * rad)} ${f(Math.sin(a) * rad)})" fill="${tone}" stroke="#c4c3a2" stroke-width=".03"/>`;
      }
    });
    head += `</g>`;    return { stem, head };
  }
  function beeSvg() {
    return `<svg viewBox="-22 -22 44 44" aria-hidden="true">
      <ellipse cx="7" cy="12" rx="7" ry="10" fill="#04140a" opacity=".25"/>
      <g fill="#e9f3f4" fill-opacity=".62" stroke="#b6ccd2" stroke-width=".5">
        <ellipse cx="-10" cy="-4" rx="10" ry="4.6" transform="rotate(-28 -10 -4)"/><ellipse cx="10" cy="-4" rx="10" ry="4.6" transform="rotate(28 10 -4)"/>
        <ellipse cx="-7" cy="2" rx="6.4" ry="3.2" transform="rotate(-8 -7 2)"/><ellipse cx="7" cy="2" rx="6.4" ry="3.2" transform="rotate(8 7 2)"/>
      </g>
      <ellipse cx="0" cy="8" rx="5.8" ry="9" fill="#e2a818"/>
      <path d="M-5.6 4.6Q0 7 5.6 4.6L5.8 8Q0 10.4-5.8 8Z" fill="#2b1e0f"/><path d="M-4.9 11Q0 13.2 4.9 11L4.2 14.2Q0 15.8-4.2 14.2Z" fill="#2b1e0f"/>
      <path d="M-1 16.6L0 19.4L1 16.6Z" fill="#2b1e0f"/>
      <ellipse cx="0" cy="-2" rx="5.2" ry="4.8" fill="#b5801a"/><ellipse cx="0" cy="-3.4" rx="4" ry="2.6" fill="#7b5314" opacity=".55"/>
      <circle cx="0" cy="-8.4" r="3.4" fill="#2b1e0f"/><circle cx="-2" cy="-9.6" r=".9" fill="#7a6a58"/><circle cx="2" cy="-9.6" r=".9" fill="#7a6a58"/>
      <path d="M-1.2 -11.3Q-3.4 -15-5.4 -15M1.2 -11.3Q3.4 -15 5.4 -15" fill="none" stroke="#2b1e0f" stroke-width=".8" stroke-linecap="round"/>
    </svg>`;
  }

  function ladybirdSvg(body, spots, headTone) {
    const dots = spots.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`).join('');
    return `<svg viewBox="-12 -14 24 28" aria-hidden="true">
      <ellipse cx="2" cy="3" rx="8.4" ry="9.6" fill="#04140a" opacity=".28"/>
      <path d="M-9 -4L-12 -6M-9 1L-12.4 1.4M-8 6L-11 9M9 -4L12 -6M9 1L12.4 1.4M8 6L11 9" stroke="#15110e" stroke-width="1" stroke-linecap="round"/>
      <path d="M-1.4 -10L-3.6 -13.6M1.4 -10L3.6 -13.6" stroke="#15110e" stroke-width=".8" stroke-linecap="round"/>
      <path d="M-4.4 -8.6Q0 -12.4 4.4 -8.6L3.6 -5H-3.6Z" fill="#17120f"/><path d="M-3.6 -9.2L-1.6 -7.6L-3.8 -6.6ZM3.6 -9.2L1.6 -7.6L3.8 -6.6Z" fill="${headTone}"/>
      <path d="M0 -6.6C7.6 -6.6 9 .4 8.2 6C7.6 11 4 13 0 13C-4 13 -7.6 11 -8.2 6C-9 .4 -7.6 -6.6 0 -6.6Z" fill="${body}"/>
      <path d="M0 -6.2V13" stroke="#17120f" stroke-width=".8"/>
      <g fill="#17120f">${dots}</g>
      <path d="M-5.6 -2.6Q-4.6 -5 -1.8 -5.4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>
    </svg>`;
  }

  function butterflyWing() {
    return `<svg viewBox="-26 -26 26 52" aria-hidden="true">
      <path d="M-1 -4C-6 -16-18 -25-24 -19C-28 -12-17 -1-2 2Z" fill="#efd445" stroke="#5a4a1a" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-1 -3C-5 -12-14 -19-20 -16" fill="none" stroke="#f9ec8e" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
      <circle cx="-13" cy="-9" r="2" fill="#5a4a1a"/>
      <path d="M-1 3C-11 1-21 8-16 17C-12 22-3 16-1 7Z" fill="#e8cd3e" stroke="#7a6422" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="-9" cy="10" r="2.4" fill="#e58f2a"/>
    </svg>`;
  }
  const butterflyHtml = () => `<div class="cl-bfw cl-bfl">${butterflyWing()}</div><div class="cl-bfw cl-bfr">${butterflyWing()}</div>
    <svg class="cl-bfb" viewBox="-4 -26 8 52" aria-hidden="true"><ellipse cx="0" cy="3" rx="1.7" ry="12" fill="#3a3220"/><circle cx="0" cy="-10" r="2.4" fill="#2a2418"/><path d="M-.8 -12Q-4 -19-6 -22M.8 -12Q4 -19 6 -22" fill="none" stroke="#2a2418" stroke-width=".7"/><circle cx="-6" cy="-22.4" r="1" fill="#2a2418"/><circle cx="6" cy="-22.4" r="1" fill="#2a2418"/></svg>`;

  function snailSvg() {
    return `<svg viewBox="0 0 70 46" aria-hidden="true">
      <ellipse cx="34" cy="42" rx="32" ry="4" fill="#04140a" opacity=".32"/>
      <path d="M4 41C3 36 8 33 14 33C20 33 26 31 34 31C48 31 56 32 60 29C62 22 62 14 63 10C64 8 66 8 66 11C66 18 66 24 67 30C68 36 66 41 60 41Z" fill="#b8a98d"/>
      <path d="M10 39C16 37 26 38 36 38C46 38 56 38 64 37" fill="none" stroke="#9c8d72" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M63 10L59 1M66 10L68 1" stroke="#a89a7e" stroke-width="1.6" stroke-linecap="round"/><circle cx="59" cy=".9" r="1.5" fill="#2a2418"/><circle cx="68" cy=".9" r="1.5" fill="#2a2418"/>
      <path d="M62 20L58 19M67 20L70 19" stroke="#a89a7e" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="30" cy="22" r="17" fill="#8d5a2c"/>
      <path d="M30 22m-1 0a1 1 0 1 1 2 0a4 4 0 1 1-4-4a8 8 0 1 1 8 8a13 13 0 1 1-13-13a17 17 0 0 1 17 17" fill="none" stroke="#cf9a5a" stroke-width="2" stroke-linecap="round"/>
      <path d="M17 12Q23 4 33 6" fill="none" stroke="#e9c690" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
    </svg>`;
  }

  // Keyframes for a creature that visits points and lingers at some of them. Points are [x, y, hold] in fractions of the screen.
  function flightKeyframes(name, points, wobble, rotates) {
    const { w, h, u } = size, rr = rng(name.length * 31 + points.length);
    const pts = points.map(([x, y, hold]) => ({ x: x * w, y: y * h, hold }));
    const total = pts.reduce((a, p) => a + p.hold, 0), travel = Math.max(10, 100 - total);
    const segs = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) + 1;
      return { dx, dy, len, head: Math.atan2(dx, -dy) * 180 / Math.PI, bend: (rr() - .5) * 2 * wobble * u };
    });
    const sum = segs.reduce((a, s) => a + s.len, 0);
    let head = segs[0].head, t = 0, css = '';
    const heads = segs.map(s => { while (s.head - head > 180) s.head -= 360; while (s.head - head < -180) s.head += 360; head = s.head; return s.head; });
    const frame = (pct, x, y, hd) => `${f(pct)}%{transform:translate(${f(x)}px,${f(y)}px)${rotates ? ` rotate(${f(hd)}deg)` : ''}}`;
    pts.forEach((p, i) => {
      const s = segs[i], hd = heads[i], q = pts[(i + 1) % pts.length];
      css += frame(t, p.x, p.y, hd);
      const span = travel * s.len / sum;
      const mx = (p.x + q.x) / 2 - s.dy / s.len * s.bend, my = (p.y + q.y) / 2 + s.dx / s.len * s.bend;
      css += frame(t + span / 2, mx, my, hd);
      t += span;
      css += frame(t, q.x, q.y, hd);
      t += q.hold;
    });
    let first = heads[0];
    const last = heads[heads.length - 1];
    while (first - last > 180) first -= 360;
    while (first - last < -180) first += 360;
    css += frame(100, pts[0].x, pts[0].y, first);
    return `@keyframes ${name}{${css}}`;
  }

  function build() {
    const w = innerWidth, h = innerHeight;
    const u = Math.max(.62, Math.min(1.15, Math.sqrt(w * h) / 1100));
    size = { w, h, u };
    built = `${w}x${h}`;
    luckyDay = '';
    scene.style.setProperty('--u', `${f(u)}px`);
    const box = `viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"`;
    base.setAttribute('viewBox', `0 0 ${w} ${h}`);
    base.innerHTML = fieldHtml();

    // Large leaves at the edges, in their own layers so the breeze can move them.
    const near = (seed, spots, flip) => {
      const r = rng(seed);
      return `<svg class="cl-t-near" ${box} aria-hidden="true">${spots.map(([x, y, s]) => leafHtml(leaf((flip ? 1 - x : x) * w, y * h, 80 * u * s, r() * TAU, 3, r), f(r() * 3 - 1))).join('')}</svg>`;
    };
    nearL.innerHTML = near(31, [[.0, .46, .9], [.05, .56, 1.1], [-.01, .68, 1.2], [.06, .78, 1], [.01, .88, 1.1], [.07, .95, .9]], false);
    nearR.innerHTML = near(47, [[.0, .5, 1], [.05, .6, .9], [-.01, .72, 1.2], [.06, .82, 1.1], [.0, .92, 1.2], [.07, .98, .9]], true);

    const fr = rng(19);
    const blooms = FLOWERS.map(([x, y], i) => {
      const R = 19 * u * (.86 + fr() * .3), r = rng(300 + i), cx = x * w, cy = y * h;
      return { ...flower(cx, cy, R, 100 + i * 17, i % 3 === 1), leaf: leafHtml(leaf(cx + R * .35, cy + R * 2.9, R * .95, r() * TAU, 3, r), f(r() * 3)) };
    });
    const flowerLayer = (ids, extra) => `<svg class="cl-g cl-g1 cl-t-deep ${extra}" ${box} aria-hidden="true">${ids.map(i => blooms[i].stem).join('')}${ids.map(i => blooms[i].leaf).join('')}${ids.map(i => blooms[i].head).join('')}</svg>`;
    const firstGroup = [0, 1, 4, 5, 7], secondGroup = [2, 3, 6, 8];

    const at = (fx0, fy0) => `left:${f(fx0 * w)}px;top:${f(fy0 * h)}px`;
    const rules = [], run = (n, d, delay, ease) => `animation-name:${n};animation-duration:${d}s;animation-delay:${delay}s;animation-timing-function:${ease};animation-iteration-count:infinite`;
    let html = flowerLayer(firstGroup, '') + flowerLayer(secondGroup, 'cl-late');

    BEE_PATHS.forEach((path, i) => {
      const name = `cl-bee-${i}`;
      rules.push(flightKeyframes(name, path.map((idx, j) => [FLOWERS[idx][0] + .004, FLOWERS[idx][1] - .02, j % 2 ? 7 : 9]), 46, true));
      html += `<div class="cl-g cl-g2 cl-fly" style="--s:${f(30 * u)}px"><div class="cl-m cl-m2" style="${run(name, i ? 92 : 78, i ? -31 : -12, 'ease-in-out')}">${beeSvg()}</div></div>`;
    });

    const ladyPath = LADYBIRD_PATH;
    rules.push(flightKeyframes('cl-lady-0', ladyPath, 12, true));
    html += `<div class="cl-g cl-g3 cl-fly" style="--s:${f(18 * u)}px"><div class="cl-m cl-m3" style="${run('cl-lady-0', 210, -40, 'ease-in-out')}">${ladybirdSvg('#c8281e', [[-3.4, -2, 1.5], [3.2, -2.4, 1.5], [-4.6, 3.6, 1.7], [4.4, 3.2, 1.7], [-2.2, 8, 1.3], [2.4, 8.4, 1.3], [0, -4.6, 1.1]], '#f2efe6')}</div></div>`;
    html += `<div class="cl-g cl-g3 cl-fly" style="--s:${f(16 * u)}px;${at(.80, .52)}"><div style="transform:rotate(-38deg)">${ladybirdSvg('#d84a26', [[-3.4, -1.6, 1.6], [3.4, -1.6, 1.6], [-4, 5, 1.4], [4, 5, 1.4], [0, 9.6, 1.1]], '#efe6d2')}</div></div>`;

    rules.push(flightKeyframes('cl-fly-0', BUTTERFLY_PATH, 60, true));
    html += `<div class="cl-g cl-g4 cl-fly" style="--s:${f(52 * u)}px"><div class="cl-m cl-m4 cl-bf" style="${run('cl-fly-0', 150, -20, 'ease-in-out')}">${butterflyHtml()}</div></div>`;

    html += `<div class="cl-g cl-g5 cl-snail" style="--s:${f(66 * u)}px;${at(.84, .78)}">${snailSvg()}</div>`;

    things.innerHTML = html;
    keys.replaceSync(rules.join(''));
    makePools();
  }

  // Time awake, set by the screen being held; nothing is stored.
  function stageOf() {
    const minutes = app.sessionMs() / 6e4;
    return STAGES.filter(m => minutes >= m).length;
  }

  // Layers that show a lighter version of the whole field. They are made once and shown through a soft disc or ring at the tap.
  function makeLayer(tone, shape) {
    const el = document.createElement('div');
    el.className = `cl-rip ${shape}`;
    el.dataset.wallpaper = 'hidden';
    el.innerHTML = `<svg class="cl-t-${tone}" viewBox="0 0 ${size.w} ${size.h}" aria-hidden="true"><rect class="cl-ground" width="${size.w}" height="${size.h}"/><use href="#cl-field-g"/></svg>`;
    fx.append(el);
    return el;
  }
  function makePools() {
    fx.textContent = '';
    ripples.clear();
    sets = [0, 1].map(() => [['bright', 'cl-disc'], ['light', 'cl-ring-a'], ['mid', 'cl-ring-b']].map(([tone, shape]) => ({ el: makeLayer(tone, shape), a: null })));
    stamps = [0, 1, 2, 3].map(() => ({ el: makeLayer('trail', 'cl-stamp'), a: null }));
  }
  function show(slot, x, y, R, keyframes, options, done) {
    const { el } = slot;
    // Plain properties, not custom ones: a custom property would restyle every leaf in the field copy.
    el.style.width = el.style.height = `${f(2 * R)}px`;
    el.style.transform = `translate(${f(x - R)}px,${f(y - R)}px)`;
    el.firstChild.style.transform = `translate(${f(R - x)}px,${f(R - y)}px)`;    slot.a = el.animate(keyframes, options);
    slot.a.onfinish = () => { slot.a = null; ripples.delete(slot); if (done) done(); };
    ripples.add(slot);
  }
  const busy = slot => slot.a && slot.a.playState !== 'finished';
  function release(slot) {
    if (slot.a) { slot.a.onfinish = null; slot.a.cancel(); slot.a = null; }
    ripples.delete(slot);
  }

  function ripple(x, y) {
    const now = performance.now(), { u } = size;
    if (now - lastTap < 350) return;
    // Each ring is a lighter version of the field that fades up and back to deep green, a little after the one inside it.
    const set = sets.find(s => !s.some(busy));
    if (set) {
      lastTap = now;
      [[74, 0, 4800, .85], [134, 550, 6200, .7], [206, 1150, 7800, .6]].forEach(([R, delay, duration, peak], i) => {
        show(set[i], x, y, R * u, [{ opacity: 0 }, { opacity: peak, offset: .16 }, { opacity: 0 }], { duration, delay, easing: 'ease-out', fill: 'backwards' });
      });
    }

    // The field remembers: a faint patch of lighter clover that takes minutes to fade.
    const last = trail[trail.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < 70 * u) return;
    const slot = stamps.find(s => !busy(s)) || trail.shift().slot;
    if (busy(slot)) release(slot);
    const entry = { x, y, slot };
    trail.push(entry);
    show(slot, x, y, 50 * u, [{ opacity: 0 }, { opacity: .5, offset: .02 }, { opacity: 0 }], { duration: 24e4, easing: 'linear' }, () => { const i = trail.indexOf(entry); if (i >= 0) trail.splice(i, 1); });
  }
  function clearRipples() {
    sets.flat().forEach(release);
  }
  function clearAll() {
    clearRipples();
    stamps.forEach(release);
    trail.length = 0;
    lastLive = null;
  }
  function gate(live) {
    if (live === lastLive) return;
    lastLive = live;
    ripples.forEach(s => live ? s.a.play() : s.a.pause());
  }

  Stillwake.theme('clover', {
    catalog: { group: 'Living landscapes', brief: 'A deep green field of clover. A tap sends a soft ripple of lighter green outward, and one lucky leaf has four.', colors: ['#0f2a18', '#2f7a3f', '#c8e8a8'] },
    copy: {
      line: 'Resting in the clover. Still awake at $(Get-Date -Format T)',
      ok: 'The clover is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The breeze took it. Copy it by hand:',
      label: 'A clover leaf: open settings'
    },
    markup: {
      scene: `<div id="clover-scene" class="scene" data-wallpaper="lean" aria-hidden="true">
        <svg id="cl-base" class="cl-t-deep" preserveAspectRatio="xMidYMid slice"></svg>
        <div id="cl-fx"></div>
        <div class="cl-sheen cl-sheen-a"></div><div class="cl-sheen cl-sheen-b"></div>
        <div class="cl-near cl-near-l"></div><div class="cl-near cl-near-r"></div>
        <div id="cl-things"></div>
        <div class="cl-mute"></div>
      </div>`,
      art: `<svg class="art art-clover" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M32 22C24 20 18 12 24 6C28 2 32 5 32 10C32 5 36 2 40 6C46 12 40 20 32 22ZM32 22C40 24 46 32 40 38C36 42 32 39 32 34C32 39 28 42 24 38C18 32 24 24 32 22Z" style="fill: var(--ink)" opacity=".85"/>
        <path d="M32 22L34 44" style="stroke: var(--ink)" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
      </svg>`
    },
    setup() {
      scene = document.getElementById('clover-scene');
      base = document.getElementById('cl-base');
      things = document.getElementById('cl-things');
      fx = document.getElementById('cl-fx');
      nearL = scene.querySelector('.cl-near-l');
      nearR = scene.querySelector('.cl-near-r');
      keys = new CSSStyleSheet();
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, keys];
      // Stillness, hidden scenery and page visibility pause the ripples at once rather than at the next second.
      new MutationObserver(() => { if (document.documentElement.dataset.theme === 'clover') app.sync(); })
        .observe(document.body, { attributes: true, attributeFilter: ['class', 'data-motion', 'data-show-scenery'] });
      addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (document.documentElement.dataset.theme !== 'clover' || !built) return;
          if (Math.abs(innerWidth - size.w) > 2 || Math.abs(innerHeight - size.h) / size.h > .05) { clearAll(); build(); placeLucky(latestNow || app.state('clover').now); }
        }, 250);
      });
      document.addEventListener('click', event => {
        if (event.button !== 0 || event.detail === 0 || !built) return;
        const s = app.state('clover');
        if (!s.active || !s.awake || !s.gentle || s.hidden || !s.scenery || !app.isEmptySpace(event.target)) return;
        ripple(event.clientX, event.clientY);
      });
    },
    sync(state) {
      if (!state.active || !state.scenery || !scene) { gate(false); return; }
      if (!built) build();
      latestNow = state.now;
      placeLucky(state.now);
      const stage = stageOf();
      if (scene.dataset.stage !== String(stage)) {
        scene.dataset.stage = stage;
        for (let k = 1; k <= STAGES.length; k++) scene.classList.toggle(`cl-s${k}`, stage >= k);
      }
      gate(state.awake && state.gentle && !state.hidden);
    },
    settle() { clearRipples(); },
    leave() { clearAll(); }
  });
})();
