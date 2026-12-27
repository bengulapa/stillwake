// Bamboo: a close, vertical grove of layered stalks with light coming through the leaves.
(() => {
  // A small seeded generator, so every stalk and leaf is different but the grove is the same on every load.
  const rng = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  let scene = null;
  const f = n => Math.round(n * 10) / 10;
  const hsl = (h, s, l) => `hsl(${f(h)} ${f(s)}% ${f(l)}%)`;
  const VIEW = 'viewBox="0 0 1200 750" aria-hidden="true"';

  // Wind strength for each weekday, Sunday first: calm on Sunday, stiffening through the week, easing on Saturday.
  const WIND = [.5, .72, .95, 1.2, 1.45, 1.75, 1.05];
  const STAGES = [5, 15, 30, 60, 120];

  // Four rows, far to near: hue, saturation, lightness, stalk width, gap, base line, node spacing, lean, ground colour.
  const ROWS = [
    { seed: 11, hue: 98, sat: 24, light: 66, w: 11, gap: 66, x0: -30, base: 560, nodes: [56, 84], lean: 26, band: '#b6caa0' },
    { seed: 23, hue: 106, sat: 31, light: 55, w: 19, gap: 106, x0: 10, base: 578, nodes: [80, 118], lean: 34, band: '#96b27f', snap: [[440, 22]] },
    { seed: 37, hue: 114, sat: 37, light: 43, w: 31, gap: 196, x0: 74, base: 598, nodes: [110, 156], lean: 40, band: '#6d905d' },
    { seed: 41, hue: 118, sat: 42, light: 31, w: 52, gap: 0, xs: [30, 190, 405, 735, 1040, 1170], base: 622, nodes: [150, 210], lean: 44, band: '#40623f', snap: [[735, 56]] }
  ];

  function makeStalk(cfg, x, r) {
    const s = {
      x, w: cfg.w * (.74 + r() * .52), lean: (r() - .5) * cfg.lean,
      hue: cfg.hue + (r() - .5) * 20 - (r() < .16 ? 24 : 0), sat: cfg.sat + (r() - .5) * 8, light: cfg.light + (r() - .5) * 8,
      seed: Math.floor(r() * 1e9)
    };
    s.at = y => s.x + s.lean * (cfg.base - y) / cfg.base + Math.sin((cfg.base - y) / 85 + s.seed % 7) * 1.4;
    s.wd = y => s.w * (1 - .22 * Math.min(1, (cfg.base - y) / cfg.base));
    return s;
  }

  function stalksOf(cfg) {
    const r = rng(cfg.seed), list = [];
    if (cfg.xs) cfg.xs.forEach(x => list.push(makeStalk(cfg, x, r)));
    else for (let x = cfg.x0; x < 1250; x += cfg.gap * (.55 + r() * .9)) list.push(makeStalk(cfg, x, r));
    (cfg.snap || []).forEach(([x, w]) => {
      const s = list.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
      s.x = x; s.w = w;
    });
    return list;
  }

  // One stalk: tinted segments between nodes, dark node rings, a lit left edge and a shaded right edge.
  function drawStalk(s, cfg) {
    const r = rng(s.seed), ys = [cfg.base + 24];
    while (ys[ys.length - 1] > -40) ys.push(ys[ys.length - 1] - (cfg.nodes[0] + r() * (cfg.nodes[1] - cfg.nodes[0])));
    let segs = '', rings = '', lit = '', shade = '';
    const left = y => s.at(y) - s.wd(y) / 2, right = y => s.at(y) + s.wd(y) / 2;
    for (let i = 0; i < ys.length - 1; i++) {
      const a = ys[i], b = ys[i + 1];
      segs += `<path fill="${hsl(s.hue + (r() - .5) * 5, s.sat, s.light + (r() - .5) * 6)}" d="M${f(left(a))} ${f(a)}L${f(left(b))} ${f(b)}L${f(right(b))} ${f(b)}L${f(right(a))} ${f(a)}Z"/>`;
      if (i) {
        const h = Math.max(2.4, s.w * .14);
        rings += `M${f(left(a) - 1.4)} ${f(a - h / 2)}H${f(right(a) + 1.4)}V${f(a + h / 2)}H${f(left(a) - 1.4)}Z`;
      }
    }
    lit = `M${ys.map(y => `${f(left(y))} ${f(y)}`).join('L')}L${[...ys].reverse().map(y => `${f(left(y) + s.wd(y) * .2)} ${f(y)}`).join('L')}Z`;
    shade = `M${ys.map(y => `${f(right(y))} ${f(y)}`).join('L')}L${[...ys].reverse().map(y => `${f(right(y) - s.wd(y) * .26)} ${f(y)}`).join('L')}Z`;
    return `${segs}<path fill="${hsl(s.hue, s.sat, s.light - 14)}" d="${rings}"/><path fill="#f3ffd8" fill-opacity=".2" d="${lit}"/><path fill="#0d2a14" fill-opacity=".2" d="${shade}"/>`;
  }

  const leaf = (x, y, a, L, tone) =>
    `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" fill="${tone}" d="M0 0C${f(L * .2)} ${f(-L * .17)} ${f(L * .62)} ${f(-L * .1)} ${f(L)} 0C${f(L * .62)} ${f(L * .1)} ${f(L * .2)} ${f(L * .17)} 0 0Z"/>`;

  // A few twigs with drooping leaves, reaching out from a point on a stalk (or hanging from the top edge).
  function spray(o) {
    const r = rng(o.seed), t = o.tone;
    let twigs = '', leaves = '';
    const ends = [];
    for (let k = 0; k < o.twigs; k++) {
      const len = (62 + r() * 70) * o.sc, ex = o.x + o.dir * len;
      const ey = o.y + (o.drop ? (28 + r() * 60) * o.sc : (r() - .62) * 80 * o.sc);
      const cx = o.x + o.dir * len * .5, cy = Math.min(o.y, ey) - (o.drop ? 0 : (10 + r() * 16) * o.sc);
      twigs += `M${f(o.x)} ${f(o.y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;
      ends.push([ex, ey]);
      const n = 5 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) {
        const u = .3 + .7 * (j + r() * .6) / n, v = 1 - u;
        const px = v * v * o.x + 2 * v * u * cx + u * u * ex, py = v * v * o.y + 2 * v * u * cy + u * u * ey;
        const a = o.drop ? 90 + (r() - .5) * 70 : 90 - o.dir * (r() * 70 - 15);
        leaves += leaf(px, py, a, (30 + r() * 22) * o.sc * (j === n - 1 ? 1.1 : 1), hsl(t.h + r() * 18 - 4, t.s + r() * 6, t.l + r() * 10 - 3));
      }
    }
    return { ends, svg: `<path d="${twigs}" fill="none" stroke="${t.twig}" stroke-width="${f(Math.max(1.3, 2.6 * o.sc))}" stroke-linecap="round"/>${leaves}` };
  }

  // A small songbird in profile, feet on (0, 0), facing right unless flipped.
  function bird(x, y, s, flip, p) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip * s} ${s})">
      <path fill="${p.wing}" d="M-10 -16L-35 -7L-33 -12L-36 -16L-33 -21Z"/>
      <ellipse cx="0" cy="-15" rx="17" ry="11" transform="rotate(-10 0 -15)" fill="${p.body}"/>
      <ellipse cx="4" cy="-11" rx="12" ry="6" transform="rotate(-6 4 -11)" fill="${p.belly}"/>
      <path fill="${p.wing}" d="M-13 -19Q0 -29 15 -15Q0 -8 -13 -19Z"/>
      <circle cx="14" cy="-27" r="8" fill="${p.body}"/>
      <circle cx="16" cy="-28" r="3.5" fill="none" stroke="${p.ring}" stroke-width="1.4"/>
      <circle cx="16" cy="-28" r="1.5" fill="#1d1f14"/>
      <path fill="#5b4a36" d="M21 -29L29 -26L21 -24.5Z"/>
      <path d="M-2 -6V0M4 -6V0M-4 0H0M2 0H6" stroke="#6a5038" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  const WHITE_EYE = { body: '#93b34b', belly: '#eef0cc', wing: '#6f8e3b', ring: '#fbfbf0' };
  const FLYCATCHER = { body: '#7390a8', belly: '#e9a266', wing: '#4f6a82', ring: '#e4eef2' };

  // A sitting panda, front view, holding a stem it is chewing.
  function panda(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="-2" rx="66" ry="8" fill="#0c2a12" fill-opacity=".3"/>
      <ellipse cx="-42" cy="-14" rx="25" ry="15" transform="rotate(14 -42 -14)" fill="#22251f"/>
      <ellipse cx="42" cy="-14" rx="25" ry="15" transform="rotate(-14 42 -14)" fill="#22251f"/>
      <ellipse cx="0" cy="-58" rx="53" ry="52" fill="#f4f2e8"/>
      <path d="M42 -4L14 -104" stroke="#7ea84a" stroke-width="9" stroke-linecap="round"/>
      <path d="M42 -4L14 -104" stroke="#3f6a2a" stroke-width="9" stroke-linecap="butt" stroke-dasharray="1.6 18" stroke-dashoffset="-6"/>
      <path d="M-48 -88Q0 -124 48 -88" stroke="#22251f" stroke-width="25" stroke-linecap="round" fill="none"/>
      <path d="M44 -90Q56 -70 29 -62" stroke="#22251f" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M-44 -90Q-32 -64 19 -77" stroke="#22251f" stroke-width="22" stroke-linecap="round" fill="none"/>
      <circle cx="-31" cy="-151" r="13" fill="#22251f"/><circle cx="31" cy="-151" r="13" fill="#22251f"/>
      <ellipse cx="0" cy="-126" rx="39" ry="32" fill="#f6f4ea"/>
      <ellipse cx="-16" cy="-125" rx="8.5" ry="12.5" transform="rotate(26 -16 -125)" fill="#22251f"/>
      <ellipse cx="16" cy="-125" rx="8.5" ry="12.5" transform="rotate(-26 16 -125)" fill="#22251f"/>
      <circle cx="-14" cy="-127" r="3" fill="#f6f4ea"/><circle cx="14" cy="-127" r="3" fill="#f6f4ea"/>
      <circle cx="-14" cy="-127" r="1.6" fill="#101210"/><circle cx="14" cy="-127" r="1.6" fill="#101210"/>
      <path d="M-6.5 -114Q0 -118.500 6.500 -114Q3.500 -107 0 -107Q-3.500 -107 -6.500 -114Z" fill="#22251f"/>
      <path d="M0 -107V-103M-7 -100Q-3.500 -97 0 -103Q3.500 -97 7 -100" stroke="#3a3a34" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  // A green snake wound up a stalk as a long S, its head leaning out at the top and its tail hanging below.
  function snake(s, top, dir) {
    const A = s.wd(top) / 2 + 3, pts = [];
    for (let j = 0; j < 7; j++) { const y = top + j * 21; pts.push([s.at(y) + (j % 2 ? 1 : -1) * A * dir, y]); }
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let j = 1; j < pts.length; j++) d += `C${f(pts[j - 1][0])} ${f(pts[j - 1][1] + 11)} ${f(pts[j][0])} ${f(pts[j][1] - 11)} ${f(pts[j][0])} ${f(pts[j][1])}`;
    const last = pts[pts.length - 1], first = pts[0];
    const tail = `M${f(last[0])} ${f(last[1])}Q${f(last[0] - dir * 4)} ${f(last[1] + 22)} ${f(last[0] + dir * 3)} ${f(last[1] + 38)}`;
    const neck = `M${f(first[0])} ${f(first[1])}C${f(first[0])} ${f(first[1] - 14)} ${f(first[0] + dir * 14)} ${f(first[1] - 12)} ${f(first[0] + dir * 22)} ${f(first[1] - 20)}`;
    const hx = first[0] + dir * 22, hy = first[1] - 20;
    return `<g stroke-linecap="round" fill="none">
      <path d="${tail}" stroke="#2c5a22" stroke-width="6.500"/><path d="${tail}" stroke="#78b53f" stroke-width="3.500"/>
      <path d="${d}" stroke="#2c5a22" stroke-width="11.500"/><path d="${neck}" stroke="#2c5a22" stroke-width="11.500"/>
      <path d="${d}" stroke="#78b53f" stroke-width="8"/>
      <path d="${neck}" stroke="#78b53f" stroke-width="8"/>
      <path d="${d}" stroke="#3f7d2a" stroke-width="8" stroke-dasharray="4 12"/>
      <path d="${d}" stroke="#d8ee9a" stroke-width="2" stroke-opacity=".6" transform="translate(-1.800 -1)"/>
    </g>
    <g transform="translate(${f(hx)} ${f(hy)}) rotate(${dir > 0 ? -24 : 204})">
      <ellipse rx="9.500" ry="6" fill="#78b53f"/><ellipse rx="9.500" ry="6" fill="none" stroke="#2c5a22" stroke-width="1.300"/>
      <circle cx="3.500" cy="-1.800" r="1.700" fill="#16200f"/>
      <path d="M9 0L15 0M15 0L18 -2M15 0L18 2" stroke="#c43b3b" stroke-width="1.100" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  // A young shoot in its pale sheath, and a taller young stalk that has grown from one.
  function shoot(x, base, h, seed) {
    const r = rng(seed), w = 17 + r() * 6;
    let bands = '';
    for (let k = 1; k < 4; k++) bands += `<path d="M${f(x - w / 2 + k)} ${f(base - k * h / 4.6)}Q${f(x)} ${f(base - k * h / 4.6 - 10)} ${f(x + w / 2 - k)} ${f(base - k * h / 4.6)}" fill="none" stroke="#8d9b4f" stroke-width="1.500"/>`;
    return `<path fill="#b8cc72" d="M${f(x - w / 2)} ${f(base)}L${f(x - w * .3)} ${f(base - h * .6)}L${f(x + r() * 3)} ${f(base - h)}L${f(x + w * .3)} ${f(base - h * .6)}L${f(x + w / 2)} ${f(base)}Z"/>
      <path fill="#d3e08c" fill-opacity=".6" d="M${f(x - w / 2)} ${f(base)}L${f(x - w * .3)} ${f(base - h * .6)}L${f(x - w * .06)} ${f(base - h * .86)}L${f(x - w * .1)} ${f(base)}Z"/>${bands}`;
  }
  function culm(x, base, h, seed, tone) {
    const r = rng(seed);
    let segs = '', rings = '', y = base;
    const w = 14 + r() * 3, at = yy => x + Math.sin((base - yy) / 70 + seed) * 2.200 + (base - yy) * (r() < 2 ? .012 * (seed % 2 ? 1 : -1) : 0);
    const ys = [base];
    while (ys[ys.length - 1] > base - h) ys.push(ys[ys.length - 1] - (44 + r() * 20));
    let lit = '';
    const widthAt = yy => w * Math.max(.15, 1 - .8 * ((base - yy) / h) ** 2);
    for (let i = 0; i < ys.length - 1; i++) {
      const a = ys[i], b = ys[i + 1], wa = widthAt(a), wb = widthAt(b);
      segs += `<path fill="${hsl(88 + (r() - .5) * 6, 52, 52 + (r() - .5) * 5)}" d="M${f(at(a) - wa / 2)} ${f(a)}L${f(at(b) - wb / 2)} ${f(b)}L${f(at(b) + wb / 2)} ${f(b)}L${f(at(a) + wa / 2)} ${f(a)}Z"/>`;
      lit += `${i ? 'L' : 'M'}${f(at(a) - wa / 2)} ${f(a)}`;
      if (i) rings += `M${f(at(a) - wa / 2 - 1.2)} ${f(a - 1.500)}H${f(at(a) + wa / 2 + 1.2)}V${f(a + 1.500)}H${f(at(a) - wa / 2 - 1.2)}Z`;
    }
    let crown = '';
    ys.slice(-4).forEach((yy, i) => {
      crown += spray({ x: at(yy) + (i % 2 ? 1 : -1) * widthAt(yy) * .3, y: yy, dir: i % 2 ? 1 : -1, sc: .5, seed: seed + i * 5, twigs: 2, tone }).svg;
    });
    return `${segs}<path fill="#4d7a2a" d="${rings}"/>${crown}`;
  }

  // Build the four rows of stalks, then the leaf clusters that ride on them.
  const rows = ROWS.map(cfg => ({ cfg, stalks: stalksOf(cfg) }));
  const stalkNear = (rowIndex, x) => rows[rowIndex].stalks.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);

  const LEAF = [
    null,
    { h: 100, s: 34, l: 52, twig: '#6b8350' },
    { h: 104, s: 40, l: 40, twig: '#4f6c3c' },
    { h: 108, s: 46, l: 31, twig: '#35522f' }
  ];
  const LIGHT = { h: 92, s: 56, l: 50, twig: '#5e8a38' };

  // [row, stalk near x, y, direction, scale, seed, later arrivals as [stage, twigs], perched bird].
  const CLUSTERS = [
    [1, 160, 215, 1, .55, 101, [[1, 2]]],
    [1, 440, 215, 1, .55, 103, [[4, 2]], [4, 'f']],
    [1, 980, 270, -1, .55, 105, [[3, 2]]],
    [1, 1120, 190, -1, .55, 107, []],
    [2, 300, 300, 1, .8, 109, [[1, 2], [4, 2]]],
    [2, 1010, 335, -1, .8, 113, [[3, 2]]],
    [2, 120, 230, 1, .8, 115, []],
    [3, 735, 215, -1, 1.1, 117, [[2, 2]], [2, 'w']],
    [3, 190, 330, 1, 1.15, 119, [[1, 2]]],
    [3, 1170, 300, -1, 1.15, 121, [[3, 2]]]
  ];

  function clusterHtml([row, tx, y, dir, sc, seed, extras, perch]) {
    const s = stalkNear(row, tx), cfg = ROWS[row];
    const x = s.at(y) + dir * s.wd(y) / 2, tone = LEAF[row];
    let html = `<svg ${VIEW}>${spray({ x, y, dir, sc, seed, twigs: 3, tone }).svg}</svg>`;
    extras.forEach(([stage, twigs], i) => {
      html += `<svg class="bb-g bb-g${stage}" ${VIEW}>${spray({ x, y: y + 24 * sc, dir, sc: sc * .9, seed: seed + 7 + i, twigs, tone }).svg}</svg>`;
    });
    if (perch) {
      const px = x + dir * 96 * sc, py = y - 12 * sc, p = perch[1] === 'f' ? FLYCATCHER : WHITE_EYE;
      html += `<svg class="bb-g bb-g${perch[0]}" ${VIEW}><path d="M${f(x)} ${f(y + 4)}Q${f(x + dir * 50 * sc)} ${f(y - 14 * sc)} ${f(px + dir * 18)} ${f(py + 2)}" fill="none" stroke="${tone.twig}" stroke-width="${f(Math.max(1.6, 2.8 * sc))}" stroke-linecap="round"/>${bird(px, py + 2, .62 + sc * .3, dir, p)}</svg>`;
    }
    return `<div class="bb-lv" style="transform-origin:${f(x / 12)}% ${f(y / 7.5)}%;--bb-t:${22 + seed % 9 * 2}">${html}</div>`;
  }

  const rowHtml = rows.map(({ cfg, stalks }, n) => {
    const veil = n ? `<defs><linearGradient id="bb-veil-${n}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${cfg.base}"><stop offset="0" stop-color="#eaf2cf" stop-opacity="0"/><stop offset=".6" stop-color="#eaf2cf" stop-opacity=".1"/><stop offset="1" stop-color="#eaf2cf" stop-opacity=".34"/></linearGradient></defs><rect x="-200" width="1600" height="750" fill="url(#bb-veil-${n})"/>` : '';
    return { cfg, stalks, svg: `<svg class="bb-l" ${VIEW}>${veil}${stalks.map(s => drawStalk(s, cfg)).join('')}<ellipse cx="600" cy="${cfg.base + 200}" rx="1800" ry="200" fill="${cfg.band}"/></svg>` };
  });

  // Growth layers that live on the ground in row two (shoots, young stalks, the panda).
  const GROUND = 606;
  const shootsStay = [506, 536, 561].map((x, i) => shoot(x, GROUND - i % 2 * 3, 52 + i * 14, 31 + i)).join('');
  const shootsGrow = [452, 478].map((x, i) => shoot(x, GROUND, 74 - i * 10, 41 + i)).join('');
  const culms = culm(452, GROUND, 330, 51, LIGHT) + culm(478, GROUND, 262, 52, LIGHT);
  const ground2 = `<svg class="bb-g bb-g1" ${VIEW}>${shootsStay}</svg>
    <svg class="bb-g bb-g1 bb-x2" ${VIEW}>${shootsGrow}</svg>
    <svg class="bb-g bb-g2" ${VIEW}>${culms}</svg>
    <svg class="bb-g bb-g5 bb-panda" ${VIEW}>${panda(700, GROUND + 6, .6)}</svg>`;
  const snakeStalk = stalkNear(3, 735);
  const ground3 = `<svg class="bb-g bb-g3" ${VIEW}>${snake(snakeStalk, 262, 1)}</svg>`;

  const wrap = n => `<div class="bb-row bb-row-${n}" style="--bb-t:${[34, 28, 23, 19][n]}">${rowHtml[n].svg}${CLUSTERS.filter(c => c[0] === n).map(clusterHtml).join('')}${n === 3 ? ground2 + ground3 : ''}</div>`;

  // Leaves hanging from the top edge, in two groups that drift a little differently.
  const CANOPY = { h: 112, s: 46, l: 21, twig: '#233b22' };
  const canopy = xs => `<svg ${VIEW}>${xs.map(([x, sc], i) => spray({ x, y: -30, dir: i % 2 ? 1 : -1, sc, seed: 200 + x, twigs: 3, tone: CANOPY, drop: true }).svg).join('')}</svg>`;
  const canopyA = canopy([[-30, 1], [90, .9], [215, .95], [335, .85], [440, .6]]);
  const canopyB = canopy([[760, .6], [870, .85], [990, .95], [1110, .9], [1230, 1]]);

  // Bright slanted light through the leaves, in two layers that breathe out of step.
  const shaft = (a, b, c, d) => `M${a} -20L${b} -20L${c} 770L${d} 770Z`;
  const shafts = (id, ds) => `<svg ${VIEW}><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="700"><stop offset="0" stop-color="#fffbd8" stop-opacity=".5"/><stop offset=".7" stop-color="#fff3c0" stop-opacity=".14"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></linearGradient></defs><path fill="url(#${id})" d="${ds.map(d => shaft(...d)).join('')}"/></svg>`;
  const shaftsA = shafts('bb-sa', [[760, 840, 380, 270], [980, 1040, 760, 700], [560, 600, 280, 250]]);
  const shaftsB = shafts('bb-sb', [[870, 960, 540, 410], [1090, 1160, 930, 850]]);

  // Leaves that let go and fall slowly while awake: whole elements, on long timers.
  const FALL = [[12, 46, 0, '#a7c24a'], [30, 58, -22, '#8fb343'], [56, 40, -9, '#c4c556'], [74, 52, -33, '#9bbb47'], [90, 62, -41, '#b3c850']];
  const falling = FALL.map(([x, d, delay, c]) => `<div class="bb-fall" style="left:${x}%;animation-duration:${d}s;animation-delay:${delay}s"><svg viewBox="0 0 40 18" aria-hidden="true"><path fill="${c}" d="M0 9C8 0 26 1 40 9C26 17 8 18 0 9Z"/><path d="M2 9H34" stroke="#5c7a24" stroke-width="1" fill="none"/></svg></div>`).join('');

  // Fireflies: two arrive at 30 minutes and two more at 120. Each drifts and glows on its own timer.
  const FIRE = [[3, 36, 62, 11, 0], [3, 64, 52, 14, -6], [5, 29, 47, 13, -3], [5, 69, 66, 10, -8]];
  const fireflies = FIRE.map(([stage, x, y, d, delay]) => `<div class="bb-fly bb-g bb-g${stage}" style="left:${x}%;top:${y}%"><i style="animation-duration:${d}s;animation-delay:${delay}s"></i></div>`).join('');

  const glider = `<div class="bb-g bb-g4 bb-glide"><div><svg viewBox="-30 -14 60 26" aria-hidden="true"><path fill="#33463a" d="M-26 -6C-16 -12 -6 -10 0 -2C6 -10 16 -12 26 -6C16 -6 8 -2 2 4L0 7L-2 4C-8 -2 -16 -6 -26 -6Z"/></svg></div></div>`;

  Stillwake.theme('bamboo', {
    catalog: { group: 'Living landscapes', brief: 'A close grove of tall green stalks, light through the leaves, and a wind that follows the day of the week.', colors: ['#e1eccb', '#6d905d', '#2b4a2d'] },
    copy: {
      line: 'Resting in the bamboo. Still awake at $(Get-Date -Format T)',
      ok: 'The grove is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The leaves rustled it away. Copy it by hand:',
      label: 'A bamboo stalk: open settings'
    },
    markup: {
      scene: `<div id="bamboo-scene" class="scene" aria-hidden="true">
        <div class="bb-glow"></div>
        <div class="bb-world">
          ${wrap(0)}${wrap(1)}
          <div class="bb-fx bb-shafts"><div class="bb-breath bb-breath-a">${shaftsA}</div></div>
          ${wrap(2)}
          <div class="bb-fx bb-shafts"><div class="bb-breath bb-breath-b">${shaftsB}</div></div>
          ${wrap(3)}
          <div class="bb-fx bb-canopy bb-canopy-a">${canopyA}</div>
          <div class="bb-fx bb-canopy bb-canopy-b">${canopyB}</div>
          <div class="bb-fx bb-haze"></div>
          <div class="bb-fx bb-warm"></div>
          ${fireflies}${glider}
        </div>
        ${falling}
      </div>`,
      art: `<svg class="art art-bamboo" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M24 44V30h8v14ZM24 28V14h8v14ZM24 12V0h8v12Z" style="fill: var(--ink)"/>
        <path d="M33 22C40 14 50 14 58 20C50 26 40 26 33 22ZM31 36C24 28 14 28 6 34C14 40 24 40 31 36Z" style="fill: var(--ink)" opacity=".6"/>
      </svg>`
    },
    setup() { scene = document.getElementById('bamboo-scene'); },
    // The weekday sets the wind and the time awake sets the growth; neither is stored.
    sync(state) {
      if (!state.active || !state.scenery || !scene) return;
      const day = new Date(state.now).getDay();
      if (scene.dataset.day !== String(day)) {
        scene.dataset.day = day;
        scene.style.setProperty('--bb-w', WIND[day]);
      }
      const minutes = Stillwake.sessionMs() / 6e4;
      const stage = STAGES.filter(m => minutes >= m).length;
      if (scene.dataset.stage !== String(stage)) {
        scene.dataset.stage = stage;
        for (let k = 1; k <= STAGES.length; k++) scene.classList.toggle(`bb-s${k}`, stage >= k);
      }
    }
  });

})();
